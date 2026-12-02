// VYGENEROVÁNO skriptem build.py ze složky src/ – neupravuj ručně.
(function () {
'use strict';
const __m = {};
__m['teams'] = (function () {
// Týmy – nejlepší hokejové národy. Přidat další tým = přidat řádek + případně vlajku.
const TEAMS = [
  { id: 'CAN', name: 'Kanada', color: '#d52b1e' },
  { id: 'USA', name: 'USA', color: '#3c3b6e' },
  { id: 'RUS', name: 'Rusko', color: '#0039a6' },
  { id: 'CZE', name: 'Česko', color: '#d7141a' },
  { id: 'SWE', name: 'Švédsko', color: '#fecc02' },
  { id: 'FIN', name: 'Finsko', color: '#1d4fa0' },
  { id: 'SVK', name: 'Slovensko', color: '#2b5ea8' },
  { id: 'SUI', name: 'Švýcarsko', color: '#e30613' },
];

function hStripes(ctx, s, colors) {
  const h = s / colors.length;
  colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * h, s, h + 1); });
}

function nordic(ctx, s, bg, cross, inner) {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, s, s);
  const w = s * 0.22, cx = s * 0.4;
  ctx.fillStyle = cross;
  ctx.fillRect(cx - w / 2, 0, w, s);
  ctx.fillRect(0, s / 2 - w / 2, s, w);
  if (inner) {
    const w2 = w * 0.5; ctx.fillStyle = inner;
    ctx.fillRect(cx - w2 / 2, 0, w2, s);
    ctx.fillRect(0, s / 2 - w2 / 2, s, w2);
  }
}

const FLAGS = {
  CAN(ctx, s) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#d52b1e';
    ctx.fillRect(0, 0, s * 0.25, s); ctx.fillRect(s * 0.75, 0, s * 0.25, s);
    // zjednodušený javorový list
    const c = s / 2, r = s * 0.2;
    ctx.beginPath();
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i / 11) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.5;
      ctx.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillRect(c - s * 0.02, c, s * 0.04, r * 1.3);
  },
  USA(ctx, s) {
    const n = 13, h = s / n;
    for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#b22234'; ctx.fillRect(0, i * h, s, h + 1); }
    ctx.fillStyle = '#3c3b6e'; ctx.fillRect(0, 0, s * 0.5, h * 7);
    ctx.fillStyle = '#fff';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) {
      ctx.beginPath(); ctx.arc(s * 0.05 + x * s * 0.1, h * 0.9 + y * h * 1.6, s * 0.018, 0, Math.PI * 2); ctx.fill();
    }
  },
  RUS(ctx, s) { hStripes(ctx, s, ['#fff', '#0039a6', '#d52b1e']); },
  CZE(ctx, s) {
    hStripes(ctx, s, ['#fff', '#d7141a']);
    ctx.fillStyle = '#11457e';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.5, s / 2); ctx.lineTo(0, s); ctx.closePath(); ctx.fill();
  },
  SWE(ctx, s) { nordic(ctx, s, '#006aa7', '#fecc02'); },
  FIN(ctx, s) { nordic(ctx, s, '#fff', '#1d4fa0'); },
  SVK(ctx, s) {
    hStripes(ctx, s, ['#fff', '#0b4ea2', '#ee1c25']);
    const x = s * 0.22, y = s * 0.25, w = s * 0.3, h = s * 0.42;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + w + 2, y - 2); ctx.lineTo(x + w + 2, y + h * 0.6); ctx.quadraticCurveTo(x + w / 2, y + h + 6, x - 2, y + h * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ee1c25';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h * 0.6); ctx.quadraticCurveTo(x + w / 2, y + h + 3, x, y + h * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * 0.44, y + h * 0.1, w * 0.12, h * 0.6);
    ctx.fillRect(x + w * 0.25, y + h * 0.22, w * 0.5, h * 0.08);
    ctx.fillRect(x + w * 0.18, y + h * 0.38, w * 0.64, h * 0.08);
    ctx.fillStyle = '#0b4ea2';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.82, w * 0.22, Math.PI, 0); ctx.fill();
  },
  SUI(ctx, s) {
    ctx.fillStyle = '#e30613'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#fff';
    const a = s * 0.18, b = s * 0.6;
    ctx.fillRect(s / 2 - a / 2, s / 2 - b / 2, a, b);
    ctx.fillRect(s / 2 - b / 2, s / 2 - a / 2, b, a);
  },
};

function drawFlag(ctx, team, s) {
  const fn = FLAGS[team.id];
  if (fn) fn(ctx, s);
  else { ctx.fillStyle = team.color; ctx.fillRect(0, 0, s, s); }
}

// Kruhová textura kuličky s vlajkou
function makeMarbleTexture(team, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); ctx.clip();
  drawFlag(ctx, team, size);
  ctx.restore();
  return c;
}

function flagDataUrl(team) {
  return makeMarbleTexture(team, 44).toDataURL();
}

return { TEAMS, drawFlag, makeMarbleTexture, flagDataUrl };
})();

__m['maps'] = (function () {
// MAPY – tady si můžeš tvořit vlastní tratě.
//
// Každá mapa je buď pevná sekvence segmentů (`sequence`), nebo náhodný výběr
// z `pool` o délce `length` [min, max]. Rozměry, úhly, rychlosti a pozice
// překážek se VŽDY losují podle seedu, takže i pevná mapa je pokaždé jiná.
//
// Dostupné segmenty:
//   zigzag      – klikaté rampy ze strany na stranu
//   pegs        – plinko pole kolíků
//   spinners    – rotující vrtule (jednoduché i křížové)
//   funnel      – trychtýř s úzkým hrdlem
//   bumpers     – odrážeče, které kuličky vystřelí
//   pistons     – posuvné plošiny
//   paddleWheel – mlýnek s lopatkami
//   seesaw      – houpačky (skutečná fyzika, naklápí se pod váhou)
//   split       – rozdvojka: dvě různé dráhy vedle sebe
//   random      – při každém závodě jiný náhodný segment
//   { type: 'custom', height, items: [...] } – ručně nakreslená sekce (z editoru map)
//
// Vlastní mapy z editoru (editor.html) se ukládají v prohlížeči. Když se ti
// nějaká líbí, exportuj ji jako JSON a vlož sem do pole MAPS.

const ALL = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split'];

const MAPS = [
  {
    id: 'random', name: '🎲 Náhodná trať', desc: 'Každý závod úplně nová trať ze všech překážek.',
    pool: ALL, length: [8, 11],
  },
  {
    id: 'klikatice', name: 'Klikatice', desc: 'Dlouhé klikaté rampy, trychtýře a rozdvojky.',
    sequence: ['zigzag', 'funnel', 'zigzag', 'pegs', 'zigzag', 'split', 'zigzag', 'funnel', 'zigzag'],
  },
  {
    id: 'plinko', name: 'Plinko údolí', desc: 'Kolíky, odrážeče – čistá loterie.',
    sequence: ['pegs', 'funnel', 'pegs', 'bumpers', 'pegs', 'split', 'bumpers', 'pegs'],
  },
  {
    id: 'tovarna', name: 'Továrna', desc: 'Vrtule, písty, mlýnky a houpačky.',
    sequence: ['zigzag', 'spinners', 'pistons', 'paddleWheel', 'seesaw', 'spinners', 'funnel', 'pistons', 'paddleWheel', 'zigzag'],
  },
  {
    id: 'chaos', name: '🔥 Chaos', desc: 'Extra dlouhá náhodná trať. Dlouhý závod.',
    pool: ALL, length: [13, 16],
  },
];

function resolveSequence(map, rng) {
  // 'random' v sekvenci = při každém závodě se vylosuje jiný segment
  if (map.sequence) return map.sequence.map((it) => (it === 'random' ? rng.pick(ALL) : it));
  const n = rng.int(map.length[0], map.length[1]);
  const seq = [];
  for (let i = 0; i < n; i++) {
    let s;
    do { s = rng.pick(map.pool); } while (seq.length && s === seq[seq.length - 1]);
    seq.push(s);
  }
  return seq;
}

return { ALL, MAPS, resolveSequence };
})();

__m['rng'] = (function () {
// Deterministický generátor náhody – stejný seed = stejný závod.
function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

function makeRng(seed) {
  let a = hashString(String(seed));
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    sign: () => (next() < 0.5 ? -1 : 1),
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
  };
}

function randomSeed() {
  const words = ['puk', 'led', 'gol', 'hokej', 'tyc', 'branka', 'kulicka', 'drak', 'blesk', 'raketa', 'vlk', 'orel'];
  return words[Math.floor(Math.random() * words.length)] + '-' + Math.floor(Math.random() * 9000 + 1000);
}

return { makeRng, randomSeed };
})();

__m['track'] = (function () {
// Procedurální generátor tratě. Každý segment je funkce (builder, rng, params).
// Trať vede shora dolů, kuličky padají gravitací.
const { Bodies, Body, Constraint } = Matter;

const WORLD_W = 900;
const WALL = 20;           // vnitřní hrana levé stěny
const MARBLE_R = 13;
const L = WALL, R = WORLD_W - WALL, INNER = R - L;

class Builder {
  constructor(rng) {
    this.rng = rng;
    this.y = 0;
    this.bodies = [];       // statická tělesa
    this.dynamic = [];      // dynamická (houpačky)
    this.constraints = [];
    this.kinematic = [];    // { body, update(t) }
    this.sections = [];
    this.labels = [];
  }

  add(body, kind) {
    body.kind = kind;
    this.bodies.push(body);
    return body;
  }

  // Úsečka se zaoblenými konci (rampa, stěna)
  line(x1, y1, x2, y2, t = 18, kind = 'ramp', opts = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const body = Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len + t, t, {
      isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1),
      chamfer: { radius: t / 2 - 0.5 }, friction: 0.05, restitution: 0.2, ...opts,
    });
    return this.add(body, kind);
  }

  circle(x, y, r, kind = 'peg', opts = {}) {
    const body = Bodies.circle(x, y, r, { isStatic: true, friction: 0.02, restitution: 0.5, ...opts });
    return this.add(body, kind);
  }

  section(name, y0) {
    this.sections.push({ name, y0, y1: this.y });
  }
}

// ---------------------------------------------------------------- segmenty

function zigzag(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.count ?? rng.int(3, 6);
  let side = rng.int(0, 1);
  let y = b.y + 40;
  let prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const len = w * rng.range(0.62, 0.76);
    const slope = rng.range(0.17, 0.3);
    const xWall = side === 0 ? left : right;
    const xEnd = side === 0 ? left + len : right - len;
    let yStart = y;
    if (prevEndX !== null) {
      // nová rampa musí být pod koncem předchozí s rezervou
      const clearance = rng.range(70, 115);
      yStart = prevEndY + clearance - Math.abs(xWall - prevEndX) * slope;
    }
    const yEnd = yStart + len * slope;
    b.line(xWall, yStart, xEnd, yEnd, 18, 'ramp');
    // občas hrbolek na rampě
    if (rng.chance(0.35)) {
      const t = rng.range(0.35, 0.75);
      b.circle(xWall + (xEnd - xWall) * t, yStart + (yEnd - yStart) * t - 4, 9, 'peg');
    }
    prevEndX = xEnd; prevEndY = yEnd;
    side = 1 - side;
  }
  return prevEndY + 90;
}

function pegs(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.cols ?? Math.max(3, Math.round(w / rng.range(80, 96)));
  const sp = w / n;
  const r = rng.range(6, 8.5);
  const rows = p.rows ?? rng.int(6, 10);
  const dy = sp * rng.range(0.7, 0.85);
  const jitter = rng.range(0, 6);
  let y = b.y + 50;
  for (let row = 0; row < rows; row++) {
    const odd = row % 2 === 1;
    const count = odd ? n : n + 1;
    for (let k = 0; k < count; k++) {
      let x = left + (odd ? (k + 0.5) * sp : k * sp);
      const edge = !odd && (k === 0 || k === n);
      if (!edge) x += rng.range(-jitter, jitter);
      // krajní kolíky napůl ve stěně fungují jako odrážeče
      b.circle(x, y + (edge ? 0 : rng.range(-jitter, jitter)), edge ? 12 : r, 'peg', { restitution: 0.55 });
    }
    y += dy;
  }
  return y + 40;
}

// Rotující vrtule (kinematické těleso). w = úhlová rychlost v rad/s.
function addSpinner(b, rng, cx, y, radius, cross, w) {
  const t = 16;
  const parts = [Bodies.rectangle(cx, y, radius * 2, t, { chamfer: { radius: 7 } })];
  if (cross) parts.push(Bodies.rectangle(cx, y, t, radius * 2, { chamfer: { radius: 7 } }));
  const body = parts.length > 1 ? Body.create({ parts, isStatic: true }) : parts[0];
  Body.setStatic(body, true);
  body.friction = 0.05; body.restitution = 0.3;
  b.add(body, 'spinner');
  b.circle(cx, y, 14, 'hub');
  const a0 = rng.range(0, Math.PI);
  b.kinematic.push({ body, update: (tt) => Body.setAngle(body, a0 + w * tt, true) });
  return body;
}

// Houpačka – dynamické prkno připnuté ve středu, s dorazy
function addSeesaw(b, rng, cx, cy, len) {
  const plank = Bodies.rectangle(cx, cy, len, 16, {
    chamfer: { radius: 7 }, density: 0.006, frictionAir: 0.03, friction: 0.08, angle: rng.range(-0.2, 0.2),
  });
  plank.kind = 'seesaw';
  b.dynamic.push(plank);
  b.constraints.push(Constraint.create({ pointA: { x: cx, y: cy }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 }));
  b.circle(cx, cy, 9, 'hub', { collisionFilter: { mask: 0 } });
  const stop = (len / 2) * 0.85;
  b.circle(cx - stop, cy + stop * 0.42 + 14, 8, 'peg');
  b.circle(cx + stop, cy + stop * 0.42 + 14, 8, 'peg');
}

function spinners(b, rng) {
  const rows = rng.int(2, 3);
  let y = b.y + 60;
  for (let i = 0; i < rows; i++) {
    const double = rng.chance(0.55);
    const radius = double ? rng.range(110, 160) : rng.range(150, 230);
    const centers = double
      ? [L + INNER * 0.26 + rng.range(-20, 20), R - INNER * 0.26 + rng.range(-20, 20)]
      : [rng.range(L + radius + 45, R - radius - 45)];
    // vodicí lišty u stěn nad vrtulí, ať kuličky neprojedou podél zdi
    b.line(L, y - 10, L + 60, y + 30, 14, 'ramp');
    b.line(R, y - 10, R - 60, y + 30, 14, 'ramp');
    y += radius + 50;
    const dir = rng.sign();
    for (const cx of centers) {
      const cross = rng.chance(0.5);
      const w = dir * rng.range(1.3, 2.6) * (double && centers.indexOf(cx) === 1 ? -1 : 1);
      addSpinner(b, rng, cx, y, radius, cross, w);
    }
    y += radius + 40;
  }
  return y + 40;
}

function funnel(b, rng) {
  const gap = rng.range(88, 125);
  const cx = rng.range(L + 200, R - 200);
  const depth = rng.range(200, 320);
  const y0 = b.y + 40;
  const t = 18;
  const yl = y0 + rng.range(-40, 40), yr = y0 + rng.range(-40, 40);
  const bottom = y0 + depth;
  b.line(L, yl, cx - gap / 2 - t / 2, bottom, t, 'ramp');
  b.line(R, yr, cx + gap / 2 + t / 2, bottom, t, 'ramp');
  let y = bottom + 60;
  // pod trychtýřem někdy rozrážeč
  const roll = rng.next();
  if (roll < 0.4) {
    y += 40;
    b.circle(cx + rng.range(-15, 15), y, rng.range(18, 26), 'bumper', { restitution: 0.9 });
    y += 80;
  } else if (roll < 0.7) {
    y += 90;
    const radius = rng.range(80, 110);
    const body = Bodies.rectangle(cx, y, radius * 2, 14, { isStatic: true, chamfer: { radius: 6 } });
    b.add(body, 'spinner');
    b.circle(cx, y, 12, 'hub');
    const w = rng.sign() * rng.range(1.5, 3);
    b.kinematic.push({ body, update: (tt) => Body.setAngle(body, w * tt, true) });
    y += radius + 40;
  }
  return y + 40;
}

function bumpers(b, rng) {
  const h = rng.range(450, 650);
  const count = rng.int(6, 10);
  const placed = [];
  let tries = 0;
  while (placed.length < count && tries++ < 400) {
    const r = rng.range(20, 34);
    const x = rng.range(L + r + 40, R - r - 40);
    const y = b.y + 80 + rng.range(0, h);
    if (placed.every((q) => Math.hypot(q.x - x, q.y - y) > q.r + r + 50)) placed.push({ x, y, r });
  }
  for (const q of placed) b.circle(q.x, q.y, q.r, 'bumper', { restitution: 0.9 });
  return b.y + h + 160;
}

function pistons(b, rng) {
  const count = rng.int(2, 4);
  let y = b.y + 80;
  for (let i = 0; i < count; i++) {
    const len = rng.range(260, 420);
    const tilt = rng.range(0.08, 0.16) * rng.sign();
    const minX = L + len / 2 + 45, maxX = R - len / 2 - 45;
    const cx = (minX + maxX) / 2, amp = (maxX - minX) / 2;
    const body = Bodies.rectangle(cx, y, len, 18, { isStatic: true, angle: tilt, chamfer: { radius: 8 }, friction: 0.08 });
    b.add(body, 'piston');
    const w = rng.range(0.8, 1.8), ph = rng.range(0, Math.PI * 2);
    b.kinematic.push({ body, update: (t) => Body.setPosition(body, { x: cx + amp * Math.sin(w * t + ph), y }, true) });
    y += rng.range(150, 200);
  }
  return y + 60;
}

function paddleWheel(b, rng) {
  const rw = rng.range(95, 125);
  const cx = rng.range(L + rw + 120, R - rw - 120);
  const y0 = b.y + 40;
  const cy = y0 + rw + 140;
  const t = 18;
  // vodicí stěny k mlýnku – končí na úrovni osy, těsně u špiček lopatek
  b.line(L, y0, cx - rw - 14 - t / 2, cy, t, 'ramp');
  b.line(R, y0 + rng.range(-30, 30), cx + rw + 14 + t / 2, cy, t, 'ramp');
  const n = rng.int(4, 6);
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    parts.push(Bodies.rectangle(cx + Math.cos(a) * rw / 2, cy + Math.sin(a) * rw / 2, rw, 12, { angle: a, chamfer: { radius: 5 } }));
  }
  parts.push(Bodies.circle(cx, cy, 22));
  const wheel = Body.create({ parts, isStatic: true });
  Body.setStatic(wheel, true);
  wheel.friction = 0.1;
  b.add(wheel, 'spinner');
  const w = rng.sign() * rng.range(0.9, 1.6);
  b.kinematic.push({ body: wheel, update: (tt) => Body.setAngle(wheel, w * tt, true) });
  return cy + rw + 120;
}

function seesaw(b, rng) {
  const count = rng.int(1, 2);
  let y = b.y + 80;
  const positions = count === 2 ? [L + INNER * 0.3, R - INNER * 0.3] : [rng.range(L + 260, R - 260)];
  for (const cx0 of positions) {
    const cx = cx0 + rng.range(-30, 30);
    const len = count === 2 ? rng.range(240, 300) : rng.range(320, 420);
    const cy = y + rng.range(0, 60);
    addSeesaw(b, rng, cx, cy, len);
  }
  return y + 260;
}

function split(b, rng) {
  const cx = rng.range(L + INNER * 0.4, R - INNER * 0.4);
  const y0 = b.y + 40;
  const t = 20;
  // rozdělovač s hrotem
  b.circle(cx, y0, 16, 'bumper', { restitution: 0.9 });
  const sub = new Builder(rng);
  const kinds = rng.shuffle([zigzag, pegs, pegs, zigzag]);
  sub.y = y0 + 20;
  const endL = kinds[0](sub, rng, { left: L, right: cx - t / 2, count: rng.int(3, 4), rows: rng.int(5, 8) });
  sub.y = y0 + 20;
  const endR = kinds[1](sub, rng, { left: cx + t / 2, right: R, count: rng.int(3, 4), rows: rng.int(5, 8) });
  const y1 = Math.max(endL, endR);
  b.line(cx, y0, cx, y1 - 40, t, 'wall');
  for (const body of sub.bodies) b.add(body, body.kind);
  return y1 + 40;
}

// Ručně nakreslená sekce z editoru. Souřadnice y jsou relativní k začátku sekce.
// Pozice jsou pevné, náhodná je rychlost a směr vrtulí i počáteční náklon houpaček.
function custom(b, rng, p = {}) {
  const y0 = b.y;
  for (const it of p.items || []) {
    switch (it.t) {
      case 'ramp': b.line(it.x1, y0 + it.y1, it.x2, y0 + it.y2, 18, 'ramp'); break;
      case 'peg': b.circle(it.x, y0 + it.y, it.r || 8, 'peg', { restitution: 0.55 }); break;
      case 'bumper': b.circle(it.x, y0 + it.y, it.r || 26, 'bumper', { restitution: 0.9 }); break;
      case 'spinner': addSpinner(b, rng, it.x, y0 + it.y, it.r || 120, !!it.cross, rng.sign() * rng.range(1.3, 2.6)); break;
      case 'seesaw': addSeesaw(b, rng, it.x, y0 + it.y, it.len || 300); break;
    }
  }
  return y0 + (p.height || 600);
}

const SEGMENTS = {
  zigzag: { name: 'Klikatice', fn: zigzag },
  pegs: { name: 'Plinko', fn: pegs },
  spinners: { name: 'Vrtule', fn: spinners },
  funnel: { name: 'Trychtýř', fn: funnel },
  bumpers: { name: 'Odrážeče', fn: bumpers },
  pistons: { name: 'Písty', fn: pistons },
  paddleWheel: { name: 'Mlýnek', fn: paddleWheel },
  seesaw: { name: 'Houpačky', fn: seesaw },
  split: { name: 'Rozdvojka', fn: split },
  custom: { name: 'Vlastní sekce', fn: custom },
};

// ---------------------------------------------------------------- celá trať

function buildTrack(sequence, rng) {
  const b = new Builder(rng);
  const top = -260;

  // startovní box
  const gateY = -60;
  const gate = Bodies.rectangle(WORLD_W / 2, gateY, INNER, 14, { isStatic: true });
  gate.kind = 'gate';
  b.line(L, top, R, top, 30, 'wall'); // strop
  b.y = gateY + 40;
  b.line(L, b.y, L + 150, b.y + 70, 16, 'ramp');
  b.line(R, b.y, R - 150, b.y + 70, 16, 'ramp');
  b.y += 150;

  sequence.forEach((item, index) => {
    const key = typeof item === 'string' ? item : item.type;
    const seg = SEGMENTS[key];
    if (!seg) return;
    const y0 = b.y;
    b.y = seg.fn(b, rng, typeof item === 'object' ? item : undefined);
    const name = (typeof item === 'object' && item.name) || seg.name;
    b.sections.push({ index, key, name, y0, y1: b.y });
    b.labels.push({ text: name, y: y0 + 30 });
  });

  // cílový trychtýř
  const y0 = b.y;
  b.line(L, y0, L + INNER * 0.3, y0 + 120, 18, 'ramp');
  b.line(R, y0, R - INNER * 0.3, y0 + 120, 18, 'ramp');
  const finishY = y0 + 220;
  const basin = finishY + 240;
  b.line(L, basin - 60, WORLD_W / 2, basin, 24, 'wall');
  b.line(WORLD_W / 2, basin, R, basin - 60, 24, 'wall');
  const bottom = basin + 60;

  // boční stěny
  const h = bottom - top;
  for (const x of [L - 30, R + 30]) {
    b.add(Bodies.rectangle(x, top + h / 2, 60, h + 60, { isStatic: true, friction: 0.02, restitution: 0.2 }), 'side');
  }

  // startovní pozice – náhodné pořadí na roštu
  const starts = [];
  for (let i = 0; i < 8; i++) {
    starts.push({ x: L + 50 + (i * (INNER - 100)) / 7 + rng.range(-12, 12), y: gateY - 40 - rng.range(0, 40) });
  }

  return {
    bodies: b.bodies, dynamic: b.dynamic, constraints: b.constraints, kinematic: b.kinematic,
    sections: b.sections, labels: b.labels, gate, finishY, top, bottom, starts,
  };
}

return { WORLD_W, WALL, MARBLE_R, SEGMENTS, buildTrack };
})();

__m['race'] = (function () {
// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
const { makeRng } = __m['rng'];
const { buildTrack, MARBLE_R, WALL, WORLD_W } = __m['track'];
const { resolveSequence } = __m['maps'];
const { Engine, Composite, Bodies, Body, Events } = Matter;

const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 7.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 5;                  // s bez pokroku = šťouchnutí
const DNF_AFTER_WINNER = 60;           // s po vítězi
const MAX_RACE_TIME = 420;

class Race {
  constructor({ map, seed, teams }) {
    this.map = map;
    this.seed = seed;
    this.teams = teams;
    this.rng = makeRng(seed);
    this.time = 0;
    this.state = 'ready'; // ready | running | finished
    this.finishOrder = [];
    this.events = [];     // efekty pro renderer (záblesky, konfety)
    this.build();
  }

  build() {
    const rng = this.rng;
    this.sequence = resolveSequence(this.map, rng);
    this.track = buildTrack(this.sequence, rng);
    const engine = (this.engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 } }));
    engine.positionIterations = 10;
    engine.velocityIterations = 8;
    engine.enableSleeping = false;

    const t = this.track;
    // bez statického tření – jinak Matter.js „lepí" kuličky na mírné svahy
    for (const body of [...t.bodies, ...t.dynamic]) for (const p of body.parts) p.frictionStatic = 0;
    Composite.add(engine.world, [...t.bodies, ...t.dynamic, ...t.constraints, t.gate]);

    const order = rng.shuffle(this.teams);
    this.marbles = order.map((team, i) => {
      const s = t.starts[i];
      const body = Bodies.circle(s.x, s.y, MARBLE_R, {
        // tření 0: Matter.js jinak valení kuliček nesmyslně brzdí (rotace se dopočítává vizuálně)
        restitution: 0.4, friction: 0, frictionStatic: 0, frictionAir: 0.0012, density: 0.004, label: 'marble',
      });
      body.kind = 'marble';
      Body.setAngle(body, rng.range(0, Math.PI * 2));
      const m = { team, body, roll: rng.range(0, Math.PI * 2), best: s.y, lastProgress: 0, finished: false, finishTime: null, rank: null, trail: [], nudges: 0 };
      body.marble = m;
      return m;
    });
    Composite.add(engine.world, this.marbles.map((m) => m.body));

    Events.on(engine, 'collisionStart', (ev) => this.onCollision(ev));
  }

  onCollision(ev) {
    for (const pair of ev.pairs) {
      const a = pair.bodyA.parent, b = pair.bodyB.parent;
      const bumper = a.kind === 'bumper' ? a : b.kind === 'bumper' ? b : null;
      const marble = a.kind === 'marble' ? a : b.kind === 'marble' ? b : null;
      if (bumper && marble) {
        const dx = marble.position.x - bumper.position.x, dy = marble.position.y - bumper.position.y;
        const d = Math.hypot(dx, dy) || 1;
        const kick = 3.2 + this.rng.range(0, 1.2); // px za krok
        marble.positionPrev.x = marble.position.x - (dx / d) * kick;
        marble.positionPrev.y = marble.position.y - (dy / d) * kick;
        bumper.flash = 1;
      }
    }
  }

  start() {
    Composite.remove(this.engine.world, this.track.gate);
    this.track.gate = null;
    this.state = 'running';
    // drobné náhodné postrčení při startu
    for (const m of this.marbles) {
      m.body.positionPrev.x = m.body.position.x - this.rng.range(-0.6, 0.6);
    }
  }

  step() {
    if (this.state === 'ready') return;
    const dt = STEP_MS / 1000;
    for (const k of this.track.kinematic) k.update(this.time);
    Engine.update(this.engine, STEP_MS);
    this.time += dt;

    for (const m of this.marbles) {
      const b = m.body;
      // omezení rychlosti
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y;
      const v = Math.hypot(vx, vy);
      m.roll += vx / MARBLE_R;
      if (v > MAX_STEP_DIST) {
        const s = MAX_STEP_DIST / v;
        b.positionPrev.x = b.position.x - vx * s;
        b.positionPrev.y = b.position.y - vy * s;
      }
      // pojistka mimo dráhu
      if (b.position.x < WALL - 5 || b.position.x > WORLD_W - WALL + 5 || b.position.y < this.track.top) {
        const x = Math.min(Math.max(b.position.x, WALL + 30), WORLD_W - WALL - 30);
        Body.setPosition(b, { x, y: Math.max(b.position.y, this.track.top + 40) });
        Body.setVelocity(b, { x: 0, y: 0 });
      }

      if (m.finished) continue;

      if (b.position.y > m.best + 30) { m.best = b.position.y; m.lastProgress = this.time; }
      if (this.time - m.lastProgress > STUCK_TIME) {
        // zaseknutá kulička – náhodné šťouchnutí
        b.positionPrev.x = b.position.x - this.rng.range(-2, 2);
        b.positionPrev.y = b.position.y + this.rng.range(1.2, 2);
        m.lastProgress = this.time;
        m.nudges++;
        this.events.push({ type: 'nudge', x: b.position.x, y: b.position.y });
      }

      if (b.position.y > this.track.finishY) {
        m.finished = true;
        m.finishTime = this.time;
        this.finishOrder.push(m);
        m.rank = this.finishOrder.length;
        this.events.push({ type: 'finish', rank: m.rank, marble: m });
      }

      if (this.time % 0.03 < dt) {
        m.trail.push({ x: b.position.x, y: b.position.y });
        if (m.trail.length > 14) m.trail.shift();
      }
    }

    // konec závodu
    const winner = this.finishOrder[0];
    const allDone = this.finishOrder.length === this.marbles.length;
    if (allDone || (winner && this.time - winner.finishTime > DNF_AFTER_WINNER) || this.time > MAX_RACE_TIME) {
      if (this.state !== 'finished') {
        this.state = 'finished';
        for (const m of this.standings()) if (!m.finished) { m.dnf = true; }
        this.events.push({ type: 'end' });
      }
    }
  }

  // Aktuální pořadí: dojeté podle pořadí v cíli, ostatní podle pokroku dráhou
  standings() {
    const done = this.finishOrder.slice();
    const rest = this.marbles.filter((m) => !m.finished).sort((a, b) => b.body.position.y - a.body.position.y);
    return done.concat(rest);
  }

  progress(m) {
    const t = this.track;
    if (m.finished) return 1;
    return Math.max(0, Math.min(1, (m.body.position.y - 0) / (t.finishY - 0)));
  }
}

return { STEP_MS, Race };
})();

__m['render'] = (function () {
// Vykreslování na canvas: kamera, trať, kuličky, efekty, minimapa.
const { WORLD_W, MARBLE_R } = __m['track'];
const { makeMarbleTexture } = __m['teams'];
const STYLE = {
  side:    { fill: '#1b2234', stroke: '#2f3b57' },
  wall:    { fill: '#2a3550', stroke: '#4a5b85' },
  ramp:    { fill: '#3d4c72', stroke: '#7d93c9' },
  peg:     { fill: '#c9d3e8', stroke: '#ffffff' },
  hub:     { fill: '#ffb627', stroke: '#fff2c4' },
  bumper:  { fill: '#e0367a', stroke: '#ff9cc4' },
  spinner: { fill: '#ff8a1f', stroke: '#ffd29e' },
  piston:  { fill: '#21b38a', stroke: '#8cf2d3' },
  seesaw:  { fill: '#a46cff', stroke: '#dcc6ff' },
  gate:    { fill: '#ffb627', stroke: '#fff' },
};

function drawBody(ctx, body) {
  let st = STYLE[body.kind] || STYLE.wall;
  const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
  let fill = st.fill;
  if (body.kind === 'bumper' && body.flash > 0) {
    fill = `rgb(255,${150 + 100 * body.flash},${200 + 55 * body.flash})`;
    body.flash = Math.max(0, body.flash - 0.06);
  }
  ctx.fillStyle = fill; ctx.strokeStyle = st.stroke; ctx.lineWidth = 2;
  for (const part of parts) {
    if (part.circleRadius) {
      ctx.beginPath(); ctx.arc(part.position.x, part.position.y, part.circleRadius, 0, Math.PI * 2);
    } else {
      const v = part.vertices;
      ctx.beginPath(); ctx.moveTo(v[0].x, v[0].y);
      for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
      ctx.closePath();
    }
    ctx.fill();
    if (body.kind !== 'side') ctx.stroke();
  }
  if (body.kind === 'bumper') {
    ctx.beginPath(); ctx.arc(body.position.x, body.position.y, body.circleRadius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  }
}

class Renderer {
  constructor(canvas, minimap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mini = minimap;
    this.mctx = minimap.getContext('2d');
    this.cam = { x: WORLD_W / 2, y: 0, scale: 1 };
    this.mode = 'auto';
    this.followTeam = null;
    this.freeY = null;
    this.textures = new Map();
    this.particles = [];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    for (const c of [this.canvas, this.mini]) {
      const r = c.getBoundingClientRect();
      c.width = Math.max(1, r.width * dpr);
      c.height = Math.max(1, r.height * dpr);
    }
    this.dpr = dpr;
    this.miniCache = null;
  }

  setRace(race) {
    this.race = race;
    this.miniCache = null;
    this.particles = [];
    this.cam.y = race.track.top + 300;
    this.freeY = null;
    for (const m of race.marbles) {
      if (!this.textures.has(m.team.id)) this.textures.set(m.team.id, makeMarbleTexture(m.team));
    }
  }

  // ------------------------------------------------------------- kamera
  updateCamera(realDt) {
    const race = this.race;
    if (!race) return;
    const W = this.canvas.width, H = this.canvas.height;
    const fitW = W / (WORLD_W + 60);
    let baseH = H / fitW; // výška světa viditelná při šířce na celé okno
    baseH = Math.max(baseH, 900);
    let targetY, wantH = Math.min(baseH, 1100);

    const running = race.marbles.filter((m) => !m.finished);
    const pool = running.length ? running : race.marbles;
    const sorted = pool.slice().sort((a, b) => b.body.position.y - a.body.position.y);

    if (this.mode === 'free' && this.freeY !== null) {
      targetY = this.freeY;
    } else if (this.mode === 'team' && this.followTeam) {
      const m = race.marbles.find((q) => q.team.id === this.followTeam);
      targetY = m.body.position.y + 80;
      wantH = 800;
    } else if (this.mode === 'pack') {
      const ys = pool.map((m) => m.body.position.y);
      const min = Math.min(...ys), max = Math.max(...ys);
      targetY = (min + max) / 2;
      wantH = Math.min(Math.max(max - min + 500, 900), 4000);
    } else {
      // čelo závodu – vedoucí + nejbližší pronásledovatelé
      const lead = sorted[0];
      const third = sorted[Math.min(2, sorted.length - 1)];
      const span = lead.body.position.y - third.body.position.y;
      if (span < 900) {
        targetY = (lead.body.position.y + third.body.position.y) / 2 + 120;
        wantH = Math.max(900, span + 600);
      } else {
        targetY = lead.body.position.y + 150;
        wantH = 950;
      }
      if (race.state === 'ready') { targetY = race.track.top + 380; wantH = 900; }
    }
    if (race.state === 'finished' && this.mode !== 'free' && this.mode !== 'team') {
      targetY = race.track.finishY + 100; wantH = 900;
    }

    const targetScale = Math.min(fitW, H / wantH);
    const k = 1 - Math.pow(0.02, realDt);
    this.cam.y += (targetY - this.cam.y) * k;
    this.cam.scale += (targetScale - this.cam.scale) * k;
    this.cam.x = WORLD_W / 2;
  }

  worldToScreen(x, y) {
    const c = this.cam;
    return [(x - c.x) * c.scale + this.canvas.width / 2, (y - c.y) * c.scale + this.canvas.height / 2];
  }

  // ------------------------------------------------------------- kreslení
  draw(realDt) {
    const dpr = window.devicePixelRatio || 1;
    if (Math.abs(this.canvas.clientWidth * dpr - this.canvas.width) > 2 || Math.abs(this.canvas.clientHeight * dpr - this.canvas.height) > 2 ||
        Math.abs(this.mini.clientHeight * dpr - this.mini.height) > 2) this.resize();
    const { ctx, canvas, race } = this;
    const W = canvas.width, H = canvas.height;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f1424'); g.addColorStop(1, '#090c14');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!race) return;
    this.updateCamera(realDt);

    const c = this.cam;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(c.scale, c.scale);
    ctx.translate(-c.x, -c.y);
    const viewTop = c.y - H / 2 / c.scale - 50, viewBot = c.y + H / 2 / c.scale + 50;

    // pozadí dráhy
    ctx.fillStyle = '#121a2c';
    ctx.fillRect(0, race.track.top, WORLD_W, race.track.bottom - race.track.top);
    // mřížka
    ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 1;
    for (let y = Math.floor(viewTop / 100) * 100; y < viewBot; y += 100) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WORLD_W, y); ctx.stroke();
    }

    // názvy sekcí
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.textAlign = 'right';
    for (const lb of race.track.labels) if (lb.y > viewTop && lb.y < viewBot) ctx.fillText(lb.text.toUpperCase(), WORLD_W - 40, lb.y + 30);

    // cílová čára
    const fy = race.track.finishY;
    if (fy > viewTop && fy < viewBot) {
      const sq = 20;
      for (let x = 20, i = 0; x < WORLD_W - 20; x += sq, i++) {
        for (let r = 0; r < 2; r++) {
          ctx.fillStyle = (i + r) % 2 ? '#fff' : '#111';
          ctx.fillRect(x, fy - sq + r * sq, sq, sq);
        }
      }
      ctx.font = 'bold 28px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb627';
      ctx.fillText('CÍL', WORLD_W / 2, fy - 34);
    }

    // statická a dynamická tělesa
    const all = race.track.bodies.concat(race.track.dynamic);
    if (race.track.gate) all.push(race.track.gate);
    for (const body of all) {
      if (body.bounds.max.y < viewTop || body.bounds.min.y > viewBot) continue;
      drawBody(this.ctx, body);
    }

    // stopy
    for (const m of race.marbles) {
      if (m.trail.length < 2) continue;
      ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        ctx.globalAlpha = (i / m.trail.length) * 0.35;
        ctx.lineWidth = (i / m.trail.length) * MARBLE_R * 1.2;
        ctx.beginPath(); ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); ctx.lineTo(m.trail[i].x, m.trail[i].y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // kuličky
    for (const m of race.marbles) this.drawMarble(m);

    // částice
    this.handleEvents();
    for (const p of this.particles) {
      p.x += p.vx * realDt; p.y += p.vy * realDt; p.vy += 600 * realDt; p.life -= realDt;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    this.particles = this.particles.filter((p) => p.life > 0);

    ctx.restore();
    this.drawMinimap();
  }

  drawMarble(m) {
    const ctx = this.ctx, b = m.body, r = MARBLE_R;
    const x = b.position.x, y = b.position.y;
    // stín
    ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    ctx.save();
    ctx.translate(x, y); ctx.rotate(m.roll);
    ctx.drawImage(this.textures.get(m.team.id), -r, -r, r * 2, r * 2);
    ctx.restore();
    // skleněný lesk (nerotuje)
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = this.followTeam === m.team.id ? '#ffb627' : 'rgba(0,0,0,0.6)'; ctx.stroke();

    // jmenovka
    if (this.cam.scale > 0.45) {
      const label = m.rank ? `${m.rank}. ${m.team.id}` : m.team.id;
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      const w = ctx.measureText(label).width + 8;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x - w / 2, y - r - 20, w, 15);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.fillText(label, x, y - r - 8);
    }
  }

  handleEvents() {
    const race = this.race;
    while (race.events.length) {
      const e = race.events.shift();
      if (e.type === 'finish') {
        const n = e.rank === 1 ? 120 : 25;
        const p = e.marble.body.position;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2, s = 150 + Math.random() * (e.rank === 1 ? 500 : 200);
          this.particles.push({
            x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 300, life: 1.5 + Math.random(),
            s: 4 + Math.random() * 5, color: Math.random() < 0.5 ? e.marble.team.color : ['#fff', '#ffb627'][i % 2],
          });
        }
      } else if (e.type === 'nudge') {
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * Math.PI * 2;
          this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.5, s: 3, color: '#9aa6bf' });
        }
      }
    }
  }

  // ------------------------------------------------------------- minimapa
  miniTransform() {
    const t = this.race.track;
    const W = this.mini.width, H = this.mini.height;
    const h = t.bottom - t.top;
    const s = Math.min(W / WORLD_W, H / h);
    const ox = (W - WORLD_W * s) / 2;
    return { s, ox, top: t.top };
  }

  drawMinimap() {
    const { mctx: ctx, mini, race } = this;
    if (!race) return;
    const { s, ox, top } = this.miniTransform();
    if (!this.miniCache) {
      const c = document.createElement('canvas');
      c.width = mini.width; c.height = mini.height;
      const cx = c.getContext('2d');
      cx.fillStyle = '#0b0e15'; cx.fillRect(0, 0, c.width, c.height);
      cx.save(); cx.translate(ox, -top * s); cx.scale(s, s);
      cx.fillStyle = '#141c2e'; cx.fillRect(0, top, WORLD_W, race.track.bottom - top);
      for (const body of race.track.bodies.concat(race.track.dynamic)) {
        if (body.kind === 'side') continue;
        cx.fillStyle = (STYLE[body.kind] || STYLE.wall).fill;
        const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
        for (const part of parts) {
          cx.beginPath();
          if (part.circleRadius) cx.arc(part.position.x, part.position.y, Math.max(part.circleRadius, 8), 0, Math.PI * 2);
          else { const v = part.vertices; cx.moveTo(v[0].x, v[0].y); for (const p of v) cx.lineTo(p.x, p.y); }
          cx.fill();
        }
      }
      cx.fillStyle = '#fff'; cx.fillRect(0, race.track.finishY - 15, WORLD_W, 30);
      cx.restore();
      this.miniCache = c;
    }
    ctx.drawImage(this.miniCache, 0, 0);
    // výřez kamery
    const c = this.cam, H = this.canvas.height;
    const vy0 = c.y - H / 2 / c.scale, vy1 = c.y + H / 2 / c.scale;
    ctx.strokeStyle = 'rgba(255,182,39,0.8)'; ctx.lineWidth = 1.5 * this.dpr;
    ctx.strokeRect(ox, (vy0 - top) * s, WORLD_W * s, (vy1 - vy0) * s);
    for (const m of race.marbles) {
      ctx.beginPath();
      ctx.arc(ox + m.body.position.x * s, (m.body.position.y - top) * s, 3.2 * this.dpr, 0, Math.PI * 2);
      ctx.fillStyle = m.team.color; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  minimapToWorldY(clientY) {
    const r = this.mini.getBoundingClientRect();
    const { s, top } = this.miniTransform();
    return ((clientY - r.top) * this.dpr) / s + top;
  }
}

return { STYLE, drawBody, Renderer };
})();

__m['custom-maps'] = (function () {
// Vlastní mapy z editoru – uložení v prohlížeči, export/import a sdílecí odkazy.
const { SEGMENTS, WORLD_W } = __m['track'];
const KEY = 'marble-cup-maps';
const MAX_ITEMS = 400;

function loadCustomMaps() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.map(sanitizeMap).filter(Boolean) : [];
  } catch { return []; }
}

function saveAll(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

function upsertMap(map) {
  const list = loadCustomMaps();
  const i = list.findIndex((m) => m.id === map.id);
  if (i >= 0) list[i] = map; else list.push(map);
  saveAll(list);
}

function deleteMap(id) { saveAll(loadCustomMaps().filter((m) => m.id !== id)); }

function newMapId() { return 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

// ---------------------------------------------------------------- validace
const num = (v, min, max, def) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

function sanitizeItem(it) {
  if (!it || typeof it !== 'object') return null;
  const X = (v) => num(v, 0, WORLD_W, WORLD_W / 2), Y = (v) => num(v, 0, 3000, 0);
  switch (it.t) {
    case 'ramp': return { t: 'ramp', x1: X(it.x1), y1: Y(it.y1), x2: X(it.x2), y2: Y(it.y2) };
    case 'peg': return { t: 'peg', x: X(it.x), y: Y(it.y), r: num(it.r, 4, 20, 8) };
    case 'bumper': return { t: 'bumper', x: X(it.x), y: Y(it.y), r: num(it.r, 12, 60, 26) };
    case 'spinner': return { t: 'spinner', x: X(it.x), y: Y(it.y), r: num(it.r, 40, 300, 120), cross: !!it.cross };
    case 'seesaw': return { t: 'seesaw', x: X(it.x), y: Y(it.y), len: num(it.len, 100, 600, 300) };
    default: return null;
  }
}

function sanitizeEntry(e) {
  if (typeof e === 'string') return e === 'random' || (SEGMENTS[e] && e !== 'custom') ? e : null;
  if (e && typeof e === 'object' && e.type === 'custom') {
    const items = Array.isArray(e.items) ? e.items.slice(0, MAX_ITEMS).map(sanitizeItem).filter(Boolean) : [];
    return { type: 'custom', height: num(e.height, 150, 3000, 600), items };
  }
  return null;
}

function sanitizeMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.sequence)) return null;
  const sequence = m.sequence.slice(0, 60).map(sanitizeEntry).filter(Boolean);
  const id = typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id) ? m.id : newMapId();
  return {
    id, custom: true,
    name: String(m.name || 'Moje mapa').slice(0, 40),
    desc: String(m.desc || '').slice(0, 200),
    sequence,
  };
}

// ---------------------------------------------------------------- sdílení
function encodeMap(map) {
  const { id, name, desc, sequence } = map;
  const json = JSON.stringify({ id, name, desc, sequence });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeMap(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return sanitizeMap(JSON.parse(new TextDecoder().decode(bytes)));
}

function shareUrl(map) {
  const url = new URL('index.html', location.href);
  url.search = '';
  url.hash = 'map=' + encodeMap(map);
  return url.toString();
}

// Pokud stránka přišla se sdílenou mapou v adrese, uloží ji a vrátí její id.
function importFromHash() {
  const m = location.hash.match(/^#map=([\w-]+)$/);
  if (!m) return null;
  try {
    const map = decodeMap(m[1]);
    if (!map) return null;
    const existing = loadCustomMaps().find((q) => q.id === map.id);
    if (existing && JSON.stringify(existing.sequence) !== JSON.stringify(map.sequence)) map.id = newMapId();
    upsertMap(map);
    history.replaceState(null, '', location.pathname + location.search);
    return map.id;
  } catch { return null; }
}

return { loadCustomMaps, upsertMap, deleteMap, newMapId, sanitizeMap, encodeMap, decodeMap, shareUrl, importFromHash };
})();

__m['main'] = (function () {
// Hlavní smyčka a UI.
const { TEAMS, flagDataUrl } = __m['teams'];
const { MAPS } = __m['maps'];
const { Race, STEP_MS } = __m['race'];
const { Renderer } = __m['render'];
const { randomSeed } = __m['rng'];
const { loadCustomMaps, importFromHash } = __m['custom-maps'];
const $ = (id) => document.getElementById(id);
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const CHAMP_KEY = 'marble-cup-championship';

const renderer = new Renderer($('game'), $('minimap'));
let race = null;
let speed = 1;
let countdown = 0;
let acc = 0;
let resultsShown = false;
const flags = Object.fromEntries(TEAMS.map((t) => [t.id, flagDataUrl(t)]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- UI setup
const sharedId = importFromHash(); // mapa ze sdíleného odkazu
const customMaps = loadCustomMaps();
const allMaps = () => MAPS.concat(customMaps);

function fillMapSelect() {
  const sel = $('mapSelect');
  const add = (parent, m) => { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; parent.appendChild(o); };
  const g1 = document.createElement('optgroup'); g1.label = 'Předlohy';
  MAPS.forEach((m) => add(g1, m));
  sel.appendChild(g1);
  if (customMaps.length) {
    const g2 = document.createElement('optgroup'); g2.label = 'Moje mapy';
    customMaps.forEach((m) => add(g2, { ...m, name: '★ ' + m.name }));
    sel.appendChild(g2);
  }
}
fillMapSelect();

const params = new URLSearchParams(location.search);
const wantedMap = sharedId || params.get('map');
if (wantedMap && allMaps().some((m) => m.id === wantedMap)) $('mapSelect').value = wantedMap;
$('editorLink').onclick = () => {
  const m = allMaps().find((q) => q.id === $('mapSelect').value);
  location.href = 'editor.html' + (m?.custom ? '?map=' + encodeURIComponent(m.id) : '');
};
if (params.get('seed')) $('seedInput').value = params.get('seed');

document.querySelectorAll('#speedGroup button').forEach((btn) => {
  btn.onclick = () => {
    speed = parseFloat(btn.dataset.speed);
    document.querySelectorAll('#speedGroup button').forEach((b) => b.classList.toggle('active', b === btn));
  };
});
$('cameraSelect').onchange = (e) => {
  renderer.mode = e.target.value;
  if (renderer.mode === 'team' && !renderer.followTeam && race) renderer.followTeam = race.standings()[0].team.id;
  if (renderer.mode === 'free') renderer.freeY = renderer.cam.y;
};
$('game').addEventListener('wheel', (e) => {
  e.preventDefault();
  setCamera('free');
  renderer.freeY = (renderer.freeY ?? renderer.cam.y) + e.deltaY * 1.5;
}, { passive: false });
$('minimap').addEventListener('click', (e) => {
  if (!race) return;
  setCamera('free');
  renderer.freeY = renderer.minimapToWorldY(e.clientY);
});

function setCamera(mode) {
  renderer.mode = mode;
  $('cameraSelect').value = mode;
}

$('startBtn').onclick = startRace;
$('introStart').onclick = startRace;
$('resetChamp').onclick = () => {
  if (confirm('Opravdu vynulovat šampionát?')) { localStorage.removeItem(CHAMP_KEY); renderChamp(); }
};

// ---------------------------------------------------------------- závod
function startRace(opts = {}) {
  const map = allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  race = new Race({ map, seed, teams: TEAMS });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  $('seedLabel').textContent = `${map.name} · seed: ${seed}`;
  $('mapInfo').innerHTML = `<b>${esc(map.name)}</b><br>${esc(map.desc || '')}<br><br>Sekcí: ${race.sequence.length}`;
  $('intro').classList.add('hidden');
  $('results').classList.add('hidden');
  resultsShown = false;
  countdown = 3;
  acc = 0;
  const url = new URL(location.href);
  url.searchParams.set('map', map.id); url.searchParams.set('seed', seed);
  history.replaceState(null, '', url);
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

function renderStandings() {
  if (!race) return;
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const leaderY = list.find((m) => !m.finished)?.body.position.y;
  const ol = $('standings');
  const html = list.map((m, i) => {
    let info;
    if (m.finished) info = i === 0 ? fmtTime(m.finishTime) : `+${(m.finishTime - winnerT).toFixed(2)} s`;
    else if (m.dnf) info = 'DNF';
    else info = `${Math.round(race.progress(m) * 100)} %`;
    const cls = [m.finished ? 'finished' : '', renderer.followTeam === m.team.id && renderer.mode === 'team' ? 'followed' : ''].join(' ');
    return `<li class="${cls}" data-team="${m.team.id}"><span class="pos">${i + 1}.</span><img class="flag" src="${flags[m.team.id]}"><span class="name">${m.team.name}</span><span class="info">${info}</span></li>`;
  }).join('');
  if (ol.innerHTML !== html) ol.innerHTML = html;
}

$('standings').addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  renderer.followTeam = li.dataset.team;
  setCamera('team');
});

// ---------------------------------------------------------------- šampionát
function loadChamp() {
  try { return JSON.parse(localStorage.getItem(CHAMP_KEY)) || { races: 0, teams: {} }; } catch { return { races: 0, teams: {} }; }
}

function awardPoints() {
  const champ = loadChamp();
  champ.races++;
  race.standings().forEach((m, i) => {
    const t = (champ.teams[m.team.id] ||= { points: 0, wins: 0, podiums: 0 });
    if (m.finished) {
      t.points += POINTS[i] || 0;
      if (i === 0) t.wins++;
      if (i < 3) t.podiums++;
    }
  });
  localStorage.setItem(CHAMP_KEY, JSON.stringify(champ));
  renderChamp();
}

function renderChamp() {
  const champ = loadChamp();
  const rows = TEAMS.map((t) => ({ team: t, ...(champ.teams[t.id] || { points: 0, wins: 0, podiums: 0 }) }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins);
  $('champ').innerHTML = `<tr><th></th><th>Tým</th><th class="num">🥇</th><th class="num">Body</th></tr>` +
    rows.map((r, i) => `<tr><td>${i + 1}.</td><td><img class="flag" style="width:14px;height:14px;vertical-align:-2px" src="${flags[r.team.id]}"> ${r.team.name}</td><td class="num">${r.wins}</td><td class="num"><b>${r.points}</b></td></tr>`).join('') +
    `<tr><td colspan="4" class="muted" style="text-align:left">Odjeto závodů: ${champ.races}</td></tr>`;
}

function showResults() {
  awardPoints();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const medals = ['🥇', '🥈', '🥉'];
  const rows = list.map((m, i) => `<tr><td>${medals[i] || i + 1 + '.'}</td><td><img class="flag" style="vertical-align:middle" src="${flags[m.team.id]}"> ${m.team.name}</td>
    <td>${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td>
    <td>${m.finished ? '+' + (POINTS[i] || 0) : '0'} b.</td></tr>`).join('');
  $('results').innerHTML = `<div class="box"><h2>🏁 Vítěz: ${list[0].team.name}</h2>
    <div class="podium">${esc(race.map.name)} · seed ${esc(race.seed)}</div>
    <table>${rows}</table>
    <div class="buttons"><button class="primary" id="nextRace">▶ Další závod</button><button id="replayRace">↻ Stejný seed znovu</button><button id="closeResults">Zavřít</button></div></div>`;
  $('results').classList.remove('hidden');
  $('nextRace').onclick = () => { $('seedInput').value = ''; startRace(); };
  $('replayRace').onclick = () => startRace({ seed: race.seed });
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// ---------------------------------------------------------------- smyčka
let last = performance.now();
function frame(now) {
  const realDt = Math.min((now - last) / 1000, 0.1);
  last = now;

  if (race) {
    if (countdown > 0) {
      countdown -= realDt;
      const n = Math.ceil(countdown);
      $('countdown').classList.remove('hidden');
      $('countdown').textContent = countdown > 0.0 ? (n > 0 ? n : 'START!') : 'START!';
      if (countdown <= 0) {
        race.start();
        setTimeout(() => $('countdown').classList.add('hidden'), 600);
      }
    } else if (race.state === 'running') {
      acc += realDt * 1000 * speed;
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
    }
    if (race.state === 'finished' && !resultsShown) {
      resultsShown = true;
      setTimeout(showResults, 1200);
    }
    $('timer').textContent = fmtTime(race.time);
    renderStandings();
  }
  renderer.draw(realDt);
  requestAnimationFrame(frame);
}

renderChamp();
requestAnimationFrame(frame);
if (params.get('seed') || params.get('autostart') || sharedId) startRace();

// pro ladění v konzoli
window.marble = { get race() { return race; }, startRace, renderer };

return {  };
})();
})();
