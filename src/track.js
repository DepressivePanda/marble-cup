// Procedurální generátor tratě. Každá překážka je funkce (builder, rng, params) → nové y.
// Trať vede shora dolů, kuličky padají gravitací. Mezi etapami jsou fronty s hromadným startem.
const { Bodies, Body, Constraint, Vertices } = Matter;
import { kitOf } from './themes.js';

export const WORLD_W = 900;      // šířka jednoho „okna" trati (trať se může posouvat do stran)
export const WALL = 20;           // vnitřní hrana levé stěny
export const MARBLE_R = 20;
const D = MARBLE_R * 2;
let L = WALL, R = WORLD_W - WALL, INNER = R - L, CX = WORLD_W / 2;
// okno trati: všechny překážky se staví mezi L a R; přejezd (traverse) okno posune do strany
function setWin(ox) { L = ox + WALL; R = ox + WORLD_W - WALL; INNER = R - L; CX = ox + WORLD_W / 2; }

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
    this.decor = [];        // malé popisky (ZKRATKA, PAST…)
    this.pens = [];         // čekací fronty
    this.scales = [];       // váhy (otevírají se podle hmotnosti kuličky)
    this.rollers = [];      // poháněné válce
    this.winds = [];        // pásy větru
    this.magnets = [];      // elektromagnety
    this.tubes = [];        // skleněné trubky (jen vzhled)
    this.bends = [];        // zatáčky trubek (jen vzhled)
    this.waters = [];       // vodní nádrže
    this.narrow = null;     // { x0, x1, y } – úzká sekce (kamera přiblíží)
    this.wells = [];        // černé díry / víry
    this.portals = [];      // portály – vstup do bočního tunelu
    this.orbits = [];       // dráhy oběžnic (jen vzhled)
    this.crystals = [];     // rozbitné terče
    this.geysers = [];      // gejzíry
    this.saucers = [];      // pinballové jamky (chytí kuličku a vykopnou ji)
    this.drops = [];        // padací terče (banky)
    this.wires = [];        // drátěné rampy s loopingem (vstup = čidlo, pak jízda trubkou)
    this.ox = 0;            // levý okraj aktuálního okna
    this.rails = [];        // plynulé kolejnice/oblouky – fyzika z úseček, vykreslí se jako jeden kus
    this.noHop = [];        // obdélníky, kde kulička neskáče (otočky)
    this.paths = [];        // osy tras v sekci (pořadí podle ujeté dráhy, ne jen podle výšky)
    this.live = { bodies: [] }; // kuličky (doplní závod) – závory na ně nesjedou
    this.currents = [];     // proudy na kolejích (akvadukt, řeka, dopravník) – postrkují kuličky po směru
    this.lifts = [];        // výtahy z editoru dílů (kabina, semafor, šachta)
    this.ptubes = [];       // sací tuby z editoru dílů (osa = střed kuličky)
    this.launchers = [];    // katapulty z editoru dílů
    this.semas = [];        // semafory / dveře (stav pro vykreslení)
  }

  add(body, kind) {
    body.kind = kind;
    this.bodies.push(body);
    return body;
  }

  // Úsečka se zaoblenými konci (rampa, stěna). Rampa, která vychází výš ze stěny, dostane u stěny oblouk
  // místo ostrého rohu – kuličky, které na ni přiletí s hybností ke stěně, se v oblouku otočí a nehromadí se.
  line(x1, y1, x2, y2, t = 18, kind = 'ramp', opts = {}) {
    if ((kind === 'ramp' || kind === 'ice' || kind === 'sand') && !opts.noFillet) {
      const atW = (x) => Math.abs(x - L) < 1.5 || Math.abs(x - R) < 1.5;
      let W = null, O = null;
      if (atW(x1) && !atW(x2)) { W = { x: x1, y: y1 }; O = { x: x2, y: y2 }; } else if (atW(x2) && !atW(x1)) { W = { x: x2, y: y2 }; O = { x: x1, y: y1 }; }
      const dx = W ? Math.abs(O.x - W.x) : 0, sl = W ? (O.y - W.y) / dx : 0;
      if (W && dx > 160 && sl > 0.04 && sl < 1.4) {
        const d = Math.sign(O.x - W.x), Rf = 64, k = Math.hypot(1, sl);
        const C = { x: W.x + d * Rf, y: W.y + Rf * sl - Rf * k };
        const n = { x: (-sl * d) / k, y: 1 / k };
        const a0 = Math.atan2(0, -d), a1 = Math.atan2(n.y, n.x);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const N = 8, P = [];
        for (let i = 0; i <= N; i++) { const a = a0 + (da * i) / N; P.push({ x: C.x + Math.cos(a) * Rf, y: C.y + Math.sin(a) * Rf }); }
        const bodies = this.poly(P.concat([O]), t, kind, { ...opts, fillet: true });
        // vlastní rampa (poslední díl) není oblouk – smí na ni zóny
        const main = bodies[bodies.length - 1];
        delete main.fillet;
        return main;
      }
    }
    const { noFillet, fillet, surf, ...bo } = opts;
    opts = bo;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const body = Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len + t, t, {
      isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1),
      chamfer: { radius: t / 2 - 0.5 }, friction: 0.05, restitution: 0.2, ...opts,
    });
    body.len = len; body.th = t / 2;
    if (fillet) body.fillet = true;
    if (surf) { body.surf = surf; body.dh = Math.sign((y2 - y1) * (x2 - x1)) || 0; } // dh: směr z kopce (±x)
    return this.add(body, kind);
  }

  // Lomená kolejnice / oblouk: fyzikálně úsečky, vykreslí se jako jeden plynulý profil (bez švů ve spojích)
  poly(pts, t = 18, kind = 'ramp', opts = {}) {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const bd = this.line(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, t, kind, { ...opts, noFillet: true });
      bd.hide = true; out.push(bd);
    }
    const { noFillet, fillet, ...rest } = opts;
    this.rails.push({ pts: pts.map((p) => ({ x: p.x, y: p.y })), t, kind, surf: rest.surf || null });
    return out;
  }

  circle(x, y, r, kind = 'peg', opts = {}) {
    const body = Bodies.circle(x, y, r, { isStatic: true, friction: 0.02, restitution: 0.5, ...opts });
    return this.add(body, kind);
  }

  compound(parts, kind) {
    const body = parts.length > 1 ? Body.create({ parts }) : parts[0];
    Body.setStatic(body, true);
    body.friction = 0.05; body.restitution = 0.3;
    return this.add(body, kind);
  }

  // Kinematické těleso otáčené kolem pevného bodu (px, py); angleFn(t) → úhel
  pivot(body, px, py, angleFn) {
    const ox = body.position.x - px, oy = body.position.y - py;
    const k = {
      body,
      update: (t) => {
        const a = angleFn(t), c = Math.cos(a), s = Math.sin(a);
        Body.setAngle(body, a, true);
        Body.setPosition(body, { x: px + ox * c - oy * s, y: py + ox * s + oy * c }, true);
      },
    };
    k.update(0);
    this.kinematic.push(k);
  }

  slide(body, fn) {
    const x0 = body.position.x, y0 = body.position.y;
    const k = { body, update: (t) => { const d = fn(t); Body.setPosition(body, { x: x0 + d.x, y: y0 + d.y }, true); } };
    k.update(0);
    this.kinematic.push(k);
  }

  text(text, x, y, color) { this.decor.push({ text, x, y, color }); }
}

// Pomocník: časovaná "brána" 0 = zavřeno, 1 = otevřeno, s plynulými přechody
function timedOpen(t, period, openDur, offset, ramp = 0.25) {
  const ph = (t + offset) % period;
  const start = period - openDur - 2 * ramp;
  if (ph < start) return 0;
  if (ph < start + ramp) return (ph - start) / ramp;
  if (ph < start + ramp + openDur) return 1;
  return 1 - (ph - start - ramp - openDur) / ramp;
}

// ---------------------------------------------------------------- základní prvky

function addSpinner(b, rng, cx, y, radius, cross, w) {
  const t = 16;
  const parts = [Bodies.rectangle(cx, y, radius * 2, t, { chamfer: { radius: 7 } })];
  if (cross) parts.push(Bodies.rectangle(cx, y, t, radius * 2, { chamfer: { radius: 7 } }));
  const body = b.compound(parts, 'spinner');
  body.deco = { type: 'spinner', r: radius, cross, w };
  b.circle(cx, y, 15, 'hub');
  const a0 = rng.range(0, Math.PI);
  b.kinematic.push({ body, update: (tt) => Body.setAngle(body, a0 + w * tt, true) });
  return body;
}

function addSeesaw(b, rng, cx, cy, len) {
  const plank = Bodies.rectangle(cx, cy, len, 16, {
    chamfer: { radius: 7 }, density: 0.006, frictionAir: 0.03, friction: 0.08, angle: rng.range(-0.2, 0.2),
  });
  plank.kind = 'seesaw';
  plank.deco = { type: 'seesaw', cx, cy, len };
  b.dynamic.push(plank);
  b.constraints.push(Constraint.create({ pointA: { x: cx, y: cy }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 }));
  b.circle(cx, cy, 9, 'hub', { collisionFilter: { mask: 0 } });
  const stop = (len / 2) * 0.85;
  b.circle(cx - stop, cy + stop * 0.42 + 14, 8, 'peg');
  b.circle(cx + stop, cy + stop * 0.42 + 14, 8, 'peg');
}

// trychtýř ze stěn do hrdla (cx, y) o šířce gap
function funnelTo(b, y0, cx, y, gap, t = 18, jitter = 0) {
  b.line(L, y0 + jitter, cx - gap / 2 - t / 2, y, t, 'ramp');
  b.line(R, y0 - jitter, cx + gap / 2 + t / 2, y, t, 'ramp');
}

// ---------------------------------------------------------------- 1. Klikatice
function zigzag(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.count ?? rng.int(3, 5);
  let side = p.side ?? rng.int(0, 1);
  let y = b.y + 50;
  let prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const len = w * rng.range(0.6, 0.74);
    const slope = rng.range(0.2, 0.32);
    const xWall = side === 0 ? left : right;
    const xEnd = side === 0 ? left + len : right - len;
    let yStart = y;
    if (prevEndX !== null) yStart = prevEndY + rng.range(120, 160) - Math.abs(xWall - prevEndX) * slope;
    const yEnd = yStart + len * slope;
    b.line(xWall, yStart, xEnd, yEnd, 18, 'ramp');
    if (rng.chance(0.3)) {
      const t = rng.range(0.35, 0.75);
      b.circle(xWall + (xEnd - xWall) * t, yStart + (yEnd - yStart) * t - 7, 10, 'peg');
    }
    prevEndX = xEnd; prevEndY = yEnd;
    side = 1 - side;
  }
  return prevEndY + 110;
}

// ---------------------------------------------------------------- 2. Plinko
function pegs(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.cols ?? Math.max(2, Math.floor(w / rng.range(118, 130)));
  const sp = w / n;
  const r = 7;
  const rows = p.rows ?? rng.int(6, 9);
  const dy = sp * rng.range(0.75, 0.9);
  const jitter = rng.range(0, 5);
  const jackpot = p.left === undefined ? rng.int(2, rows - 1) : -1;
  let y = b.y + 60;
  for (let row = 0; row < rows; row++) {
    const odd = row % 2 === 1;
    const count = odd ? n : n + 1;
    for (let k = 0; k < count; k++) {
      let x = left + (odd ? (k + 0.5) * sp : k * sp);
      const edge = !odd && (k === 0 || k === n);
      if (!edge) x += rng.range(-jitter, jitter);
      if (row === jackpot && k === Math.floor(count / 2)) { b.circle(x, y, 17, 'bumper', { restitution: 0.9 }); continue; }
      b.circle(x, y + (edge ? 0 : rng.range(-jitter, jitter)), edge ? 12 : r, 'peg', { restitution: 0.55 });
    }
    y += dy;
  }
  return y + 50;
}

// ---------------------------------------------------------------- 3. Vrtule
function spinners(b, rng) {
  const rows = rng.int(2, 3);
  let y = b.y + 60;
  for (let i = 0; i < rows; i++) {
    const double = rng.chance(0.55);
    const radius = double ? rng.range(105, 140) : rng.range(160, 230);
    const centers = double
      ? [L + INNER * 0.26 + rng.range(-15, 15), R - INNER * 0.26 + rng.range(-15, 15)]
      : [rng.range(L + radius + 70, R - radius - 70)];
    b.line(L, y - 10, L + 60, y + 30, 14, 'ramp');
    b.line(R, y - 10, R - 60, y + 30, 14, 'ramp');
    y += radius + 60;
    const dir = rng.sign();
    centers.forEach((cx, j) => addSpinner(b, rng, cx, y, radius, rng.chance(0.5), dir * rng.range(1.2, 2.2) * (j ? -1 : 1)));
    y += radius + 50;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 4. Trychtýř
function funnel(b, rng) {
  const gap = rng.range(120, 160);
  const cx = rng.range(L + 220, R - 220);
  const depth = rng.range(220, 320);
  const y0 = b.y + 40;
  const bottom = y0 + depth;
  funnelTo(b, y0, cx, bottom, gap, 18, rng.range(-40, 40));
  let y = bottom + 70;
  const roll = rng.next();
  if (roll < 0.45) {
    y += 50;
    b.circle(cx + rng.range(-15, 15), y, rng.range(24, 30), 'bumper', { restitution: 0.9 });
    y += 100;
  } else {
    const radius = rng.range(100, 130);
    y += radius + 30;
    addSpinner(b, rng, cx, y, radius, false, rng.sign() * rng.range(1.6, 2.6));
    y += radius + 50;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 5. Pinball
function bumpers(b, rng) {
  const h = rng.range(500, 680);
  const count = rng.int(6, 9);
  const placed = [];
  let tries = 0;
  while (placed.length < count && tries++ < 500) {
    const r = rng.range(22, 34);
    const x = rng.range(L + r + 70, R - r - 70);
    const y = b.y + 90 + rng.range(0, h);
    if (placed.every((q) => Math.hypot(q.x - x, q.y - y) > q.r + r + 80)) placed.push({ x, y, r });
  }
  for (const q of placed) b.circle(q.x, q.y, q.r, 'bumper', { restitution: 0.9 });
  // pinballové "praky" u stěn
  const yk = b.y + h + 170;
  b.line(L, yk, L + 170, yk + 100, 16, 'kicker');
  b.line(R, yk, R - 170, yk + 100, 16, 'kicker');
  return yk + 200;
}

// ---------------------------------------------------------------- 6. Písty
function pistons(b, rng) {
  const count = rng.int(2, 4);
  let y = b.y + 90;
  for (let i = 0; i < count; i++) {
    const len = rng.range(240, 360);
    const tilt = rng.range(0.08, 0.16) * rng.sign();
    const minX = L + len / 2 + 75, maxX = R - len / 2 - 75;
    const cx = (minX + maxX) / 2, amp = (maxX - minX) / 2;
    const body = Bodies.rectangle(cx, y, len, 18, { isStatic: true, angle: tilt, chamfer: { radius: 8 }, friction: 0.08 });
    b.add(body, 'piston');
    // hydraulika: válec od stěny k plošině, vodicí kolejnice pod dráhou plošiny
    body.mach = { type: 'piston', x0: cx, y, amp, len, tilt, wall: rng.sign() };
    const w = rng.range(0.7, 1.5), ph = rng.range(0, Math.PI * 2);
    b.slide(body, (t) => ({ x: amp * Math.sin(w * t + ph), y: 0 }));
    y += rng.range(180, 220);
  }
  return y + 60;
}

// ---------------------------------------------------------------- 7. Mlýnek
function paddleWheel(b, rng) {
  const rw = rng.range(130, 155);
  const cx = rng.range(L + rw + 150, R - rw - 150);
  const y0 = b.y + 40;
  const cy = y0 + rw + 170;
  const t = 18;
  b.line(L, y0, cx - rw - 16 - t / 2, cy, t, 'ramp');
  b.line(R, y0 + rng.range(-30, 30), cx + rw + 16 + t / 2, cy, t, 'ramp');
  const n = 4;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    parts.push(Bodies.rectangle(cx + (Math.cos(a) * rw) / 2, cy + (Math.sin(a) * rw) / 2, rw, 14, { angle: a, chamfer: { radius: 6 } }));
  }
  parts.push(Bodies.circle(cx, cy, 26));
  const wheel = b.compound(parts, 'spinner');
  const w = rng.sign() * rng.range(0.8, 1.4);
  wheel.deco = { type: 'wheel', r: rw, n, w };
  b.kinematic.push({ body: wheel, update: (tt) => Body.setAngle(wheel, w * tt, true) });
  return cy + rw + 130;
}

// ---------------------------------------------------------------- 8. Houpačky
function seesaw(b, rng) {
  const count = rng.int(1, 2);
  const y = b.y + 90;
  const positions = count === 2 ? [L + INNER * 0.3, R - INNER * 0.3] : [rng.range(L + 280, R - 280)];
  for (const cx0 of positions) {
    const cx = cx0 + rng.range(-25, 25);
    const len = count === 2 ? rng.range(240, 290) : rng.range(330, 420);
    addSeesaw(b, rng, cx, y + rng.range(0, 60), len);
  }
  return y + 300;
}

// ---------------------------------------------------------------- 9. Rozdvojka (oklika vs. loterie)
function split(b, rng) {
  const cx = rng.range(L + INNER * 0.42, R - INNER * 0.42);
  const y0 = b.y + 50;
  const t = 20;
  b.circle(cx, y0, 20, 'bumper', { restitution: 0.9 });
  const zigLeft = rng.chance(0.5);
  b.y = y0 + 30;
  const endL = zigLeft ? zigzag(b, rng, { left: L, right: cx - t / 2, count: rng.int(3, 4) }) : pegs(b, rng, { left: L, right: cx - t / 2, rows: rng.int(5, 7) });
  b.y = y0 + 30;
  const endR = zigLeft ? pegs(b, rng, { left: cx + t / 2, right: R, rows: rng.int(5, 7) }) : zigzag(b, rng, { left: cx + t / 2, right: R, count: rng.int(3, 4) });
  b.text(zigLeft ? 'OKLIKA' : 'LOTERIE', (L + cx) / 2, y0 + 10);
  b.text(zigLeft ? 'LOTERIE' : 'OKLIKA', (cx + R) / 2, y0 + 10);
  const y1 = Math.max(endL, endR);
  b.line(cx, y0, cx, y1 - 50, t, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 10. Kyvadla
function pendulums(b, rng) {
  const n = rng.int(3, 4);
  let side = rng.int(0, 1);
  let prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const len = INNER * rng.range(0.66, 0.74);
    const slope = rng.range(0.2, 0.26);
    const Lp = rng.range(110, 140);
    const xWall = side === 0 ? L : R;
    const xEnd = side === 0 ? L + len : R - len;
    const yStart = prevEndX === null ? b.y + Lp + 80 : prevEndY + Lp + 100 - Math.abs(xWall - prevEndX) * slope;
    const yEnd = yStart + len * slope;
    b.line(xWall, yStart, xEnd, yEnd, 18, 'ramp');
    // kyvadlo nad rampou
    const px = xWall + (xEnd - xWall) * rng.range(0.5, 0.68);
    const surface = yStart + Math.abs(px - xWall) * slope - 9;
    const headR = 24;
    const headY = surface - 8 - headR;
    const py = headY - Lp;
    const body = b.compound([
      Bodies.rectangle(px, py + Lp / 2, 10, Lp),
      Bodies.circle(px, headY, headR),
    ], 'pendulum');
    body.restitution = 0.6;
    body.deco = { type: 'pendulum', px, py, Lp, headR };
    // amplituda > 1 rad: v krajních polohách se kladivo zvedne nad kuličky a pustí je dál
    const A = rng.range(1.05, 1.3), w = rng.range(1.5, 2.1), ph = rng.range(0, Math.PI * 2);
    b.pivot(body, px, py, (t) => A * Math.sin(w * t + ph));
    b.circle(px, py, 9, 'hub');
    prevEndX = xEnd; prevEndY = yEnd;
    side = 1 - side;
  }
  return prevEndY + 110;
}

// ---------------------------------------------------------------- 11. Buben
function drum(b, rng) {
  const Rr = rng.range(170, 200);
  const cx = rng.range(L + Rr + 115, R - Rr - 115);
  const y0 = b.y + 40;
  const fy = y0 + 200;
  funnelTo(b, y0, cx, fy, 130);
  const cy = fy + 70 + Rr;
  const N = 30, seg = (2 * Math.PI * Rr) / N;
  const openings = new Set([0, 1, 2, 15, 16, 17]);
  const parts = [];
  for (let i = 0; i < N; i++) {
    if (openings.has(i)) continue;
    const a = ((i + 0.5) / N) * Math.PI * 2;
    parts.push(Bodies.rectangle(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, seg + 4, 14, { angle: a + Math.PI / 2 }));
  }
  const body = b.compound(parts, 'drum');
  const w = rng.sign() * rng.range(0.55, 0.9), a0 = rng.range(0, Math.PI * 2);
  b.pivot(body, cx, cy, (t) => a0 + w * t);
  b.text('BUBEN', cx, cy + 6);
  const by = cy + Rr + 70;
  funnelTo(b, by, cx, by + 150, 140);
  return by + 230;
}

// ---------------------------------------------------------------- 12. Děravá patra
function shelves(b, rng) {
  const n = rng.int(4, 6);
  let y = b.y + 60;
  let dir = rng.sign();
  const t = 18;
  let lowY = y;
  for (let i = 0; i < n; i++) {
    const tilt = rng.range(0.08, 0.12);
    const gapEnd = 124; // široká mezera na konci patra – 16 kuliček se v ní nezaklíní
    const xHigh = dir > 0 ? L : R;
    const span = INNER - gapEnd;
    const yAt = (d) => y + d * tilt; // d = vzdálenost od vysokého konce
    // díry (zkratky)
    const holes = [];
    const hn = rng.int(1, 2);
    for (let k = 0; k < hn; k++) {
      const w = rng.range(62, 72);
      const c = span * rng.range(0.22, 0.78);
      if (holes.every((h) => Math.abs(h.c - c) > 160)) holes.push({ c, w });
    }
    holes.sort((a, b2) => a.c - b2.c);
    let d0 = 0;
    for (const h of holes) {
      const d1 = h.c - h.w / 2 - t / 2;
      b.line(xHigh + dir * d0, yAt(d0), xHigh + dir * d1, yAt(d1), t, 'ramp');
      d0 = h.c + h.w / 2 + t / 2;
    }
    b.line(xHigh + dir * d0, yAt(d0), xHigh + dir * span, yAt(span), t, 'ramp');
    lowY = yAt(span);
    y = lowY + rng.range(125, 150);
    dir = -dir;
  }
  return lowY + 130;
}

// ---------------------------------------------------------------- 13. Výhybka (krátká vs. dlouhá)
function switcher(b, rng) {
  const cx = CX + rng.range(-50, 50);
  const y0 = b.y + 40;
  const fy = y0 + 210;
  funnelTo(b, y0, cx, fy, 100);
  const ry = fy + 75;
  addSeesaw(b, rng, cx, ry, 180);
  const top = ry + 85;
  const t = 20;
  const longLeft = rng.chance(0.5);
  let endL, endR;
  b.y = top;
  if (longLeft) endL = zigzag(b, rng, { left: L, right: cx - t / 2, count: rng.int(4, 5), side: 1 });
  else { b.circle((L + cx) / 2 - 40, top + 160, 9, 'peg'); b.circle((L + cx) / 2 + 40, top + 300, 9, 'peg'); endL = top + 380; }
  b.y = top;
  if (!longLeft) endR = zigzag(b, rng, { left: cx + t / 2, right: R, count: rng.int(4, 5), side: 0 });
  else { b.circle((cx + R) / 2 + 40, top + 160, 9, 'peg'); b.circle((cx + R) / 2 - 40, top + 300, 9, 'peg'); endR = top + 380; }
  b.text(longLeft ? 'DLOUHÁ' : 'KRÁTKÁ', (L + cx) / 2, top + 20);
  b.text(longLeft ? 'KRÁTKÁ' : 'DLOUHÁ', (cx + R) / 2, top + 20);
  const y1 = Math.max(endL, endR);
  b.line(cx, top - 20, cx, y1 - 50, t, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 14. Tři cesty (zkratka / past / oklika)
function threeWay(b, rng) {
  const cx = CX;
  const y0 = b.y + 40;
  const fy = y0 + 200;
  funnelTo(b, y0, cx, fy, 120);
  const sy = fy + 150;
  addSpinner(b, rng, cx, sy, 100, false, rng.sign() * rng.range(1.8, 2.6));
  const top = sy + 150;
  const cw = INNER / 3;
  const roles = rng.shuffle(['short', 'trap', 'long']);
  const ends = [];
  const t = 20;
  roles.forEach((role, k) => {
    const a = L + k * cw + (k ? t / 2 : 0), z = L + (k + 1) * cw - (k < 2 ? t / 2 : 0);
    const mid = (a + z) / 2;
    if (role === 'short') {
      b.circle(mid - 35, top + 170, 9, 'peg');
      b.circle(mid + 35, top + 320, 9, 'peg');
      b.text('ZKRATKA', mid, top + 25, '#5fe08a');
      ends.push(top + 420);
    } else if (role === 'long') {
      b.y = top + 30;
      ends.push(zigzag(b, rng, { left: a, right: z, count: 4 }));
      b.text('OKLIKA', mid, top + 25, '#7db4ff');
    } else {
      // padací dvířka – otevírají se v intervalech
      const ty = top + 190;
      const len = z - a - 6;
      const door = Bodies.rectangle(a + 3 + len / 2, ty, len, 16, { isStatic: true, chamfer: { radius: 7 } });
      b.add(door, 'door');
      const P = rng.range(3.5, 5), off = rng.range(0, P);
      b.pivot(door, a + 3, ty, (tt) => 1.35 * timedOpen(tt, P, 1.1, off));
      b.circle(a + 3, ty, 8, 'hub');
      b.text('PAST', mid, top + 25, '#ff6b6b');
      ends.push(ty + len + 60);
    }
  });
  const y1 = Math.max(...ends);
  b.line(L + cw, top - 10, L + cw, y1 - 40, t, 'wall');
  b.line(L + 2 * cw, top - 10, L + 2 * cw, y1 - 40, t, 'wall');
  return y1 + 50;
}

// ---------------------------------------------------------------- 15. Semafory
function gates(b, rng) {
  const n = rng.int(3, 4);
  let y = b.y + 90;
  const tilt = 0.2, retract = 80, closedGap = 40;
  for (let i = 0; i < n; i++) {
    const gx = rng.range(L + 220, R - 220);
    const P = rng.range(2.8, 4), off = rng.range(0, P), open = 1.0;
    for (const s of [-1, 1]) {
      const xWall = s < 0 ? L - 40 : R + 40;
      const xEnd = gx + (s * closedGap) / 2;
      const len = Math.abs(xEnd - xWall);
      const yMid = y - (len / 2) * tilt;
      const body = Bodies.rectangle((xWall + xEnd) / 2, yMid, len, 16, { isStatic: true, angle: s < 0 ? Math.atan(tilt) : -Math.atan(tilt), chamfer: { radius: 7 } });
      b.add(body, 'door');
      body.mach = { type: 'door', s, x0: body.position.x, y0: yMid, xWall, xEnd, retract, tilt, P, off, open };
      b.slide(body, (tt) => ({ x: s * retract * timedOpen(tt, P, open, off), y: 0 }));
    }
    y += rng.range(200, 240);
  }
  return y + 40;
}

// ---------------------------------------------------------------- 16. Síto (projdou jen malé kuličky)
// Nízký tunel: kulička menší než světlost tunelu projede rovnou (zkratka).
// Velká se zarazí o strop a čeká na padací dvířka, která ji pustí do dlouhé okliky.
function sieve(b, rng, p = {}) {
  const thr = p.thr ?? rng.range(18.5, 21.5);   // poloměr – menší projedou
  const c = thr * 2;                            // světlost tunelu
  const s = p.side ?? rng.sign();               // +1 = tunel vede doprava
  const t = 18, slope = 0.12;
  const X = (d) => (s > 0 ? L + d : R - d);     // vzdálenost od výchozí stěny → x
  const y0 = b.y + 40;
  b.line(X(INNER), y0, X(80), y0 + 100, t, 'ramp');           // přívod k výchozí stěně
  const fy = y0 + 200;
  const Y = (d) => fy + d * slope;
  const dm = INNER * 0.36, dd = 130, dl = dm + dd - 24, dt = dm + dd + 150;
  b.line(X(0), Y(0), X(dm - 3), Y(dm - 3), t, 'ramp');         // podlaha před tunelem
  const door = Bodies.rectangle(X(dm) + (s * dd) / 2, Y(dm), dd, 16, { isStatic: true, chamfer: { radius: 7 } });
  b.add(door, 'door');
  const P = p.period ?? rng.range(2.0, 2.6), off = rng.range(0, P);
  b.pivot(door, X(dm), Y(dm), (tt) => Math.atan(slope) * s + s * 1.3 * timedOpen(tt, P, 0.6, off, 0.15));
  b.circle(X(dm), Y(dm), 8, 'hub');
  b.line(X(dm + dd + 3), Y(dm + dd + 3), X(dt), Y(dt), t, 'ramp');   // podlaha tunelu
  const cy = (d) => Y(d) - t / 2 - c - t / 2;                       // strop tunelu
  b.line(X(dl), cy(dl), X(dt - 30), cy(dt - 30), t, 'grate');
  b.line(X(dl), cy(dl), X(dl), y0 + (100 * (INNER - dl)) / (INNER - 80) + 22, t, 'wall');
  b.text(`SÍTO  ⌀ < ${c.toFixed(0)}`, X(dl + 80), cy(dl) - 26, '#e6eeff');
  const top = Y(dt) + 60;
  // velké: dlouhá klikatice pod podlahou
  const dv = dm + dd + 70;                                          // dělicí stěna
  b.y = Y(dm) + 140;
  const la = s > 0 ? L : X(dv) + 10, lz = s > 0 ? X(dv) - 10 : R;
  const endLong = zigzag(b, rng, { left: la, right: lz, count: 5, side: s > 0 ? 1 : 0 });
  b.text('VELKÉ ↓ OKLIKA', X(dm * 0.5), Y(dm * 0.5) + 50, '#7db4ff');
  // malé: rovnou dolů
  const mid = X((dv + INNER) / 2);
  b.circle(mid - 50, top + 120, 9, 'peg');
  b.circle(mid + 50, top + 260, 9, 'peg');
  b.text('MALÉ → ZKRATKA', mid, top + 30, '#5fe08a');
  const y1 = Math.max(endLong, top + 360);
  b.line(X(dv), Y(dv) + 20, X(dv), y1 - 50, 20, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 17. Váha (rozhoduje hmotnost)
// Plošina se propadne jen pod dost těžkou kuličkou. Lehké se po ní odkutálí jinam.
function scale(b, rng, p = {}) {
  const thr = p.thr ?? rng.range(0.92, 1.1);    // hmotnost (1 = 20 g)
  const trap = p.trap ?? rng.chance(0.4);       // true = těžké padají do pasti
  const s = p.side ?? rng.sign();
  const t = 18, slope = 0.1, OPEN = 1.25;
  const y0 = b.y + 40;
  const xa = s > 0 ? L : R;
  const cx = xa + s * INNER * 0.5;
  b.line(s > 0 ? R : L, y0, xa + s * 80, y0 + 120, t, 'ramp');
  const py = y0 + 240;
  const len = Math.abs(cx - xa) + 70;
  const ang = Math.atan(slope) * s;
  // vytvořeno vodorovně – pivot() ho natočí
  const plat = Bodies.rectangle(xa + (s * len) / 2, py, len, 18, { isStatic: true, chamfer: { radius: 8 } });
  b.add(plat, 'scale');
  const st = { amt: 0, openUntil: -1 };
  b.pivot(plat, xa, py, () => ang + s * OPEN * st.amt);
  b.scales.push({ x0: Math.min(xa, xa + s * len), x1: Math.max(xa, xa + s * len), xa, py, slope, thr, state: st, body: plat });
  b.circle(xa, py, 9, 'hub');
  b.text(`VÁHA  ≥ ${Math.round(thr * 20)} g`, (xa + cx) / 2, py - 40, '#ffe0a3');
  const nearTop = py + len * Math.sin(Math.atan(slope) + OPEN) + 50;   // pod otevřenou plošinou
  const near = { a: s > 0 ? L : cx + 10, z: s > 0 ? cx - 10 : R };      // těžké
  const far = { a: s > 0 ? cx + 10 : L, z: s > 0 ? R : cx - 10 };       // lehké
  const nm = (near.a + near.z) / 2, fm = (far.a + far.z) / 2;
  const ends = [];
  if (trap) {
    const ty = nearTop + 40, dl = near.z - near.a - 6;
    const dx = s > 0 ? near.a + 3 : near.z - 3;
    const door = Bodies.rectangle(dx + (s * dl) / 2, ty, dl, 16, { isStatic: true, chamfer: { radius: 7 } });
    b.add(door, 'door');
    const P = rng.range(4, 5.5), off = rng.range(0, P);
    b.pivot(door, dx, ty, (tt) => s * 1.35 * timedOpen(tt, P, 1.1, off));
    b.circle(dx, ty, 8, 'hub');
    ends.push(ty + dl + 60);
    b.text('TĚŽKÉ ↓ PAST', nm, nearTop - 10, '#ff6b6b');
    b.circle(fm - 40, py + 360, 9, 'peg'); b.circle(fm + 40, py + 480, 9, 'peg');
    ends.push(py + 560);
    b.text('LEHKÉ → ZKRATKA', fm, py + 200, '#5fe08a');
  } else {
    b.circle(nm - 40, nearTop + 60, 9, 'peg'); b.circle(nm + 40, nearTop + 160, 9, 'peg');
    ends.push(nearTop + 240);
    b.text('TĚŽKÉ ↓ ZKRATKA', nm, nearTop - 10, '#5fe08a');
    b.y = py + 220;
    ends.push(zigzag(b, rng, { left: far.a, right: far.z, count: 5 }));
    b.text('LEHKÉ → OKLIKA', fm, py + 200, '#7db4ff');
  }
  const y1 = Math.max(...ends);
  b.line(cx, py + Math.sqrt(len * len - (len - 70) ** 2) + 30, cx, y1 - 50, 20, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 18. Válce (dopravník z rotujících válců)
// Válce kuličky popohánějí; mezerami mezi nimi propadnou jen malé kuličky (zkratka o patro níž).
function rollers(b, rng) {
  const n = rng.int(3, 4);
  let side = rng.int(0, 1);
  let y = b.y + 60, prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const rr = rng.range(17, 21);
    const wide = rng.chance(0.3);
    const gap = wide ? rng.range(36, 42) : rng.range(6, 10);
    const len = INNER * rng.range(0.66, 0.74);
    const slope = rng.range(0.1, 0.16);
    const xWall = side === 0 ? L : R, dir = side === 0 ? 1 : -1;
    const yStart = prevEndX === null ? y : prevEndY + rng.range(130, 160) - Math.abs(xWall - prevEndX) * slope;
    const step = rr * 2 + gap;
    const count = Math.floor(len / step);
    const base = rng.range(1.6, 2.4);
    b.line(xWall, yStart - 30, xWall + dir * 40, yStart + 4, 14, 'ramp');
    for (let k = 0; k < count; k++) {
      const d = 30 + rr + k * step;
      const x = xWall + dir * d, yy = yStart + d * slope;
      const kind = rng.chance(0.12) ? 'turbo' : rng.chance(0.1) ? 'slow' : 'normal';
      const v = kind === 'turbo' ? 4.2 : kind === 'slow' ? 0.6 : base;
      const body = b.circle(x, yy, rr, 'roller', { restitution: 0.15, friction: 0.05 });
      body.rollerKind = kind;
      const ul = Math.hypot(1, slope);
      b.rollers.push({ x, y: yy, r: rr, w: (dir * v) / rr, v, ux: dir / ul, uy: slope / ul, gap, body, a: rng.range(0, 6) });
    }
    if (wide) b.text('MEZERY', xWall + dir * len * 0.5, yStart + len * 0.5 * slope - 50, '#5fe08a');
    prevEndX = xWall + dir * (30 + count * step); prevEndY = yStart + (30 + count * step) * slope;
    side = 1 - side;
  }
  return prevEndY + 120;
}

// ---------------------------------------------------------------- 19. Plácačky (pinballové páky)
// Páky se v náhodných intervalech vymrští a odpálí kuličky zpátky nahoru. Cesta dál vede mezerou mezi nimi.
function flippers(b, rng) {
  const tiers = rng.int(2, 3);
  let y = b.y + 60;
  for (let i = 0; i < tiers; i++) {
    const cx = CX + rng.range(-120, 120);
    const len = rng.range(120, 145), drain = rng.range(84, 100), rest = 0.42, swing = 0.95;
    const py = y + 210;
    const pxL = cx - drain / 2 - len * Math.cos(rest), pxR = cx + drain / 2 + len * Math.cos(rest);
    b.line(L, py - 190, pxL - 12, py - 6, 18, 'ramp');
    b.line(R, py - 190, pxR + 12, py - 6, 18, 'ramp');
    if (rng.chance(0.7)) b.circle(cx + rng.range(-40, 40), py - 150, rng.range(20, 26), 'bumper', { restitution: 0.9 });
    for (const s of [-1, 1]) {
      const px = s < 0 ? pxL : pxR;
      const body = Bodies.rectangle(px - (s * len) / 2, py, len, 18, { isStatic: true, chamfer: { radius: 8 }, restitution: 0.35 });
      b.add(body, 'flipper');
      body.deco = { type: 'flipper', px, py, len, s };
      const P = rng.range(1.4, 2.8), off = rng.range(0, P);
      // levá páka: klid = špička dolů ke středu, úder = nahoru
      b.pivot(body, px, py, (tt) => -s * (rest - swing * timedOpen(tt, P, 0.22, off, 0.06)));
      b.circle(px, py, 10, 'hub');
    }
    y = py + len * Math.sin(rest) + 120;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 20. Větrníky (boční vítr)
// Vítr fouká v pásech a vypíná se. Lehké a velké kuličky odfoukne víc – můžou skončit v kapse u stěny.
function fans(b, rng) {
  const y0 = b.y + 40;
  const H = rng.range(620, 760);
  const bands = rng.int(2, 3);
  for (let k = 0; k < bands; k++) {
    const by = y0 + 60 + (k + 0.5) * (H / bands) - 70;
    const dir = rng.sign();
    b.winds.push({ x0: L, x1: R, y0: by, y1: by + 140, dir, str: rng.range(0.8, 1.25), P: rng.range(3, 5), on: rng.range(1.4, 2.4), off: rng.range(0, 5) });
  }
  // řídké kolíky
  for (let row = 0; row < 5; row++) {
    const yy = y0 + 80 + row * (H / 5);
    const n = rng.int(3, 5);
    for (let c = 0; c < n; c++) b.circle(L + 90 + ((c + 0.5) * (INNER - 180)) / n + rng.range(-30, 30), yy + rng.range(-20, 20), 9, 'peg');
  }
  // kapsy u stěn s padacími dvířky
  const py = y0 + H + 40;
  for (const s of [-1, 1]) {
    const xw = s < 0 ? L : R, pw = 150;
    const xin = xw - s * pw;
    b.line(xin, py - 70, xin, py + 10, 14, 'wall');
    const door = Bodies.rectangle(xw - (s * pw) / 2, py + 14, pw - 10, 14, { isStatic: true, chamfer: { radius: 6 } });
    b.add(door, 'door');
    const P = rng.range(4.5, 6.5), off = rng.range(0, P);
    b.pivot(door, xw - s * 5, py + 14, (tt) => -s * 1.3 * timedOpen(tt, P, 1, off));
    b.circle(xw - s * 5, py + 14, 8, 'hub');
    b.text('KAPSA', xw - (s * pw) / 2, py - 30, '#ff6b6b');
  }
  funnelTo(b, py + 120, CX + rng.range(-60, 60), py + 300, 130);
  return py + 360;
}

// ---------------------------------------------------------------- 21. Magnet
// Elektromagnet se v intervalech zapíná a přitáhne kuličky k sobě. Těžké kuličky drží slaběji.
function magnet(b, rng) {
  const y0 = b.y + 40;
  const cy = y0 + 280;
  const two = rng.chance(0.55);
  const xs = two ? [L + INNER * 0.28, R - INNER * 0.28] : [CX + rng.range(-80, 80)];
  b.line(L, y0, L + 90, y0 + 60, 14, 'ramp');
  b.line(R, y0, R - 90, y0 + 60, 14, 'ramp');
  for (const x of xs) {
    const mx = x + rng.range(-30, 30), my = cy + rng.range(-40, 40);
    b.circle(mx, my, 30, 'magnet', { restitution: 0.1 });
    const P = rng.range(4.5, 6.5);
    b.magnets.push({ x: mx, y: my, R: 250, P, on: rng.range(1.8, 2.6), off: rng.range(0, P), str: rng.range(0.9, 1.15) });
    // prstenec kolíků s mezerami
    const n = 10, rad = 118;
    for (let k = 0; k < n; k++) {
      if (k % 3 === 1) continue;
      const a = (k / n) * Math.PI * 2 + rng.range(-0.1, 0.1);
      b.circle(mx + Math.cos(a) * rad, my + Math.sin(a) * rad, 8, 'peg');
    }
  }
  const by = cy + 230;
  funnelTo(b, by, CX + rng.range(-60, 60), by + 170, 130);
  return by + 230;
}


// ---------------------------------------------------------------- 22. Serpentina (vláček v trubce)
// Uzavřená skleněná trubka jen pro jednu kuličku: jede se za sebou jako vláček, předjíždět nejde.
// Varianta „věž“ je úzká a vysoká – kamera se přiblíží.
function serpentine(b, rng, p = {}) {
  const tower = !!p.tower;
  const w = tower ? rng.range(330, 440) : rng.range(INNER - 140, INNER - 30);
  const cx = CX + (tower ? rng.range(-160, 160) : rng.range(-(INNER - w) / 2, (INNER - w) / 2));
  const Rc = tower ? 52 : 62, fo = 36, t = 18, h = fo - t / 2;
  const slope = tower ? rng.range(0.08, 0.1) : rng.range(0.055, 0.07);
  const legs = tower ? rng.int(6, 8) : rng.int(3, 5);
  const xl = cx - w / 2 + Rc + fo + 12, xr = cx + w / 2 - Rc - fo - 12;
  let s = rng.sign();
  const y0 = b.y + 30;
  // vstup: zadní uzávěr + otvor ve stropě, trychtýř od obou stěn
  const xBack = s > 0 ? xl - 40 : xr + 40;
  let yc = y0 + 300;
  const open = tower ? 124 : 132; // široký vstup – nad úzkým otvorem se kuličky zaklíní do klenby
  const capTop = yc - fo - 46;
  const nearWall = s > 0 ? L : R, farWall = s > 0 ? R : L;
  if (Math.abs(xBack - nearWall) > 40) b.line(nearWall, y0 + 40, xBack - s * 2, capTop, t, 'ramp');
  b.line(farWall, y0, xBack + s * open, yc - fo, t, 'ramp');
  b.line(xBack - s * 9, capTop, xBack - s * 9, yc + fo, t, 'rail');
  let xs = xBack;
  let lastEnd = null;
  for (let k = 0; k < legs; k++) {
    const xe = s > 0 ? xr : xl;
    const ye = yc + Math.abs(xe - xs) * slope;
    const last = k === legs - 1;
    const xeF = last ? xe + s * 30 : xe;
    const yeF = yc + Math.abs(xeF - xs) * slope;
    b.line(xs, yc + fo, xeF, yeF + fo, t, 'rail');
    const cs = k === 0 ? xs + s * open : xs;
    const ce = last ? xe - s * 60 : xe;
    b.line(cs, yc - fo + Math.abs(cs - xs) * slope, ce, yc - fo + Math.abs(ce - xs) * slope, t, 'rail');
    b.tubes.push({ x1: xs, y1: yc, x2: last ? xeF : xe, y2: last ? yeF : ye, h });
    if (!last) {
      // zatáčka: vnější oblouk + vnitřní váleček
      const ccy = ye + Rc, N = 9, Ro = Rc + fo;
      let px = xe, py = ye - fo;
      for (let i = 1; i <= N; i++) {
        const a = -Math.PI / 2 + (i / N) * Math.PI;
        const qx = xe + s * Math.cos(a) * Ro, qy = ccy + Math.sin(a) * Ro;
        b.line(px, py, qx, qy, t, 'rail');
        px = qx; py = qy;
      }
      b.circle(xe, ccy, Rc - h, 'rail', { restitution: 0.2, friction: 0.02 });
      b.bends.push({ x: xe, y: ccy, r: Rc, s, h });
      xs = xe; yc = ye + 2 * Rc; s = -s;
    } else lastEnd = { x: xeF, y: yeF };
  }
  b.narrow = { x0: Math.min(xl, xr, xBack) - Rc - fo - 30, x1: Math.max(xl, xr, xBack) + Rc + fo + 30, y: y0 + 200 };
  return lastEnd.y + fo + 130;
}
function tower(b, rng, p = {}) { return serpentine(b, rng, { ...p, tower: true }); }

// ---------------------------------------------------------------- 23. Akvárium (pomalé klesání vodou)
// Ve vodě kuličky zpomalí a klesají – těžké rychleji, lehké a velké pomaleji. Uvnitř šikmé přepážky.
function tank(b, rng) {
  const w = rng.range(440, 600);
  const cx = CX + rng.range(-(INNER - w) / 2 + 60, (INNER - w) / 2 - 60);
  const x0 = cx - w / 2, x1 = cx + w / 2, t = 18;
  const y0 = b.y + 40, mouth = y0 + 190;
  b.line(L, y0, x0 + 2, mouth, t, 'ramp');
  b.line(R, y0, x1 - 2, mouth, t, 'ramp');
  const H = rng.range(700, 840);
  const ws = mouth + 60, yb = mouth + H;
  b.line(x0, mouth, x0, yb, t, 'glass');
  b.line(x1, mouth, x1, yb, t, 'glass');
  const hole = 100;
  b.line(x0, yb, cx - hole / 2 - t / 2, yb + 120, t, 'glass');
  b.line(x1, yb, cx + hole / 2 + t / 2, yb + 120, t, 'glass');
  // šikmé přepážky střídavě od stěn
  let side = rng.sign();
  let yy = ws + 80;
  for (let k = 0; k < 3; k++) {
    const len = w * rng.range(0.46, 0.54);
    if (yy + len * 0.5 > yb - 230) break;
    const xa = side < 0 ? x0 + 9 : x1 - 9, xb = xa - side * len;
    b.line(xa, yy, xb, yy + len * 0.5, 14, 'glass');
    yy += len * 0.5 + 95;
    side = -side;
  }
  if (rng.chance(0.5)) addSpinner(b, rng, cx + rng.range(-30, 30), yb - 90, Math.min(78, w * 0.16), true, rng.sign() * rng.range(0.5, 0.8));
  else for (let k = 0; k < 4; k++) b.circle(x0 + w * (0.2 + 0.2 * k) + rng.range(-12, 12), yb - 90 + rng.range(-20, 20), 9, 'peg');
  b.waters.push({ x0: x0 + 9, x1: x1 - 9, y0: ws, y1: yb + 120, yb, cx, hole });
  b.narrow = { x0: x0 - 60, x1: x1 + 60, y: mouth };
  return yb + 120 + 110;
}

// ---------------------------------------------------------------- 24. Černá díra (vír)
// Gravitační studna přitahuje a roztáčí kuličky. Kdo spadne do jádra, chvíli krouží a pak ho díra vyplivne dolů.
function blackhole(b, rng) {
  const y0 = b.y + 40;
  const cx = CX + rng.range(-110, 110);
  const cy = y0 + 360;
  b.line(L, y0, cx - 190, y0 + 150, 18, 'ramp');
  b.line(R, y0 + rng.range(-25, 25), cx + 190, y0 + 150, 18, 'ramp');
  const R0 = rng.range(210, 250);
  // pár „měsíčků“ kolem díry
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (0.15 + 0.7 * (k / 4)) + rng.range(-0.1, 0.1);
    b.circle(cx + Math.cos(a) * R0 * 0.95, cy + Math.sin(a) * R0 * 0.75, 9, 'peg', { restitution: 0.6 });
  }
  const dir = rng.sign();
  b.wells.push({ x: cx, y: cy, R: R0, core: 26, dir, hold: [0.8, 1.7], exit: { x: cx + rng.range(-70, 70), y: cy + 175 } });
  const fy = cy + 250;
  funnelTo(b, fy, cx + rng.range(-90, 90), fy + 170, 140);
  return fy + 230;
}

// ---------------------------------------------------------------- boční tunely
// Kulička propadne dírou v rampě do skleněné trubky, ta vede podél kraje dráhy o kus níž
// a z ozdobného chrliče kuličku zase vypustí na rampu. Nikdy nevede přes frontu ani do cíle.
export const TUNNEL_R = 25;
export function makeTunnel(A, B, kind, hue = 190) {
  const pts = [{ x: A.x, y: A.y }];
  const cubic = (p0, c1, c2, p1, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({
        x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
        y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
      });
    }
  };
  const side = (A.x + B.x) / 2 < CX ? L + 34 : R - 34;
  const d1 = { x: A.x, y: A.y + 46 };
  pts.push(d1);
  const span = B.y - d1.y;
  if (span > 420) {
    const top = d1.y + 90, bot = B.y - 120;
    cubic(d1, { x: A.x, y: top }, { x: side, y: top - 40 }, { x: side, y: top + 60 }, 14);
    const yb = bot - 60;
    for (let y = top + 120; y < yb; y += 60) pts.push({ x: side, y });
    cubic({ x: side, y: yb }, { x: side, y: bot + 30 }, { x: B.x, y: bot - 30 }, { x: B.x, y: B.y - 30 }, 14);
  } else {
    cubic(d1, { x: side, y: d1.y + span * 0.15 }, { x: side, y: B.y - span * 0.55 }, { x: B.x, y: B.y - 30 }, 22);
  }
  pts.push({ x: B.x, y: B.y });
  let len = 0;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len; }
  return { kind, hue, ax: A.x, ay: A.y, aa: A.a || 0, bx: B.x, by: B.y, odx: B.dx, ody: B.dy, pts, len, side };
}
export function tunnelAt(tn, s) {
  const p = tn.pts;
  if (s <= 0) return { x: p[0].x, y: p[0].y };
  for (let i = 1; i < p.length; i++) {
    if (p[i].s >= s) {
      const f = (s - p[i - 1].s) / Math.max(1e-6, p[i].s - p[i - 1].s);
      const q = { x: p[i - 1].x + (p[i].x - p[i - 1].x) * f, y: p[i - 1].y + (p[i].y - p[i - 1].y) * f };
      if (p[i].dep != null) q.dep = (p[i - 1].dep ?? p[i].dep) + (p[i].dep - (p[i - 1].dep ?? p[i].dep)) * f;
      return q;
    }
  }
  const l = p[p.length - 1];
  return { x: l.x, y: l.y };
}
// vystřelovací trubka (pinballová past): z díry dolů, podél kraje NAHORU, obloukem přes vrchol a dolů do chrliče
export function makeLaunchTube(A, B, hue = 330) {
  const pts = [{ x: A.x, y: A.y }];
  const cubic = (p0, c1, c2, p1, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({ x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x, y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y });
    }
  };
  const side = (A.x + B.x) / 2 < CX ? L + 34 : R - 34;
  const d1 = { x: A.x, y: A.y + 40 };
  pts.push(d1);
  const y2 = A.y - 40;
  cubic(d1, { x: A.x, y: A.y + 130 }, { x: side, y: A.y + 130 }, { x: side, y: y2 }, 14);
  const yTop = B.y - 170;
  for (let y = y2 - 60; y > yTop + 60; y -= 60) pts.push({ x: side, y });
  cubic({ x: side, y: yTop + 60 }, { x: side, y: yTop - 120 }, { x: B.x, y: yTop - 120 }, { x: B.x, y: B.y - 30 }, 18);
  pts.push({ x: B.x, y: B.y });
  let len = 0, peakS = 0, minY = Infinity;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len;
    if (pts[i].y < minY) { minY = pts[i].y; peakS = len; }
  }
  return { kind: 'launch', hue, ax: A.x, ay: A.y, aa: A.a || 0, bx: B.x, by: B.y, odx: B.dx, ody: B.dy, pts, len, side, peakS };
}

// bod nad povrchem rampy (f = posun od středu podél rampy, lift = výška nad povrchem)
function rampPoint(body, f, lift) {
  const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
  let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
  const down = sa >= 0 ? 1 : -1;
  return { x: body.position.x + ca * f + nx * (body.th + lift), y: body.position.y + sa * f + ny * (body.th + lift), dx: ca * down, dy: sa * down, a };
}

// ---------------------------------------------------------------- 25. Portály (červí díry)
// Na rampách jsou kouzelné brány, které se v intervalech otevírají. Kdo projede otevřenou,
// propadne do bočního tunelu a z chrliče vypadne o dvě–tři patra níž.
function portals(b, rng) {
  const i0 = b.bodies.length;
  const n = rng.int(5, 6);
  const end = zigzag(b, rng, { count: n });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  const hues = rng.shuffle([190, 30, 300, 120]);
  const used = new Set();
  const pairs = rng.int(2, 3);
  for (let p = 0; p < pairs; p++) {
    const i = rng.int(0, Math.max(0, ramps.length - 3));
    if (used.has(i)) continue;
    used.add(i);
    const ra = ramps[i], rb = ramps[Math.min(ramps.length - 1, i + rng.int(2, 3))];
    if (ra === rb || rb.position.y - ra.position.y < 250) continue;
    const da = Math.sin(ra.angle) >= 0 ? 1 : -1, db = Math.sin(rb.angle) >= 0 ? 1 : -1;
    const A = rampPoint(ra, rng.range(0.0, 0.25) * da * ra.len, 2);
    const B = rampPoint(rb, -0.22 * db * rb.len, 62);
    if (!exitClear(b, B, false)) continue;
    const P = rng.range(2.6, 3.8);
    const tn = makeTunnel(A, B, 'portal', hues[p % hues.length]);
    Object.assign(tn, { P, on: P * rng.range(0.38, 0.5), off: rng.range(0, P), r: 26 });
    b.portals.push(tn);
  }
  return end;
}

// ---------------------------------------------------------------- 26. Oběžnice
// Kolem slunce (odrážeče) krouží planety po kruhových drahách a odpalují kuličky.
function orbit(b, rng) {
  const y0 = b.y + 40;
  b.line(L, y0, L + 160, y0 + 90, 16, 'ramp');
  b.line(R, y0, R - 160, y0 + 90, 16, 'ramp');
  const two = rng.chance(0.5);
  const centers = two
    ? [{ x: L + INNER * 0.33 + rng.range(-20, 20), y: y0 + 330, rings: 2 }, { x: R - INNER * 0.33 + rng.range(-20, 20), y: y0 + 700, rings: 2 }]
    : [{ x: CX + rng.range(-50, 50), y: y0 + 400, rings: 3 }];
  if (two && rng.chance(0.5)) { const t = centers[0].x; centers[0].x = centers[1].x; centers[1].x = t; }
  let bottom = 0;
  for (const c of centers) {
    const sun = b.circle(c.x, c.y, rng.range(34, 42), 'bumper', { restitution: 0.9 });
    sun.sun = true;
    for (let k = 0; k < c.rings; k++) {
      const r = 105 + k * 72;
      const count = k === 2 ? 3 : 2;
      const w = rng.sign() * rng.range(0.45, 0.9) / Math.sqrt(k + 1);
      const ph0 = rng.range(0, Math.PI * 2);
      b.orbits.push({ x: c.x, y: c.y, r });
      for (let q = 0; q < count; q++) {
        const ph = ph0 + (q / count) * Math.PI * 2;
        const pr = rng.range(15, 23);
        const body = Bodies.circle(c.x + r * Math.cos(ph), c.y + r * Math.sin(ph), pr, { isStatic: true, restitution: 0.8, friction: 0.02 });
        b.add(body, 'planet');
        body.planetSeed = rng.int(0, 1e6);
        b.slide(body, (t) => ({ x: r * Math.cos(w * t + ph) - r * Math.cos(ph), y: r * Math.sin(w * t + ph) - r * Math.sin(ph) }));
      }
    }
    bottom = Math.max(bottom, c.y + 105 + (c.rings - 1) * 72 + 60);
  }
  funnelTo(b, bottom, CX + rng.range(-80, 80), bottom + 160, 140);
  return bottom + 220;
}

// ---------------------------------------------------------------- 27. Krystalové terče (pinballové padací terče)
// Mezeru v podlaze ucpávají krystaly. Nárazy a tlak kuliček je rozbijí, po chvíli zase dorostou.
function crystals(b, rng) {
  const tiers = rng.int(2, 3);
  let y = b.y + 60;
  let side = rng.sign();
  for (let i = 0; i < tiers; i++) {
    const count = rng.int(3, 4), sp = 58, gw = count * sp;
    const gx = CX + side * rng.range(60, 200);
    const depth = rng.range(150, 200);
    const yd = y + depth;
    b.line(L, y, gx - gw / 2 - 6, yd, 18, 'ramp');
    b.line(R, y + rng.range(-20, 20), gx + gw / 2 + 6, yd, 18, 'ramp');
    for (let k = 0; k < count; k++) {
      const body = Bodies.polygon(gx - gw / 2 + sp / 2 + k * sp, yd + 4, 6, 31, { isStatic: true, angle: Math.PI / 6, restitution: 0.25, friction: 0.05 });
      b.add(body, 'crystal');
      body.hpMax = rng.int(2, 3); body.hp = body.hpMax; body.press = 0;
      b.crystals.push(body);
    }
    y = yd + 150;
    side = -side;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 28. Gejzíry
// Na schodech z ramp jsou průduchy. Před výbuchem zaduní, pak vystřelí kuličky vysoko do vzduchu.
function geysers(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(4, 5) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1 && rng.chance(0.5)) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    const f = rng.range(-0.15, 0.2) * body.len;
    const x = body.position.x + ca * f + nx * body.th, yy = body.position.y + sa * f + ny * body.th;
    const P = rng.range(2.6, 4);
    // směr z kopce: gejzír kuličku vyhodí šikmo dopředu, ne kolmo do rampy nad ním
    const dx = Math.sign(sa >= 0 ? ca : -ca) || 1;
    // výška sloupce podle volného místa nad průduchem (rampa výš by kuličku přimáčkla)
    let head = 400;
    for (const o of ramps) {
      if (o === body) continue;
      const ha = o.len / 2, oc = Math.cos(o.angle), os = Math.sin(o.angle);
      const xa = o.position.x - oc * ha, xb = o.position.x + oc * ha;
      if ((x - xa) * (x - xb) > 0) continue;
      const yo = o.position.y + (x - o.position.x) * Math.tan(o.angle);
      if (yo < yy) head = Math.min(head, yy - yo);
    }
    const h = Math.max(110, Math.min(rng.range(230, 300), head * 0.6));
    b.geysers.push({ x, y: yy, w: 74, h, P, on: 0.7, off: rng.range(0, P), a, dx, str: rng.range(3.0, 3.8) * Math.min(1, h / 230) + 0.4 });
  });
  return end;
}

// ---------------------------------------------------------------- trubky pro tunelovou jízdu
function finishPath(pts) {
  let len = 0;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len; }
  return len;
}
function cubicInto(pts, p0, c1, c2, p1, n) {
  for (let i = 1; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push({ x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x, y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y });
  }
}
// šroubovice za frontou: elipsy klesající dolů (jako stočená trubka viděná z boku), výjezd směrem do trati
export function makeCoil(A, hx, hy, s, turns = 2) {
  const rx = 62, ry = 30, drop = 66;
  const pts = [{ x: A.x, y: A.y }];
  const a0 = s > 0 ? 0 : Math.PI;                       // začátek na vnější straně (u brány)
  const start = { x: hx + rx * Math.cos(a0), y: hy };
  cubicInto(pts, A, { x: A.x + s * 12, y: A.y + 14 }, { x: start.x + s * 14, y: start.y - 34 }, start, 8);
  const N = Math.round(turns * 28), dir = s > 0 ? 1 : -1;  // vnější strana → dolů pod osu → vnitřní…
  for (let i = 1; i <= N; i++) {
    const f = i / N, a = a0 + dir * f * turns * Math.PI * 2;
    pts.push({ x: hx + rx * Math.cos(a), y: hy + ry * Math.sin(a) + drop * turns * f, front: Math.sin(a) > 0, dep: Math.sin(a) });
  }
  const e = pts[pts.length - 1];
  const B = { x: hx - s * 190, y: e.y + 120 };
  cubicInto(pts, e, { x: e.x - s * 10, y: e.y + 60 }, { x: B.x + s * 70, y: B.y - 20 }, B, 12);
  const len = finishPath(pts);
  return { kind: 'coil', hue: 160, ax: A.x, ay: A.y, bx: B.x, by: B.y, odx: -s, ody: 0.3, pts, len, noEntry: true };
}
// drátěná rampa s loopingem: čidlo pod hrdlem trychtýře, smyčka, dlouhá zatáčka a výjezd
function makeWire(A, dir, yLb) {
  const r = 112, lx = CX - dir * 70;
  const pts = [{ x: A.x, y: A.y }];
  const bot = { x: lx - dir * 70, y: yLb };
  cubicInto(pts, A, { x: A.x, y: A.y + 120 }, { x: bot.x - dir * 120, y: bot.y }, bot, 14);
  const cy = yLb - r, N = 44, shift = 86;
  const b0 = { x: lx, y: yLb };
  cubicInto(pts, bot, { x: bot.x + dir * 30, y: yLb }, { x: b0.x - dir * 30, y: yLb }, b0, 4);
  for (let i = 1; i <= N; i++) {
    const f = i / N, th = Math.PI / 2 - dir * f * Math.PI * 2; // dir=+1: dole doprava, nahoru, přes vrchol, zpět dolů
    pts.push({ x: lx + r * Math.cos(th) + dir * shift * f, y: cy + r * Math.sin(th), loop: true });
  }
  const e = pts[pts.length - 1];
  const far = { x: CX + dir * 330, y: yLb + 40 };
  cubicInto(pts, e, { x: e.x + dir * 90, y: yLb }, { x: far.x - dir * 40, y: far.y - 10 }, far, 10);
  const B = { x: CX + dir * 140, y: yLb + 230 };
  cubicInto(pts, far, { x: far.x + dir * 60, y: far.y + 40 }, { x: B.x + dir * 120, y: B.y - 30 }, B, 14);
  const len = finishPath(pts);
  return { kind: 'wire', hue: 200, ax: A.x, ay: A.y, bx: B.x, by: B.y, odx: -dir, ody: 0.4, pts, len, noEntry: true, loopC: { x: lx + dir * shift / 2, y: cy, r } };
}

// výjezdová lávka: kulička z trubky / kolejnic dosedne na krátkou rampu a plynule se kutálí dál (ne pád do prázdna)
function exitApron(b, tn) {
  const d = Math.sign(tn.odx) || 1;
  const clampX = (x) => Math.max(L + 80, Math.min(R - 80, x)); // u stěny mezera širší než kulička – žádná kapsa
  const x0 = clampX(tn.bx - d * 34), x1 = clampX(tn.bx + d * 150);
  const y0 = tn.by + 34, y1 = tn.by + 34 + Math.abs(x1 - x0) * 0.3;
  b.line(x0, y0, x1, y1, 16, 'ramp');
  tn.apron = { x0, y0, x1, y1 };
}

// ---------------------------------------------------------------- 29. Drátěná rampa (looping)
function wireRamp(b, rng) {
  const dir = rng.sign();
  const y0 = b.y + 30;
  const ax = CX - dir * 250;
  const neckY = y0 + 190;
  b.line(L, y0, ax - 42, neckY, 18, 'ramp');
  b.line(R, y0, ax + 42, neckY, 18, 'ramp');
  const tn = makeWire({ x: ax, y: neckY + 26 }, dir, neckY + 360);
  // čidlo zasahuje i nad hrdlo – kulička čekající v hrdle (zácpa) taky vjede
  tn.sensor = { x0: ax - 46, x1: ax + 46, y0: neckY - 46, y1: neckY + 80 };
  b.wires.push(tn);
  exitApron(b, tn);
  b.text('🎢 LOOPING', CX + dir * 40, neckY - 40, '#9fe3ff');
  return tn.by + 200;
}

// ---------------------------------------------------------------- 30. Pinballové jamky (kick-out)
// Na klikatých rampách jsou jamky – kulička do nich zapadne, jamka se roztočí a vykopne ji obloukem dál.
function saucers(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(4, 5) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    let dx = ca, dy = sa; if (dy < 0) { dx = -dx; dy = -dy; } // směr z kopce
    const f = rng.range(-0.2, 0.15) * body.len;
    const x = body.position.x + ca * f + nx * body.th, y = body.position.y + sa * f + ny * body.th;
    b.saucers.push({ x, y, nx, ny, dx, dy, hold: [0.7, 1.4], busy: null, cool: 0, spin: 0, flash: 0, hits: 0 });
  });
  return end;
}

// ---------------------------------------------------------------- 31. Padací terče
// Banky tří terčů stojí na rampách. Náraz terč srazí (zapadne do rampy), celá sražená banka se po chvíli zvedne.
function dropTargets(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(3, 4) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1 && ramps.length > 2) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    let dx = ca, dy = sa; if (dy < 0) { dx = -dx; dy = -dy; }
    const bank = { targets: [], downAll: null, hue: rng.int(0, 360) };
    for (let k = 0; k < 3; k++) {
      const f = (k - 1) * 0.16 * body.len;
      const bx = body.position.x + dx * f + nx * (body.th + 22), by = body.position.y + dy * f + ny * (body.th + 22);
      const tg = Bodies.rectangle(bx, by, 14, 44, { isStatic: true, angle: a, chamfer: { radius: 3 }, restitution: 0, friction: 0.02 }); // bez odrazu – kulička terč srazí a jede dál
      b.add(tg, 'droptarget');
      tg.bank = bank; tg.sink = 0; tg.down = false; tg.base = { x: bx, y: by }; tg.n = { x: nx, y: ny }; tg.k = k;
      bank.targets.push(tg);
      b.kinematic.push({ body: tg, update: () => {
        tg.sink += ((tg.down ? 1 : 0) - tg.sink) * 0.22;
        Body.setPosition(tg, { x: tg.base.x - tg.n.x * tg.sink * 40, y: tg.base.y - tg.n.y * tg.sink * 40 }, true);
      } });
    }
    b.drops.push(bank);
  });
  return end;
}

// ---------------------------------------------------------------- Fronta (čekání + start)
// Pravidla startu se losují: čeká se pár sekund, na N-tou kuličku, nebo kombinace.
// Po startu se brána zvedne a kuličky se vykutálí v pořadí – nebo je vystřelí dělo.
function queueRule(rng) {
  const r = rng.next();
  if (r < 0.3) return { type: 'timer', t: Math.round(rng.range(3, 8)) };
  if (r < 0.6) return { type: 'count', n: rng.int(3, 6) };
  if (r < 0.85) return { type: 'countTimer', n: rng.int(2, 3), t: Math.round(rng.range(2, 4)) };
  return { type: 'final', minT: rng.int(3, 5), minN: rng.int(2, 4) };
}
export function ruleText(rule) {
  switch (rule.type) {
    case 'timer': return `ČEKÁ SE ${rule.t} s`;
    case 'count': return `ČEKÁ SE NA ${rule.n}. KULIČKU`;
    case 'countTimer': return `ČEKÁ NA ${rule.n} ${rule.n < 5 ? 'KULIČKY' : 'KULIČEK'} · PAK ${rule.t} s`;
    case 'final': return `MIN. ${rule.minT} s A ${rule.minN} KULIČKY`;
  }
  return '';
}

function queue(b, rng) {
  const s = rng.sign();                 // +1 = fronta vede doprava
  const y0 = b.y + 30;
  const laneLen = (b.count || 8) > 8 ? 800 : 560, slope = 0.09, t = 18; // víc kuliček → delší fronta
  const xa = s > 0 ? L : R;             // vysoký konec (vstup) u stěny
  const xb = xa + s * laneLen;          // nízký konec u brány
  const ya = y0 + 320, yb = ya + laneLen * slope;
  const ceil = t + D + 14;              // výška stropu → jen jedna řada kuliček
  const entry = 160;
  const floor = b.line(xa, ya, xb, yb, t, 'floor');
  const cx0 = xa + s * entry, cy0 = ya + entry * slope - ceil;
  b.line(cx0, cy0, xb, yb - ceil, t, 'wall');
  // trychtýř ze vzdálené stěny ke vstupu
  b.line(s > 0 ? R : L, y0, cx0, cy0, t, 'ramp');
  b.line(xa, y0 + 60, xa + s * 30, y0 + 90, 12, 'ramp');
  const gate = Bodies.rectangle(xb + s * 2, yb - ceil / 2, 18, ceil + 18, { isStatic: true, chamfer: { radius: 6 } });
  b.add(gate, 'gate');
  const pen = {
    x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: cy0 - 30, y1: yb + 20, gate, floor, s, gx: xb, gy: yb - ceil / 2,
    labelX: (xa + xb) / 2, labelY: Math.min(ya, yb) - ceil - 60,
    entryX0: Math.min(xa, xa + s * entry), entryX1: Math.max(xa, xa + s * entry),
    spawn: { x: xa + s * 70, y: ya - 70 },
    rule: queueRule(rng), launch: rng.pick(['cannon', 'stream', 'stream', 'roll']), open: 0,
    tube: { x1: cx0, y1: ya + entry * slope - ceil / 2, x2: xb, y2: yb - ceil / 2, h: ceil / 2 - t / 2 + 2 },
    released: false, arrivals: [], releaseAt: null, firstT: null, lastCountT: null, lastCount: 0,
  };
  const gy0 = gate.position.y;
  b.kinematic.push({ body: gate, update: () => Body.setPosition(gate, { x: gate.position.x, y: gy0 - pen.open * (ceil + 26) }, true) });
  b.pens.push(pen);
  if (pen.launch === 'cannon') b.text('💥 DĚLO', xb - s * 70, yb + 40, '#ff8a1f');
  if (pen.launch === 'stream') b.text('🎱 PO JEDNÉ', xb - s * 90, yb + 40, '#7dffc4');
  b.text('FRONTA', xa + s * 60, ya - ceil - 10, '#ffb627');
  if (pen.launch === 'cannon') return yb + 130;
  // za bránou: stočená skleněná tuba (šroubovice) – kuličky jí sjedou jedna za druhou a vyjedou do trati
  pen.coil = makeCoil({ x: xb + s * 22, y: pen.gy }, xb - s * 58, yb + 70, s, rng.int(2, 3));
  pen.coil.pen = pen;
  exitApron(b, pen.coil);
  return pen.coil.by + 200; // pod lávkou volné místo, ať se nevytvoří kapsa s další sekcí
}

// ---------------------------------------------------------------- vlastní sekce z editoru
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

export const FLOW = ['serpentine', 'tower', 'tank'];
export const MAGIC = ['blackhole', 'portals', 'orbit', 'crystals', 'geysers'];
export const PINBALL = ['wireRamp', 'saucers', 'dropTargets'];


// ================================================================ VELKÝ SVAH: dlouhé mírné svahy, oblouky, rozcestí
const OFF = MARBLE_R + 9; // střed kuličky nad osou rampy (tloušťka 18)
// oblouk z krátkých úseček – střed (cx, cy), poloměr osy stěny ra, úhly a0 → a1
function arcPts(cx, cy, ra, a0, a1) {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.16));
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return { x: cx + Math.cos(a) * ra, y: cy + Math.sin(a) * ra }; });
}
function arcWall(b, cx, cy, ra, a0, a1, t = 16, tail = null, kind = 'ramp', opts = {}) {
  const pts = arcPts(cx, cy, ra, a0, a1);
  const out = b.poly(tail ? pts.concat(tail) : pts, t, kind, { ...opts, fillet: true });
  if (tail) for (let i = pts.length - 1; i < out.length; i++) delete out[i].fillet;
}
// rampa ze schodků: střídá prudší a mírnější kousky (pořád klesá → nikde se nezastaví, ale je vidět zrychlování a brzdění)
function stepRail(b, x0, y0, x1, y1, t, path) {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 85));
  const tot = y1 - y0, w = [];
  for (let i = 0; i < n; i++) w.push(i % 2 ? 0.35 : 1.65);
  const ws = w.reduce((a, q) => a + q, 0);
  let py = y0;
  const pts = [{ x: x0, y: y0 }];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 1)) / n, y = py + (tot * w[i]) / ws;
    pts.push({ x, y }); path.push({ x, y: y - OFF });
    py = y;
  }
  return pts;
}
// Série ramp s obloukovými otočkami: rampa vede k otočce, oblouk kuličku stočí dolů a pošle zpátky o patro níž.
// Vrací { y, x } konce poslední rampy (z jejího konce kulička spadne dál).
function runs(b, rng, o) {
  const { left = L, right = R, n, rp = 56, slope = [0.06, 0.09], t = 18, path, steps = [], kinds = {}, out = [] } = o;
  let dir = o.dir;
  // oblouk má poloměr o kus větší než dráha kuličky a střed posunutý ven: kulička z konce rampy vletí do jeho vnitřní
  // strany (žádná hrana proti hlavě), oblouk ji stočí dolů a plynule předá další rampě – oblouk + rampa = jeden kus
  const clr = 14, dx0 = 10, ra = rp + OFF + clr;
  const xcR = right - ra - t / 2 - dx0, xcL = left + ra + t / 2 + dx0;
  let x = o.x0 ?? (dir > 0 ? left : right), y = o.y;
  path.push({ x, y: y - OFF });
  let ye = y, arc = null;
  for (let i = 0; i < n; i++) {
    const kind = kinds[i] || 'ramp', opts = kind === 'ramp' ? {} : { surf: kind };
    const sl = Array.isArray(slope[0]) ? rng.range(slope[i][0], slope[i][1]) : rng.range(slope[0], slope[1]);
    const xe = dir > 0 ? xcR : xcL;
    ye = y + Math.abs(xe - x) * sl;
    let rail;
    if (steps.includes(i)) rail = stepRail(b, x, y, xe, ye, t, path);
    else { rail = [{ x, y }, { x: xe, y: ye }]; path.push({ x: xe, y: ye - OFF }); }
    if (arc) arcWall(b, arc.cx, arc.cy, ra, arc.a0, Math.PI / 2, t, rail.slice(1), kind, opts);
    else if (rail.length === 2) b.line(x, y, xe, ye, t, kind, opts);
    else b.poly(rail, t, kind, opts);
    arc = null;
    out.push({ x, y, xe, ye, kind });
    if (i < n - 1) {
      const cx = xe + dir * dx0, cy = ye - OFF + rp;
      const a0 = dir > 0 ? -0.8 : Math.PI + 0.8;
      arc = { cx, cy, a0 };
      // výplň mezi špičkou oblouku a stěnou: žádná kapsa, kde by kulička shora zůstala ležet
      const tx = cx + Math.cos(a0) * ra, ty = cy + Math.sin(a0) * ra, wx = dir > 0 ? right : left;
      b.line(wx, ty - 30 - Math.abs(wx - tx) * 0.6, tx, ty, 14, 'ramp', { noFillet: true, fillet: true });
      const pr = ra - OFF;
      b.noHop.push({ x0: cx - ra - 40, x1: cx + ra + 40, y0: cy - ra - 90, y1: cy + ra + 30 });
      for (let k = 1; k <= 6; k++) { const a = -Math.PI / 2 + (Math.PI * k) / 6; path.push({ x: cx + dir * Math.cos(a) * pr, y: cy + Math.sin(a) * pr }); }
      x = cx; y = cy + ra; dir = -dir;
    }
  }
  return { x: dir > 0 ? xcR : xcL, y: ye, dir };
}

// ---------------------------------------------------------------- Dlouhé svahy
function slopes(b, rng, p = {}) {
  const n = p.count ?? rng.int(4, 5);
  const dir = p.dir ?? rng.sign();
  const y = b.y + 90;
  const path = [];
  // stříška nad první otočkou: kdo přiletí shora mimo rampu, sklouzne na ni
  const ra = 56 + OFF;
  if (dir > 0) b.line(R, y - 120, R - ra * 2 - 40, y - 40, 16, 'ramp'); else b.line(L, y - 120, L + ra * 2 + 40, y - 40, 16, 'ramp');
  const steps = p.wavy === false ? [] : [rng.int(1, n - 2)];
  // jedna rampa ledová (klouže), jedna písečná (brzdí – je prudší), na dalších kladiva
  // (první kolej ne – kuličky na ni padají skoro bez rychlosti a na mírném ledu/písku by se ploužily)
  const idx = rng.shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i > 0 && !steps.includes(i)));
  const kinds = {};
  if (idx.length) kinds[idx.pop()] = 'ice';
  if (idx.length) kinds[idx.pop()] = 'sand';
  const sl = Array.from({ length: n }, (_, i) => (kinds[i] === 'sand' ? [0.1, 0.12] : kinds[i] === 'ice' ? [0.042, 0.05] : [0.055, 0.085]));
  const out = [];
  const end = runs(b, rng, { n, dir, y, path, steps, kinds, out, slope: sl });
  for (const r of out) {
    if (r.kind !== 'ramp' || steps.length && r === out[steps[0]] || !rng.chance(0.8)) continue;
    const len = Math.abs(r.xe - r.x); if (len < 400) continue;
    const u = rng.range(0.35, 0.65), px = r.x + (r.xe - r.x) * u;
    const yAt = (x) => r.y + ((r.ye - r.y) * (x - r.x)) / (r.xe - r.x);
    railObstacle(b, rng, kitPick(b, rng, len < 560 ? ['hammer', 'wheel', 'flaps', 'gate'] : null), px, yAt, Math.sign(r.xe - r.x), { Lp: 80 });
  }
  if (kinds) for (const r of out) if (r.kind !== 'ramp') b.text(r.kind === 'ice' ? '❄ ' + b.kit.names.fast : '⏳ ' + b.kit.names.slow, (r.x + r.xe) / 2, (r.y + r.ye) / 2 + 40, r.kind === 'ice' ? '#bff0ff' : '#ffd9a0');
  b.paths.push(path);
  return end.y + 120;
}

// ---------------------------------------------------------------- Rozcestí (2–3 trasy, výhybka se přehodí po každé kuličce)
// výhybka se občas přehodí i sama (motorek), nejen vahou projíždějících kuliček
function autoFlip(b, f) {
  const per = Array.from({ length: 8 }, () => b.rng.range(2.5, 7));
  let k = 0;
  f.next = b.rng.range(3, 8);
  f.tick = (tm) => {
    if (tm < f.next) return;
    f.i = (f.i + 1) % f.states.length; f.last = tm; f.autoT = tm;
    f.next = tm + per[k++ % per.length];
  };
  return f;
}
function flipFlop(b, cx, y, len, states) {
  const body = Bodies.rectangle(cx, y, len, 16, { isStatic: true, chamfer: { radius: 7 }, friction: 0.04, restitution: 0.15 });
  b.add(body, 'door');
  const f = autoFlip(b, { i: 0, cur: states[0], states, last: -9 });
  body.flip = f;
  b.kinematic.push({ body, update: (tm) => { f.tick(tm); f.cur += (f.states[f.i] - f.cur) * 0.07; Body.setAngle(body, f.cur, true); Body.setPosition(body, { x: cx, y }, true); } });
  b.circle(cx, y, 10, 'hub');
  return body;
}
// klapka s pantem na začátku: rovně = most na horní trasu, sklopená dolů = kuličky propadnou na dolní trasu
function hingeFlap(b, hx, hy, len, d, states) {
  const body = Bodies.rectangle(hx + d * len / 2, hy, len, 14, { isStatic: true, chamfer: { radius: 6 }, friction: 0.03, restitution: 0.1 });
  b.add(body, 'door');
  const f = autoFlip(b, { i: 0, cur: states[0], states, last: -9 });
  body.flip = f;
  const ox = d * len / 2;
  b.kinematic.push({ body, update: (tm) => {
    f.tick(tm);
    f.cur += (f.states[f.i] - f.cur) * 0.09;
    const c = Math.cos(f.cur), sn = Math.sin(f.cur);
    Body.setAngle(body, f.cur, true);
    Body.setPosition(body, { x: hx + ox * c, y: hy + ox * sn }, true);
  } });
  b.circle(hx, hy, 9, 'hub');
  return body;
}
function routes(b, rng, p = {}) {
  const nR = p.n ?? rng.int(2, 3);
  const cx = CX;
  const y0 = b.y + 40, fy = y0 + 190;
  funnelTo(b, y0, cx, fy, 104);
  const sy = fy + 70;
  const t = 20;
  const st = nR === 2 ? [-0.55, 0.55] : [-0.55, Math.PI / 2, 0.55];
  flipFlop(b, cx, sy, 130, st);
  let top = sy + 70;
  if (nR === 3) {
    // vodítka pod koncem výhybky: z levé/pravé polohy pošlou kuličku do krajní trasy, ze svislé spadne doprostřed
    b.line(cx - 52, sy + 34, cx - 175, sy + 92, 16, 'ramp', { noFillet: true });
    b.line(cx + 52, sy + 34, cx + 175, sy + 92, 16, 'ramp', { noFillet: true });
    top = sy + 120;
  }
  const head = [{ x: cx, y: y0 }, { x: cx, y: sy - 30 }];
  const cw = INNER / nR;
  const kinds = nR === 2 ? rng.shuffle(['short', 'long']) : rng.shuffle(['short', 'wave', 'long']);
  const ends = [];
  const NAME = { short: ['ZKRATKA', '#5fe08a'], wave: ['VLNOVKA', '#ffd166'], long: ['SERPENTINA', '#7db4ff'] };
  kinds.forEach((kind, k) => {
    const a = L + k * cw + (k ? t / 2 : 0), z = L + (k + 1) * cw - (k < nR - 1 ? t / 2 : 0);
    // kulička do trasy padá u výhybky → první rampa začíná u stěny bližší středu
    const dir = (a + z) / 2 < cx - 5 ? -1 : (a + z) / 2 > cx + 5 ? 1 : rng.sign();
    const path = head.slice();
    const w = z - a, rp = w > 380 ? 46 : 36;
    let yEnd;
    if (kind === 'short') {
      // přímá: dvě prudké rampy a pod nimi pinballové odrážeče – rychlá, ale loterie
      const r = runs(b, rng, { left: a, right: z, n: 2, rp, dir, y: top + 40, path, slope: [0.24, 0.3] });
      const by = r.y + 110, mx = (a + z) / 2;
      b.circle(mx + rng.range(-40, 40), by, 22, 'bumper', { restitution: 0.9 });
      b.circle(mx - w * 0.28, by + 120, 18, 'bumper', { restitution: 0.85 });
      b.circle(mx + w * 0.28, by + 120, 18, 'bumper', { restitution: 0.85 });
      path.push({ x: mx, y: by + 160 });
      yEnd = by + 190;
    } else if (kind === 'wave') {
      const r = runs(b, rng, { left: a, right: z, n: 3, rp, dir, y: top + 40, path, steps: [1], slope: [0.1, 0.13] });
      yEnd = r.y + 60;
    } else {
      const r = runs(b, rng, { left: a, right: z, n: nR === 2 ? 4 : 4, rp, dir, y: top + 40, path, slope: [0.08, 0.11] });
      yEnd = r.y + 60;
    }
    b.text(NAME[kind][0], (a + z) / 2, top + 6, NAME[kind][1]);
    ends.push(yEnd);
    path.push({ x: cx, y: 0 }); // doplní se níž
    b.paths.push(path);
  });
  const y1 = Math.max(...ends);
  for (let k = 1; k < nR; k++) b.line(L + k * cw, nR === 3 ? sy + 100 : sy + 58, L + k * cw, y1, t, 'wall');
  funnelTo(b, y1 + 10, cx, y1 + 170, 110);
  for (const pth of b.paths) pth[pth.length - 1].y = y1 + 170;
  return y1 + 240;
}

// ---------------------------------------------------------------- prvky na dlouhých tratích
// kladivo (kyvadlo) nad kolejnicí: povrch v bodě x je ySurf
function hammer(b, rng, px, ySurf, Lp = 120) {
  const headR = 22, headY = ySurf - 9 - 8 - headR, py = headY - Lp;
  const body = b.compound([Bodies.rectangle(px, py + Lp / 2, 10, Lp), Bodies.circle(px, headY, headR)], 'pendulum');
  body.restitution = 0.15;
  body.deco = { type: 'pendulum', px, py, Lp, headR };
  const A = rng.range(1.1, 1.3), w = rng.range(0.8, 1.05), ph = rng.range(0, Math.PI * 2);
  b.pivot(body, px, py, (t) => A * Math.sin(w * t + ph));
  b.circle(px, py, 9, 'hub');
}
// mlýnek: pomalu se točící kolo s lopatkami nad kolejnicí – spodní lopatka jede po směru trati, takže kuličky
// za ní chvíli počkají a pak je kolo posune dál (zdrží rychlé, nikoho nezasekne)
function railWheel(b, rng, px, ySurf, d, Rb = 66) {
  const hy = ySurf - 9 - 24 - Rb;
  const parts = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    parts.push(Bodies.rectangle(px + Math.cos(a) * Rb / 2, hy + Math.sin(a) * Rb / 2, Rb, 12, { angle: a, chamfer: { radius: 5 } }));
  }
  parts.push(Bodies.circle(px, hy, 16));
  const body = b.compound(parts, 'drum');
  body.restitution = 0.1;
  const w = -d * rng.range(1.5, 2.1), ph = rng.range(0, 2);
  b.pivot(body, px, hy, (t) => ph + w * t);
  b.circle(px, hy, 8, 'hub');
  return Rb + 24 + 9;
}
// závora v kanálu: svislá tyč ze stropu, v intervalech sjede dolů a na chvíli trať zavře
// Zavřená je jen krátce (~0,8 s z 4–6 s) a nikdy nesjede na kuličku pod sebou – počká, až projede (nikoho nezasekne).
function laneGate(b, rng, gx, ySurf, h = 100) {
  const y0 = ySurf - 9 - h / 2 - 6;
  const bar = Bodies.rectangle(gx, y0, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0 });
  b.add(bar, 'gate');
  const P = rng.range(4, 6), off = rng.range(0, P), up = h + 10;
  let cur = -up; // 0 = dole (zavřeno), -up = nahoře
  const k = { body: bar, update: (t) => {
    const target = -up * (1 - timedOpen(t, P, 0.8, off, 0.3));
    if (target > cur) {
      // spouští se: pod tyčí nesmí být kulička
      const bottom = y0 + cur + h / 2;
      const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
      if (!blocked) cur = Math.min(target, cur + 4);
    } else cur = target;
    Body.setPosition(bar, { x: gx, y: y0 + cur }, true);
  } };
  k.update(0);
  b.kinematic.push(k);
}


// ---------------------------------------------------------------- výbava kolejí podle prostředí
// lítačky: lehké klapky zavěšené na čepu – kulička je odstrčí a projede (trochu zdrží, nikdy nezaseknou)
function flaps(b, px, yAt, d, n = 2) {
  const Lf = 50;
  for (let k = 0; k < n; k++) {
    const x = px + d * (k - (n - 1) / 2) * 80, py = yAt(x) - 9 - 8 - Lf;
    const flap = Bodies.rectangle(x, py + Lf / 2, 9, Lf, { density: 0.004, frictionAir: 0.05, friction: 0, frictionStatic: 0, restitution: 0.05, chamfer: { radius: 4 } });
    flap.kind = 'flap';
    b.dynamic.push(flap);
    b.constraints.push(Constraint.create({ pointA: { x, y: py }, bodyB: flap, pointB: { x: 0, y: -Lf / 2 }, stiffness: 1, length: 0 }));
    b.circle(x, py, 7, 'hub', { collisionFilter: { mask: 0 } });
  }
}
// vyskakovací kameny: tři kvádry v kolejnici se střídavě pomalu vysunou (kulička přes ně přeskočí nebo počká)
function blocks(b, rng, px, yAt, d) {
  const n = 3, gap = 100, P = rng.range(2.4, 3.2), ph = rng.range(0, P);
  for (let k = 0; k < n; k++) {
    const x = px + d * (k - 1) * gap, top = yAt(x) - 9;
    const sl = (yAt(x + 2) - yAt(x - 2)) / 4, w = 46, h = 30;
    const body = Bodies.rectangle(x, top + h / 2 + 3, w, h, { isStatic: true, chamfer: { radius: 6 }, angle: Math.atan(sl), restitution: 0.1, friction: 0 });
    b.add(body, 'block');
    body.clipY = { x, y: top, sl }; // vykreslí se jen část nad kolejnicí
    const off = ph + (k * P) / n;
    b.slide(body, (t) => {
      const u = (((t + off) % P) + P) % P / P;
      const up = u < 0.14 ? u / 0.14 : u < 0.42 ? 1 : u < 0.58 ? 1 - (u - 0.42) / 0.16 : 0;
      return { x: 0, y: -24 * up * up * (3 - 2 * up) };
    });
  }
}
// proud: úsek kolejnice s tekoucí vodou / pásem – postrkuje kuličky po směru trati (rychlejší, ale ne divoce)
function current(b, x0, x1, yAt, d) {
  b.currents.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: yAt(Math.min(x0, x1)) - 9, y1: yAt(Math.max(x0, x1)) - 9, d });
}
const KIT_SKY = { hammer: 1, wheel: 1 }; // potřebují mezeru ve stropě
function kitPick(b, rng, allowed = null, not = null) {
  const u = b.kit.use.filter((k) => (!allowed || allowed.includes(k)) && k !== not);
  if (!u.length) return null;
  const w = u.map((_, i) => 1 / Math.sqrt(i + 1));
  let r = rng.next() * w.reduce((a, q) => a + q, 0);
  for (let i = 0; i < u.length; i++) { r -= w[i]; if (r <= 0) return u[i]; }
  return u[u.length - 1];
}
// jeden prvek výbavy na kolejnici (yAt(x) = osa kolejnice, d = směr jízdy); ceil = výška stropu nad osou
function railObstacle(b, rng, kind, px, yAt, d, o = {}) {
  const N = b.kit.names, ly = yAt(px) + 50;
  switch (kind) {
    case 'hammer': hammer(b, rng, px, yAt(px), o.Lp ?? 85); b.text('⚒ ' + N.hammer, px, ly, '#ffd9a0'); break;
    case 'wheel': railWheel(b, rng, px, yAt(px), d, o.Rb ?? 56); b.text('⚙ ' + N.wheel, px, ly, '#9fd0ff'); break;
    case 'gate':
      laneGate(b, rng, px, yAt(px), o.ceil ? o.ceil - 16 : 100);
      if (!o.ceil) b.line(px - 90, yAt(px - 90) - 114, px + 90, yAt(px + 90) - 114, 14, 'wall', { noFillet: true });
      b.text('⛔ ' + N.gate, px, ly, '#ffb627'); break;
    case 'flaps': flaps(b, px, yAt, d); b.text('🚪 ' + N.flaps, px, ly, '#ffc4a8'); break;
    case 'blocks': blocks(b, rng, px, yAt, d); b.text('▣ ' + N.blocks, px, ly, '#ffe7a3'); break;
    case 'current': current(b, px - 230, px + 230, yAt, d); b.text('≋ ' + N.current + ' ≋', px, ly, '#9fe8ff'); break;
    default: break;
  }
}
// strop nad kolejnicí od x0 do x1 s mezerami (u kladiv a mlýnků)
function ceilingGaps(b, x0, x1, yAt, CEIL, gaps, half = 140) {
  const g = gaps.slice().sort((a, q) => a - q);
  let c0 = x0;
  for (const gx of g.concat([x1 + half])) {
    const c1 = Math.min(x1, gx - half);
    if (c1 - c0 > 80) b.poly([{ x: c0, y: yAt(c0) - CEIL }, { x: c1, y: yAt(c1) - CEIL }], 14, 'wall');
    c0 = Math.max(c0, gx + half);
  }
}

// ---------------------------------------------------------------- Přejezd: dlouhá jízda do strany se dvěma trasami nad sebou
// Výhybka posílá kuličky střídavě nahoru na rychlou předjížděcí dráhu (LED – klouže, bez závor) nebo dolů do pomalejšího
// PÍSKU. Rozdíl je jen pár sekund – obě trasy jsou férové. Varianta „skok": horní dráha má mezery, rychlé kuličky je
// přeskočí, pomalé spadnou do písku pod ní. Trasy se na konci spojí a společný úsek vede přes výbavu prostředí.
function traverse(b, rng, p = {}) {
  const d = Math.sign(p.dx ?? rng.sign()) || 1, dx = Math.abs(p.dx ?? 5200) * d, jump = !!p.jump;
  const t = 18, GAP = 135, CEIL = 112, N = b.kit.names;
  const newOx = b.ox + dx;
  const X = (u) => xs + d * u;                     // u = vzdálenost ve směru jízdy
  const xs = d > 0 ? L : R;
  const xEnd = d > 0 ? newOx + WORLD_W - 190 : newOx + 190;
  const U = Math.abs(xEnd - xs);
  const y0 = b.y + 90;
  const U2x = (yf) => (x) => yf(Math.abs(x - xs));  // y jako funkce světového x
  // 1) nájezd ve starém okně
  const uJ = WORLD_W - 170, yJ = y0 + uJ * 0.08;
  b.line(X(0), y0, X(uJ), yJ, t, 'ramp');
  b.line(d > 0 ? R : L, y0 - 150, X(uJ - 260), y0 + (uJ - 260) * 0.08 - 70, 14, 'ramp', { noFillet: true }); // stříška
  const uS = uJ + 130, uM = Math.min(U - 1500, uS + 3600);
  const loY0 = yJ + GAP;
  const loSl = jump ? rng.range(0.092, 0.098) : rng.range(0.096, 0.102);
  const loY = (u) => loY0 + (u - (uJ - 40)) * loSl;
  const gaps = [];
  let upY;
  if (!jump) {
    // výhybka: klapka za koncem nájezdu – rovně vede na led, sklopená pustí kuličku dolů do písku
    hingeFlap(b, X(uJ + 6), yJ + 2, 116, d, [d * 0.06, d * 1.15]);
    b.text('VÝHYBKA', X(uJ + 60), yJ - 70, '#ffd166');
    const upY0 = yJ + 8, upSl = rng.range(0.026, 0.03);
    upY = (u) => upY0 + (u - uS) * upSl;
    b.poly([{ x: X(uS), y: upY(uS) }, { x: X(uM), y: upY(uM) }], t, 'ice', { surf: 'ice' });
    b.poly([{ x: X(uS + 40), y: upY(uS + 40) - CEIL }, { x: X(uM - 20), y: upY(uM - 20) - CEIL }], 14, 'wall');
    // rychlá dráha je čistá (žádné závory ani dveře) – je to předjížděcí pruh
    b.text(`❄ ${N.fast} – RYCHLEJŠÍ PŘEDJÍŽDĚCÍ DRÁHA`, X(uS + 450), upY(uS + 450) - CEIL - 26, '#bff0ff');
    b.text(`⏳ ${N.slow} – POMALEJŠÍ, ALE BEZ PŘEKÁŽEK`, X(uS + 760), loY(uS + 760) + 46, '#ffd9a0');
  } else {
    // skok: horní dráha navazuje rovnou na nájezd, má 2–3 mezery s můstkem; kdo je pomalý, spadne do písku
    const upSl = 0.05, drop = 14;
    const nG = rng.int(2, 3);
    for (let k = 0; k < nG; k++) gaps.push({ u: uJ + 700 + ((uM - uJ - 1100) * (k + 0.5)) / nG, w: 74 + k * 12 });
    upY = (u) => yJ + (u - uJ) * upSl + drop * gaps.filter((g) => u > g.u).length;
    let pts = [{ x: X(uJ), y: yJ }];
    const lift = 9;
    for (const g of gaps) {
      const a = g.u - g.w / 2, z = g.u + g.w / 2;
      pts.push({ x: X(a - 70), y: upY(a - 70) }, { x: X(a), y: upY(a) - lift });
      b.poly(pts, t, 'ramp');
      b.text('⤴ ' + N.jump, X(g.u), upY(g.u) - CEIL - 26, '#ffd166');
      pts = [{ x: X(z), y: upY(z) }];
    }
    pts.push({ x: X(uM), y: upY(uM) });
    b.poly(pts, t, 'ramp');
    // strop nad horní dráhou (ať nikdo nevyletí)
    b.poly([{ x: X(uJ + 60), y: upY(uJ + 60) - CEIL }, { x: X(uM - 20), y: upY(uM - 20) - CEIL }], 14, 'wall');
    b.text(`⏳ ${N.slow} – KDO NESKOČÍ, JEDE TUDY`, X(uS + 760), loY(uS + 760) + 46, '#ffd9a0');
  }
  // dolní: písek (kolejnice pokračuje i po spojení dál)
  const uE = U - 40;
  b.poly([{ x: X(uJ - 40), y: loY(uJ - 40) }, { x: X(uM + 160), y: loY(uM + 160) }], t, 'sand', { surf: 'sand' });
  // strop dolní trasy (pod horní kolejnicí) – v mezerách pro skok vynechaný
  {
    const a0 = uS + 300, a1 = uM - 160;
    let c0 = a0;
    for (const g of gaps.concat([{ u: a1 + 200, w: 0 }])) {
      const c1 = Math.min(a1, g.u - g.w / 2 - 70);
      if (c1 - c0 > 80) b.poly([{ x: X(c0), y: loY(c0) - CEIL }, { x: X(c1), y: loY(c1) - CEIL }], 14, 'wall');
      c0 = Math.max(c0, g.u + g.w / 2 + 70);
    }
  }
  // 3) společný úsek: z konce horní dráhy kuličky spadnou na pokračování dolní kolejnice
  const cSl = 0.06, cY0 = loY(uM + 160);
  const cY = (u) => cY0 + (u - (uM + 160)) * cSl;
  b.line(X(uM + 160), cY0, X(uE), cY(uE), t, 'ramp', { noFillet: true });
  const cK1 = kitPick(b, rng), cK2 = kitPick(b, rng, null, cK1);
  railObstacle(b, rng, cK1, X(uM + 560), U2x(cY), d);
  railObstacle(b, rng, cK2, X(uM + 1000), U2x(cY), d);
  // šipky
  for (let k = 1; k < 6; k++) { const u = uS + ((uM - uS) * k) / 6; b.text(d > 0 ? '➜' : '⬅', X(u), loY(u) - 64, 'rgba(159,227,255,0.7)'); }
  // osy tras pro pořadí: horní a dolní, obě končí stejně
  const tail = [{ x: X(uM + 300), y: cY(uM + 300) - OFF }, { x: X(uE), y: cY(uE) - OFF }];
  const head = [{ x: X(0), y: y0 - OFF }, { x: X(uJ), y: yJ - OFF }];
  b.paths.push(head.concat([{ x: X(uS), y: upY(uS) - OFF }, { x: X(uM), y: upY(uM) - OFF }], tail));
  b.paths.push(head.concat([{ x: X(uJ + 60), y: loY(uJ + 60) - OFF }, { x: X(uM + 160), y: loY(uM + 160) - OFF }], tail));
  b.ox = newOx; setWin(newOx);
  return cY(uE) + 160;
}
function canyon(b, rng, p = {}) { return traverse(b, rng, { ...p, jump: true }); }

// ---------------------------------------------------------------- Startovní rovinka: kuličky sjedou z roštu rovnou
// na dlouhou mírnou rovinku do strany (pod stropem, ať nikdo nevyletí) – vlnky, kladiva a závora, pak trať pokračuje dolů
function prologue(b, rng, p = {}) {
  const dx = Math.abs(p.dx ?? 2700), t = 18, CEIL = 118, sl = 0.04;
  const newOx = b.ox + dx;
  const xA = L + 480, xEnd = newOx + WORLD_W - 190;
  const yLand = b.landY ?? b.y + 100;                 // výška kolejnice pod koncem roštu (x ≈ R - 40)
  // rozjezd: od dopadu kousek prudší, pak mírná rovinka (plynulý přechod)
  const xK = R + 260, sl0 = 0.11;
  const yAt = (x) => {
    const y1 = yLand + (Math.min(x, xK) - (R - 40)) * sl0;
    return x <= xK ? y1 : y1 + (x - xK) * sl;
  };
  // kolejnice s vlnkami (drncání) – jeden plynulý kus
  const pts = [];
  const bumps = [xA + 1500, xA + 1700, xA + 1900];
  for (let x = xA; x < xEnd; x += 20) {
    let y = yAt(x);
    for (const bx of bumps) { const u = (x - bx) / 90; if (Math.abs(u) < 1) y -= 9 * (1 + Math.cos(u * Math.PI)) / 2; }
    pts.push({ x, y });
  }
  pts.push({ x: xEnd, y: yAt(xEnd) });
  b.poly(pts, t, 'ramp');
  b.line(xA - 4, yAt(xA) - 90, xA - 4, yAt(xA) + 4, 16, 'wall', { noFillet: true }); // zarážka vzadu
  // výbava prostředí na čtyřech místech (strop má mezery u kladiv a mlýnků), začíná až za dopadem z roštu
  const spots = [xA + 700, xA + 1180, xA + 2280, xA + 2760];
  const kinds = [];
  for (const _ of spots) kinds.push(kitPick(b, rng, null, kinds[kinds.length - 1]));
  const ceilFrom = R + 90;
  ceilingGaps(b, ceilFrom, xEnd - 280, yAt, CEIL, spots.filter((_, i) => KIT_SKY[kinds[i]]));
  spots.forEach((x, i) => railObstacle(b, rng, kinds[i], x, yAt, 1, { ceil: CEIL, Lp: 90, Rb: 60 }));
  b.text('🏁 STARTOVNÍ ROVINKA', R + 420, yAt(R + 420) - CEIL - 26, '#ffd166');
  b.text('〰 VLNKY', bumps[1], yAt(bumps[1]) + 50, '#ffe7a3');
  for (let k = 1; k < 8; k++) { const x = ceilFrom + ((xEnd - ceilFrom) * k) / 8; b.text('➜', x, yAt(x) - 64, 'rgba(255,214,102,0.55)'); }
  b.paths.push([{ x: xA, y: yAt(xA) - OFF }, { x: xK, y: yAt(xK) - OFF }, { x: xEnd, y: yAt(xEnd) - OFF }]);
  const yEnd = yAt(xEnd); // před posunem okna (yAt počítá s R starého okna)
  b.ox = newOx; setWin(newOx);
  return yEnd + 160;
}

// ================================================================ DÍLKOVÉ MAPY (z editoru)
// Díl se položí tak, aby jeho začátek (0, 0) seděl na konci předchozího dílu (b.portX, b.portY).
// Kolejnice jsou plynulé profily (b.poly) – navazující kolejnice stejného povrchu se na konci spojí do jednoho kusu.
function polyYAt(pts, x) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], c = pts[i];
    if ((x - a.x) * (x - c.x) <= 0 && a.x !== c.x) return a.y + ((c.y - a.y) * (x - a.x)) / (c.x - a.x);
  }
  return null;
}
// závora, která sjede shora na kolej (zavřeno shut s z periody P); vrací stav pro semafor (cur: −up = nahoře/otevřeno, 0 = dole)
function railGate(b, rng, gx, yRail, h, P, shut, phase = null) {
  const ySurf = yRail, y0 = ySurf - 9 - h / 2 - 6;
  const bar = Bodies.rectangle(gx, y0, 12, h, { isStatic: true, chamfer: { radius: 5 }, restitution: 0 });
  b.add(bar, 'semabar');
  const off = phase == null ? rng.range(0, P) : phase * P, up = h + 10;
  const st = { cur: -up, up, want: 0 };
  const k = { body: bar, update: (t) => {
    st.want = 1 - timedOpen(t, P, Math.min(shut, P * 0.8), off, 0.3);
    const target = -up * (1 - st.want);
    if (target > st.cur) {
      const bottom = y0 + st.cur + h / 2;
      const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
      if (!blocked) st.cur = Math.min(target, st.cur + 4);
    } else st.cur = target;
    Body.setPosition(bar, { x: gx, y: y0 + st.cur }, true);
  } };
  k.update(0);
  b.kinematic.push(k);
  return st;
}
// výtah: q = střed šachty na úrovni konce přívodní koleje; kabina se šikmou podlahou (k výjezdu), semafor u vstupu
function pieceLift(b, xc, yE, e) {
  const d = e.d || 1, W = e.W, H = e.H, X = (u) => xc + d * u; // u > 0 = strana výjezdu
  const sl = 0.08, ySurfL = yE - 6;                            // horní plocha kabiny u vstupu (dole)
  const yFloor = ySurfL + W * sl + 46, yTopR = ySurfL + W * sl - H, yCeil = ySurfL - H - 84;
  // stěny šachty
  b.line(X(-W / 2 - 7), yE - 9 - 64, X(-W / 2 - 7), yCeil, 14, 'wall', { noFillet: true });
  b.line(X(W / 2 + 7), yFloor, X(W / 2 + 7), yTopR + 13, 14, 'wall', { noFillet: true });
  b.line(X(W / 2 + 7), yTopR - 9 - 62, X(W / 2 + 7), yCeil, 14, 'wall', { noFillet: true });
  b.line(X(-W / 2 - 7), yCeil, X(W / 2 + 7), yCeil, 14, 'wall', { noFillet: true });
  b.line(X(-W / 2 - 7), yFloor, X(W / 2 + 7), yFloor, 14, 'wall', { noFillet: true });
  // kabina: výklopná – otáčí se kolem horního rohu na straně výjezdu (ten zůstává v rovině s výjezdovou kolejí)
  const a0 = Math.atan(sl), aDump = 0.36, ex0 = X(W / 2 - 2), ey0 = ySurfL + W * sl;
  const cab = Bodies.rectangle(xc, ySurfL + (W * sl) / 2 + 7, W - 4, 14, { isStatic: true, angle: d * a0, chamfer: { radius: 5 }, restitution: 0.05, friction: 0 });
  b.add(cab, 'liftcab');
  const st = { s: 'load', t0: 0, off: 0, ang: a0, last: null, closed: false, W, H, sl, d, xc, yE, ySurfL, yCeil, yFloor };
  cab.lift = st;
  const place = () => {
    const a = d * st.ang, c = Math.cos(a), sn = Math.sin(a), lx = -d * (W - 4) / 2, ly = 7;
    Body.setAngle(cab, a, true);
    Body.setPosition(cab, { x: ex0 + lx * c - ly * sn, y: ey0 - st.off + lx * sn + ly * c }, true);
  };
  const onCab = () => b.live.bodies.some((m) => Math.abs(m.position.x - xc) < W / 2 + 4 && m.position.y < cab.position.y && m.position.y > cab.position.y - 70);
  b.kinematic.push({ body: cab, update: (t) => {
    if (st.last == null || t < st.last - 0.001) { st.s = 'load'; st.t0 = t; st.off = 0; st.ang = a0; }
    const dt = st.last == null ? 0 : Math.max(0, t - st.last);
    st.last = t;
    if (st.s === 'load') { if (t - st.t0 > e.load && st.closed) st.s = 'up'; }
    else if (st.s === 'up') { st.off += e.spd * dt; if (st.off >= H) { st.off = H; st.s = 'top'; st.t0 = t; } }
    else if (st.s === 'top') { if ((t - st.t0 > 1.2 && !onCab()) || t - st.t0 > 6) { st.s = 'down'; st.t0 = t; } }
    else { st.off -= e.spd * 1.4 * dt; if (st.off <= 0) { st.off = 0; st.s = 'load'; st.t0 = t; } }
    const want = st.s === 'top' && t - st.t0 > 0.15 ? aDump : a0;
    st.ang += Math.max(-dt * 1.2, Math.min(dt * 1.2, want - st.ang));
    place();
    // kulička pod kabinou (propadla, když kabina nebyla dole) → posadit ji na kabinu
    if (st.s === 'down' || st.s === 'load') {
      for (const m of b.live.bodies) {
        const p = m.position;
        if (Math.abs(p.x - xc) < W / 2 && p.y > cab.position.y + 6 && p.y < yFloor) Body.setPosition(m, { x: p.x, y: cab.position.y - 9 - m.circleRadius - 2 });
      }
    }
  } });
  // vstupní závora se semaforem: otevřeno jen při nakládání
  const gx = X(-W / 2 - 30), h = 58, y0 = yE - 9 - h / 2 - 6, up = h + 10;
  const bar = Bodies.rectangle(gx, y0, 12, h, { isStatic: true, chamfer: { radius: 5 }, restitution: 0 });
  b.add(bar, 'semabar');
  const gs = { cur: 0, up, want: 1 };
  b.kinematic.push({ body: bar, update: (t) => {
    const open = st.s === 'load' && t - st.t0 < e.load - 0.35;
    gs.want = open ? 0 : 1;
    const target = open ? -up : 0;
    if (target > gs.cur) {
      const bottom = y0 + gs.cur + h / 2;
      const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < yE + 4);
      if (!blocked) gs.cur = Math.min(target, gs.cur + 4);
    } else gs.cur = Math.max(target, gs.cur - 4);
    st.closed = gs.cur >= -0.5;
    Body.setPosition(bar, { x: gx, y: y0 + gs.cur }, true);
  } });
  b.semas.push({ x: X(-W / 2 - 58), y: yE - 9, st: gs, d });
  const x0 = Math.min(X(-W / 2 - 200), X(W / 2 + 30)), x1 = Math.max(X(-W / 2 - 200), X(W / 2 + 30));
  b.lifts.push({ x0, x1, y0: yCeil, y1: yFloor, st, cab });
  return { x0, x1, y0: yCeil - 30, y1: yFloor + 20 };
}
// sací tuba: skleněné stěny podél osy (střed kuličky); v závodě kuličku táhne po ose
function pieceTube(b, pts, spd) {
  const off = (sgn, dist) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(c.x - a.x, c.y - a.y) || 1, nx = -(c.y - a.y) / l, ny = (c.x - a.x) / l;
    return { x: p.x + nx * dist * sgn, y: p.y + ny * dist * sgn };
  });
  for (const sg of [-1, 1]) {
    const wp = off(sg, 37);
    for (let i = 1; i < wp.length; i++) { const bd = b.line(wp[i - 1].x, wp[i - 1].y, wp[i].x, wp[i].y, 10, 'tubewall', { noFillet: true }); bd.hide = true; }
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  b.ptubes.push({ pts, cum, len: cum[cum.length - 1], spd });
}
function piece(b, rng, p) {
  const ox = b.portX, oy = b.portY;
  const W = (q) => ({ x: ox + q[0], y: oy + q[1] });
  let mnx = ox, mxx = ox, mny = oy, mxy = oy;
  const grow = (x, y) => { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); };
  const rails = [];
  const pathA = [{ x: ox, y: oy - OFF }], pathB = [{ x: ox, y: oy - OFF }];
  let lanes = false;
  for (const e of p.els) {
    if (e.t === 'path' || e.t === 'tube') {
      // osa trasy (střed kuličky) – výtah, tuba, oblouk katapultu
      const pts = e.pts.map(W);
      pts.forEach((q) => grow(q.x, q.y));
      pathA.push(...pts); pathB.push(...pts);
      continue;
    }
    if (e.t !== 'rail') continue;
    const pts = e.pts.map(W);
    pts.forEach((q) => grow(q.x, q.y));
    const k = e.k === 'wall' ? 'wall' : e.k;
    const opts = k === 'ice' || k === 'sand' ? { surf: k } : {};
    b.poly(pts, e.th || 18, k, opts);
    const rl = b.rails[b.rails.length - 1];
    rl.pc = true; rl.over = p.over ?? 0.6;
    if (k !== 'wall') {
      rails.push({ pts, d: Math.sign(pts[pts.length - 1].x - pts[0].x) || 1 });
      const sh = pts.map((q) => ({ x: q.x, y: q.y - OFF }));
      if (e.lane) lanes = true;
      if (e.lane !== 'b') pathA.push(...sh);
      if (e.lane !== 'a') pathB.push(...sh);
    }
  }
  // kolejnice pod bodem (x, y): nejbližší osa, na kterou se překážka „přichytí"
  const railAt = (x, y) => {
    let best = null, bd = 1e9;
    for (const r of rails) {
      const ry = polyYAt(r.pts, x);
      if (ry == null) continue;
      const dd = Math.abs(ry - y);
      if (dd < bd) { bd = dd; best = r; }
    }
    return best && bd < 260 ? best : null;
  };
  for (const e of p.els) {
    if (e.t === 'rail' || e.t === 'path') continue;
    if (e.t === 'tube') { pieceTube(b, e.pts.map(W), e.spd); continue; }
    const q = W([e.x, e.y]);
    grow(q.x, q.y);
    const r = railAt(q.x, q.y);
    const yAt = r ? (x) => polyYAt(r.pts, x) ?? q.y : () => q.y;
    const d = r ? r.d : 1;
    switch (e.t) {
      case 'hammer': {
        const headR = 22, Lp = e.len, headY = yAt(q.x) - 9 - 8 - headR, py = headY - Lp;
        const body = b.compound([Bodies.rectangle(q.x, py + Lp / 2, 10, Lp), Bodies.circle(q.x, headY, headR)], 'pendulum');
        body.restitution = 0.15;
        body.deco = { type: 'pendulum', px: q.x, py, Lp, headR };
        const ph = rng.range(0, Math.PI * 2);
        b.pivot(body, q.x, py, (t) => e.amp * Math.sin(e.spd * t + ph));
        b.circle(q.x, py, 9, 'hub');
        grow(q.x, py - 20);
        break;
      }
      case 'wheel': {
        const Rb = e.r, hy = yAt(q.x) - 9 - 24 - Rb, parts = [];
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          parts.push(Bodies.rectangle(q.x + Math.cos(a) * Rb / 2, hy + Math.sin(a) * Rb / 2, Rb, 12, { angle: a, chamfer: { radius: 5 } }));
        }
        parts.push(Bodies.circle(q.x, hy, 16));
        const body = b.compound(parts, 'drum');
        body.restitution = 0.1;
        const w = -d * e.spd, ph = rng.range(0, 2);
        b.pivot(body, q.x, hy, (t) => ph + w * t);
        b.circle(q.x, hy, 8, 'hub');
        grow(q.x, hy - Rb);
        break;
      }
      case 'gate': {
        const gx = q.x, ySurf = yAt(gx), h = e.h, y0 = ySurf - 9 - h / 2 - 6;
        const bar = Bodies.rectangle(gx, y0, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0 });
        b.add(bar, 'gate');
        const P = e.per, off = rng.range(0, P), up = h + 10;
        let cur = -up;
        const k = { body: bar, update: (t) => {
          const target = -up * (1 - timedOpen(t, P, Math.min(e.shut, P * 0.6), off, 0.3));
          if (target > cur) {
            const bottom = y0 + cur + h / 2;
            const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
            if (!blocked) cur = Math.min(target, cur + 4);
          } else cur = target;
          Body.setPosition(bar, { x: gx, y: y0 + cur }, true);
        } };
        k.update(0);
        b.kinematic.push(k);
        grow(gx, y0 - up - h / 2);
        break;
      }
      case 'flaps': {
        const Lf = e.len;
        for (let k = 0; k < e.n; k++) {
          const x = q.x + d * (k - (e.n - 1) / 2) * e.gap, py = yAt(x) - 9 - 8 - Lf;
          const flap = Bodies.rectangle(x, py + Lf / 2, 9, Lf, { density: 0.004, frictionAir: 0.05, friction: 0, frictionStatic: 0, restitution: 0.05, chamfer: { radius: 4 } });
          flap.kind = 'flap';
          b.dynamic.push(flap);
          b.constraints.push(Constraint.create({ pointA: { x, y: py }, bodyB: flap, pointB: { x: 0, y: -Lf / 2 }, stiffness: 1, length: 0 }));
          b.circle(x, py, 7, 'hub', { collisionFilter: { mask: 0 } });
        }
        break;
      }
      case 'blocks': {
        const P = e.per, ph = rng.range(0, P);
        for (let k = 0; k < e.n; k++) {
          const x = q.x + d * (k - (e.n - 1) / 2) * e.gap, top = yAt(x) - 9;
          const sl = (yAt(x + 2) - yAt(x - 2)) / 4, w = 46, h = 30;
          const body = Bodies.rectangle(x, top + h / 2 + 3, w, h, { isStatic: true, chamfer: { radius: 6 }, angle: Math.atan(sl), restitution: 0.1, friction: 0 });
          b.add(body, 'block');
          body.clipY = { x, y: top, sl };
          const off = ph + (k * P) / e.n, upH = e.up;
          b.slide(body, (t) => {
            const u = (((t + off) % P) + P) % P / P;
            const up = u < 0.14 ? u / 0.14 : u < 0.42 ? 1 : u < 0.58 ? 1 - (u - 0.42) / 0.16 : 0;
            return { x: 0, y: -upH * up * up * (3 - 2 * up) };
          });
        }
        break;
      }
      case 'current': {
        const x0 = q.x - e.len / 2, x1 = q.x + e.len / 2;
        b.currents.push({ x0, x1, y0: yAt(x0) - 9, y1: yAt(x1) - 9, d, pow: e.pow });
        break;
      }
      case 'bumper': b.circle(q.x, q.y, e.r, 'bumper', { restitution: e.bounce }); break;
      case 'peg': b.circle(q.x, q.y, e.r, 'peg'); break;
      case 'spinner': addSpinner(b, rng, q.x, q.y, e.r, !!e.cross, e.spd); grow(q.x - e.r, q.y - e.r); grow(q.x + e.r, q.y + e.r); break;
      case 'switch': hingeFlap(b, q.x, q.y, e.len, e.d, [e.d * e.a0, e.d * e.a1]); grow(q.x + e.d * e.len, q.y + e.len); break;
      case 'text': b.text(e.text, q.x, q.y, e.color); break;
      case 'lift': { const g = pieceLift(b, q.x, q.y, e); grow(g.x0, g.y0); grow(g.x1, g.y1); break; }
      case 'launch': {
        b.launchers.push({ x: q.x, y: q.y, tx: q.x + e.tx, ty: q.y + e.ty, apex: e.apex, d: e.d || 1, x0: Math.min(q.x - 50 * (e.d || 1), q.x + 112 * (e.d || 1)), x1: Math.max(q.x - 50 * (e.d || 1), q.x + 112 * (e.d || 1)), fireT: -9 });
        grow(q.x, q.y - 80);
        break;
      }
      case 'door': {
        // dveře na pantu nahoře: zavřené visí svisle, v intervalech se vyklopí po směru jízdy
        const ySurf = yAt(q.x) - 9, h = e.h, hy = ySurf - h - 4;
        const body = Bodies.rectangle(q.x, hy + h / 2, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0.05, friction: 0 });
        b.add(body, 'pdoor');
        const P = e.per, off = rng.range(0, P), st = { a: 0 };
        body.door = { hx: q.x, hy, h, d, st };
        b.kinematic.push({ body, update: (t) => {
          const target = -d * 1.45 * timedOpen(t, P, Math.min(e.open, P * 0.7), off, 0.35);
          const closing = Math.abs(target) < Math.abs(st.a);
          // nezavírat na kuličku pod dveřmi
          const blocked = closing && b.live.bodies.some((m) => Math.abs(m.position.x - q.x) < m.circleRadius + h * Math.abs(Math.sin(st.a)) + 10 && m.position.y > hy && m.position.y < ySurf + 4);
          if (!blocked) st.a += Math.max(-0.05, Math.min(0.05, target - st.a));
          const c = Math.cos(st.a), sn = Math.sin(st.a);
          Body.setAngle(body, st.a, true);
          Body.setPosition(body, { x: q.x - sn * h / 2, y: hy + c * h / 2 }, true);
        } });
        b.circle(q.x, hy, 8, 'hub');
        b.line(q.x - 70, hy - 8, q.x + 70, hy - 8, 12, 'wall', { noFillet: true });
        grow(q.x, hy - 30);
        break;
      }
      case 'sema': {
        const ySurf = yAt(q.x), g = railGate(b, rng, q.x, ySurf, 92, e.per, Math.max(0.3, e.per - e.green), 0.6);
        b.semas.push({ x: q.x - d * 46, y: ySurf - 9, st: g, d });
        b.line(q.x - 80, ySurf - 9 - 120, q.x + 80, ySurf - 9 - 120, 12, 'wall', { noFillet: true });
        grow(q.x, ySurf - 220);
        break;
      }
      case 'block': {
        const top = yAt(q.x) - 9, sl = (yAt(q.x + 2) - yAt(q.x - 2)) / 4;
        b.add(Bodies.rectangle(q.x, top + 9 - e.h / 2 + 2, e.w, e.h + 18, { isStatic: true, chamfer: { radius: Math.min(e.h, e.w / 2) * 0.7 }, angle: Math.atan(sl), restitution: 0.15, friction: 0 }), 'pblock');
        break;
      }
      default: break;
    }
  }
  const ex = W(p.exit);
  pathA.push({ x: ex.x, y: ex.y - OFF }); pathB.push({ x: ex.x, y: ex.y - OFF });
  b.paths.push(pathA);
  if (lanes) b.paths.push(pathB);
  b.portX = ex.x; b.portY = ex.y; b.portD = p.dOut || 1;
  const PAD = 170;
  b.secX = [Math.min(mnx, ex.x) - PAD, Math.max(mxx, ex.x) + PAD];
  b.secY = [Math.min(oy, mny) - 240, Math.max(ex.y, mxy) + 90];
  return Math.max(ex.y, b.y + 20);
}

export const SEGMENTS = {
  piece: { name: 'Díl', fn: piece },
  zigzag: { name: 'Klikatice', fn: zigzag },
  pegs: { name: 'Plinko', fn: pegs },
  spinners: { name: 'Vrtule', fn: spinners },
  funnel: { name: 'Trychtýř', fn: funnel },
  bumpers: { name: 'Pinball', fn: bumpers },
  pistons: { name: 'Písty', fn: pistons },
  paddleWheel: { name: 'Mlýnek', fn: paddleWheel },
  seesaw: { name: 'Houpačky', fn: seesaw },
  split: { name: 'Rozdvojka', fn: split },
  pendulums: { name: 'Kyvadla', fn: pendulums },
  drum: { name: 'Buben', fn: drum },
  shelves: { name: 'Děravá patra', fn: shelves },
  switcher: { name: 'Výhybka', fn: switcher },
  threeWay: { name: 'Tři cesty', fn: threeWay },
  gates: { name: 'Semafory', fn: gates },
  sieve: { name: 'Síto', fn: sieve },
  scale: { name: 'Váha', fn: scale },
  rollers: { name: 'Válce', fn: rollers },
  flippers: { name: 'Plácačky', fn: flippers },
  fans: { name: 'Větrníky', fn: fans },
  magnet: { name: 'Magnet', fn: magnet },
  serpentine: { name: 'Serpentina', fn: serpentine },
  tower: { name: 'Spirálová věž', fn: tower },
  tank: { name: 'Akvárium', fn: tank },
  blackhole: { name: 'Černá díra', fn: blackhole },
  portals: { name: 'Portály', fn: portals },
  orbit: { name: 'Oběžnice', fn: orbit },
  crystals: { name: 'Krystalové terče', fn: crystals },
  geysers: { name: 'Gejzíry', fn: geysers },
  wireRamp: { name: 'Looping', fn: wireRamp },
  saucers: { name: 'Pinballové jamky', fn: saucers },
  dropTargets: { name: 'Padací terče', fn: dropTargets },
  queue: { name: 'Fronta', fn: queue },
  slopes: { name: 'Dlouhé svahy', fn: slopes },
  routes: { name: 'Rozcestí', fn: routes },
  traverse: { name: 'Přejezd', fn: traverse },
  canyon: { name: 'Skok přes propast', fn: canyon },
  prologue: { name: 'Startovní rovinka', fn: prologue },
  custom: { name: 'Vlastní sekce', fn: custom },
};

// místo pro výstup z chrliče: žádné těleso kolem a ne v úzkém / plynulém úseku
function exitClear(b, B, secCheck = true) {
  const sec = b.sections.find((q) => B.y >= q.y0 && B.y < q.y1);
  if (secCheck && (!sec || sec.narrow || FLOW.includes(sec.key) || sec.key === 'queue' || sec.key === 'blackhole')) return false;
  if (B.x < L + 50 || B.x > R - 50) return false;
  const pts = [[0, 0], [26, 0], [-26, 0], [0, -30], [0, 26], [18, 18], [-18, 18]].map(([dx, dy]) => ({ x: B.x + dx, y: B.y + dy }));
  for (const o of b.bodies) {
    if (o.kind === 'side' || o.bounds.max.y < B.y - 40 || o.bounds.min.y > B.y + 40) continue;
    for (const part of o.parts.length > 1 ? o.parts.slice(1) : [o]) {
      for (const p of pts) {
        if (part.circleRadius ? Math.hypot(p.x - part.position.x, p.y - part.position.y) < part.circleRadius : Vertices.contains(part.vertices, p)) return false;
      }
    }
  }
  return true;
}

function pickExit(b, rng, outs) {
  for (const ob of rng.shuffle(outs)) {
    for (let k = 0; k < 4; k++) {
      const B = rampPoint(ob, rng.range(-0.25, 0.25) * ob.len, 62);
      if (exitClear(b, B)) return B;
    }
  }
  return null;
}

// ---------------------------------------------------------------- tajné zóny
function placeZones(b, rng, finishY, finishTop, top0 = -640) {
  const cands = [];
  for (const body of b.bodies) {
    if (body.kind !== 'ramp' || !body.len) continue;
    const a = body.angle;
    const slope = Math.abs(Math.tan(a));
    if (slope < 0.08 || slope > 0.45) continue;
    const len = body.len;
    if (len < 300 || body.position.y < 300 || body.position.y > finishTop - 200) continue;
    if (b.pens.some((p) => body.position.y > p.y0 - 60 && body.position.y < p.y1 + 40)) continue;
    cands.push({ body, len });
  }
  const zones = [];
  const pool = rng.shuffle(cands);
  const want = [];
  const nSecret = rng.chance(0.75) ? rng.int(1, 2) : 0, nTrap = rng.chance(0.6) ? 1 : 0, nBoost = rng.int(2, 4), nLaunch = rng.int(1, 3);
  for (let i = 0; i < nLaunch; i++) want.push('launch');
  for (let i = 0; i < nSecret; i++) want.push('secret');
  for (let i = 0; i < nTrap; i++) want.push('trap');
  for (let i = 0; i < nBoost; i++) want.push('boost');
  for (const kind of want) {
    const c = pool.pop();
    if (!c) break;
    const { body, len } = c;
    // okno sekce, ve které rampa leží (trať se může posouvat do stran)
    const sec = b.sections.find((q) => body.position.y >= q.y0 && body.position.y < q.y1);
    setWin(sec ? sec.ox : 0);
    if (sec && sec.x1 - sec.x0 > WORLD_W && kind !== 'boost') continue; // přes přejezd žádné tunely
    const near = (o) => o.position.x > L - 40 && o.position.x < R + 40;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    const f = rng.range(-0.28, 0.28) * len;
    // horní povrch rampy (normála směřuje nahoru)
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    const th = body.th;
    const x = body.position.x + ca * f + nx * th, y = body.position.y + sa * f + ny * th;
    const down = sa >= 0 ? 1 : -1;                       // směr z kopce podél rampy
    const z = { kind, x, y, a, dx: ca * down, dy: sa * down, nx, ny, used: false, hits: 0 };
    if (kind === 'secret') {
      // tajná chodba = skrytý boční tunel o kus níž (nikdy přes frontu, nikdy do cíle)
      const pen = b.pens.find((p) => p.y0 > y);
      const lim = Math.min(y + 1700, pen ? pen.y0 - 180 : Infinity, finishTop - 450);
      const outs = b.bodies.filter((o) => o.kind === 'ramp' && near(o) && o.len >= 220 && Math.abs(Math.tan(o.angle)) < 0.6 &&
        o.position.y > y + 450 && o.position.y < lim && !b.pens.some((p) => o.position.y > p.y0 - 60 && o.position.y < p.y1 + 40));
      const B = pickExit(b, rng, outs);
      if (!B) { z.kind = 'boost'; z.p = 1; zones.push(z); continue; }
      z.tunnel = makeTunnel({ x, y, a }, B, 'secret', 150);
      z.p = 0.08;
    } else if (kind === 'launch') {
      // pinballová past: vystřelí kuličku trubkou zpátky nahoru – o pár pater výš, ale ne před předchozí frontu
      const pen = b.pens.filter((p) => p.y1 < y).pop();
      const lo = Math.max(pen ? pen.y1 + 120 : top0 + 700, y - 1500);
      const outs = b.bodies.filter((o) => o.kind === 'ramp' && near(o) && o.len >= 220 && Math.abs(Math.tan(o.angle)) < 0.6 &&
        o.position.y < y - 380 && o.position.y > lo && !b.pens.some((p) => o.position.y > p.y0 - 60 && o.position.y < p.y1 + 40));
      const B = pickExit(b, rng, outs);
      if (!B) { z.kind = 'boost'; z.p = 1; zones.push(z); continue; }
      z.tunnel = makeLaunchTube({ x, y, a }, B);
      z.p = 0.12;
    } else if (kind === 'trap') { z.p = 0.07; z.hold = rng.range(8, 12); }
    else z.p = 1;
    zones.push(z);
  }
  return zones;
}

// ---------------------------------------------------------------- celá trať

// osy tras: kumulativní délky, aby šlo pořadí počítat podle ujeté dráhy
function prepPaths(paths) {
  return paths.map((pts) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { pts, cum, len: cum[cum.length - 1] || 1 };
  });
}
// „virtuální výška" kuličky: v sekcích s trasami podíl ujeté dráhy převedený na výšku sekce, jinak skutečná výška
export function courseY(track, x, y) {
  // nejbližší osa trasy ze všech úseků, do kterých bod spadá (díly z editoru se ve výšce překrývají)
  let best = 1e9, res = y;
  for (const s of track.sections) {
    if (!s.paths) continue;
    const ya = s.wy ? s.wy[0] : s.y0 - 40, yb = s.wy ? s.wy[1] : s.y1;
    if (y < ya || y > yb) continue;
    for (const P of s.paths) {
      for (let i = 1; i < P.pts.length; i++) {
        const a = P.pts[i - 1], c = P.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - x, a.y + dy * u - y);
        if (d < best) { best = d; const f = (P.cum[i - 1] + u * (P.cum[i] - P.cum[i - 1])) / P.len; res = s.v0 != null ? s.v0 + f * (s.v1 - s.v0) : s.y0 + f * (s.y1 - s.y0); }
      }
    }
    if (!s.wy) break; // staré tratě: úseky se nepřekrývají
  }
  return best < 110 ? res : track.pieceMode ? NaN : y;
}
// směr trasy v místě kuličky (tečna nejbližší osy trasy) – pro „inteligenci" kuliček; null mimo trasy
export function courseDir(track, x, y) {
  let best = 1e9, out = null;
  for (const s of track.sections) {
    if (!s.paths) continue;
    const ya = s.wy ? s.wy[0] : s.y0 - 40, yb = s.wy ? s.wy[1] : s.y1;
    if (y < ya || y > yb) continue;
    for (const P of s.paths) {
      for (let i = 1; i < P.pts.length; i++) {
        const a = P.pts[i - 1], c = P.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy;
        if (l2 < 1) continue;
        const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - x, a.y + dy * u - y);
        if (d < best) { best = d; const l = Math.sqrt(l2); out = { tx: dx / l, ty: dy / l, key: s.key }; }
      }
    }
    if (!s.wy) break;
  }
  return best < 90 ? out : null;
}
// spojí navazující kolejnice dílků (konec jedné = začátek druhé, stejný povrch a tloušťka) do jednoho profilu
// a označí spoje, kde se potkávají různé kusy – tam vyroste tráva/mech, který spoj zakryje
function mergeRails(b) {
  const near = (a, c) => Math.hypot(a.x - c.x, a.y - c.y) < 3;
  const out = [];
  for (const r of b.rails) {
    let done = false;
    for (let j = out.length - 1; r.pc && j >= Math.max(0, out.length - 12); j--) {
      const q = out[j];
      if (q.pc && q.kind === r.kind && q.t === r.t && near(q.pts[q.pts.length - 1], r.pts[0])) { q.pts = q.pts.concat(r.pts.slice(1)); done = true; break; }
    }
    if (!done) out.push({ ...r, pts: r.pts.slice() });
  }
  b.rails = out;
  const joints = [];
  const pcs = out.filter((r) => r.pc && r.kind !== 'wall');
  for (const r of pcs) {
    for (const e of [r.pts[0], r.pts[r.pts.length - 1]]) {
      // konec kolejnice blízko jiné kolejnice = spoj
      const hit = out.some((o) => o !== r && o.pts.some((q, i) => i > 0 && segDist(e, o.pts[i - 1], q) < 34));
      if (hit) joints.push({ x: e.x, y: e.y, over: r.over ?? 0.6 });
    }
  }
  b.joints = joints;
}
function segDist(p, a, c) {
  const dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
}
export function buildTrack(sequence, rng, count = 8, theme = null) {
  setWin(0);
  const b = new Builder(rng);
  b.count = count;
  b.kit = kitOf(theme);

  // startovní plošina: dlouhá šikmá dráha přes celou šířku, kuličky stojí v řadě za sebou (pole position vpravo dole).
  // Víc kuliček, než se vejde → další plošina nad ní. Box je garáž vlevo nahoře – kdo ulije start, toho vyhodí až nakonec.
  const first = sequence[0];
  const st = typeof first === 'object' && first?.type === 'piece' ? first.start || { w: 790, slope: 0.12, gap: 150, ex: -60, ey: 120 } : null;
  const xf = R - 70, yA = -150;
  const gL = st ? xf - st.w : L;   // levý konec roštu (s dílkovou mapou libovolně široký)
  const gslope = st ? st.slope : 0.12, laneGap = st ? st.gap : 150;
  const X0 = xf - 30, n = Math.max(2, count);
  const sp = Math.max(46, Math.min(60, (X0 - gL - 60) / Math.max(1, n - 1)));
  const cap = Math.max(2, Math.floor((X0 - gL - 60) / sp + 1e-6) + 1);
  const nLanes = Math.ceil(n / cap);
  const top = st ? Math.min(-640, yA - (nLanes - 1) * laneGap - (xf - gL) * gslope - 260) : -640;
  b.line(gL, top, R, top, 30, 'wall'); // strop
  const lanes = [];
  for (let li = 0; li < nLanes; li++) {
    const lf = xf + li * 30, yf = yA - li * laneGap;
    const ly = (x) => yf - (lf - x) * gslope;
    b.line(gL, ly(gL), lf, yf, 18, 'grid');
    lanes.push({ xf: lf, yf, slope: gslope, y0: ly(gL) });
  }
  const slots = [];
  for (let i = 0; i < n; i++) {
    const li = Math.floor(i / cap), k = i % cap;
    const x = X0 + li * 30 - k * sp;
    slots.push({ x, lane: li, surf: lanes[li].yf - (lanes[li].xf - x) * gslope - 9 });
  }
  // svod pod plošinou doleva do první sekce (se startovní rovinkou kuličky sjedou z roštu rovnou na ni)
  const longStart = (typeof first === 'string' ? first : first?.type) === 'prologue';
  if (!longStart && !st) b.line(R, yA + 70, R - 320, yA + 170, 16, 'ramp');
  const top0 = lanes[nLanes - 1];
  const pitX = gL + 92, pitSurf = top0.yf - (top0.xf - pitX) * gslope - 9;
  const gridInfo = {
    lanes, slots, exitY: yA + 30, lightsY: top0.y0 - 150, cy: (top0.y0 + yA) / 2 - 20,
    pit: { x: pitX, y: pitSurf - 118, lane: nLanes - 1, land: { x: gL + 96, y: pitSurf - 21 } },
  };
  b.y = yA + 260;
  if (longStart) { b.y = yA + 50; b.landY = yA + 150; }
  if (st) { b.portX = xf + st.ex; b.portY = yA + st.ey; b.y = b.portY; }

  let stage = 1;
  sequence.forEach((item, index) => {
    const key = typeof item === 'string' ? item : item.type;
    const seg = SEGMENTS[key];
    if (!seg) return;
    const y0 = b.y, ox0 = b.ox;
    b.narrow = null;
    b.paths = [];
    b.secX = null;
    b.y = seg.fn(b, rng, typeof item === 'object' ? item : undefined);
    let name = (typeof item === 'object' && item.name) || theme?.names?.[key] || seg.name;
    if (key === 'queue') name = `Fronta ${stage++}`;
    b.sections.push({ index, key, name, y0, y1: b.y, narrow: b.narrow, paths: b.paths.length ? prepPaths(b.paths) : null, x0: b.secX ? b.secX[0] : Math.min(ox0, b.ox), x1: b.secX ? b.secX[1] : Math.max(ox0, b.ox) + WORLD_W, ox: b.secX ? b.secX[0] : b.ox, free: !!b.secX, wy: b.secX ? b.secY : null });
    b.labels.push({ text: name, y: y0 + 30 });
  });

  // dílková mapa: cíl pod koncem posledního dílu; navazující kolejnice stejného povrchu = jeden plynulý kus
  if (st) {
    b.ox = Math.round(b.portX - WORLD_W / 2); setWin(b.ox);
    b.y = b.portY + 60;
    mergeRails(b);
    // virtuální postup (díly mohou vést i nahoru – výtah, tuba): každý díl = úsek délky své trasy
    let v = gridInfo.exitY;
    for (const s of b.sections) { const L = s.paths ? s.paths[0].len : 200; s.v0 = v; s.v1 = v + L; v = s.v1; }
    b.vEnd = v + 400;
  }
  // cílový trychtýř
  const y0 = b.y;
  b.line(L, y0, L + INNER * 0.3, y0 + 120, 18, 'ramp');
  b.line(R, y0, R - INNER * 0.3, y0 + 120, 18, 'ramp');
  const finishY = y0 + 230;
  const basin = finishY + 260;
  b.line(L, basin - 60, CX, basin, 24, 'wall');
  b.line(CX, basin, R, basin - 60, 24, 'wall');
  const bottom = basin + 60;

  // boční stěny: kolem každého okna (start, sekce, cíl); u přejezdu jen vnější stěny
  const s0 = b.sections[0]?.y0 ?? y0;
  const wins = [{ x0: Math.min(0, gL - WALL - 40), x1: WORLD_W, y0: top, y1: s0, noR: !!st }].concat(b.sections.map((q) => ({ x0: q.x0, x1: q.x1, y0: q.wy ? q.wy[0] : q.y0, y1: q.wy ? q.wy[1] : q.y1, free: q.free })), [{ x0: b.ox, x1: b.ox + WORLD_W, y0, y1: bottom }]);
  for (const wn of wins) {
    const hh = wn.y1 - wn.y0 + 60;
    if (wn.free) continue;
    for (const x of wn.noR ? [wn.x0 + WALL - 30] : [wn.x0 + WALL - 30, wn.x1 - WALL + 30]) b.add(Bodies.rectangle(x, (wn.y0 + wn.y1) / 2, 60, hh, { isStatic: true, friction: 0.02, restitution: 0.2 }), 'side');
  }
  const xMin = Math.min(...wins.map((q) => q.x0)), xMax = Math.max(...wins.map((q) => q.x1));

  // poslední fronta před cílem: přísnější pravidlo
  // fronty čekají na čím dál méně kuliček: např. 16 kuliček a 3 fronty → 12, 8, 4
  const P = b.pens.length;
  b.pens.forEach((pen, k) => {
    pen.rule = { type: 'countTimer', n: Math.max(2, Math.round(count * (P - k) / (P + 1))), t: rng.int(2, 4) };
  });

  // tajné prvky na rampách: tajná chodba (propadne na další frontu), past (zdržení), zrychlovač
  const zones = st ? [] : placeZones(b, rng, finishY, y0, top);
  const topAll = st ? Math.min(top, ...wins.map((w) => w.y0)) - 200 : top;

  return {
    bodies: b.bodies, dynamic: b.dynamic, constraints: b.constraints, kinematic: b.kinematic,
    sections: b.sections, labels: b.labels, decor: b.decor, pens: b.pens, scales: b.scales, rollers: b.rollers, winds: b.winds, magnets: b.magnets, zones, gate: null, finishY, top: topAll, bottom,
    grid: gridInfo, tubes: b.tubes, bends: b.bends, waters: b.waters,
    wells: b.wells, portals: b.portals, orbits: b.orbits, crystals: b.crystals, geysers: b.geysers,
    saucers: b.saucers, drops: b.drops, wires: b.wires, noHop: b.noHop, rails: b.rails, joints: b.joints || [], wins, xMin, xMax, finishX0: b.ox, finishX1: b.ox + WORLD_W, live: b.live, currents: b.currents,
    pieceMode: !!st, vEnd: b.vEnd, lifts: b.lifts, ptubes: b.ptubes, launchers: b.launchers, semas: b.semas,
  };
}
