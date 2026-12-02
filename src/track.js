// Procedurální generátor tratě. Každý segment je funkce (builder, rng, params).
// Trať vede shora dolů, kuličky padají gravitací.
const { Bodies, Body, Constraint } = Matter;

export const WORLD_W = 900;
export const WALL = 20;           // vnitřní hrana levé stěny
export const MARBLE_R = 13;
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

export const SEGMENTS = {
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

export function buildTrack(sequence, rng) {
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
