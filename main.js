// ===== CANVAS SETUP =====
const bgC = document.getElementById('bg-canvas'), bgX = bgC.getContext('2d');
const cfC = document.getElementById('cf-canvas'), cfX = cfC.getContext('2d');
const fwC = document.getElementById('fw-canvas'), fwX = fwC.getContext('2d');
const fcC = document.getElementById('sb-face'), fcX = fcC.getContext('2d');
const PASTELS = ['#FFB6C1', '#FFC8D4', '#C9A8EB', '#E8D5F5', '#FFE4A0', '#fff', '#FF85A1'];

function resize() { [bgC, cfC, fwC].forEach(c => { c.width = innerWidth; c.height = innerHeight; }); }
window.addEventListener('resize', resize); resize();

// ===== SCROLLBAR FACE =====
let scrollPct = 0;
function lerp(a, b, t) { return a + (b - a) * t; }
function cl(t) { return Math.max(0, Math.min(1, t)); }

function drawFace(p) {
  const W = 88, H = 88, cx = 44, cy = 46;
  fcX.clearRect(0, 0, W, H);
  const g = fcX.createRadialGradient(cx, cy, 12, cx, cy, 40);
  g.addColorStop(0, 'rgba(255,182,193,.4)'); g.addColorStop(1, 'rgba(255,182,193,0)');
  fcX.fillStyle = g; fcX.beginPath(); fcX.arc(cx, cy, 40, 0, Math.PI * 2); fcX.fill();
  const fW = lerp(24, 18, p), fH = lerp(29, 25, p);
  const eyeH = lerp(.5, 8, p), eyeW = lerp(5, 7, p), eyeSp = lerp(9, 11, p);
  const eyeY = cy - fH * .08;
  const mHW = lerp(5, 13, p), mC = lerp(3, 9, p), mY = cy + fH * .36;
  const ckR = lerp(9, 3, p), ckO = lerp(.45, .08, p);
  const browT = lerp(0, 2.2, cl((p - .06) / .94));
  const hairAmt = lerp(0, 20, p);
  const sR = Math.round(lerp(255, 248, p)), sG = Math.round(lerp(208, 194, p)), sB = Math.round(lerp(198, 180, p));
  const hc = '#C4956A';
  if (hairAmt > 1) {
    fcX.beginPath(); fcX.ellipse(cx, cy - fH * .42, fW * .9, Math.min(hairAmt * .9, 18), 0, Math.PI, 0);
    fcX.fillStyle = hc; fcX.fill();
    if (p > .4) {
      const sa = cl((p - .4) / .6), sLen = lerp(0, fH * 1.3, sa);
      [cx - fW * 1.15, cx + fW * 1.15].forEach((ox, i) => {
        const ix = i === 0 ? cx - fW * .55 : cx + fW * .55;
        fcX.beginPath(); fcX.moveTo(ox, cy - fH * .3);
        fcX.bezierCurveTo(ox, cy + fH * .25, ox * .98, cy + fH * .4 + sLen * .3, ix, cy + fH * .22 + sLen);
        fcX.bezierCurveTo(ix, cy + fH * .18, cx + (ix - cx) * .5, cy + fH * .28, cx, cy + fH * .15);
        fcX.fillStyle = hc; fcX.fill();
      });
    }
  }
  fcX.beginPath(); fcX.ellipse(cx, cy, fW, fH, 0, 0, Math.PI * 2);
  fcX.fillStyle = `rgb(${sR},${sG},${sB})`; fcX.fill();
  [cx - fW * .65, cx + fW * .65].forEach(x => {
    fcX.beginPath(); fcX.arc(x, cy + fH * .16, ckR, 0, Math.PI * 2);
    fcX.fillStyle = `rgba(255,140,160,${ckO})`; fcX.fill();
  });
  if (eyeH < 1.5) {
    fcX.strokeStyle = 'rgba(110,60,40,.6)'; fcX.lineWidth = 1.2;
    [cx - eyeSp, cx + eyeSp].forEach(ex => { fcX.beginPath(); fcX.arc(ex, eyeY, eyeW * .7, 0, Math.PI); fcX.stroke(); });
  } else {
    [cx - eyeSp, cx + eyeSp].forEach(ex => {
      fcX.beginPath(); fcX.ellipse(ex, eyeY, eyeW, eyeH, 0, 0, Math.PI * 2); fcX.fillStyle = 'white'; fcX.fill();
      const pr = eyeH * .65;
      fcX.beginPath(); fcX.arc(ex, eyeY, pr, 0, Math.PI * 2); fcX.fillStyle = '#3D1A00'; fcX.fill();
      fcX.beginPath(); fcX.arc(ex + pr * .3, eyeY - pr * .3, pr * .28, 0, Math.PI * 2); fcX.fillStyle = 'rgba(255,255,255,.75)'; fcX.fill();
    });
  }
  if (browT > .3) {
    fcX.strokeStyle = 'rgba(90,45,20,.7)'; fcX.lineWidth = browT; fcX.lineCap = 'round';
    const by = eyeY - eyeH - 2;
    [[cx - eyeSp - eyeW * .7, by + .5, cx - eyeSp + eyeW * .7, by - 1], [cx + eyeSp - eyeW * .7, by - 1, cx + eyeSp + eyeW * .7, by + .5]].forEach(([x1, y1, x2, y2]) => {
      fcX.beginPath(); fcX.moveTo(x1, y1); fcX.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 - 1, x2, y2); fcX.stroke();
    });
  }
  if (p > .2) {
    const no = lerp(0, .27, cl((p - .2) / .8)), ny = cy + fH * .17;
    fcX.strokeStyle = `rgba(170,90,90,${no})`; fcX.lineWidth = .9;
    [[-1], [1]].forEach(([sx]) => { fcX.beginPath(); fcX.moveTo(cx + sx * fW * .12, ny); fcX.quadraticCurveTo(cx + sx * fW * .15, ny + fH * .09, cx + sx * fW * .07, ny + fH * .1); fcX.stroke(); });
  }
  fcX.strokeStyle = '#E87070'; fcX.lineWidth = lerp(1, 2, p); fcX.lineCap = 'round'; fcX.beginPath();
  fcX.moveTo(cx - mHW, mY); fcX.quadraticCurveTo(cx, mY + mC, cx + mHW, mY); fcX.stroke();
  if (hairAmt > 3) { fcX.beginPath(); fcX.ellipse(cx, cy - fH * .42, fW * .9, Math.min(hairAmt * .6, 13), 0, Math.PI, 0); fcX.fillStyle = hc; fcX.fill(); }
}

function updSB() {
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollPct = max > 0 ? window.scrollY / max : 0;
  const trackH = document.getElementById('sb-line').offsetHeight || innerHeight - 52;
  const top = 26 + scrollPct * (trackH - 44);
  document.getElementById('sb-face').style.top = top + 'px';
  drawFace(scrollPct);
}
window.addEventListener('scroll', updSB, { passive: true });

// ===== PARALLAX BG =====
const BOKEH = Array.from({ length: 16 }, () => ({ x: Math.random() * 1400, y: Math.random() * 4000, r: Math.random() * 60 + 25, c: Math.random() > .5 ? 'rgba(255,182,193,.14)' : 'rgba(201,168,235,.11)' }));
const BALLS = Array.from({ length: 13 }, () => ({ x: Math.random() * 1400, y: Math.random() * 4000, s: Math.random() * 26 + 16 }));
const TEETH = Array.from({ length: 11 }, () => ({ x: Math.random() * 1400, y: Math.random() * 4000, s: Math.random() * 18 + 13 }));
const STARS = Array.from({ length: 28 }, () => ({ x: Math.random() * 1400, y: Math.random() * 4000, s: Math.random() * 7 + 4, t: Math.random() * Math.PI * 2 }));
let tick = 0;

function drawBall(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(255,152,172,.12)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.stroke();
  [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.bezierCurveTo(x + d * s * .5, y, x + d * s * .5, y, x, y + s); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(x - s, y); ctx.bezierCurveTo(x - s * .3, y - s * .65, x + s * .3, y - s * .65, x + s, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s, y); ctx.bezierCurveTo(x - s * .3, y + s * .65, x + s * .3, y + s * .65, x + s, y); ctx.stroke();
}
function drawTooth(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(175,140,215,.12)'; ctx.lineWidth = 1.2;
  const w = s * 1.3, h = s * 1.55;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.bezierCurveTo(x - w / 2, y - h * .55, x - w * .18, y - h * .55, x - w * .18, y - h * .33);
  ctx.bezierCurveTo(x - w * .18, y - h * .55, x, y - h * .68, x, y - h * .65);
  ctx.bezierCurveTo(x, y - h * .68, x + w * .18, y - h * .55, x + w * .18, y - h * .33);
  ctx.bezierCurveTo(x + w * .18, y - h * .55, x + w / 2, y - h * .55, x + w / 2, y);
  ctx.bezierCurveTo(x + w / 2, y + h * .55, x + w * .32, y + h * .5, x + w * .32, y + h * .5);
  ctx.lineTo(x - w * .32, y + h * .5); ctx.bezierCurveTo(x - w * .32, y + h * .5, x - w / 2, y + h * .55, x - w / 2, y);
  ctx.stroke();
}
function drawStar4(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,228,160,.2)'; ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 === 0 ? s : s * .42; i === 0 ? ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill();
}
function drawBg(sy) {
  bgX.clearRect(0, 0, bgC.width, bgC.height);
  const W = bgC.width, H = bgC.height;
  BOKEH.forEach(b => { const by = ((b.y - sy * .1) % H + H) % H; const g2 = bgX.createRadialGradient(b.x % W, by, 0, b.x % W, by, b.r); g2.addColorStop(0, b.c); g2.addColorStop(1, 'transparent'); bgX.fillStyle = g2; bgX.beginPath(); bgX.arc(b.x % W, by, b.r, 0, Math.PI * 2); bgX.fill(); });
  BALLS.forEach(b => { const by = ((b.y - sy * .25) % H + H) % H; drawBall(bgX, b.x % W, by, b.s); });
  TEETH.forEach(t => { const ty = ((t.y - sy * .35) % H + H) % H; drawTooth(bgX, t.x % W, ty, t.s); });
  STARS.forEach(s => { const sy2 = ((s.y - sy * .5) % H + H) % H; const tw = .65 + .35 * Math.sin(tick * .03 + s.t); bgX.globalAlpha = tw; drawStar4(bgX, s.x % W, sy2, s.s); bgX.globalAlpha = 1; });
  tick++;
}

// ===== CONFETTI =====
let cfPs = [];
class CP {
  constructor(x, y, burst) {
    this.x = x ?? Math.random() * innerWidth; this.y = y ?? -10;
    this.vx = (Math.random() - .5) * (burst ? 9 : 5); this.vy = Math.random() * (burst ? 7 : 4) + (burst ? -7 : 1.5);
    this.g = .13; this.r = Math.random() * 7 + 3; this.c = PASTELS[Math.floor(Math.random() * PASTELS.length)];
    this.rot = Math.random() * Math.PI * 2; this.rs = (Math.random() - .5) * .18;
    this.life = 1; this.decay = burst ? .017 : .005; this.sq = Math.random() > .5;
  }
  upd() { this.x += this.vx; this.vy += this.g; this.y += this.vy; this.rot += this.rs; this.life -= this.decay; if (this.y > innerHeight + 20) this.life = 0; }
  draw(ctx) { ctx.save(); ctx.globalAlpha = Math.max(0, this.life); ctx.translate(this.x, this.y); ctx.rotate(this.rot); ctx.fillStyle = this.c; if (this.sq) ctx.fillRect(-this.r / 2, -this.r / 4, this.r, this.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, this.r / 2, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
}
function launchCf(n = 220, x, y) { for (let i = 0; i < n; i++) cfPs.push(new CP(x, y, x !== undefined)); }

// ===== FIREWORKS =====
let rockets = [], fwPs = [];
class Rocket {
  constructor(tx, ty) { this.x = tx + (Math.random() - .5) * 80; this.y = innerHeight; this.tx = tx; this.ty = ty; this.vx = (this.tx - this.x) / 55; this.vy = (this.ty - this.y) / 55; this.trail = []; this.col = PASTELS[Math.floor(Math.random() * PASTELS.length)]; this.done = false; this.f = 0; }
  upd() { this.trail.push({ x: this.x, y: this.y }); if (this.trail.length > 10) this.trail.shift(); this.x += this.vx; this.y += this.vy; this.f++; if (this.f >= 55) { explode(this.x, this.y, this.col); this.done = true; } }
  draw(ctx) { this.trail.forEach((p, i) => { ctx.save(); ctx.globalAlpha = (i / this.trail.length) * .65; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fillStyle = this.col; ctx.fill(); ctx.restore(); }); ctx.save(); ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
}
class FP {
  constructor(x, y, c) { this.x = x; this.y = y; const a = Math.random() * Math.PI * 2, sp = Math.random() * 9 + 2; this.vx = Math.cos(a) * sp; this.vy = Math.sin(a) * sp; this.g = .09; this.c = c; this.op = 1; this.s = Math.random() * 3 + 1; }
  upd() { this.vx *= .97; this.vy = this.vy * .97 + this.g; this.x += this.vx; this.y += this.vy; this.op -= .019; }
  draw(ctx) { ctx.save(); ctx.globalAlpha = Math.max(0, this.op); ctx.beginPath(); ctx.arc(this.x, this.y, this.s, 0, Math.PI * 2); ctx.fillStyle = this.c; ctx.shadowColor = this.c; ctx.shadowBlur = 4; ctx.fill(); ctx.restore(); }
}
function explode(x, y, base) { const cs = [base, PASTELS[Math.floor(Math.random() * PASTELS.length)], '#fff', '#FFE4A0']; for (let i = 0; i < 100; i++) fwPs.push(new FP(x, y, cs[Math.floor(Math.random() * cs.length)])); }
function launchRocket(x, y) { rockets.push(new Rocket(x, y)); }

// ===== RAF LOOP =====
function loop() {
  requestAnimationFrame(loop);
  drawBg(window.scrollY);
  cfX.clearRect(0, 0, cfC.width, cfC.height); cfPs = cfPs.filter(p => p.life > 0); cfPs.forEach(p => { p.upd(); p.draw(cfX); });
  fwX.clearRect(0, 0, fwC.width, fwC.height); rockets = rockets.filter(r => !r.done); rockets.forEach(r => { r.upd(); r.draw(fwX); }); fwPs = fwPs.filter(p => p.op > 0); fwPs.forEach(p => { p.upd(); p.draw(fwX); });
}
loop();

// ===== TYPEWRITER =====
const TW = "Happy birthday to the best smile designer. May your teeth & life be shiny forever 🦷💖"
let twI = 0, twOn = false;
function startTW() {
  if (twOn) return; twOn = true;
  const el = document.getElementById('tw'), car = document.getElementById('caret');
  function next() { if (twI < TW.length) { el.textContent += TW[twI++]; setTimeout(next, 62); } else { car.style.display = 'none'; } }
  setTimeout(next, 500);
}

// ===== BALLOONS =====
const BC = ['#FFB6C1', '#C9A8EB', '#FFC8D4', '#E8D5F5', '#FF85A1'];
const bC = document.getElementById('bals');
function mkBal() {
  const b = document.createElement('div'); b.className = 'bal';
  const s = Math.random() * 28 + 42;
  b.style.cssText = `width:${s}px;height:${s * 1.27}px;left:${Math.random() * 92}%;background:radial-gradient(circle at 35% 35%,rgba(255,255,255,.55),${BC[Math.floor(Math.random() * BC.length)]});animation-duration:${Math.random() * 9 + 8}s;animation-delay:-${Math.random() * 12}s`;
  b.addEventListener('click', e => { e.stopPropagation(); b.classList.add('pop'); launchCf(18, e.clientX, e.clientY); setTimeout(() => b.remove(), 350); });
  bC.appendChild(b);
}
function startBalloons() {
  bC.style.display = 'block';
  for (let i = 0; i < 10; i++) mkBal();
  setInterval(() => { if (bC.children.length < 12) mkBal(); }, 2800);
}

// ===== CANDLES =====
const crow = document.getElementById('c-row');
let blown = false;
for (let i = 0; i < 21; i++) {
  const c = document.createElement('div'); c.className = 'candle';
  c.innerHTML = `<div class="cbody"><div class="fl" id="fl${i}" style="--fd:${(.75 + Math.random() * .7).toFixed(2)}s"></div><div class="smk" id="sm${i}"></div></div>`;
  crow.appendChild(c);
}
function blowCandles() {
  if (blown) return; blown = true;
  const btn = document.getElementById('blow-btn'); btn.disabled = true; btn.textContent = 'Wish made! ✨';
  for (let i = 0; i < 21; i++) {
    setTimeout(() => {
      document.getElementById(`fl${i}`).classList.add('out');
      const s = document.getElementById(`sm${i}`); s.classList.add('on'); setTimeout(() => s.classList.remove('on'), 1200);
      if (i === 20) setTimeout(() => {
        document.getElementById('wish-burst').classList.add('on');
        for (let k = 0; k < 6; k++) setTimeout(() => launchRocket(innerWidth * .2 + Math.random() * innerWidth * .6, innerHeight * .25 + Math.random() * innerHeight * .35), k * 270);
      }, 400);
    }, i * 115);
  }
}

// ===== HEARTS & ORBITS =====
const HT = ['💜', '💗', '🌸', '💕', '💖', '✨'];
const fhb = document.getElementById('fh-bg');
if (fhb) {
  for (let i = 0; i < 7; i++) {
    const h = document.createElement('div'); h.className = 'fh'; h.textContent = HT[i % HT.length];
    h.style.cssText = `left:${Math.random() * 82 + 5}%;top:${Math.random() * 72 + 10}%;--fd:${(3 + Math.random() * 3).toFixed(1)}s;animation-delay:${(Math.random() * 2).toFixed(1)}s`;
    fhb.appendChild(h);
  }
}
['✨', '⭐', '🌟', '💫', '💗', '🌸', '💕', '💖', '✨'].forEach((s, i) => {
  const o = document.createElement('div'); o.className = 'orb'; o.textContent = s;
  o.style.cssText = `--r:${128 + i * 28}px;--od:${6 + i * 2}s;animation-delay:${i * 1.5}s;font-size:${.85 + i * .11}rem`;
  const msgSec = document.getElementById('message');
  if (msgSec) msgSec.appendChild(o);
});

// ===== GALLERY =====
const GD = [
  { e: 'assets/Niki 4.jpeg', c: 'Every moment shines brighter 💕' },
  { e: 'assets/niki miru.jpeg', c: 'Smiles that fill the room' },
  { e: 'assets/niki fw.jpeg', c: 'The best celebrations ever' },
  { e: 'assets/niki ef.jpeg', c: 'Always together, always vibes' },
  { e: 'assets/niki cycle.jpeg', c: 'You make everything magical ✨' },
  { e: 'assets/niki kawai.jpeg', c: 'Happy Birthday, forever young 🎈' }
];
const GROTS = [-3, 1.5, -2, 2.5, -1, 3];
const gt = document.getElementById('g-track'), gdots = document.getElementById('gdots');
let gSlide = 0, gTmr;
GD.forEach((it, i) => {
  const c = document.createElement('div'); c.className = 'polaroid'; c.style.setProperty('--r', GROTS[i] + 'deg');
  c.innerHTML = `<div class="p-img">  <img src="${it.e}" alt="memory" class="p-photo"> <span class="p-lbl">A memory with Nikitha 💕</span></div><p class="p-cap">${it.c}</p>`;
  gt.appendChild(c);
  const d = document.createElement('div'); d.className = 'gdot' + (i === 0 ? ' a' : ''); d.onclick = () => gTo(i); gdots.appendChild(d);
});
function gCW() { return gt.children[0] ? gt.children[0].offsetWidth + 24 : 264; }
function gTo(i) { gSlide = i; gt.style.transform = `translateX(-${i * gCW()}px)`; document.querySelectorAll('.gdot').forEach((d, j) => d.classList.toggle('a', j === i)); }
function gNext() { gTo((gSlide + 1) % GD.length); resetGT(); }
function gPrev() { gTo((gSlide - 1 + GD.length) % GD.length); resetGT(); }
function resetGT() { clearInterval(gTmr); gTmr = setInterval(gNext, 3600); }
resetGT();

// ===== STARFIELD =====
const sfEl = document.getElementById('sf');
if (sfEl) {
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('div'); s.className = 'sfd';
    const sz = Math.random() * 3 + .5;
    s.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;--fd:${(2 + Math.random() * 4).toFixed(1)}s;animation-delay:${(Math.random() * 4).toFixed(1)}s`;
    sfEl.appendChild(s);
  }
}

// ===== SEND LOVE =====
function sendLove() {
  for (let i = 0; i < 10; i++) setTimeout(() => launchRocket(innerWidth * .1 + Math.random() * innerWidth * .8, innerHeight * .1 + Math.random() * innerHeight * .5), i * 160);
  launchCf(120);
}

// ===== GLOBAL CLICK =====
document.addEventListener('click', e => {
  if (e.target.closest('button,.bal,#lock-screen')) return;
  launchCf(13, e.clientX, e.clientY); launchRocket(e.clientX, e.clientY);
});

// ===== INIT (called by game.js after unlock) =====
function initMainSite() {
  const mw = document.getElementById('main-wrap');
  mw.classList.add('show');
  document.getElementById('sb').style.display = 'block';
  document.getElementById('bals').style.display = 'block';
  startBalloons();
  startTW();
  drawFace(0); updSB();
  setTimeout(() => launchCf(280), 200);
  for (let i = 0; i < 5; i++) setTimeout(() => launchRocket(innerWidth * .15 + Math.random() * innerWidth * .7, innerHeight * .2 + Math.random() * innerHeight * .4), i * 300);
}
