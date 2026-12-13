// 31st: THE FINAL BATTLE — Team Baahubali vs Team KGF
// Every frame is a pure function of time t (seconds), so the render is deterministic.
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ---------------------------------------------------------------- content
const BAAHU = [
  ['SRINI', 'THE STRATEGIST', 'Makes a 10-step battle plan for a 2-minute game.'],
  ['RAGHU', 'THE RULEBOOK', 'Finds a rule nobody knew existed. Mid-game.'],
  ['SARITHA', 'THE SILENT ASSASSIN', 'Says nothing. Wins everything.'],
  ['CHANDANA', 'THE LIE DETECTOR', 'Knows who is bluffing before they do.'],
  ['DAANYA', 'THE SPEED DEMON', 'Answers before the question is even finished.'],
  ['CHABBU', 'THE SECRET WEAPON', "Classified. Even Team Baahubali doesn't know."],
  ['ABHINAV', 'THE CHARADES KING', 'Can act out an entire movie with one eyebrow.'],
];
const KGF = [
  ['YUVRAJ', 'THE COMMANDER', 'Shouts "TEAM HUDDLE!" every four minutes.'],
  ['SATHISH', 'THE APPEALS COURT', 'Every lost point is "under review".'],
  ['VANDANA', 'THE SCOREKEEPER', 'Somehow the maths always favours KGF.'],
  ['JAYESH', 'THE HYPE MACHINE', 'Celebrates before the answer is even checked.'],
  ['POORNI', 'THE MASTERMIND', 'Sees the winning move three turns ahead.'],
  ['AASHI', 'THE WILDCARD', 'Nobody knows what happens next. Not even Aashi.'],
  ['PRANAV', 'THE FASTEST FINGER', 'Buzzer reflexes of a trained ninja.'],
  ['MEGHANA', 'THE SNIPER', 'One guess. One hit. Every single time.'],
];

// ---------------------------------------------------------------- timeline
const BEAT = 0.6; // 100 BPM: every big hit lands on the music's beat grid
const T = {
  intro: 0, games: 4.5, score: 9, baahu: 14.1, kgf: 18.9, meet: 21.9,
  cards: 23.85, CARD: 2.4, talk: 59.85, vs: 65.85, invite: 72.0, outro: 81.6, finale: 85.2, end: 90,
};
const DUR = T.end;
const kgfCards = T.cards + BAAHU.length * T.CARD; // 40.65

// Cues drive both screen shake / flashes and the sound effects (exported to the audio builder).
const CUES = [];
const cue = (t, type) => CUES.push({ t: +t.toFixed(3), type });
cue(2.4, 'whoosh'); cue(2.4, 'boom');
[4.8, 6.0, 7.2, 8.4].forEach(t => cue(t, 'hit'));
cue(9.6, 'whoosh'); cue(9.6, 'boom'); cue(12.0, 'boom');
cue(14.4, 'whoosh'); cue(14.4, 'boom'); cue(15.6, 'hit');
cue(19.2, 'whoosh'); cue(19.2, 'boom'); cue(20.4, 'hit');
cue(22.8, 'whoosh'); cue(22.8, 'boom');
for (let i = 0; i < BAAHU.length + KGF.length; i++) {
  const t0 = T.cards + i * T.CARD;
  cue(t0, 'swish'); cue(t0 + 0.15, 'hit');
}
cue(60.0, 'hit'); cue(63.0, 'hit');
cue(66.0, 'whoosh'); cue(66.0, 'boom'); cue(68.4, 'hit'); cue(69.6, 'hit');
cue(72.6, 'whoosh'); cue(72.6, 'boom'); cue(73.2, 'hit');
cue(74.4, 'hit'); cue(75.6, 'hit'); cue(76.8, 'hit'); cue(78.0, 'boom');
cue(82.2, 'boom'); cue(84.0, 'hit'); cue(84.05, 'boing');
cue(85.8, 'whoosh'); cue(85.8, 'boom');
const FIREWORKS = [
  [85.8, 300, 520, '255,200,80'], [86.4, 800, 420, '255,90,60'], [87.0, 540, 300, '255,240,180'],
  [87.6, 220, 1450, '255,160,40'], [88.2, 860, 1380, '255,215,120'], [88.8, 540, 1600, '255,110,70'],
  [89.1, 380, 360, '255,230,150'],
];
FIREWORKS.forEach(f => cue(f[0], 'firework'));
CUES.sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- helpers
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eOut = x => 1 - Math.pow(1 - x, 3);
const eBack = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

function setFont(size, font, weight) { ctx.font = `${weight || ''} ${size}px ${font}`.trim(); }
function fit(txt, size, font, weight, maxW) {
  setFont(size, font, weight);
  const w = ctx.measureText(txt).width;
  if (w > maxW) { size = size * maxW / w; setFont(size, font, weight); }
  return size;
}

// Gold metallic text with dark outline + glow.
function gold(txt, x, y, size, o = {}) {
  const font = o.font || 'Anton';
  ctx.save();
  ctx.letterSpacing = (o.ls || 0) + 'px';
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  size = fit(txt, size, font, o.weight, o.maxW || 980);
  ctx.globalAlpha = o.alpha ?? 1;
  const g = ctx.createLinearGradient(0, y - size * 0.5, 0, y + size * 0.5);
  const pal = o.pal || ['#fffbe0', '#ffd75e', '#c9891a', '#ffe9a0', '#a8650c'];
  pal.forEach((c, i) => g.addColorStop(i / (pal.length - 1), c));
  ctx.lineJoin = 'round';
  ctx.shadowColor = o.glow || 'rgba(255,160,30,0.75)';
  ctx.shadowBlur = o.blur ?? 40;
  ctx.lineWidth = size * 0.07;
  ctx.strokeStyle = 'rgba(30,10,0,0.95)';
  ctx.strokeText(txt, x, y);
  ctx.shadowBlur = 0;
  ctx.fillStyle = g;
  ctx.fillText(txt, x, y);
  ctx.restore();
}

function text(txt, x, y, size, o = {}) {
  const font = o.font || 'Oswald';
  ctx.save();
  ctx.letterSpacing = (o.ls || 0) + 'px';
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  fit(txt, size, font, o.weight || 500, o.maxW || 980);
  ctx.globalAlpha = o.alpha ?? 1;
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; }
  ctx.fillStyle = o.color || '#f5ead2';
  ctx.fillText(txt, x, y);
  ctx.restore();
}

function wrapLines(txt, size, font, weight, maxW) {
  setFont(size, font, weight);
  const words = txt.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Text that slams in from large scale.
function slam(txt, y, size, t0, t, o = {}) {
  if (t < t0) return;
  const p = prog(t, t0, t0 + 0.26);
  const s = lerp(o.from || 2.4, 1, eOut(p));
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(s, s);
  gold(txt, 0, 0, size, { ...o, alpha: (o.alpha ?? 1) * clamp(p * 2.5) });
  ctx.restore();
}

// Fade + rise in.
function rise(t, t0, fn, dur = 0.45, dist = 40) {
  if (t < t0) return;
  const p = eOut(prog(t, t0, t0 + dur));
  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(0, dist * (1 - p));
  fn();
  ctx.restore();
}

// ---------------------------------------------------------------- backgrounds & fx
function embers(t, n, rgb, seed = 0, spMul = 1, area = [0, W]) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const k = i + seed * 1000;
    const spd = (70 + hash(k * 3.1) * 240) * spMul;
    const y = H + 60 - ((t * spd + hash(k * 7.3) * (H + 200) * 3) % (H + 200));
    const x = area[0] + hash(k * 1.7) * (area[1] - area[0]) + Math.sin(t * (0.6 + hash(k) * 1.2) + k) * 40;
    const r = 1.5 + hash(k * 11.9) * 4;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * (2 + hash(k * 5) * 4) + k));
    ctx.fillStyle = `rgba(${rgb},${a * 0.18})`;
    ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(${rgb},${a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function bgDark(t, tint = '120,50,10') {
  ctx.fillStyle = '#060403'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, 1150);
  g.addColorStop(0, `rgba(${tint},0.45)`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // drifting smoke
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = (hash(i * 9) * W + t * (15 + i * 6)) % (W + 600) - 300;
    const y = H * (0.2 + hash(i * 4) * 0.7) + Math.sin(t * 0.3 + i) * 60;
    const r = 380 + hash(i * 2) * 300;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
    sg.addColorStop(0, 'rgba(90,70,55,0.07)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

function fort(baseY, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, baseY + 60);
  const towers = [[60, 80, 60], [250, 130, 80], [470, 190, 100], [700, 140, 80], [930, 90, 60]];
  let x = 0;
  for (const [cx, h, w] of towers) {
    // wall with crenellations up to tower
    while (x < cx - w / 2) {
      ctx.lineTo(x, baseY); ctx.lineTo(x + 20, baseY); ctx.lineTo(x + 20, baseY + 24); ctx.lineTo(x + 40, baseY + 24);
      x += 40;
    }
    ctx.lineTo(cx - w / 2, baseY - h);
    ctx.lineTo(cx, baseY - h - w * 0.9);
    ctx.lineTo(cx + w / 2, baseY - h);
    ctx.lineTo(cx + w / 2, baseY);
    x = cx + w / 2;
  }
  while (x < W) { ctx.lineTo(x, baseY); ctx.lineTo(x + 20, baseY); ctx.lineTo(x + 20, baseY + 24); ctx.lineTo(x + 40, baseY + 24); x += 40; }
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
}

function bgBaahu(t) {
  const sy = H * 0.9;
  const g = ctx.createRadialGradient(W / 2, sy, 40, W / 2, sy, 1700);
  g.addColorStop(0, '#ffd47a'); g.addColorStop(0.12, '#f28b26'); g.addColorStop(0.38, '#9b2812');
  g.addColorStop(0.7, '#3d0907'); g.addColorStop(1, '#140202');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, sy); ctx.rotate(t * 0.04);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 20; i++) {
    ctx.rotate(Math.PI * 2 / 20);
    ctx.fillStyle = 'rgba(255,200,120,0.045)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -2400); ctx.lineTo(90, -2400); ctx.fill();
  }
  ctx.restore();
  embers(t, 45, '255,170,70', 1, 0.8);
  fort(1745, '#1a0403');
}

function bgKGF(t) {
  ctx.fillStyle = '#060504'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 1.02, 0, W / 2, H * 1.02, 1500);
  g.addColorStop(0, 'rgba(230,160,40,0.6)'); g.addColorStop(0.35, 'rgba(120,70,10,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  bgDarkSmoke(t);
  // gold veins
  ctx.save(); ctx.strokeStyle = 'rgba(212,160,40,0.12)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    let x = hash(i * 3) * W, y = 0;
    ctx.moveTo(x, y);
    while (y < H) { y += 120; x += (hash(i * 50 + y) - 0.5) * 160; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
  // sparks (fast, streaky)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    const spd = 300 + hash(i * 2.3) * 500;
    const y = H + 40 - ((t * spd + hash(i * 5.1) * 5000) % (H + 100));
    const x = hash(i * 8.7) * W + Math.sin(t * 2 + i) * 20;
    ctx.strokeStyle = `rgba(255,${190 + (i % 50)},90,${0.4 + hash(i) * 0.6})`;
    ctx.lineWidth = 2 + hash(i * 3) * 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.sin(t * 2 + i) * 4, y + 18 + spd * 0.04); ctx.stroke();
  }
  ctx.restore();
  // rocky ground
  ctx.fillStyle = '#0c0907';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 1760 - hash(x * 0.37) * 90);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}
function bgDarkSmoke(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = (hash(i * 9) * W - t * (12 + i * 5) + 5000) % (W + 600) - 300;
    const y = H * (0.15 + hash(i * 4) * 0.75);
    const r = 400 + hash(i * 2) * 300;
    const sg = ctx.createRadialGradient(x, y, 0, x, y, r);
    sg.addColorStop(0, 'rgba(110,90,60,0.08)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- emblems
function shield(s, fillTop, fillBot) {
  ctx.beginPath();
  ctx.moveTo(-s, -s * 1.05);
  ctx.quadraticCurveTo(0, -s * 1.3, s, -s * 1.05);
  ctx.lineTo(s, s * 0.15);
  ctx.quadraticCurveTo(s * 0.92, s * 0.95, 0, s * 1.4);
  ctx.quadraticCurveTo(-s * 0.92, s * 0.95, -s, s * 0.15);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -s, 0, s * 1.4);
  g.addColorStop(0, fillTop); g.addColorStop(1, fillBot);
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(255,170,40,0.6)'; ctx.shadowBlur = 60;
  ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = s * 0.08; ctx.strokeStyle = goldGrad(-s * 1.3, s * 1.4); ctx.stroke();
}
function goldGrad(y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#e0a530'); g.addColorStop(0.7, '#ffe08a'); g.addColorStop(1, '#9a5a0a');
  return g;
}
function sword(len) {
  ctx.fillStyle = goldGrad(-len / 2, len / 2);
  ctx.beginPath(); // blade
  ctx.moveTo(0, -len / 2); ctx.lineTo(16, -len / 2 + 50); ctx.lineTo(14, len * 0.22); ctx.lineTo(-14, len * 0.22); ctx.lineTo(-16, -len / 2 + 50);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-60, len * 0.22, 120, 18); // guard
  ctx.fillStyle = '#5a2a0a'; ctx.fillRect(-10, len * 0.22 + 18, 20, len * 0.2); // grip
  ctx.fillStyle = goldGrad(0, len); ctx.beginPath(); ctx.arc(0, len * 0.44 + 26, 18, 0, 7); ctx.fill();
}
function pickaxe(len) {
  ctx.fillStyle = '#7a4516'; ctx.fillRect(-14, -len / 2 + 10, 28, len);
  ctx.strokeStyle = goldGrad(-len / 2 - 80, -len / 2 + 60);
  ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-len * 0.3, -len * 0.36); ctx.quadraticCurveTo(0, -len * 0.56, len * 0.3, -len * 0.36); ctx.stroke();
  ctx.lineCap = 'butt';
}
function crest(kind, x, y, s, t, t0) {
  if (t < t0) return;
  const p = prog(t, t0, t0 + 0.45);
  const sc = eBack(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(p * 3);
  if (kind === 'baahu') shield(s, '#8e1d0e', '#2a0503'); else shield(s, '#2a2520', '#050403');
  for (const r of [-0.62, 0.62]) {
    ctx.save(); ctx.rotate(r);
    kind === 'baahu' ? sword(s * 1.9) : pickaxe(s * 1.7);
    ctx.restore();
  }
  ctx.restore();
}

function medallion(letter, x, y, r, t, t0, accent) {
  if (t < t0) return;
  const p = prog(t, t0, t0 + 0.4);
  ctx.save(); ctx.translate(x, y); ctx.scale(eBack(p), eBack(p)); ctx.globalAlpha *= clamp(p * 3);
  const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r);
  g.addColorStop(0, accent[0]); g.addColorStop(1, accent[1]);
  ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,170,40,0.7)'; ctx.shadowBlur = 70;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 14; ctx.strokeStyle = goldGrad(-r, r); ctx.stroke();
  ctx.save(); ctx.rotate(t * 0.6);
  ctx.fillStyle = goldGrad(-r, r);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI * 2 / 24);
    ctx.beginPath(); ctx.moveTo(-8, -r - 10); ctx.lineTo(0, -r - 34); ctx.lineTo(8, -r - 10); ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,220,140,0.6)';
  ctx.beginPath(); ctx.arc(0, 0, r - 26, 0, 7); ctx.stroke();
  gold(letter, 0, 8, r * 1.15, { font: 'Cinzel', weight: 900, blur: 20 });
  ctx.restore();
}

function divider(y, w, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha;
  const g = ctx.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
  g.addColorStop(0, 'rgba(255,210,110,0)'); g.addColorStop(0.5, 'rgba(255,215,120,1)'); g.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = g; ctx.fillRect(W / 2 - w / 2, y - 2, w, 4);
  ctx.translate(W / 2, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#ffd770'; ctx.fillRect(-10, -10, 20, 20);
  ctx.restore();
}

// ---------------------------------------------------------------- scenes
function sIntro(t) {
  bgDark(t);
  embers(t, 50, '255,140,40');
  const a = prog(t, 0.3, 1.1) * (1 - prog(t, 2.0, 2.35));
  text('OVER A LONG TIME...', W / 2, H / 2, 74, { font: 'Cinzel', weight: 900, ls: 8, alpha: a, color: '#e9d8b4' });
  slam('TWO KINGDOMS', H / 2 - 90, 170, 2.4, t);
  rise(t, 2.85, () => text('HAVE CLASHED.', W / 2, H / 2 + 80, 90, { font: 'Cinzel', weight: 900, ls: 10, color: '#f2e2bd' }));
}

function sGames(t) {
  bgDark(t);
  embers(t, 50, '255,140,40');
  const lines = [['OVER CHARADES.', 4.8], ['OVER PICTIONARY.', 6.0], ['OVER BOARD GAMES.', 7.2]];
  lines.forEach(([s, t0], i) => slam(s, 640 + i * 210, 130, t0, t, { from: 1.8 }));
  rise(t, 8.4, () => {
    text('AND OVER WHO ATE', W / 2, 1310, 70, { font: 'Oswald', weight: 700, ls: 4 });
    gold('THE LAST SAMOSA.', W / 2, 1420, 120, { pal: ['#fff0d0', '#ff9b4a', '#c2410c', '#ffb36b', '#7c2d12'], glow: 'rgba(255,90,20,0.8)' });
  }, 0.3);
}

function sScore(t) {
  bgDark(t, '90,30,10');
  embers(t, 30, '255,140,40', 2);
  slam('THE SCORE?', 470, 170, 9.6, t);
  if (t > 9.8) {
    // flickering scoreboard
    ctx.save();
    const by = 760;
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.strokeStyle = '#d9a63a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(110, by - 120, 860, 240, 30); ctx.fill(); ctx.stroke();
    const f = Math.floor(t * 14);
    const settled = t > 12;
    const a = settled ? '??' : String(Math.floor(hash(f) * 99)).padStart(2, '0');
    const b = settled ? '??' : String(Math.floor(hash(f + 0.5) * 99)).padStart(2, '0');
    text('BAAHUBALI', 300, by - 55, 46, { weight: 700, ls: 4, color: '#ffb070' });
    text('KGF', 780, by - 55, 46, { weight: 700, ls: 4, color: '#ffd770' });
    gold(a, 300, by + 40, 120); gold(b, 780, by + 40, 120);
    text('-', W / 2, by + 30, 100, { font: 'Anton' });
    ctx.restore();
  }
  rise(t, 10.8, () => text('BOTH TEAMS SAY THEY WON.', W / 2, 1090, 76, { weight: 700, ls: 3 }));
  slam('BOTH TEAMS', 1300, 130, 12.0, t, { pal: ['#fff0d0', '#ff7a45', '#b91c1c', '#ff9a6b', '#6b0f0f'], glow: 'rgba(255,60,20,0.8)' });
  slam('ARE LYING.', 1450, 150, 12.0, t, { pal: ['#fff0d0', '#ff7a45', '#b91c1c', '#ff9a6b', '#6b0f0f'], glow: 'rgba(255,60,20,0.8)' });
}

function sTeamReveal(t, kind) {
  const t0 = kind === 'baahu' ? T.baahu : T.kgf;
  kind === 'baahu' ? bgBaahu(t) : bgKGF(t);
  crest(kind, W / 2, 640, 210, t, t0 + 0.3);
  rise(t, t0 + 0.9, () => text(kind === 'baahu' ? 'FROM THE MIGHTY KINGDOM OF' : 'FROM THE GOLD MINES RISES',
    W / 2, 1060, 54, { font: 'Cinzel', weight: 900, ls: 6, color: '#f6e7c4' }));
  slam(kind === 'baahu' ? 'TEAM BAAHUBALI' : 'TEAM K.G.F', 1230, 190, t0 + 1.5, t);
  rise(t, t0 + 2.1, () => text(kind === 'baahu' ? 'STRENGTH.  HONOUR.  SNACKS.' : 'GOLD.  GRIT.  ZERO CHILL.',
    W / 2, 1400, 62, { weight: 700, ls: 8, color: '#ffe6b0' }));
}

function sMeet(t) {
  bgDark(t, '140,70,10');
  embers(t, 70, '255,180,70', 3, 1.4);
  rise(t, 22.5, () => text('NOW... MEET THE', W / 2, 800, 78, { font: 'Cinzel', weight: 900, ls: 10 }), 0.3);
  slam('WARRIORS', 990, 250, 22.8, t);
}

function sCard(t, team, i) {
  const list = team === 'baahu' ? BAAHU : KGF;
  const t0 = (team === 'baahu' ? T.cards : kgfCards) + i * T.CARD;
  const [name, title, power] = list[i];
  const lt = t - t0;
  team === 'baahu' ? bgBaahu(t) : bgKGF(t);
  // slow push-in on the whole card
  ctx.save();
  const z = 1 + lt * 0.015;
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const teamName = team === 'baahu' ? 'TEAM BAAHUBALI' : 'TEAM K.G.F';
  const accentCol = team === 'baahu' ? '#ffb27a' : '#ffd770';
  rise(t, t0, () => {
    text(teamName, W / 2, 230, 50, { font: 'Cinzel', weight: 900, ls: 12, color: accentCol });
    text(`WARRIOR ${i + 1} OF ${list.length}`, W / 2, 300, 34, { weight: 500, ls: 8, color: 'rgba(255,240,215,0.75)' });
  }, 0.3, 20);
  medallion(name[0], W / 2, 560, 175, t, t0 + 0.02,
    team === 'baahu' ? ['#c8351a', '#3a0604'] : ['#3a332a', '#0a0806']);
  slam(name, 895, 215, t0 + 0.15, t, { from: 2.1 });
  rise(t, t0 + 0.45, () => text(title, W / 2, 1050, 66, { font: 'Cinzel', weight: 900, ls: 5, color: '#fff1cf' }), 0.35);
  divider(1135, 560 * eOut(prog(t, t0 + 0.55, t0 + 0.9)), prog(t, t0 + 0.55, t0 + 0.7));
  rise(t, t0 + 0.7, () => {
    text('SPECIAL POWER', W / 2, 1205, 36, { weight: 700, ls: 10, color: accentCol });
    const lines = wrapLines(power, 60, 'Oswald', 500, 900);
    lines.forEach((ln, k) => text(ln, W / 2, 1285 + k * 78, 60, { weight: 500 }));
  }, 0.4);
  ctx.restore();
}

function quoteScene(t, team, t0, line1, quote) {
  team === 'baahu' ? bgBaahu(t) : bgKGF(t);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
  rise(t, t0, () => {
    text(team === 'baahu' ? 'TEAM BAAHUBALI' : 'TEAM K.G.F', W / 2, 520, 64, { font: 'Cinzel', weight: 900, ls: 10, color: team === 'baahu' ? '#ffb27a' : '#ffd770' });
    text(line1, W / 2, 600, 40, { weight: 500, ls: 6, color: 'rgba(255,240,215,0.8)' });
  }, 0.3);
  if (t > t0 + 0.1) gold('“', W / 2, 790, 260, { font: 'Cinzel', weight: 900, alpha: prog(t, t0 + 0.1, t0 + 0.3) });
  const lines = quote.split('|');
  const total = lines.join(' ').length;
  const shown = Math.floor(total * prog(t, t0 + 0.3, t0 + 1.5));
  let used = 0;
  lines.forEach((ln, k) => {
    const n = clamp(shown - used, 0, ln.length); used += ln.length + 1;
    if (n > 0) gold(ln.slice(0, n), W / 2, 930 + k * 135, 112, { align: 'center', maxW: 2000 });
  });
}

function sTalk(t) {
  if (t < 62.85) quoteScene(t, 'baahu', 59.9, 'HAS A MESSAGE FOR TEAM KGF:', 'MINE ALL THE GOLD|YOU WANT.|THE TROPHY|STAYS WITH US.');
  else quoteScene(t, 'kgf', 62.9, 'REPLIES:', "BRING SNACKS.|YOU'LL NEED|COMFORT FOOD.");
}

function sVS(t) {
  const t0 = T.vs;
  const xTop = W * 0.64, xBot = W * 0.36;
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(xTop, 0); ctx.lineTo(xBot, H); ctx.lineTo(0, H); ctx.clip(); bgBaahu(t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(xBot, H); ctx.clip(); bgKGF(t); ctx.restore();
  // glowing split
  ctx.save(); ctx.strokeStyle = '#ffe39a'; ctx.lineWidth = 8; ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 50;
  const sp = eOut(prog(t, t0, t0 + 0.4));
  ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(lerp(xTop, xBot, sp), H * sp); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H);
  rise(t, t0 + 0.1, () => gold('BAAHUBALI', 270, 230, 92, { maxW: 430 }), 0.3);
  rise(t, t0 + 0.1, () => gold('K.G.F', 810, 230, 110, { maxW: 430 }), 0.3);
  BAAHU.forEach(([n], k) => rise(t, t0 + 0.35 + k * 0.12, () => text(n, 270, 380 + k * 92, 56, { weight: 700, ls: 3, maxW: 400 }), 0.3, 0));
  KGF.forEach(([n], k) => rise(t, t0 + 0.35 + k * 0.12, () => text(n, 810, 380 + k * 92, 56, { weight: 700, ls: 3, maxW: 400 }), 0.3, 0));
  // VS badge
  if (t > t0 + 0.15) {
    const p = prog(t, t0 + 0.15, t0 + 0.5);
    ctx.save(); ctx.translate(W / 2, 1180); ctx.scale(eBack(p), eBack(p)); ctx.rotate((1 - p) * -0.6);
    ctx.fillStyle = '#120806'; ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 60;
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 12; ctx.strokeStyle = goldGrad(-130, 130); ctx.stroke();
    gold('VS', 0, 6, 150);
    ctx.restore();
  }
  if (t > 68.2) {
    ctx.fillStyle = `rgba(0,0,0,${0.7 * prog(t, 68.2, 68.5)})`; ctx.fillRect(0, 1400, W, 290);
  }
  rise(t, 68.4, () => text('KGF:  "WE HAVE MORE WARRIORS."', W / 2, 1480, 58, { weight: 700, ls: 2, color: '#ffd770' }), 0.3);
  rise(t, 69.6, () => text('BAAHUBALI:  "WE ONLY NEED SEVEN."', W / 2, 1600, 58, { weight: 700, ls: 2, color: '#ffb27a' }), 0.3);
}

function pin(x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = goldGrad(-s, s);
  ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.55, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(0, s * 0.75); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a0b04'; ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.22, 0, 7); ctx.fill();
  ctx.restore();
}

function infoBox(x, y, w, h, label, value, t, t0) {
  rise(t, t0, () => {
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,4,0.75)'; ctx.strokeStyle = '#d9a63a'; ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255,160,30,0.4)'; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 22); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.restore();
    text(label, x, y - 52, 34, { weight: 700, ls: 6, color: '#ffcf80', maxW: w - 40 });
    gold(value, x, y + 30, 100, { maxW: w - 50 });
  }, 0.35);
}

function sInvite(t) {
  bgDark(t, '130,60,10');
  const lg = ctx.createRadialGradient(0, H * 0.5, 0, 0, H * 0.5, 900);
  lg.addColorStop(0, 'rgba(200,60,20,0.35)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W, H * 0.5, 0, W, H * 0.5, 900);
  rg.addColorStop(0, 'rgba(220,160,30,0.3)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  embers(t, 60, '255,190,80', 4, 0.7);
  rise(t, 72.1, () => text('YOU ARE SUMMONED TO', W / 2, 300, 56, { font: 'Cinzel', weight: 900, ls: 8 }), 0.35);
  slam('31st: THE FINAL', 440, 140, 72.6, t);
  slam('BATTLE', 620, 230, 73.2, t);
  divider(770, 620 * eOut(prog(t, 73.4, 73.9)), prog(t, 73.4, 73.6));
  rise(t, 74.4, () => gold('31 DECEMBER 2026', W / 2, 880, 92, { font: 'Cinzel', weight: 900, ls: 4 }), 0.35);
  infoBox(290, 1090, 430, 210, 'WARRIORS ARRIVE', '5 PM', t, 75.6);
  infoBox(790, 1090, 430, 210, 'BATTLE BEGINS', '6 PM SHARP', t, 76.8);
  rise(t, 78.0, () => {
    text('THE BATTLEFIELD', W / 2, 1300, 40, { weight: 700, ls: 10, color: '#ffcf80' });
    pin(W / 2, 1400, 60);
    gold('11 BLACKHEATH AVENUE', W / 2, 1530, 108, { maxW: 980 });
  }, 0.35);
  rise(t, 79.2, () => text('BRING YOUR TEAM SPIRIT (AND YOUR APPETITE)', W / 2, 1690, 46, { weight: 500, ls: 3, color: '#f5e6c8' }), 0.4);
}

function sOutro(t) {
  bgDark(t, '120,30,10');
  embers(t, 40, '255,140,40', 5);
  slam('ATTENDANCE IS', 640, 130, 82.2, t);
  slam('MANDATORY.', 790, 170, 82.2, t);
  rise(t, 83.4, () => text('DESERTERS WILL BE ASSIGNED', W / 2, 1010, 60, { weight: 700, ls: 4 }), 0.3);
  slam('DISHWASHING DUTY.', 1150, 130, 84.0, t, { pal: ['#fff0d0', '#ff7a45', '#b91c1c', '#ff9a6b', '#6b0f0f'], glow: 'rgba(255,60,20,0.8)' });
  // a wobbling plate stack for comedy
  if (t > 84.1) {
    const p = prog(t, 84.1, 84.4);
    ctx.save(); ctx.translate(W / 2, 1500); ctx.rotate(Math.sin((t - 84.1) * 14) * 0.12 * Math.exp(-(t - 84.1) * 1.5));
    ctx.globalAlpha = p;
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = k % 2 ? '#e8e2d6' : '#fffaf0'; ctx.strokeStyle = '#8a7f6b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -k * 26, 150, 34, 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(150,210,255,0.7)';
    for (let b = 0; b < 7; b++) {
      const bx = Math.sin(b * 2.1 + t * 2) * 170, by = -150 - ((t * 60 + b * 40) % 90);
      ctx.beginPath(); ctx.arc(bx, by, 10 + (b % 3) * 6, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

function fireworks(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [t0, x, y, rgb] of FIREWORKS) {
    const dt = t - t0;
    if (dt < 0 || dt > 2.2) continue;
    const n = 70;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + hash(i + t0) * 0.1;
      const v = 380 + hash(i * 3 + t0) * 260;
      const d = v * (1 - Math.exp(-dt * 2.2)) / 2.2 * 2.2;
      const px = x + Math.cos(ang) * d;
      const py = y + Math.sin(ang) * d + 120 * dt * dt;
      const a = clamp(1 - dt / 2.2) * (0.6 + 0.4 * Math.sin(dt * 30 + i));
      ctx.fillStyle = `rgba(${rgb},${a})`;
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(${rgb},${a * 0.2})`;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill();
    }
    if (dt < 0.25) {
      const fg = ctx.createRadialGradient(x, y, 0, x, y, 300);
      fg.addColorStop(0, `rgba(${rgb},${0.6 * (1 - dt / 0.25)})`); fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg; ctx.fillRect(x - 300, y - 300, 600, 600);
    }
  }
  ctx.restore();
}

function sFinale(t) {
  bgDark(t, '140,80,10');
  fireworks(t);
  rise(t, 85.4, () => text('SEE YOU ON THE', W / 2, 760, 76, { font: 'Cinzel', weight: 900, ls: 10 }), 0.3);
  slam('BATTLEFIELD', 920, 200, 85.8, t);
  rise(t, 87.0, () => gold('HAPPY NEW YEAR 2027', W / 2, 1110, 80, { font: 'Cinzel', weight: 900, ls: 4 }), 0.4);
  rise(t, 87.6, () => text('TEAM BAAHUBALI   ⚔   TEAM K.G.F', W / 2, 1300, 48, { weight: 700, ls: 6, color: '#ffe6b0' }), 0.4);
}

// ---------------------------------------------------------------- compositing
const vignette = (() => {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return c;
})();
const grains = [0, 1, 2, 3].map(s => {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480;
  const x = c.getContext('2d'); const img = x.createImageData(270, 480);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = hash(i * 0.013 + s * 7.7) * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0); return c;
});

function impactAt(t) {
  let shake = 0, flash = 0;
  for (const c of CUES) {
    const dt = t - c.t;
    if (dt < 0 || dt > 0.8) continue;
    const amp = c.type === 'boom' ? 26 : c.type === 'hit' ? 12 : 0;
    shake += amp * Math.exp(-dt * 8);
    flash += (c.type === 'boom' ? 0.55 : c.type === 'hit' ? 0.18 : c.type === 'swish' ? 0.35 : 0) * Math.exp(-dt * 12);
  }
  return { shake, flash: clamp(flash, 0, 0.8) };
}

function scene(t) {
  if (t < T.games) return sIntro(t);
  if (t < T.score) return sGames(t);
  if (t < T.baahu) return sScore(t);
  if (t < T.kgf) return sTeamReveal(t, 'baahu');
  if (t < T.meet) return sTeamReveal(t, 'kgf');
  if (t < T.cards) return sMeet(t);
  if (t < kgfCards) return sCard(t, 'baahu', Math.floor((t - T.cards) / T.CARD));
  if (t < T.talk) return sCard(t, 'kgf', Math.min(KGF.length - 1, Math.floor((t - kgfCards) / T.CARD)));
  if (t < T.vs) return sTalk(t);
  if (t < T.invite) return sVS(t);
  if (t < T.outro) return sInvite(t);
  if (t < T.finale) return sOutro(t);
  return sFinale(t);
}

function renderFrame(t) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const { shake, flash } = impactAt(t);
  const sx = Math.sin(t * 91) * shake, sy = Math.cos(t * 77) * shake;
  ctx.translate(sx, sy);
  ctx.translate(W / 2, H / 2); ctx.scale(1.03, 1.03); ctx.translate(-W / 2, -H / 2); // overscan so shake never shows edges
  scene(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(vignette, 0, 0);
  ctx.globalAlpha = 0.05; ctx.drawImage(grains[Math.floor(t * FPS) % 4], 0, 0, W, H);
  ctx.globalAlpha = 1;
  if (flash > 0.01) { ctx.fillStyle = `rgba(255,240,215,${flash})`; ctx.fillRect(0, 0, W, H); }
  // fade in / out
  const fade = Math.max(1 - prog(t, 0, 0.6), prog(t, DUR - 0.8, DUR));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

// ---------------------------------------------------------------- boot
window.READY = false;
Promise.all([
  document.fonts.load('900 40px Cinzel'), document.fonts.load('40px Anton'),
  document.fonts.load('500 40px Oswald'), document.fonts.load('700 40px Oswald'),
]).then(() => {
  window.READY = true;
  if (!location.search.includes('render')) {
    document.body.classList.add('preview');
    const start = performance.now();
    const loop = () => { renderFrame(((performance.now() - start) / 1000) % DUR); requestAnimationFrame(loop); };
    loop();
  }
});
