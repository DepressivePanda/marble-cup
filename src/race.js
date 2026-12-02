// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
import { makeRng } from './rng.js';
import { buildTrack, MARBLE_R, WALL, WORLD_W } from './track.js';
import { resolveSequence } from './maps.js';

const { Engine, Composite, Bodies, Body, Events } = Matter;

export const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 6.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 7;                  // s bez pokroku = šťouchnutí
const QUEUE_TIMEOUT = 30;              // s – fronta se otevře i když někdo chybí
const QUEUE_COUNTDOWN = 3;             // s mezi zaplněním fronty a startem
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
    this.track = buildTrack(this.sequence, rng);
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
      // vlastnosti kuličky (světový režim); národní týmy mají výchozí hodnoty
      const r = team.radius ?? MARBLE_R;
      const weight = team.weight ?? 1;
      const perf = team.perf || null;
      const body = Bodies.circle(s.x, s.y, r, {
        // tření 0: Matter.js jinak valení kuliček nesmyslně brzdí (rotace se dopočítává vizuálně)
        restitution: team.bounce ?? 0.4, friction: 0, frictionStatic: 0,
        frictionAir: perf ? 0.0012 * (1.35 - 0.7 * perf.speed) : 0.0012,
        density: 0.004 * weight * (MARBLE_R / r) ** 2, label: 'marble',
      });
      body.kind = 'marble';
      const m = {
        team, body, r, weight, perf, roll: rng.range(0, Math.PI * 2), best: s.y, lastProgress: 0,
        finished: false, finishTime: null, rank: null, trail: [], nudges: 0, pens: new Set(), waiting: false,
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
    Engine.update(this.engine, STEP_MS);
    this.time += dt;
    this.steps++;

    this.updatePens();

    for (const m of this.marbles) {
      const b = m.body;
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y;
      const v = Math.hypot(vx, vy);
      m.roll += vx / m.r;
      if (m.perf && !m.finished && !m.waiting) this.propel(m, vx, vy, v);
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

  // Výkon kuličky: zrychlení (tah ve směru pohybu) slábne s únavou podle výdrže
  propel(m, vx, vy, v) {
    const p = m.perf;
    const fatigue = Math.min(1, this.time / (70 + 140 * p.stamina));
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
  updatePens() {
    for (const m of this.marbles) m.waiting = false;
    const racing = this.racing();
    this.track.pens.forEach((pen, i) => {
      if (pen.released) return;
      const inside = racing.filter((m) => {
        const p = m.body.position;
        return p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1;
      });
      for (const m of inside) {
        m.waiting = true;
        if (!m.pens.has(i)) {
          m.pens.add(i);
          pen.arrivals.push(m);
          if (pen.arrivals.length === 1) this.feed.push({ type: 'queueFirst', marble: m, pen: i + 1 });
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
      if (pen.releaseAt === null && pen.firstT !== null &&
          (inside.length === racing.length || this.time - pen.firstT > QUEUE_TIMEOUT)) {
        pen.releaseAt = this.time + QUEUE_COUNTDOWN;
        this.feed.push({ type: 'queueFull', pen: i + 1, missing: racing.length - inside.length });
      }
      if (pen.releaseAt !== null && this.time >= pen.releaseAt) {
        pen.released = true;
        // hromadný start: zmizí brána i podlaha, všechny kuličky padají naráz
        for (const body of [pen.gate, pen.floor]) { body.removed = true; Composite.remove(this.engine.world, body); }
        this.updateOrder();
        this.stageStartRank = new Map(this.order.map((m, k) => [m, k]));
        this.feed.push({ type: 'release', pen: i + 1, leader: this.order[0], last: this.order[this.order.length - 1] });
      }
    });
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
