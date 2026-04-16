// NEW: basketball game + jersey animation + unlock system

(function () {
  'use strict';

  // ===== STATE =====
  const GC = document.getElementById('game-canvas');
  const GX = GC.getContext('2d');
  const lockScreen = document.getElementById('lock-screen');
  const jerseyWrap = document.getElementById('jersey-wrap');
  const scoreCountEl = document.getElementById('score-count');
  const SDL = document.querySelectorAll('.sdot');

  let score = 0;
  const SCORE_TARGET = 3;
  let gameOver = false;
  let gameRAF = null;

  // Ball state
  let ball = { x: 0, y: 0, vx: 0, vy: 0, active: false, r: 18 };
  let ballStart = { x: 0, y: 0 };
  // Hoop state
  let hoop = { x: 0, rimY: 0, innerHW: 0 };
  // Animation helpers
  let netWobble = 0;
  let flashFrames = 0;
  let mouseX = 0, mouseY = 0;
  let prevBallY = 0;

  const GRAVITY = 0.38;
  const SHOOT_SPEED = 17;
  const PASTELS_GAME = ['#FFB6C1', '#FF85A1', '#C9A8EB', '#FFE4A0', '#fff'];

  // ===== RESIZE =====
  function sizeGame() {
    GC.width = GC.offsetWidth;
    GC.height = GC.offsetHeight;
    hoop.x = GC.width / 2;
    hoop.rimY = GC.height * 0.26;
    hoop.innerHW = Math.min(44, GC.width * 0.07);
    ballStart.x = GC.width / 2;
    ballStart.y = GC.height * 0.76;
    resetBall();
  }
  window.addEventListener('resize', sizeGame);
  sizeGame();

  // ===== RESET BALL =====
  function resetBall() {
    ball.x = ballStart.x;
    ball.y = ballStart.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.active = false;
    prevBallY = ball.y;
  }

  // ===== DRAW BASKETBALL =====
  function drawBallCanvas(x, y, r) {
    // Shadow
    GX.save();
    GX.shadowColor = 'rgba(200,80,80,.25)';
    GX.shadowBlur = 12;
    // Main circle
    const g = GX.createRadialGradient(x - r * .3, y - r * .28, r * .1, x, y, r);
    g.addColorStop(0, '#FFAA60');
    g.addColorStop(0.7, '#FF7A20');
    g.addColorStop(1, '#CC5500');
    GX.beginPath(); GX.arc(x, y, r, 0, Math.PI * 2);
    GX.fillStyle = g; GX.fill();
    GX.restore();
    // Seams
    GX.strokeStyle = 'rgba(140,50,0,.5)'; GX.lineWidth = 1.4; GX.lineCap = 'round';
    GX.beginPath(); GX.moveTo(x, y - r); GX.quadraticCurveTo(x + r * .42, y, x, y + r); GX.stroke();
    GX.beginPath(); GX.moveTo(x, y - r); GX.quadraticCurveTo(x - r * .42, y, x, y + r); GX.stroke();
    GX.beginPath(); GX.moveTo(x - r, y); GX.arc(x, y, r, Math.PI, 0); GX.stroke();
    // Shine
    GX.beginPath(); GX.arc(x - r * .3, y - r * .3, r * .2, 0, Math.PI * 2);
    GX.fillStyle = 'rgba(255,255,255,.35)'; GX.fill();
  }

  // ===== DRAW HOOP =====
  function drawHoop(wobble) {
    const hx = hoop.x, hy = hoop.rimY, iHW = hoop.innerHW;
    const netH = iHW * 1.6;
    const rimR = 7;
    const sway = Math.sin(wobble * 0.4) * wobble * 2.5;

    // Backboard
    const bbW = iHW * 3.2, bbH = iHW * 1.8;
    GX.save();
    GX.shadowColor = 'rgba(180,120,180,.2)'; GX.shadowBlur = 8;
    GX.fillStyle = 'rgba(255,255,255,.75)';
    GX.strokeStyle = 'rgba(201,168,235,.6)'; GX.lineWidth = 2;
    roundRect(GX, hx - bbW / 2, hy - bbH - rimR - 2, bbW, bbH, 5);
    GX.fill(); GX.stroke();
    // Backboard inner box
    GX.strokeStyle = 'rgba(255,133,161,.4)'; GX.lineWidth = 1.5;
    roundRect(GX, hx - bbW * .28, hy - bbH - rimR - 2 + bbH * .2, bbW * .56, bbH * .55, 3);
    GX.stroke();
    GX.restore();

    // Net (drawn behind rim)
    GX.save();
    GX.translate(sway * 0.3, 0);
    const netLines = 9;
    GX.strokeStyle = 'rgba(255,210,220,.75)'; GX.lineWidth = 1.1;
    for (let i = 0; i <= netLines; i++) {
      const nx = hx - iHW + (i / netLines) * iHW * 2;
      const bx = hx + (nx - hx) * 0.4 + sway;
      GX.beginPath(); GX.moveTo(nx, hy); GX.lineTo(bx, hy + netH); GX.stroke();
    }
    // Net cross lines
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const nw = iHW * 2 * (1 - t * 0.55);
      const ny = hy + netH * t;
      GX.beginPath(); GX.moveTo(hx - nw / 2 + sway * t, ny); GX.lineTo(hx + nw / 2 + sway * t, ny); GX.stroke();
    }
    GX.restore();

    // Rim (two circles = left post + right post + connecting arc)
    GX.save();
    GX.shadowColor = 'rgba(255,120,120,.4)'; GX.shadowBlur = 6;
    const rimColor = '#FF7060';
    // Left rim post
    GX.beginPath(); GX.arc(hx - iHW, hy, rimR, 0, Math.PI * 2);
    GX.fillStyle = rimColor; GX.fill();
    // Right rim post
    GX.beginPath(); GX.arc(hx + iHW, hy, rimR, 0, Math.PI * 2);
    GX.fillStyle = rimColor; GX.fill();
    // Rim bar
    GX.beginPath(); GX.moveTo(hx - iHW, hy); GX.lineTo(hx + iHW, hy);
    GX.strokeStyle = rimColor; GX.lineWidth = rimR * 1.8; GX.lineCap = 'round'; GX.stroke();
    // Rim highlight
    GX.beginPath(); GX.moveTo(hx - iHW, hy - 2); GX.lineTo(hx + iHW, hy - 2);
    GX.strokeStyle = 'rgba(255,180,180,.55)'; GX.lineWidth = 2.5; GX.stroke();
    GX.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
  }

  // ===== DRAW AIM GUIDE =====
  function drawAimGuide(mx, my) {
    if (my >= ballStart.y - 20) return; // only aim upward
    const dx = mx - ballStart.x;
    const dy = my - ballStart.y;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    let px = ballStart.x, py = ballStart.y;
    let pvx = (dx / dist) * SHOOT_SPEED, pvy = (dy / dist) * SHOOT_SPEED;
    GX.save();
    GX.strokeStyle = 'rgba(255,133,161,.38)'; GX.lineWidth = 2.5;
    GX.setLineDash([7, 8]);
    GX.beginPath(); GX.moveTo(px, py);
    for (let t = 0; t < 45; t++) {
      pvy += GRAVITY; px += pvx; py += pvy;
      if (py > ballStart.y + 10) break;
      GX.lineTo(px, py);
    }
    GX.stroke(); GX.setLineDash([]); GX.restore();
    // Arrow tip at mouse
    GX.save();
    GX.fillStyle = 'rgba(255,133,161,.5)';
    GX.beginPath(); GX.arc(mx, my, 6, 0, Math.PI * 2); GX.fill();
    GX.restore();
  }

  // ===== DRAW COURT DECORATION =====
  function drawCourt() {
    const W = GC.width, H = GC.height;
    // Center circle suggestion
    GX.strokeStyle = 'rgba(255,182,193,.12)'; GX.lineWidth = 1.5;
    GX.beginPath(); GX.arc(W / 2, H * 0.78, W * 0.16, 0, Math.PI * 2); GX.stroke();
    // Floor lane lines
    GX.strokeStyle = 'rgba(201,168,235,.1)'; GX.lineWidth = 1.2;
    [W * 0.3, W * 0.7].forEach(x => {
      GX.beginPath(); GX.moveTo(x, H * 0.55); GX.lineTo(x, H); GX.stroke();
    });
    GX.beginPath(); GX.moveTo(W * 0.3, H * 0.55); GX.lineTo(W * 0.7, H * 0.55); GX.stroke();
    // Sparkle accents
    const sparkles = ['✨', '💕', '⭐', '🌸'];
    GX.font = '16px serif'; GX.globalAlpha = 0.18;
    sparkles.forEach((s, i) => {
      GX.fillText(s, W * 0.1 + i * W * 0.27, H * 0.62);
    });
    GX.globalAlpha = 1;
  }

  // ===== SCORE DETECTION =====
  function checkScore() {
    if (!ball.active) return;
    const hy = hoop.rimY;
    const hx = hoop.x;
    const innerHW = hoop.innerHW - ball.r * 0.6;
    // Ball must come DOWN through hoop (vy > 0) and cross rimY
    if (ball.vy > 0 && prevBallY <= hy && ball.y >= hy) {
      if (Math.abs(ball.x - hx) < innerHW) {
        onScore();
      }
    }
  }

  function onScore() {
    score++;
    netWobble = 14;
    flashFrames = 18;
    ball.active = false;
    // Update UI
    if (score <= SDL.length) {
      SDL[score - 1].classList.add('scored');
      SDL[score - 1].textContent = '🏀';
    }
    if (scoreCountEl) scoreCountEl.textContent = score;
    // Mini confetti at hoop position
    const rect = GC.getBoundingClientRect();
    if (typeof launchCf === 'function') launchCf(35, rect.left + hoop.x, rect.top + hoop.rimY);
    // Reset ball after delay
    if (score >= SCORE_TARGET) {
      setTimeout(onGameWon, 500);
    } else {
      setTimeout(resetBall, 900);
    }
  }

  // ===== GAME WON =====
  function onGameWon() {
    gameOver = true;
    // Fireworks
    if (typeof launchRocket === 'function') {
      for (let i = 0; i < 8; i++) {
        setTimeout(() => launchRocket(innerWidth * 0.1 + Math.random() * innerWidth * 0.8, innerHeight * 0.1 + Math.random() * innerHeight * 0.5), i * 200);
      }
    }
    if (typeof launchCf === 'function') launchCf(180);
    // Show jersey
    jerseyWrap.style.pointerEvents = 'auto';
    jerseyWrap.classList.add('show');
    const jc = document.querySelector('.j-container');
    requestAnimationFrame(() => { setTimeout(() => { jc.classList.add('drop'); setTimeout(() => jc.classList.add('swing'), 950); }, 80); });
    // Transition to main site after 3s
    setTimeout(unlockSite, 3200);
  }

  // ===== UNLOCK SITE =====
  function unlockSite() {
    // More fireworks
    if (typeof launchRocket === 'function') {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => launchRocket(innerWidth * 0.15 + Math.random() * innerWidth * 0.7, innerHeight * 0.15 + Math.random() * innerHeight * 0.4), i * 250);
      }
    }
    lockScreen.classList.add('fade-out');
    setTimeout(() => {
      lockScreen.style.display = 'none';
      if (typeof initMainSite === 'function') initMainSite();
    }, 1250);
    cancelAnimationFrame(gameRAF);
  }

  // ===== MAIN GAME LOOP =====
  function gameLoop() {
    if (gameOver) return;
    gameRAF = requestAnimationFrame(gameLoop);
    GX.clearRect(0, 0, GC.width, GC.height);

    // Court decoration
    drawCourt();

    // Flash on score
    if (flashFrames > 0) {
      flashFrames--;
      GX.save();
      GX.globalAlpha = (flashFrames / 18) * 0.25;
      GX.fillStyle = '#FFE4A0';
      GX.fillRect(0, 0, GC.width, GC.height);
      GX.restore();
    }

    // Decay wobble
    if (netWobble > 0) netWobble = Math.max(0, netWobble - 0.55);

    drawHoop(netWobble);

    // Draw aim guide when idle
    if (!ball.active && !gameOver) {
      drawBallCanvas(ballStart.x, ballStart.y, ball.r);
      drawAimGuide(mouseX, mouseY);
    } else if (ball.active) {
      // Physics update
      prevBallY = ball.y;
      ball.vy += GRAVITY;
      ball.x += ball.vx;
      ball.y += ball.vy;
      checkScore();
      // Out of bounds reset
      if (ball.y > GC.height + 60 || ball.y < -120 || ball.x < -100 || ball.x > GC.width + 100) {
        setTimeout(resetBall, 200);
        ball.active = false;
      }
      drawBallCanvas(ball.x, ball.y, ball.r);
    }
  }

  // ===== INPUT HANDLERS =====
  function handleShoot(cx, cy) {
    if (ball.active || gameOver) return;
    if (cy >= ballStart.y - 20) {
      // Show hint - wiggle aim indicator
      return;
    }
    const dx = cx - ballStart.x;
    const dy = cy - ballStart.y; // negative = shooting up
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    ball.x = ballStart.x; ball.y = ballStart.y;
    ball.vx = (dx / dist) * SHOOT_SPEED;
    ball.vy = (dy / dist) * SHOOT_SPEED;
    ball.active = true;
    prevBallY = ball.y;
  }

  GC.addEventListener('click', e => {
    const r = GC.getBoundingClientRect();
    handleShoot(e.clientX - r.left, e.clientY - r.top);
  });
  GC.addEventListener('touchend', e => {
    e.preventDefault();
    const r = GC.getBoundingClientRect();
    const t = e.changedTouches[0];
    handleShoot(t.clientX - r.left, t.clientY - r.top);
  }, { passive: false });
  GC.addEventListener('mousemove', e => {
    const r = GC.getBoundingClientRect();
    mouseX = e.clientX - r.left; mouseY = e.clientY - r.top;
  });
  GC.addEventListener('touchmove', e => {
    const r = GC.getBoundingClientRect();
    const t = e.touches[0];
    mouseX = t.clientX - r.left; mouseY = t.clientY - r.top;
  }, { passive: true });

  // ===== START =====
  gameLoop();

})();
