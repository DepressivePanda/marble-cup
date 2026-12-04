// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
import { makeRng } from './rng.js';
import { buildTrack, MARBLE_R, WALL, WORLD_W } from './track.js';
import { resolveSequence } from './maps.js';

const { Engine, Composite, Bodies, Body, Events } = Matter;

export const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 6.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 7;                  // s bez pokroku = šťouchnutí
const DNF_AFTER_WINNER = 60;
const MAX_RACE_TIME = 900;
const SWAP_MARGIN = 30;                // px – hystereze, ať pořadí nebliká

export class Race {
  constructor({ map, seed, teams }) {
    this.map = map;
    this.seed = seed;
    this.teams = teams;
    this.rng = makeRng(seed);
    this.time = 0;
    this.state = 'ready'; // ready | running | finished
    this.finishOrder = [];
    this.events = [];     // efekty pro renderer (konfety, šťouchnutí)
    this.feed = [];       // události pro komentátora / UI
    this.steps = 0;
    this.build();
  }

  build() {
    const rng = this.rng;
    this.sequence = resolveSequence(this.map, rng);
    this.track = buildTrack(this.sequence, rng, this.teams.length);
    const engine = (this.engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 } }));
    engine.positionIterations = 10;
    engine.velocityIterations = 8;

    const t = this.track;
    // bez statického tření – jinak Matter.js „lepí" kuličky na mírné svahy
    for (const body of [...t.bodies, ...t.dynamic]) for (const p of body.parts) p.frictionStatic = 0;
    Composite.add(engine.world, [...t.bodies, ...t.dynamic, ...t.constraints, t.gate]);

    const order = rng.shuffle(this.teams);
    this.marbles = order.map((team, i) => {
      const s = t.starts[i];
      // vlastnosti kuličky (světový režim); národní týmy mají výchozí hodnoty. Štafeta: první úsek.
      const leg = team.legs ? team.legs[0] : null;
      const src = leg || team;
      const r = src.radius ?? MARBLE_R;
      const weight = src.weight ?? 1;
      const perf = src.perf || null;
      const body = Bodies.circle(s.x, s.y, r, {
        // tření 0: Matter.js jinak valení kuliček nesmyslně brzdí (rotace se dopočítává vizuálně)
        restitution: src.bounce ?? 0.4, friction: 0, frictionStatic: 0,
        frictionAir: perf ? 0.0012 * (1.35 - 0.7 * perf.speed) : 0.0012,
        density: 0.004 * weight * (MARBLE_R / r) ** 2, label: 'marble',
      });
      body.kind = 'marble';
      const m = {
        team, body, r, weight, perf, roll: rng.range(0, Math.PI * 2), best: s.y, lastProgress: 0,
        finished: false, finishTime: null, rank: null, trail: [], nudges: 0, pens: new Set(), waiting: false,
        leg, legIdx: 0,
      };
      body.marble = m;
      return m;
    });
    Composite.add(engine.world, this.marbles.map((m) => m.body));
    this.order = this.marbles.slice().sort((a, b) => b.body.position.y - a.body.position.y);
    this.stageStartRank = new Map(this.order.map((m, i) => [m, i]));

    Events.on(engine, 'collisionStart', (ev) => this.onCollision(ev));
  }

  onCollision(ev) {
    for (const pair of ev.pairs) {
      const a = pair.bodyA.parent, b = pair.bodyB.parent;
      const marble = a.kind === 'marble' ? a : b.kind === 'marble' ? b : null;
      if (!marble) continue;
      const other = marble === a ? b : a;
      // jiskry při tvrdém nárazu
      const sp = Math.hypot(marble.position.x - marble.positionPrev.x, marble.position.y - marble.positionPrev.y);
      if (sp > 3 && other.kind !== 'marble' && this.time - (marble.lastSpark || -1) > 0.2) {
        marble.lastSpark = this.time;
        const c = pair.collision.supports && pair.collision.supports[0];
        if (c) this.events.push({ type: 'spark', x: c.x, y: c.y, nx: -pair.collision.normal.x, ny: -pair.collision.normal.y, f: Math.min(1, (sp - 3) / 3) });
      }
      if (other.kind === 'bumper') {
        const dx = marble.position.x - other.position.x, dy = marble.position.y - other.position.y;
        const d = Math.hypot(dx, dy) || 1;
        const kick = 3 + this.rng.range(0, 1.2); // px za krok
        marble.positionPrev.x = marble.position.x - (dx / d) * kick;
        marble.positionPrev.y = marble.position.y - (dy / d) * kick;
        other.flash = 1;
      } else if (other.kind === 'kicker') {
        let { x, y } = pair.collision.normal;
        if (x * (marble.position.x - other.position.x) + y * (marble.position.y - other.position.y) < 0) { x = -x; y = -y; }
        const kick = 3.2 + this.rng.range(0, 1);
        marble.positionPrev.x = marble.position.x - x * kick;
        marble.positionPrev.y = marble.position.y - y * kick;
        other.flash = 1;
      }
    }
  }

  start() {
    if (this.state !== 'ready') return;
    Composite.remove(this.engine.world, this.track.gate);
    this.track.gate = null;
    this.state = 'running';
    for (const m of this.marbles) m.body.positionPrev.x = m.body.position.x - this.rng.range(-0.6, 0.6);
    this.feed.push({ type: 'start' });
  }

  racing() { return this.marbles.filter((m) => !m.finished); }

  step() {
    if (this.state === 'ready') return;
    const dt = STEP_MS / 1000;
    this.updateScales(dt);
    for (const k of this.track.kinematic) k.update(this.time);
    this.updateRollers();
    this.updateFields();
    Engine.update(this.engine, STEP_MS);
    this.time += dt;
    this.steps++;

    this.updatePens();
    this.updateZones();

    for (const m of this.marbles) {
      const b = m.body;
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y;
      const v = Math.hypot(vx, vy);
      m.roll += vx / m.r;
      if (m.perf && !m.finished && !m.waiting && !m.trapped) this.propel(m, vx, vy, v);
      if (v > MAX_STEP_DIST) {
        const s = MAX_STEP_DIST / v;
        b.positionPrev.x = b.position.x - vx * s;
        b.positionPrev.y = b.position.y - vy * s;
      }
      if (b.position.x < WALL - 5 || b.position.x > WORLD_W - WALL + 5 || b.position.y < this.track.top) {
        const x = Math.min(Math.max(b.position.x, WALL + m.r + 20), WORLD_W - WALL - m.r - 20);
        Body.setPosition(b, { x, y: Math.max(b.position.y, this.track.top + 60) });
        Body.setVelocity(b, { x: 0, y: 0 });
      }

      if (m.finished) continue;

      if (b.position.y > m.best + 30 || m.waiting) { m.best = Math.max(m.best, b.position.y); m.lastProgress = this.time; }
      if (this.time - m.lastProgress > STUCK_TIME) {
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
        const from = this.stageStartRank.get(m) + 1;
        this.feed.push({ type: 'finish', marble: m, rank: m.rank, from });
        if (m.rank === 2 && m.finishTime - this.finishOrder[0].finishTime < 0.3) this.feed.push({ type: 'photo', a: this.finishOrder[0], b: m, gap: m.finishTime - this.finishOrder[0].finishTime });
      }

      if (this.steps % 5 === 0) {
        m.trail.push({ x: b.position.x, y: b.position.y });
        if (m.trail.length > 14) m.trail.shift();
      }
    }

    if (this.steps % 6 === 0) this.updateOrder();

    const winner = this.finishOrder[0];
    const allDone = this.finishOrder.length === this.marbles.length;
    if (allDone || (winner && this.time - winner.finishTime > DNF_AFTER_WINNER) || this.time > MAX_RACE_TIME) {
      if (this.state !== 'finished') {
        this.state = 'finished';
        this.updateOrder();
        for (const m of this.marbles) if (!m.finished) m.dnf = true;
        this.feed.push({ type: 'end' });
      }
    }
  }

  // Štafeta: ve frontě převezme kuličku další člen týmu (jiná velikost, váha i výkon)
  onPenArrival(m) {
    const legs = m.team.legs;
    if (!legs || m.legIdx >= legs.length - 1) return;
    const prev = m.leg;
    m.legIdx++;
    const leg = (m.leg = legs[m.legIdx]);
    const r = leg.radius ?? MARBLE_R;
    Body.scale(m.body, r / m.r, r / m.r);
    m.r = r; m.weight = leg.weight ?? 1; m.perf = leg.perf || null;
    Body.setDensity(m.body, 0.004 * m.weight * (MARBLE_R / r) ** 2);
    m.body.restitution = leg.bounce ?? 0.4;
    m.body.frictionAir = m.perf ? 0.0012 * (1.35 - 0.7 * m.perf.speed) : 0.0012;
    m.legStart = this.time;
    this.feed.push({ type: 'handoff', marble: m, from: prev, to: leg, leg: m.legIdx + 1, of: legs.length });
  }

  // Výkon kuličky: zrychlení (tah ve směru pohybu) slábne s únavou podle výdrže
  propel(m, vx, vy, v) {
    const p = m.perf;
    const fatigue = Math.min(1, (this.time - (m.legStart || 0)) / (70 + 140 * p.stamina));
    const k = 0.05 * p.accel * (1 - 0.55 * fatigue) * (v < 2.5 ? 1 : 0.35);
    if (k <= 0 || v < 0.05) return;
    const f = m.body.mass * 0.001 * k;
    Body.applyForce(m.body, m.body.position, { x: (vx / v) * f, y: (vy / v) * f });
  }

  // Váhy: plošina se otevře, jen když na ní leží dost těžká kulička
  updateScales(dt) {
    for (const sc of this.track.scales || []) {
      const st = sc.state;
      if (st.amt < 0.05) {
        for (const m of this.marbles) {
          if (m.finished) continue;
          const p = m.body.position;
          if ((p.x - sc.x0) * (p.x - sc.x1) > 0) continue;
          const py = sc.py + Math.abs(p.x - sc.xa) * sc.slope;
          if (p.y < py - m.r - 16 || p.y > py) continue;
          if (m.weight >= sc.thr) { st.openUntil = this.time + 0.9; sc.flash = 1; break; }
        }
      }
      const target = this.time < st.openUntil ? 1 : 0;
      st.amt += Math.max(-dt * 2.5, Math.min(dt * 5, target - st.amt));
    }
  }

  // ---------------------------------------------------------------- fronty
  // Každá fronta má vlastní pravidlo startu. Po startu se brána zvedne a kuličky se vykutálí
  // v pořadí, v jakém stojí – nebo je dělo vystřelí jednu po druhé. Opozdilci projedou otevřenou branou.
  updatePens() {
    for (const m of this.marbles) m.waiting = false;
    const racing = this.racing().filter((m) => !m.trapped);
    const dt = STEP_MS / 1000;
    this.track.pens.forEach((pen, i) => {
      if (pen.released) {
        pen.open = Math.min(1, pen.open + dt * 3);
        // opozdilci projíždějí otevřenou frontou – i tak se v ní předává štafeta
        for (const m of racing) {
          if (m.pens.has(i)) continue;
          const p = m.body.position;
          if (p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1) { m.pens.add(i); this.onPenArrival(m, i); }
        }
        if (pen.shots && pen.shots.length && this.time >= pen.nextShot) {
          const m = pen.shots.shift();
          const p = m.body.position;
          if (p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1 + 10) {
            const v = this.rng.range(5, 6.4);
            m.body.positionPrev.x = p.x - pen.s * v;
            m.body.positionPrev.y = p.y + this.rng.range(1.2, 2.6);
            this.events.push({ type: 'shot', x: pen.gx, y: pen.gy, s: pen.s });
          }
          pen.nextShot = this.time + this.rng.range(0.28, 0.45);
        }
        return;
      }
      const inside = racing.filter((m) => {
        const p = m.body.position;
        return p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1;
      });
      for (const m of inside) {
        m.waiting = true;
        if (!m.pens.has(i)) {
          m.pens.add(i);
          pen.arrivals.push(m);
          this.onPenArrival(m, i);
          if (pen.arrivals.length === 1) this.feed.push({ type: 'queueFirst', marble: m, pen: i + 1, rule: pen.rule });
        }
      }
      if (inside.length && pen.firstT === null) { pen.firstT = this.time; pen.lastCountT = this.time; }
      // proti zácpě ve vstupu: když se dlouho nikdo nepřidal, postrč kuličky u vstupu
      const inLane = inside.filter((m) => m.body.position.x < pen.entryX0 || m.body.position.x > pen.entryX1).length;
      if (inLane !== pen.lastCount) { pen.lastCount = inLane; pen.lastCountT = this.time; }
      if (pen.firstT !== null && inside.length < racing.length && this.time - pen.lastCountT > 6) {
        pen.lastCountT = this.time;
        for (const m of racing) {
          const p = m.body.position;
          if (p.x >= pen.entryX0 - 10 && p.x <= pen.entryX1 + 10 && p.y > pen.y0 - 400 && p.y < pen.y1) {
            m.body.positionPrev.x = p.x - this.rng.range(-2.5, 2.5);
            m.body.positionPrev.y = p.y + this.rng.range(1, 2);
            this.events.push({ type: 'nudge', x: p.x, y: p.y });
          }
        }
      }
      if (pen.firstT !== null) {
        const n = inside.length, all = racing.length, R = pen.rule, since = this.time - pen.firstT;
        let at = null;
        if (R.type === 'timer') at = pen.firstT + R.t;
        else if (R.type === 'count' && n >= Math.min(R.n, all)) at = this.time + 1;
        else if (R.type === 'countTimer' && n >= Math.min(R.n, all)) at = this.time + R.t;
        else if (R.type === 'final' && n >= Math.min(R.minN, all)) at = Math.max(pen.firstT + R.minT, this.time + 1);
        if (n >= all && all > 0) at = Math.min(at ?? 1e9, this.time + 1.5);
        if (since > 25) at = Math.min(at ?? 1e9, this.time);
        if (at !== null && pen.releaseAt === null) {
          pen.releaseAt = at;
          this.feed.push({ type: 'queueGo', pen: i + 1, wait: Math.max(0, at - this.time), missing: all - n, launch: pen.launch });
        } else if (at !== null && at < pen.releaseAt) pen.releaseAt = at;
      }
      if (pen.releaseAt !== null && this.time >= pen.releaseAt) {
        pen.released = true;
        // pořadí ve frontě = vzdálenost od brány
        const lane = inside.slice().sort((a, b) => Math.abs(a.body.position.x - pen.gx) - Math.abs(b.body.position.x - pen.gx));
        if (pen.launch === 'cannon') { pen.shots = lane; pen.nextShot = this.time + 0.35; }
        else if (lane[0]) lane[0].body.positionPrev.x = lane[0].body.position.x - pen.s * 0.6;
        this.updateOrder();
        this.stageStartRank = new Map(this.order.map((m, k) => [m, k]));
        this.feed.push({ type: 'release', pen: i + 1, leader: lane[0] || this.order[0], last: lane[lane.length - 1] || this.order[this.order.length - 1], n: lane.length, launch: pen.launch });
      }
    });
  }

  // ---------------------------------------------------------------- aktivní prvky
  // Válce: povrch válce strhává kuličku ve směru otáčení
  updateRollers() {
    const R = this.track.rollers;
    if (!R.length) return;
    for (const ro of R) ro.a += ro.w;
    for (const m of this.marbles) {
      if (m.finished || m.trapped) continue;
      const b = m.body, p = b.position;
      const touch = [];
      for (const ro of R) {
        const dx = p.x - ro.x, dy = p.y - ro.y;
        if (Math.abs(dx) > ro.r + m.r + 4 || Math.abs(dy) > ro.r + m.r + 4) continue;
        const d = Math.hypot(dx, dy);
        if (d > ro.r + m.r + 3) continue;
        touch.push(ro);
        const nx = dx / d, ny = dy / d, tx = -ny, ty = nx;
        const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
        const vt = vx * tx + vy * ty, vs = ro.w * ro.r;
        const dv = (vs - vt) * 0.1;
        b.positionPrev.x -= tx * dv; b.positionPrev.y -= ty * dv;
        // tah podél řady válců – kulička nezůstane zaklíněná v mezeře
        const vu = vx * ro.ux + vy * ro.uy;
        const du = Math.max(0, (ro.v - vu) * 0.05);
        b.positionPrev.x -= ro.ux * du; b.positionPrev.y -= ro.uy * du;
      }
      // zaklíněná v mezeře mezi dvěma válci (stojí na místě): malá propadne, velká se přehoupne
      if (touch.length) {
        const an = m.rollAnchor;
        if (!an || Math.hypot(p.x - an.x, p.y - an.y) > 10) m.rollAnchor = { x: p.x, y: p.y, t: this.time };
        else if (this.time - an.t > 1.5) {
          const two = R.slice().sort((q1, q2) => Math.hypot(q1.x - p.x, q1.y - p.y) - Math.hypot(q2.x - p.x, q2.y - p.y)).slice(0, 2);
          const [a1, a2] = two;
          const mx = (a1.x + a2.x) / 2, my = (a1.y + a2.y) / 2;
          if (m.r * 2 < a1.gap + 6) Body.setPosition(b, { x: mx, y: my + a1.r + m.r + 4 });
          else Body.setPosition(b, { x: mx + a1.ux * 8, y: my - a1.r - m.r - 4 });
          Body.setVelocity(b, { x: a1.ux * 1.5, y: 0.5 });
          m.rollAnchor = null;
        }
      }
    }
  }

  // Vítr a magnety: síly nezávislé na hmotnosti → lehké kuličky ovlivní víc
  updateFields() {
    const t = this.time;
    for (const wd of this.track.winds) {
      wd.active = (t + wd.off) % wd.P < wd.on;
      if (!wd.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const p = m.body.position;
        if (p.y < wd.y0 || p.y > wd.y1) continue;
        const f = 0.0019 * wd.str * (m.r / MARBLE_R) ** 2;
        Body.applyForce(m.body, p, { x: wd.dir * f, y: 0 });
      }
    }
    for (const mg of this.track.magnets) {
      mg.active = (t + mg.off) % mg.P < mg.on;
      if (!mg.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const p = m.body.position;
        const dx = mg.x - p.x, dy = mg.y - p.y, d = Math.hypot(dx, dy);
        if (d > mg.R || d < 1) continue;
        const f = 0.0105 * mg.str * Math.min(1, (mg.R - d) / (mg.R - 70));
        Body.applyForce(m.body, p, { x: (dx / d) * f, y: (dy / d) * f });
      }
    }
  }

  // Tajné zóny: tajná chodba (propadne na další frontu), past (zdržení), zrychlovač
  updateZones() {
    for (const m of this.marbles) {
      const b = m.body;
      if (m.trapped) {
        Body.setPosition(b, m.trapped.pos); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = this.time;
        if (this.time >= m.trapped.until) {
          const z = m.trapped.zone;
          b.collisionFilter.mask = 0xFFFFFFFF;
          Body.setPosition(b, { x: z.x + z.nx * (m.r + 4), y: z.y + z.ny * (m.r + 4) });
          Body.setVelocity(b, { x: z.dx * 1.5, y: z.dy * 1.5 });
          m.trapped = null;
          this.feed.push({ type: 'trapOut', marble: m });
        }
        continue;
      }
      if (m.finished) continue;
      const p = b.position;
      for (const z of this.track.zones) {
        const dx = p.x - z.x, dy = p.y - z.y;
        const near = dx * dx + dy * dy < (m.r + 14) ** 2;
        if (!near) { if (m.inZone === z) m.inZone = null; continue; }
        if (m.inZone === z) continue;
        m.inZone = z;
        if (z.kind === 'boost') {
          const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
          const along = vx * z.dx + vy * z.dy;
          const add = Math.max(0, 4.6 - along);
          b.positionPrev.x -= z.dx * add; b.positionPrev.y -= z.dy * add;
          z.flash = 1;
          continue;
        }
        if (!this.rng.chance(z.p)) continue;
        z.hits++; z.revealed = true; z.flash = 1;
        if (z.kind === 'secret') {
          this.events.push({ type: 'warp', x: p.x, y: p.y, x2: z.dest.x, y2: z.dest.y, marble: m });
          Body.setPosition(b, { x: z.dest.x + this.rng.range(-15, 15), y: z.dest.y });
          Body.setVelocity(b, { x: 0, y: 1 });
          m.trail = []; m.best = Math.max(m.best, z.dest.y); m.lastProgress = this.time;
          this.feed.push({ type: 'secret', marble: m });
        } else if (z.kind === 'trap') {
          b.collisionFilter.mask = 0;
          m.trapped = { until: this.time + z.hold, zone: z, pos: { x: z.x - z.nx * 2, y: z.y - z.ny * 2 }, hold: z.hold };
          this.feed.push({ type: 'trap', marble: m, hold: z.hold });
        }
        break;
      }
    }
  }

  // ---------------------------------------------------------------- pořadí
  // Pořadí se počítá z postupu dráhou s hysterezí – předjetí se projeví až o kus vpředu.
  updateOrder() {
    const prevLeader = this.order[0];
    const done = this.finishOrder.slice();
    const rest = this.order.filter((m) => !m.finished);
    for (let pass = 0; pass < rest.length; pass++) {
      let swapped = false;
      for (let i = 0; i < rest.length - 1; i++) {
        const a = rest[i], b = rest[i + 1];
        if (b.body.position.y > a.body.position.y + SWAP_MARGIN) { rest[i] = b; rest[i + 1] = a; swapped = true; }
      }
      if (!swapped) break;
    }
    this.order = done.concat(rest);
    const leader = this.order[0];
    if (this.state === 'running' && leader !== prevLeader && !leader.finished && this.time > 2) {
      this.feed.push({ type: 'lead', marble: leader, prev: prevLeader });
    }
  }

  standings() { return this.order; }

  progress(m) {
    if (m.finished) return 1;
    return Math.max(0, Math.min(1, m.body.position.y / this.track.finishY));
  }

  // Dramatické zpomalení: souboj o vedení těsně před cílem
  isDramatic() {
    if (this.state !== 'running' || this.finishOrder.length) return false;
    const r = this.order.filter((m) => !m.finished);
    if (r.length < 2) return false;
    const a = r[0].body.position, b = r[1].body.position;
    return this.track.finishY - a.y < 380 && Math.abs(a.y - b.y) < 90;
  }

  activePen() {
    return this.track.pens.find((p) => !p.released && p.firstT !== null) || null;
  }
}
