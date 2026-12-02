// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
import { makeRng } from './rng.js';
import { buildTrack, MARBLE_R, WALL, WORLD_W } from './track.js';
import { resolveSequence } from './maps.js';

const { Engine, Composite, Bodies, Body, Events } = Matter;

export const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 7.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 5;                  // s bez pokroku = šťouchnutí
const DNF_AFTER_WINNER = 60;           // s po vítězi
const MAX_RACE_TIME = 420;

export class Race {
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
