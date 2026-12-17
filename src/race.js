// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
import { makeRng } from './rng.js';
import { buildTrack, tunnelAt, courseY, courseDir, MARBLE_R, WALL, WORLD_W } from './track.js';
import { resolveSequence } from './maps.js';
import { buildFreeTrack, freeTick, freeCourseOf, freeWatch, freeFinishOk } from './free.js';

const { Engine, Composite, Bodies, Body, Events, Query } = Matter;

export const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 6.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 6;                  // s bez pokroku = šťouchnutí
const STUCK_AGAIN = 2.5;               // další (silnější) šťouchnutí, když se pořád nehýbe
const DNF_AFTER_WINNER = 60;
const MAX_RACE_TIME = 900;
const SWAP_MARGIN = 40;                // px – hystereze, ať pořadí nebliká
// vyrovnání velikosti: velká kulička se v překážkách častěji zasekne a nevejde do zkratek,
// takže má menší odpor a silnější tah (setrvačnost), malá naopak
const sizeDrag = (r) => (MARBLE_R / r) ** 1.6;
const sizePush = (r) => 1 + ((r / MARBLE_R) ** 1.8 - 1) * 0.12; // velká kulička trochu silnější tah (setrvačnost)
const SAND_K = 0.998, ICE_K = 1.0006, MUD_K = 0.991; // násobek rychlosti za krok na písku / ledu
const PERF_G = 0.45; // o kolik % silnější „gravitace" na každých 0,1 výkonu nad průměr (×4,5 %)
const sizeCap = (r) => (r / MARBLE_R) ** 0.7 * (1 + Math.max(0, r - 21) * 0.035);
const V_SOFT = 3.2;
const NO_HOP = new Set(['queue', 'relay', 'tank', 'tower', 'serpentine', 'sieve', 'scale', 'switcher', 'threeWay', 'split', 'drum', 'blackhole', 'portals', 'saucers', 'routes']);                    // px/krok – nad touto rychlostí kuličky jemně brzdí (pomalejší pády)
const AI_EVERY = 4;                    // „inteligence" kuliček rozhoduje každé 4 kroky (45× za s)
// zrychlení gravitace za jedno rozhodnutí (px/krok) – zásahy inteligence jsou jen zlomky gravitace, ne trhnutí
const G4 = 0.001 * STEP_MS * STEP_MS * AI_EVERY;
const PENALTY = 3;                     // s – trest za předčasný start
const gauss = (rng) => { let u = 0; for (let i = 0; i < 6; i++) u += rng.next(); return (u - 3) / 1.22; };

export class Race {
  // grid: pořadí id na startovním roštu (z kvalifikace); qual: sólo jízda kvalifikace;
  // sequence + trackSeed: pevná trať nezávislá na seedu jízdy (kvalifikace = stejná trať pro všechny)
  // fieldSize: kolik kuliček má trať (kvalifikace jede po stejné trati jako závod celého pole)
  constructor({ map, seed, teams, grid = null, qual = false, sequence = null, trackSeed = null, theme = null, fieldSize = null, ghost = false }) {
    this.fieldSize = fieldSize;
    this.ghost = ghost; // kvalifikace všech naráz: kuličky se navzájem nevidí (každá jede jako sama)
    this.theme = theme;
    this.map = map;
    this.seed = seed;
    this.teams = teams;
    this.grid = grid;
    this.qual = qual;
    this.seqOverride = sequence;
    this.trackSeed = trackSeed;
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
    const trng = this.trackSeed ? makeRng(this.trackSeed) : rng;
    this.sequence = this.seqOverride || resolveSequence(this.map, trng);
    const fr = this.sequence[0] && this.sequence[0].type === 'free' ? this.sequence[0].map : null;
    this.track = fr ? buildFreeTrack(fr, trng, this.fieldSize || this.teams.length) : buildTrack(this.sequence, trng, this.fieldSize || this.teams.length, this.theme);
    // kvalifikace má být férová: bez tajných chodeb a pastí (zrychlovače zůstávají)
    if (this.qual) {
      this.track.zones = this.track.zones.filter((z) => z.kind === 'boost');
      // měřený úsek: stejná trať jako závod, první etapa (nejvýš 4 úseky, končí před první frontou)
      const secs = this.track.sections;
      const qi = secs.findIndex((q) => q.key === 'queue');
      const upto = Math.min(4, qi >= 0 ? qi : secs.length);
      if (this.track.pieceMode) this.qualEndV = upto > 0 && upto < secs.length ? secs[upto - 1].v1 : null; // díly: konec měří postup po trase
      else this.qualEndY = upto > 0 ? secs[upto - 1].y1 - 10 : this.track.finishY;
      this.qualSections = upto;
    }
    // víc iterací řešení kontaktů: kuličky v hloučku se nepřekrývají a neprojdou jedna druhou
    const engine = (this.engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 }, positionIterations: 10, velocityIterations: 8 }));
    engine.positionIterations = 10;
    engine.velocityIterations = 8;

    const t = this.track;
    // bez statického tření – jinak Matter.js „lepí" kuličky na mírné svahy
    for (const body of [...t.bodies, ...t.dynamic]) for (const p of body.parts) p.frictionStatic = 0;
    Composite.add(engine.world, [...t.bodies, ...t.dynamic, ...t.constraints]);

    let order = rng.shuffle(this.teams);
    if (this.grid) order = this.grid.map((id) => this.teams.find((q) => q.id === id)).filter(Boolean).concat(this.teams.filter((q) => !this.grid.includes(q.id)));
    // světla: rozsvěcí se jedno po druhém, po náhodné pauze zhasnou = start (čas 0)
    const n = 5, stepL = this.qual ? 0.3 : 0.7, hold = this.qual ? 0.4 : rng.range(0.5, 1.8);
    this.lights = { n, step: stepL, T: n * stepL + hold };
    this.time = -this.lights.T;
    this.marbles = order.map((team, i) => {
      const slot = t.grid.slots[this.ghost ? 0 : i];
      // vlastnosti kuličky (světový režim); národní týmy mají výchozí hodnoty. Štafeta: první úsek.
      const leg = team.legs ? team.legs[0] : null;
      const src = leg || team;
      const r = src.radius ?? MARBLE_R;
      const weight = src.weight ?? 1;
      const perf = src.perf || null;
      const s = { x: slot.x + (this.qual ? rng.range(-3, 3) : 0), y: slot.surf - r - 0.5 };
      const body = Bodies.circle(s.x, s.y, r, {
        // tření 0: Matter.js jinak valení kuliček nesmyslně brzdí (rotace se dopočítává vizuálně)
        restitution: src.bounce ?? 0.4, friction: 0, frictionStatic: 0,
        frictionAir: (perf ? 0.0012 * (1.35 - 0.7 * perf.speed) : 0.0012) * sizeDrag(r),
        density: 0.004 * weight * (MARBLE_R / r) ** 2, label: 'marble',
        ...(this.ghost ? { collisionFilter: { group: -7 } } : {}),
      });
      body.kind = 'marble';
      const m = {
        team, body, r, weight, perf, roll: rng.range(0, Math.PI * 2), best: s.y, lastProgress: 0,
        finished: false, finishTime: null, rank: null, trail: [], nudges: 0, pens: new Set(), waiting: false,
        leg, legIdx: 0, slot: i, lane: slot.lane, holdPos: { x: s.x, y: s.y }, held: true, onGrid: true, pv: s.y,
        hopPh: rng.range(0, 6.28), score: 0, hopAt: rng.range(5, 10), hops: 0,
      };
      // reakce na zhasnutí světel; odvážné kuličky riskují – kdo vyrazí před zhasnutím, startuje z boxu.
      // Zkušenost (0–1, počet odjetých závodů) chyby zmenšuje.
      const risk = team.risk ?? src.risk ?? 0.2;
      const exp = team.exp ?? src.exp ?? 0.5;
      m.exp = exp; m.kslot = i;
      // inteligence: postřeh (zrychlení, rychlost) + zkušenost; agresivita v soubojích podle ochoty riskovat
      m.iq = Math.max(0, Math.min(1, (perf ? 0.3 * perf.accel + 0.25 * perf.speed + 0.1 * perf.stamina : 0.4) + 0.3 * exp));
      m.aggr = Math.min(1, 0.15 + risk * 1.8);
      m.tk = Math.max(0, Math.min(1, team.tk ?? src.tk ?? 0)); // znalost této trati (kolikrát ji už jela)
      m.ai = m.iq; m.seen = {}; m.wrongT = 0; m.fxT = -9; m.duelT = -9; m.aiHopT = -9;
      m.risky = !this.qual && rng.chance(risk);
      const base = perf ? 0.34 - 0.2 * perf.accel : 0.24;
      m.react = this.qual ? 0.15 : m.risky ? 0.05 + gauss(rng) * 0.05 * (1.15 - 0.6 * exp) : base + rng.range(0, 0.14);
      // skok po výstřelu: riskující kulička zezadu se pokusí přeskočit kus pole (zisk 3–8 míst), může se ale ulít
      if (!this.qual && slot.lane > 0) m.react += 0.6 * slot.lane; // vyšší plošina startuje o kousek později
      if (m.risky && i >= 2 && m.react >= 0) m.leapPlan = { gain: Math.min(i, rng.int(1, 3)), ok: rng.chance(0.42 + 0.45 * exp), h: rng.range(60, 85) };
      body.marble = m;
      return m;
    });
    // volná trať: bez předčasných startů, skoků a poskoků (start je jen plošina)
    if (t.freeMode) for (const m of this.marbles) { m.react = Math.max(0.02, m.react); m.leapPlan = null; m.risky = false; m.hopAt = Infinity; }
    Composite.add(engine.world, this.marbles.map((m) => m.body));
    if (t.live) t.live.bodies = this.marbles.map((m) => m.body);
    // nebezpečí, která kuličky „vidí" před sebou: závory a kladiva
    this.haz = [...t.bodies, ...t.dynamic].filter((q) => q.kind === 'gate' || q.kind === 'pendulum' || q.kind === 'block');
    this.duelFeedT = -99;
    this.order = this.marbles.slice();
    this.stageStartRank = new Map(this.order.map((m, i) => [m, i]));

    Events.on(engine, 'collisionStart', (ev) => this.onCollision(ev));
    // výhybka (flip-flop): když z ní kulička sjede, přehodí se na další stranu
    Events.on(engine, 'collisionEnd', (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA.parent, c = pair.bodyB.parent;
        const fl = a.flip ? a : c.flip ? c : null;
        if (!fl || (a.kind !== 'marble' && c.kind !== 'marble')) continue;
        const f = fl.flip;
        if (this.time - f.last > 0.35) { f.i = f.rand ? (this.rng.chance(0.5) ? 0 : 1) : (f.i + 1) % f.states.length; f.last = this.time; }
      }
    });
    Events.on(engine, 'collisionActive', (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA.parent, c = pair.bodyB.parent;
        // povrch kolejnice (led / písek) pod kuličkou
        const sf = a.surf ? a : c.surf ? c : null;
        if (sf) { const mm = (a.kind === 'marble' ? a : c.kind === 'marble' ? c : null)?.marble; if (mm) { mm.surf = sf.surf; mm.surfT = this.time; mm.surfDh = sf.dh; mm.surfB = sf; } }
        if (a.kind === 'marble' && c.kind !== 'marble' && a.marble) a.marble.touchT = this.time;
        else if (c.kind === 'marble' && a.kind !== 'marble' && c.marble) c.marble.touchT = this.time;
        const cr = a.kind === 'crystal' ? a : c.kind === 'crystal' ? c : null;
        if (cr && (a.kind === 'marble' || c.kind === 'marble')) cr.touchT = this.time;
      }
    });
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
      if (other.kind === 'droptarget' && !other.down && marble.marble) {
        other.down = true; other.collisionFilter.mask = 0; other.bank.last = marble.marble;
        pair.isActive = false; // terč zapadne – kulička jede dál, neodrazí se zpátky (jinak by se točila mezi terči a stěnou)
        this.events.push({ type: 'dropHit', x: other.base.x, y: other.base.y, hue: other.bank.hue });
        this.addScore(marble.marble, 250, other.base.x, other.base.y - 40);
        continue;
      }
      if (other.kind === 'plinkpeg' && marble.marble) {
        // plinko: kulička se od kolíku odrazí náhodně doleva nebo doprava
        marble.positionPrev.x += this.rng.range(-0.35, 0.35);
        other.flash = 1;
        continue;
      }
      if (other.kind === 'bumper') {
        const dx = marble.position.x - other.position.x, dy = marble.position.y - other.position.y;
        const d = Math.hypot(dx, dy) || 1;
        const kick = 3 + this.rng.range(0, 1.2); // px za krok
        marble.positionPrev.x = marble.position.x - (dx / d) * kick;
        marble.positionPrev.y = marble.position.y - (dy / d) * kick;
        other.flash = 1;
        if (marble.marble) { marble.marble.kickUntil = this.time + 0.3; this.addScore(marble.marble, other.sun ? 250 : 100, other.position.x, other.position.y - (other.circleRadius || 20) - 10); }
      } else if (other.kind === 'kicker') {
        let { x, y } = pair.collision.normal;
        if (x * (marble.position.x - other.position.x) + y * (marble.position.y - other.position.y) < 0) { x = -x; y = -y; }
        const kick = 3.2 + this.rng.range(0, 1);
        marble.positionPrev.x = marble.position.x - x * kick;
        marble.positionPrev.y = marble.position.y - y * kick;
        other.flash = 1;
        if (marble.marble) { marble.marble.kickUntil = this.time + 0.3; this.addScore(marble.marble, 50, marble.position.x, marble.position.y - 30); }
      } else if (other.kind === 'planet') {
        other.flash = 1;
        if (marble.marble && sp > 1) this.addScore(marble.marble, 150, other.position.x, other.position.y - 30);
      } else if (other.kind === 'crystal' && !other.broken) {
        if (sp > 0.7) { other.hp--; other.flash = 1; this.events.push({ type: 'crack', x: other.position.x, y: other.position.y }); }
        if (other.hp <= 0 && marble.marble) this.breakCrystal(other, marble.marble);
      }
    }
  }

  // pinballové body za zásahy (jen pro radost a „cenu za styl“)
  addScore(m, pts, x, y) {
    if (this.qual || m.finished) return;
    m.score += pts;
    this.events.push({ type: 'score', pts, x, y, color: m.team.color });
  }

  breakCrystal(cr, m) {
    if (cr.broken) return;
    cr.broken = true; cr.respawnAt = this.time + 7;
    Composite.remove(this.engine.world, cr);
    this.events.push({ type: 'shatter', x: cr.position.x, y: cr.position.y });
    if (m) this.addScore(m, 500, cr.position.x, cr.position.y - 30);
  }

  // kouzelné prvky: krystaly, gejzíry, portály, černé díry
  updateMagic(dt) {
    const t = this.time, tr = this.track;
    for (const cr of tr.crystals) {
      if (cr.broken) {
        if (t >= cr.respawnAt && !this.marbles.some((m) => Math.hypot(m.body.position.x - cr.position.x, m.body.position.y - cr.position.y) < m.r + 36)) {
          cr.broken = false; cr.hp = cr.hpMax; cr.press = 0;
          Composite.add(this.engine.world, cr);
          this.events.push({ type: 'grow', x: cr.position.x, y: cr.position.y });
        }
        continue;
      }
      // tlak ležících kuliček krystal postupně rozdrtí
      if (t - (cr.touchT ?? -9) < 0.05) { cr.press += dt; if (cr.press > 1.6) this.breakCrystal(cr, null); }
      else cr.press = Math.max(0, cr.press - dt * 0.5);
    }
    for (const g of tr.geysers) {
      const ph = (((t + g.off) % g.P) + g.P) % g.P;
      g.warn = ph > g.P - g.on - 0.7 && ph <= g.P - g.on;
      g.active = ph > g.P - g.on;
      if (!g.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.captured || m.tunnel) continue;
        const p = m.body.position;
        if (Math.abs(p.x - g.x) > g.w / 2 || p.y > g.y + 6 || p.y < g.y - g.h) continue;
        const f = m.body.mass * 0.001 * g.str * (1 - (g.y - p.y) / g.h);
        Body.applyForce(m.body, p, { x: (g.x - p.x) * 0.00002 * m.body.mass + (g.dx || 0) * f * 0.35, y: -f });
        m.kickUntil = t + 0.4;
        if (!m.geyserT || t - m.geyserT > 1.5) { m.geyserT = t; this.addScore(m, 200, g.x, g.y - 40); }
      }
    }
    for (const po of tr.portals) {
      po.open = ((((t + po.off) % po.P) + po.P) % po.P) < po.on;
      if (!po.open) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.captured || m.held || m.tunnel) continue;
        const p = m.body.position;
        if ((p.x - po.ax) ** 2 + (p.y - po.ay) ** 2 > (po.r + m.r * 0.3) ** 2) continue;
        if (m.portalT && t - m.portalT < 0.6) continue;
        if (!this.tunnelFree(po, m)) continue;
        m.portalT = t;
        po.flash = 1;
        this.enterTunnel(m, po);
        this.feed.push({ type: 'portal', marble: m });
      }
    }
    this.updateTunnels(dt);
    for (const wl of tr.wells) {
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.held || m.tunnel) continue;
        const b = m.body, p = b.position;
        if (m.captured) {
          if (m.captured.well !== wl) continue;
          const c = m.captured;
          c.a += dt * 7 * wl.dir;
          const rr = Math.max(0, 14 * (1 - (t - c.t0) / 0.5));
          Body.setPosition(b, { x: wl.x + Math.cos(c.a) * rr, y: wl.y + Math.sin(c.a) * rr });
          Body.setVelocity(b, { x: 0, y: 0 });
          m.lastProgress = t;
          if (t >= c.until && !this.marbles.some((o) => o !== m && !o.captured && Math.hypot(o.body.position.x - wl.exit.x, o.body.position.y - wl.exit.y) < o.r + m.r + 6)) {
            m.captured = null;
            b.collisionFilter.mask = 0xFFFFFFFF;
            Body.setPosition(b, { x: wl.exit.x + this.rng.range(-20, 20), y: wl.exit.y });
            Body.setVelocity(b, { x: this.rng.range(-1.6, 1.6), y: 1.6 });
            m.kickUntil = t + 0.4; m.trail = [];
            this.events.push({ type: 'eject', x: wl.exit.x, y: wl.exit.y, marble: m });
            this.addScore(m, 1000, wl.exit.x, wl.exit.y - 40);
          }
          continue;
        }
        const dx = wl.x - p.x, dy = wl.y - p.y, d = Math.hypot(dx, dy);
        if (d > wl.R) continue;
        if (d < wl.core + m.r * 0.4) {
          m.captured = { well: wl, until: t + this.rng.range(wl.hold[0], wl.hold[1]), a: Math.atan2(-dy, -dx), t0: t };
          b.collisionFilter.mask = 0;
          wl.flash = 1;
          this.events.push({ type: 'swallow', x: wl.x, y: wl.y, marble: m });
          this.feed.push({ type: 'swallow', marble: m });
          continue;
        }
        const k = 2.3 * Math.pow(1 - d / wl.R, 1.1);
        const f = b.mass * 0.001 * k;
        const nx = dx / d, ny = dy / d;
        Body.applyForce(b, p, { x: (nx - ny * 0.55 * wl.dir) * f, y: (ny + nx * 0.55 * wl.dir) * f });
        b.positionPrev.x = p.x - (p.x - b.positionPrev.x) * 0.996;
        b.positionPrev.y = p.y - (p.y - b.positionPrev.y) * 0.996;
        m.kickUntil = t + 0.1;
      }
    }
  }

  // ---------------------------------------------------------------- pinballové prvky: looping, jamky, padací terče
  updatePinball(dt) {
    const tr = this.track, t = this.time;
    for (const tn of tr.wires || []) {
      const S = tn.sensor;
      for (const m of this.marbles) {
        if (m.finished || m.tunnel || m.trapped || m.captured || m.held || m.wireOf === tn) continue;
        const p = m.body.position;
        if (p.x >= S.x0 && p.x <= S.x1 && p.y >= S.y0 && p.y <= S.y1 && this.tunnelFree(tn, m)) { m.wireOf = tn; this.enterTunnel(m, tn); tn.flash = 1; }
      }
    }
    for (const sc of tr.saucers || []) {
      sc.flash = Math.max(0, sc.flash - dt * 2);
      const m = sc.busy;
      if (m) {
        const b = m.body;
        sc.spin += dt * (6 + 14 * Math.min(1, (t - sc.t0) / (sc.until - sc.t0)));
        Body.setPosition(b, { x: sc.x + sc.nx * (m.r - 3), y: sc.y + sc.ny * (m.r - 3) }); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = t; m.roll += 0.3;
        if (t < sc.until) continue;
        // vykopnutí: obloukem nahoru a z kopce
        sc.busy = null; sc.cool = t + 0.7; sc.flash = 1;
        b.collisionFilter.mask = 0xFFFFFFFF;
        const kv = this.rng.range(3.4, 4.4);
        b.positionPrev.x = b.position.x - (sc.dx * kv * 0.8 + sc.nx * kv * 0.7);
        b.positionPrev.y = b.position.y - (sc.dy * kv * 0.8 + sc.ny * kv * 0.7);
        m.kickUntil = t + 0.6; m.saucer = null;
        this.events.push({ type: 'kickout', x: sc.x, y: sc.y, nx: sc.nx, ny: sc.ny });
        this.addScore(m, 500, sc.x, sc.y - 50);
        continue;
      }
      if (t < sc.cool) continue;
      for (const o of this.marbles) {
        if (o.finished || o.tunnel || o.trapped || o.captured || o.held || o.saucer || o.air) continue;
        const p = o.body.position;
        const cx = sc.x + sc.nx * o.r, cy = sc.y + sc.ny * o.r;
        if ((p.x - cx) ** 2 + (p.y - cy) ** 2 > 15 * 15) continue;
        sc.busy = o; sc.t0 = t; sc.until = t + this.rng.range(sc.hold[0], sc.hold[1]); sc.hits++;
        o.saucer = sc; // kulička v jamce zůstává pevná – ostatní ji objedou, neprojedou skrz ni
        this.events.push({ type: 'saucerIn', x: sc.x, y: sc.y });
        break;
      }
    }
    for (const bank of tr.drops || []) {
      if (bank.downAll == null && bank.targets.every((tg) => tg.down)) {
        bank.downAll = t; bank.flash = 1;
        if (bank.last) this.addScore(bank.last, 1500, bank.targets[1].base.x, bank.targets[1].base.y - 60);
        this.events.push({ type: 'bankDown', x: bank.targets[1].base.x, y: bank.targets[1].base.y, hue: bank.hue });
      }
      if (bank.flash) bank.flash = Math.max(0, bank.flash - dt * 0.8);
      if (bank.downAll != null && t - bank.downAll > 2.6) {
        // zvednout banku, až nad terči nikdo není
        const clear = bank.targets.every((tg) => !this.marbles.some((m) => Math.hypot(m.body.position.x - tg.base.x, m.body.position.y - tg.base.y) < m.r + 22));
        if (clear) {
          for (const tg of bank.targets) { tg.down = false; tg.collisionFilter.mask = 0xFFFFFFFF; }
          bank.downAll = null;
          this.events.push({ type: 'bankUp', x: bank.targets[1].base.x, y: bank.targets[1].base.y, hue: bank.hue });
        }
      }
    }
  }

  // ---------------------------------------------------------------- boční tunely
  // ústí trubky je volné – kulička nevjede do jiné, která je teprve na začátku (nesmí se překrývat)
  tunnelFree(tn, m) {
    for (const o of this.marbles) if (o !== m && o.tunnel && o.tunnel.tn === tn && o.tunnel.s < o.r + m.r + 6) return false;
    return true;
  }

  enterTunnel(m, tn) {
    const b = m.body;
    const v = Math.hypot(b.position.x - b.positionPrev.x, b.position.y - b.positionPrev.y);
    // plynulý vjezd: odchylka od ústí tuby se během pár kroků vyrovná (žádné cuknutí)
    const p0 = tunnelAt(tn, 0);
    m.tunnel = { tn, s: 0, v: Math.max(1.6, Math.min(3, v)), ox: b.position.x - p0.x, oy: b.position.y - p0.y };
    b.collisionFilter.mask = 0;
    m.trail = [];
    this.events.push({ type: 'tunnelIn', x: tn.ax, y: tn.ay, tn, marble: m });
  }

  updateTunnels(dt) {
    const inside = this.marbles.filter((m) => m.tunnel).sort((a, b) => b.tunnel.s - a.tunnel.s);
    const t = this.time;
    for (let i = 0; i < inside.length; i++) {
      const m = inside[i], c = m.tunnel, tn = c.tn, b = m.body;
      if (c.wait) {
        // pinballová pružina se natahuje
        tn.charge = Math.min(1, 1 - (c.wait - t) / 1.1);
        const p0 = tunnelAt(tn, 0);
        Body.setPosition(b, { x: p0.x, y: p0.y + 10 * tn.charge }); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = t;
        if (t < c.wait) continue;
        c.wait = 0; tn.charge = 0; tn.fire = 1;
        this.events.push({ type: 'launchFire', x: tn.ax, y: tn.ay, tn, marble: m });
      }
      // trubka je skloněná dolů – kulička zrychluje (px za krok), ale nepředjede kuličku před sebou;
      // vystřelená kulička nahoru zpomaluje, za vrcholem zase zrychlí
      if (tn.kind === 'launch' && c.s < tn.peakS) c.v = Math.max(2.6, c.v - dt * 2.4);
      else if (tn.kind === 'wire' || tn.kind === 'coil') {
        // drátěná rampa / šroubovice: z kopce zrychluje, do loopingu zpomaluje
        const q0 = tunnelAt(tn, c.s), q1 = tunnelAt(tn, c.s + 6);
        const sl = (q1.y - q0.y) / 6;
        c.v = Math.max(tn.kind === 'wire' ? 2.4 : 2.2, Math.min(tn.kind === 'wire' ? 5.4 : 4.2, c.v + sl * dt * 7));
      } else c.v = Math.min(3.6, c.v + dt * 2.2);
      let s = c.s + c.v * Math.sqrt(m.gk || 1);
      const ahead = inside.slice(0, i).find((o) => o.tunnel && o.tunnel.tn === tn);
      if (ahead) s = Math.min(s, ahead.tunnel.s - (ahead.r + m.r + 2));
      c.s = Math.max(c.s, s);
      const p = tunnelAt(tn, Math.min(c.s, tn.len));
      const pn = tunnelAt(tn, Math.min(c.s + 4, tn.len));
      c.dx = pn.x - p.x; c.dy = pn.y - p.y;
      if (c.ox || c.oy) { c.ox *= 0.88; c.oy *= 0.88; if (Math.abs(c.ox) + Math.abs(c.oy) < 0.3) c.ox = c.oy = 0; }
      Body.setPosition(b, { x: p.x + (c.ox || 0), y: p.y + (c.oy || 0) }); Body.setVelocity(b, { x: 0, y: 0 });
      c.dep = p.dep ?? 0;
      // kulička se v trubce kutálí po směru jízdy
      m.lastProgress = t; if (tn.kind !== 'launch') m.best = Math.max(m.best, p.y); m.roll += (c.dx >= 0 ? 1 : -1) * c.v / m.r;
      if (c.s < tn.len) continue;
      // výstup z chrliče – až bude volno
      if (this.marbles.some((o) => o !== m && !o.tunnel && Math.hypot(o.body.position.x - tn.bx, o.body.position.y - tn.by) < o.r + m.r + 4)) continue;
      m.tunnel = null;
      b.collisionFilter.mask = 0xFFFFFFFF;
      Body.setPosition(b, { x: tn.bx, y: tn.by + 4 });
      // výjezd s hybností z trubky (směr chrliče + kus rychlosti, kterou kulička v trubce měla)
      const ev = Math.min(c.v, 4) * 0.35;
      const dl = Math.hypot(c.dx || 0, c.dy || 0) || 1;
      Body.setVelocity(b, { x: tn.odx * 1.3 + ((c.dx || 0) / dl) * ev, y: 1.4 + Math.max(0, ((c.dy || 0) / dl) * ev) });
      m.kickUntil = t + 0.3; m.trail = [];
      tn.flash = 1;
      this.events.push({ type: 'tunnelOut', x: tn.bx, y: tn.by, tn, marble: m });
      if (tn.kind === 'portal') this.addScore(m, 300, tn.bx, tn.by - 40);
      else if (tn.kind === 'secret') this.addScore(m, 500, tn.bx, tn.by - 40);
      else if (tn.kind === 'launch') this.addScore(m, 750, tn.bx, tn.by - 40);
      else if (tn.kind === 'wire') this.addScore(m, 400, tn.bx, tn.by - 40);
    }
  }

  // spustí světla; samotný start (čas 0) nastane po jejich zhasnutí
  start() {
    if (this.state !== 'ready') return;
    this.state = 'running';
    this.feed.push({ type: 'lights' });
  }

  lightsOn() {
    if (this.time >= 0) return 0;
    return Math.max(0, Math.min(this.lights.n, Math.floor((this.time + this.lights.T) / this.lights.step)));
  }

  // držení na roštu, reakce, předčasné starty, skoky a start z boxu
  updateGrid() {
    for (const m of this.marbles) {
      if (m.air) { this.updateLeap(m); continue; }
      if (!m.held) continue;
      const b = m.body;
      if (m.pit) {
        // box: pustí se, až celé pole opustí rošt
        const others = this.marbles.filter((o) => o !== m && !o.pit);
        const clear = others.every((o) => !o.held && !o.air && (!o.onGrid || o.body.position.x > m.holdPos.x + 160));
        if (this.time > 0.6 && clear) { m.pitClearT ??= this.time; }
        if (m.pitClearT != null && this.time >= m.pitClearT + 0.6 + m.pitIdx * 0.55) {
          // garáž kuličku vyhodí obloukem na plošinu – až za celým polem
          m.held = false; m.pit = false;
          const land = this.track.grid.pit.land;
          m.air = { t0: this.time, dur: 0.7, from: { x: b.position.x, y: b.position.y }, to: { x: land.x, y: land.y - (m.r - 20), vx: 1.1, vy: 0.13 }, gain: 0, ok: true, h: 70, tries: 9, pitThrow: true };
          this.track.grid.pit.throwT = this.time;
          this.events.push({ type: 'pitOut', marble: m, x: b.position.x, y: b.position.y });
          this.feed.push({ type: 'pitOut', marble: m });
          continue;
        }
        Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = this.time;
        continue;
      }
      if (this.time >= m.react) {
        m.held = false;
        const ln = this.track.grid.lanes[m.lane];
        const k = 0.35 / Math.hypot(1, ln.slope);
        b.positionPrev.x = b.position.x - k * (ln.d || 1); b.positionPrev.y = b.position.y - k * ln.slope;
        if (m.react < 0 && !this.qual) {
          // předčasný start: čidlo zaznamená pohyb před zhasnutím → kulička jde do boxu a startuje poslední
          m.jumped = true;
          this.events.push({ type: 'jump', marble: m });
          this.feed.push({ type: 'jump', marble: m, early: -m.react });
          this.toPit(m);
        } else if (m.leapPlan && this.time >= 0) this.startLeap(m);
        continue;
      }
      Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
      m.lastProgress = this.time;
    }
  }

  // přesun do boxu za koncem startovního pole
  toPit(m) {
    const gr = this.track.grid, b = m.body;
    const k = this.marbles.filter((o) => o.pitIdx != null).length;
    // garáž (box) vlevo nad plošinou: kuličky v ní stojí vedle sebe
    const x = gr.pit.x + (k % 3) * (m.r * 2 + 4) - (m.r * 2 + 4), y = gr.pit.y - Math.floor(k / 3) * (m.r * 2 + 2);
    m.pit = true; m.pitIdx = k; m.held = true; m.lane = gr.pit.lane; m.air = null;
    m.holdPos = { x, y };
    m.maskSave ??= b.collisionFilter.mask;
    b.collisionFilter.mask = 0;
    m.kslot = 900 + k;
    Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
    this.events.push({ type: 'pitIn', marble: m, x: m.holdPos.x, y: m.holdPos.y });
  }

  // skok po výstřelu: let obloukem nad ostatními (bez kolizí), přistání před kuličkou o několik míst vpředu
  startLeap(m) {
    const b = m.body;
    m.maskSave = b.collisionFilter.mask;
    b.collisionFilter.mask = 0;
    const p = m.leapPlan;
    m.air = { t0: this.time, dur: 0.95 + p.gain * 0.06, from: { x: b.position.x, y: b.position.y }, to: null, gain: p.gain, ok: p.ok, h: p.h, tries: 0 };
    m.air.tgt = this.pickLeapTarget(m, p.gain);
    m.leaped = true;
    this.events.push({ type: 'leap', marble: m, x: b.position.x, y: b.position.y });
    this.feed.push({ type: 'leapGo', marble: m });
  }

  // cílová kulička skoku: o `gain` míst vpředu (počítá se jen s kuličkami na dráze)
  pickLeapTarget(m, gain) {
    let ahead = 0;
    const ord = [];
    for (const o of this.order) {
      if (o === m) break;
      if (o.air || o.pit || o.finished) continue;
      ord.push(o); ahead++;
    }
    return ord[Math.max(0, ahead - gain)] || null;
  }

  leapTarget(m) {
    const a = m.air;
    const t = a.tgt;
    if (!t || t.finished || t.pit) return null;
    const tb = t.body;
    let dx = tb.position.x - tb.positionPrev.x, dy = tb.position.y - tb.positionPrev.y;
    const v = Math.hypot(dx, dy);
    if (v < 0.4) { const ln = this.track.grid.lanes[t.lane] || this.track.grid.lanes[0]; dx = 1; dy = ln.slope; }
    const d = Math.hypot(dx, dy) || 1;
    const off = m.r + t.r + 8;
    return { t, x: tb.position.x + (dx / d) * off, y: tb.position.y + (dy / d) * off - 2 - Math.max(0, m.r - t.r), vx: dx, vy: dy };
  }

  updateLeap(m) {
    const a = m.air, b = m.body;
    const f = Math.min(1, (this.time - a.t0) / a.dur);
    if (!a.ok) {
      // ulitý skok: zakopne o kuličku před sebou, odskočí stranou a jde do boxu
      if (!a.to) a.to = { x: a.from.x + 90, y: a.from.y - 10 };
      if (f >= 0.5) {
        m.air = null;
        this.events.push({ type: 'leapFail', marble: m, x: b.position.x, y: b.position.y });
        this.feed.push({ type: 'leapFail', marble: m });
        m.leapFailed = true;
        this.toPit(m);
        return;
      }
    } else if (!a.pitThrow) {
      const tg = this.leapTarget(m);
      if (tg) a.to = tg;
    }
    const to = a.to || a.from;
    const x = a.from.x + (to.x - a.from.x) * f;
    const y = a.from.y + (to.y - a.from.y) * f - 4 * a.h * f * (1 - f);
    a.f = f; a.gx = x; a.gy = a.from.y + (to.y - a.from.y) * f;
    const px = b.position.x, py = b.position.y;
    Body.setPosition(b, { x, y });
    Body.setVelocity(b, { x: x - px, y: y - py });
    m.lastProgress = this.time;
    if (f < 1) return;
    // přistání: místo musí být volné, jinak skok o kousek prodloužit (zkusí dalšího před sebou)
    const hit = Query.collides(b, this.track.bodies.concat(this.marbles.filter((o) => o !== m && !o.pit).map((o) => o.body))).length;
    if (hit && a.tries < 4) {
      a.tries++; a.dur += 0.12;
      const nt = a.tgt ? this.pickLeapTarget(a.tgt, 1) : null;
      if (nt) a.tgt = nt;
      return;
    }
    m.air = null;
    b.collisionFilter.mask = m.maskSave ?? -1;
    const tv = a.to && a.to.vx != null ? a.to : { vx: 0.8, vy: 0.1 };
    Body.setVelocity(b, { x: tv.vx, y: tv.vy });
    if (a.pitThrow) { this.events.push({ type: 'leapLand', marble: m, x, y }); return; }
    if (a.to?.t) {
      const t = a.to.t;
      m.kslot = t.kslot - 0.5;
      m.pv = (t.pv ?? t.body.position.y) + 2;
      m.onGrid = t.onGrid;
    }
    const before = this.order.indexOf(m);
    // srovnat pořadí hned (skok má být vidět i v tabulce)
    this.order = this.order.filter((o) => o !== m);
    const ti = a.to?.t ? this.order.indexOf(a.to.t) : 0;
    this.order.splice(Math.max(0, ti), 0, m);
    const gained = before - this.order.indexOf(m);
    this.events.push({ type: 'leapLand', marble: m, x, y });
    this.feed.push({ type: 'leapLand', marble: m, gained: Math.max(0, gained) });
  }

  racing() { return this.marbles.filter((m) => !m.finished); }

  winAt(y, x = null) {
    const t = this.track;
    if (!t.wins) return { x0: 0, x1: WORLD_W };
    // okna se na hranách překrývají – přednost má to, ve kterém kulička opravdu je
    if (x != null) {
      // ze všech oken, ve kterých kulička je, to, kde je nejdál od kraje (díly z editoru se překrývají)
      let best = null, bd = -1e9;
      for (const w of t.wins) {
        if (y < w.y0 - 30 || y >= w.y1 + 30 || x < w.x0 || x > w.x1) continue;
        const d = Math.min(x - w.x0, w.x1 - x, (y - w.y0 + 30) * 2, (w.y1 + 30 - y) * 2);
        if (d > bd) { bd = d; best = w; }
      }
      if (best) return best;
    }
    for (const w of t.wins) if (y >= w.y0 - 30 && y < w.y1 + 30) return w;
    return y < t.wins[0].y0 ? t.wins[0] : t.wins[t.wins.length - 1];
  }

  step() {
    if (this.state === 'ready') return;
    const dt = STEP_MS / 1000;
    const before = this.time;
    this.updateGrid();
    this.updateScales(dt);
    for (const k of this.track.kinematic) k.update(this.time);
    if (this.track.freeMode) freeTick(this);
    this.updateRollers();
    this.updateFields();
    this.updateMagic(dt);
    this.updatePinball(dt);
    Engine.update(this.engine, STEP_MS);
    this.time += dt;
    this.steps++;
    if (before < 0 && this.time >= 0) {
      this.feed.push({ type: 'start' });
      const l0 = this.track.grid.lanes[0];
      if (!this.qual) this.events.push({ type: 'startShot', x: l0.xf - 40, y: this.track.grid.lightsY + 40 });
      if (!this.qual) {
        const ok = this.marbles.filter((m) => !m.jumped).sort((a, b) => a.react - b.react)[0];
        if (ok && ok.react < 0.12) this.feed.push({ type: 'bestStart', marble: ok, react: ok.react });
      }
    }

    this.updatePens();
    this.updateZones();
    if (this.steps % 30 === 0) this.breakJams();

    for (const m of this.marbles) {
      const b = m.body;
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y;
      const v = Math.hypot(vx, vy);
      m.roll += vx / m.r;
      if (this.track.pieceMode && !m.finished) this.pieceMachines(m, vx, vy);
      const free = this.track.freeMode;
      if (!m.finished && !m.waiting && !m.trapped && !m.held && !m.captured && !m.tunnel && !m.penHold && !m.mach) this.propel(m);
      if (this.track.currents?.length && !m.finished) this.currentPush(m, vx);
      if (!free && (this.steps + m.slot) % AI_EVERY === 0 && this.time > 0 && !m.mach) this.think(m);
      // led: skoro bez odporu (klouže, zrychluje); písek: brzdí
      if (m.surf && this.time - m.surfT < 0.06) {
        // led zrychluje jen z kopce – odražená kulička nesmí po ledu ujet zpátky nahoru
        // chytrá kulička v písku líp drží rychlost a na ledu líp využije skluz
        const k = m.surf === 'sand' ? SAND_K + (1 - SAND_K) * 0.45 * m.ai : m.surf === 'mud' ? MUD_K + (1 - MUD_K) * 0.3 * m.ai : m.surf === 'boost' ? 1 : Math.sign(vx) === m.surfDh ? ICE_K + 0.0003 * m.ai : 1;
        b.positionPrev.x = b.position.x - vx * k; b.positionPrev.y = b.position.y - vy * k;
      }
      if (!this.qual && this.time >= m.hopAt) { if (m.mach) m.hopAt = this.time + 1; else this.hop(m, vx, vy, v); }
      if (m.onGrid && (free ? !m.held && Math.hypot(b.position.x - m.holdPos.x, b.position.y - m.holdPos.y) > 70 : b.position.y > this.track.grid.exitY)) m.onGrid = false;
      // strop rychlosti: rychlejší kulička (vlastnost rychlost, únava podle výdrže) smí jet rychleji
      const vs = V_SOFT * sizeCap(m.r) * Math.sqrt(m.gk || 1);
      if (v > vs && !(m.kickUntil > this.time)) {
        // měkký strop rychlosti: kuličky nepadají střemhlav, déle zůstanou v záběru (velká kulička má větší setrvačnost)
        const nv = vs + (v - vs) * 0.94, k = nv / v;
        b.positionPrev.x = b.position.x - vx * k;
        b.positionPrev.y = b.position.y - vy * k;
      } else if (v > MAX_STEP_DIST && !m.mach) {
        const s = MAX_STEP_DIST / v;
        b.positionPrev.x = b.position.x - vx * s;
        b.positionPrev.y = b.position.y - vy * s;
      }
      // mimo okno trati (trať se může posouvat do stran – každý úsek má svoje okno)
      const wn = free ? null : this.winAt(b.position.y, b.position.x);
      if (wn && (b.position.x < wn.x0 + WALL - 5 || b.position.x > wn.x1 - WALL + 5 || b.position.y < this.track.top)) {
        const x = Math.min(Math.max(b.position.x, wn.x0 + WALL + m.r + 20), wn.x1 - WALL - m.r - 20);
        Body.setPosition(b, { x, y: Math.max(b.position.y, this.track.top + 60) });
        Body.setVelocity(b, { x: 0, y: 0 });
      }

      if (m.finished) continue;

      if (free) freeWatch(this, m);
      else {
      if (this.track.pieceMode && (this.steps + m.slot) % 6 === 0) { const c = courseY(this.track, b.position.x, b.position.y); if (c === c) m.lastCY = Math.max(m.lastCY ?? -1e9, c); }
      if (b.position.y > m.best + 30 || m.waiting || m.mach) { m.best = Math.max(m.best, b.position.y); m.lastProgress = this.time; m.stuckN = 0; }
      // na vodorovných úsecích se postup měří po trase (výška tam skoro neroste) – jinak by kuličku zbytečně šťouchal
      else if (this.track.wins && this.steps % 6 === 0) {
        const cy = courseY(this.track, b.position.x, b.position.y);
        if (cy === cy) m.lastCY = cy;
        if (cy === cy && (m.cbest == null || cy > m.cbest + 12)) { m.cbest = Math.max(m.cbest ?? cy, cy); m.lastProgress = this.time; m.stuckN = 0; }
      }
      if (this.time - m.lastProgress > (m.stuckN ? STUCK_AGAIN : STUCK_TIME)) {
        // šťouchnutí sílí, dokud se kulička nepohne – rozbije i „klenbu" kuliček nad úzkým otvorem
        const k = Math.min(2.6, 1 + (m.stuckN || 0) * 0.5);
        m.stuckN = (m.stuckN || 0) + 1;
        const sec = this.track.sections.find((q) => b.position.y >= q.y0 && b.position.y < q.y1);
        const flat = sec && sec.x1 - sec.x0 > WORLD_W;
        const pcd = this.track.pieceMode ? courseDir(this.track, b.position.x, b.position.y) : null;
        if (pcd) {
          // díly z editoru: postrčit po směru trasy (vodorovně, ať kulička nevyletí)
          b.positionPrev.x = b.position.x - (Math.sign(pcd.tx) || 1) * this.rng.range(1.5, 2.5) * k;
          b.positionPrev.y = b.position.y + 0.6;
        } else if (flat) {
          // na přejezdu postrčit směrem jízdy, ne vyhodit nahoru
          const cd = sec.free ? courseDir(this.track, b.position.x, b.position.y) : null;
          const dirx = sec.free ? (cd ? Math.sign(cd.tx) || 1 : Math.sign(vx) || 1) : Math.sign(sec.ox - (sec.x0 === sec.ox ? sec.x1 - WORLD_W : sec.x0)) || 1;
          b.positionPrev.x = b.position.x - dirx * this.rng.range(1.5, 2.5) * k;
          b.positionPrev.y = b.position.y + 0.6;
        } else {
          b.positionPrev.x = b.position.x - this.rng.range(-2, 2) * k;
          b.positionPrev.y = b.position.y + this.rng.range(1.2, 2) * k;
        }
        m.kickUntil = this.time + 0.2;
        m.lastProgress = this.time;
        m.nudges++;
        this.events.push({ type: 'nudge', x: b.position.x, y: b.position.y });
      }
      }

      if (!m.dnf && (this.qualEndV != null ? (m.lastCY ?? -1e9) >= this.qualEndV : b.position.y > (this.qualEndY ?? this.track.finishY) && this.finishOk(m))) {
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
    if (allDone || (winner && this.time - winner.finishTime > Math.max(DNF_AFTER_WINNER, winner.finishTime * 0.45)) || this.time > MAX_RACE_TIME) {
      if (this.state !== 'finished') {
        this.state = 'finished';
        this.endT = this.time;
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
    m.body.frictionAir = (m.perf ? 0.0012 * (1.35 - 0.7 * m.perf.speed) : 0.0012) * sizeDrag(r);
    m.legStart = this.time;
    this.feed.push({ type: 'handoff', marble: m, from: prev, to: leg, leg: m.legIdx + 1, of: legs.length });
  }

  // Rozbíječ zácpy: kuličky stojící ~2 s natlačené na sobě (klenba nad úzkým otvorem, hlouček v rohu)
  // dostanou malé boční šťouchnutí – hlouček se rozpadne dřív, než zasáhne šťouchnutí po 6 s.
  breakJams() {
    const live = this.marbles.filter((m) => !m.finished && !m.waiting && !m.held && !m.tunnel && !m.trapped && !m.captured && !m.penHold && !m.air && !m.saucer && !m.onGrid);
    for (const m of live) {
      const b = m.body, v = Math.hypot(b.position.x - b.positionPrev.x, b.position.y - b.positionPrev.y);
      if (v > 0.25) { m.jamT = 0; continue; }
      const packed = live.filter((o) => o !== m && Math.hypot(o.body.position.x - b.position.x, o.body.position.y - b.position.y) < o.r + m.r + 5).length;
      if (packed < 2) { m.jamT = 0; continue; }
      m.jamT = (m.jamT || 0) + 30 * STEP_MS / 1000;
      if (m.jamT < 1.8) continue;
      m.jamT = 0;
      b.positionPrev.x = b.position.x - this.rng.range(-1.4, 1.4);
      b.positionPrev.y = b.position.y + this.rng.range(0.4, 1.1);
    }
  }

  // ---------------------------------------------------------------- inteligence kuliček
  // Kulička čte trať před sebou: brzdí před zavřenou závorou a kladivem, proklouzne, když je volno, z protisměru
  // se rychle vrátí do správného směru, pomalejší soupeřku přeskočí a v soubojích se strká. Čím chytřejší
  // (postřeh, zkušenost) a čím líp zná úsek (každý další stejný typ úseku v závodě zná o kus líp), tím dřív a líp reaguje.
  think(m) {
    if (m.finished || m.waiting || m.trapped || m.held || m.captured || m.tunnel || m.penHold || m.air || m.pit || m.onGrid || m.saucer) return;
    const b = m.body, p = b.position;
    const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
    const cd = courseDir(this.track, p.x, p.y);
    if (!cd) { m.wrongT = 0; return; } // svislé úseky: tam rozhoduje gravitace
    if (m.lastKey !== cd.key || p.y > (m.keyY ?? -1e9) + 2500) { m.lastKey = cd.key; m.keyY = p.y; m.seen[cd.key] = (m.seen[cd.key] || 0) + 1; }
    // znalost: zkušenost celkově + kolikrát už kulička jela právě tuhle trať + opakovaný úsek v závodě
    const know = Math.min(1, 0.35 * m.exp + 0.4 * m.tk + 0.25 * Math.min(1, ((m.seen[cd.key] || 1) - 1) / 2));
    const ai = (m.ai = 0.6 * m.iq + 0.4 * know);
    const dt = AI_EVERY * STEP_MS / 1000;
    const push = (ax, ay) => { b.positionPrev.x -= ax; b.positionPrev.y -= ay; };
    const along = vx * cd.tx + vy * cd.ty;
    // 1) protisměr: po reakční době zabere zpátky po směru trati
    if (along < -0.25) {
      m.wrongT += dt;
      if (m.wrongT > 0.9 - 0.6 * ai) {
        // kulička se „opře" do správného směru silou zhruba čtvrtiny gravitace – otočí se během chvilky, ne skokem
        const a = G4 * (0.15 + 0.2 * ai);
        push(cd.tx * a, Math.min(0, cd.ty * a));
        if (!m.wrongFx) { m.wrongFx = true; this.aiFx(m, '↻', '#7fd4ff', true); }
      }
      return;
    }
    m.wrongT = 0; m.wrongFx = false;
    if (along < 0.2) return;
    const s = Math.sign(cd.tx) || 1, v = Math.hypot(vx, vy);
    // 2) překážky před sebou
    const look = 90 + 230 * ai;
    let brake = 0, dash = 0;
    for (const h of this.haz) {
      const bb = h.bounds, rel = ((bb.min.x + bb.max.x) / 2 - p.x) * s;
      if (rel < m.r || rel > look + 40) continue;
      if (bb.max.y < p.y - m.r - 150 || bb.min.y > p.y + m.r) continue;
      if (bb.max.y > p.y - m.r * 0.5) { if (v > 0.7) brake = Math.max(brake, 1 - rel / (look + 40)); }
      else if (rel < 200) dash = 1;
    }
    // ostrá otočka před sebou: přibrzdit, ať kuličku nevynese
    if (v > 3.2) for (const z of this.track.noHop || []) {
      const cx = (z.x0 + z.x1) / 2, rel = (cx - p.x) * s;
      if (rel > 0 && rel < 160 && p.y > z.y0 - 20 && p.y < z.y1) { brake = Math.max(brake, 0.35); break; }
    }
    const vs = V_SOFT * sizeCap(m.r) * Math.sqrt(m.gk || 1);
    if (brake > 0) {
      const k = 1 - (0.003 + 0.007 * ai) * brake;
      b.positionPrev.x = p.x - vx * k; b.positionPrev.y = p.y - vy * k;
      if (brake > 0.3) this.aiFx(m, '!', '#ffcf5a');
    } else if (dash && v < vs * 0.85) {
      const a = G4 * (0.06 + 0.1 * ai);
      push(cd.tx * a, 0);
      this.aiFx(m, '»', '#8dff9a');
    }
    if (this.ghost || this.qual) return;
    // 3) soupeřky: pomalejší přede mnou přeskočit, vedle mě souboj
    for (const o of this.marbles) {
      if (o === m || o.finished || o.air || o.held) continue;
      const q = o.body.position, dx = q.x - p.x, dy = q.y - p.y;
      const rr = m.r + o.r;
      if (Math.abs(dx) > rr * 2.6 || Math.abs(dy) > rr) continue;
      const ra = dx * cd.tx + dy * cd.ty, rp = Math.abs(-dx * cd.ty + dy * cd.tx);
      const ov = (q.x - o.body.positionPrev.x) * cd.tx + (q.y - o.body.positionPrev.y) * cd.ty;
      if (ra > rr * 0.6 && ra < rr * 2.4 && rp < rr * 0.7 && ov < along - 0.6 && this.time - m.aiHopT > 6 && this.rng.chance(0.15 + 0.35 * ai)) {
        m.aiHopT = this.time;
        if (this.hop(m, vx, vy, v)) this.aiFx(m, '⤴', '#ffffff', true);
      } else if (Math.abs(ra) < rr * 0.9 && rp < rr * 1.15 && Math.abs(ov - along) < 0.8 && this.time - m.duelT > 1.6 && this.rng.chance(m.aggr * 0.6)) {
        // souboj bok po boku: odvážnější se opře do soupeřky a vyrazí
        m.duelT = this.time;
        const f = (0.035 + 0.04 * ai) * (0.5 + m.aggr);
        push(cd.tx * f, 0);
        const ob = o.body, ok = 1 - 0.025 * (1 - (o.ai ?? 0.5) * 0.6);
        ob.positionPrev.x = q.x - (q.x - ob.positionPrev.x) * ok;
        this.aiFx(m, '⚔', '#ff8a7a', true);
        if (this.time - this.duelFeedT > 14 && m.rank == null && this.order.indexOf(m) < 6) { this.duelFeedT = this.time; this.feed.push({ type: 'duel', a: m, b: o }); }
        break;
      }
    }
  }
  // díly z editoru: cíl platí jen v okně cíle a po projetí posledního dílu (trať se může vracet nahoru i dolů)
  finishOk(m) {
    const t = this.track;
    if (t.freeMode) return freeFinishOk(this, m);
    if (!t.pieceMode) return true;
    const x = m.body.position.x;
    if (x < t.finishX0 - 10 || x > t.finishX1 + 10) return false;
    const last = t.sections[t.sections.length - 1];
    if (!last || (m.lastCY ?? m.pv ?? -1e9) >= last.v0) return true;
    // pojistka: kulička, která do cíle spadla jinudy (z přeplněné koleje), dojede po chvíli čekání
    m.finWait = (m.finWait || 0) + STEP_MS / 1000;
    return m.finWait > 4;
  }
  // stroje dílů: výtah (čekání a jízda), sací tuba, katapult
  pieceMachines(m, vx, vy) {
    const t = this.track, b = m.body, p = b.position;
    m.mach = false;
    if (m.flyUntil > this.time) { m.mach = true; m.kickUntil = this.time + 0.05; return; }
    for (const L of t.lifts) {
      if (p.x < L.x0 || p.x > L.x1 || p.y < L.y0 || p.y > L.y1) continue;
      m.mach = true;
      // nahoře u výjezdu: kulička na polici se rozjede ven (police se zároveň naklání)
      if (p.y < L.exitY + 4 && p.y > L.exitY - 70 && Math.abs(p.x - L.xc) < L.W / 2 + 30 && vx * L.d < 2.2) b.positionPrev.x -= L.d * 0.035;
      return;
    }
    for (const tb of t.ptubes) {
      let best = 1e9, bi = 0, bu = 0;
      for (let i = 1; i < tb.pts.length; i++) {
        const a = tb.pts[i - 1], c = tb.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
        if (d < best) { best = d; bi = i; bu = u; }
      }
      if (best > 34) continue;
      const a = tb.pts[bi - 1], c = tb.pts[bi], l = Math.hypot(c.x - a.x, c.y - a.y) || 1, tx = (c.x - a.x) / l, ty = (c.y - a.y) / l;
      const sAlong = tb.cum[bi - 1] + bu * l;
      if (sAlong > tb.len - 4) continue;
      // tah po ose + jemné vystředění; gravitaci v tubě vyrovná sání
      const ax = a.x + (c.x - a.x) * bu, ay = a.y + (c.y - a.y) * bu;
      const spd = tb.spd * (0.96 + 0.08 * (m.ai || 0.5));
      const nvx = vx + (tx * spd - vx) * 0.18 + (ax - p.x) * 0.05, nvy = vy + (ty * spd - vy) * 0.18 + (ay - p.y) * 0.05 - 0.031;
      b.positionPrev.x = p.x - nvx; b.positionPrev.y = p.y - nvy;
      m.mach = true; m.kickUntil = this.time + 0.05;
      return;
    }
    for (const L of t.launchers) {
      if (p.x < L.x0 || p.x > L.x1 || Math.abs(p.y - L.y) > 60) continue;
      if (this.time - (m.launchT ?? -9) < 0.8) continue;
      // výstřel: rychlost spočítaná simulací letu (gravitace + odpor vzduchu této kuličky) – trefí dopadovou kolej
      const fa = b.frictionAir, g = 0.001 * STEP_MS * STEP_MS;
      const tx = L.tx, ty = L.ty, apexY = ty - L.apex;
      let lo = 0.5, hi = 12;
      for (let it = 0; it < 26; it++) { const v0 = (lo + hi) / 2; let y = p.y, v = -v0; while (v < 0) { v = v * (1 - fa) + g; y += v; } if (y > apexY) lo = v0; else hi = v0; }
      const vy0 = -(lo + hi) / 2;
      let y = p.y, v = vy0, n = 0;
      while (n < 2000 && !(v > 0 && y >= ty)) { v = v * (1 - fa) + g; y += v; n++; }
      let sum = 0, f = 1;
      for (let k = 0; k < n; k++) { f *= 1 - fa; sum += f; }
      const vx0 = (tx - p.x) / Math.max(1, sum);
      b.positionPrev.x = p.x - vx0; b.positionPrev.y = p.y - vy0;
      m.launchT = this.time; m.flyUntil = this.time + n * STEP_MS / 1000 * 0.92; m.mach = true; m.kickUntil = m.flyUntil;
      L.fireT = this.time;
      this.events.push({ type: 'launch', x: L.x, y: L.y + 20 });
      return;
    }
  }
  // proud na kolejnici (akvadukt, řeka, dopravník): kulička, která se ho dotýká, dostane mírný tah po směru (~0,4 g)
  currentPush(m, vx) {
    const b = m.body, p = b.position;
    for (const c of this.track.currents) {
      if (p.x < c.x0 || p.x > c.x1) continue;
      const top = c.y0 + ((c.y1 - c.y0) * (p.x - c.x0)) / (c.x1 - c.x0);
      if (Math.abs(p.y - (top - m.r)) > 7) continue;
      if (vx * c.d < 3.4 * Math.sqrt(c.pow ?? 1)) b.positionPrev.x -= c.d * 0.012 * (c.pow ?? 1);
      return;
    }
  }
  aiFx(m, sym, color, force = false) {
    if (!force && this.time - m.fxT < 2.5) return;
    if (this.time - m.fxT < 1) return;
    m.fxT = this.time;
    this.events.push({ type: 'ai', x: m.body.position.x, y: m.body.position.y - m.r - 14, sym, color });
  }

  // Skok s boostem: zhruba jednou za 5 s se kulička, která se valí po rampě, odrazí a vystřelí dopředu
  hop(m, vx, vy, v) {
    const b = m.body;
    if (m.finished || m.dnf || m.waiting || m.trapped || m.held || m.captured || m.tunnel || m.penHold || m.onGrid || m.pit || m.air || m.saucer) { m.hopAt = this.time + 0.5; return; }
    // jen na zemi: valí se a skoro nepadá
    if (Math.abs(vy) > 0.55 || v < 0.45) { m.hopAt = this.time + 0.1; return; }
    // ne ve frontách, úzkých trubkách, akváriu a sítech (skok by kuličku vyhodil mimo dráhu)
    const y = b.position.y;
    const sec = this.track.sections.find((q) => y >= q.y0 && y < q.y1);
    const bx = b.position.x;
    if (!sec || NO_HOP.has(sec.key) || sec.narrow || this.track.noHop?.some((z) => bx > z.x0 && bx < z.x1 && y > z.y0 && y < z.y1) || this.track.pens.some((p) => y > p.y0 - 120 && y < p.y1 + 260)) { m.hopAt = this.time + 0.4; return; }
    const acc = m.perf ? m.perf.accel : 0.6;
    const dir = Math.abs(vx) > 0.05 ? Math.sign(vx) : this.rng.chance(0.5) ? 1 : -1;
    // skok odpovídá kuličce: malé odrazení (výška ~ půl průměru), dopředu jen lehce
    const boost = 0.12 + 0.22 * acc + this.rng.range(0, 0.1);
    const jump = 0.85 + this.rng.range(0, 0.25);
    b.positionPrev.x = b.position.x - (vx + dir * boost);
    b.positionPrev.y = b.position.y - (vy - jump);
    m.kickUntil = this.time + 0.25;
    m.hopFx = this.time; m.hopDir = dir; m.hops++;
    m.hopAt = this.time + this.rng.range(8, 12) - 1.5 * acc;
    this.events.push({ type: 'hop', x: b.position.x, y: b.position.y + m.r, dir, color: m.team.color });
    return true;
  }

  // Výkon kuličky: zrychlení (tah ve směru pohybu) slábne s únavou podle výdrže
  // Výkon: lepší kulička má o pár procent „silnější gravitaci" – jede po stejných drahách, jen rychleji
  // (tah ve směru pohybu jen zvyšoval odrazy a chaos). Únava podle výdrže výkon v závěru snižuje.
  perfK(m) {
    const p = m.perf;
    if (!p) return 1;
    const fatigue = Math.max(0, Math.min(1, (this.time - (m.legStart || 0)) / (70 + 140 * p.stamina)));
    const eff = (0.5 * p.speed + 0.3 * p.accel + 0.2 * p.stamina) * (1 - 0.12 * fatigue);
    return 1 + (eff - 0.6) * PERF_G;
  }
  propel(m) {
    const k = (m.gk = this.perfK(m)) * sizePush(m.r) - 1;
    Body.applyForce(m.body, m.body.position, { x: 0, y: m.body.mass * 0.001 * k });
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
    const racing = this.racing().filter((m) => !m.trapped && !m.captured && !m.tunnel);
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
        // za bránou stočená tuba: kulička, která projede bránou, do ní vjede
        if (pen.coil) {
          const sn = { x0: Math.min(pen.gx + pen.s * 2, pen.gx + pen.s * 46), x1: Math.max(pen.gx + pen.s * 2, pen.gx + pen.s * 46), y0: pen.gy - 46, y1: pen.gy + 40 };
          for (const m of racing) {
            if (m.penHold || m.coilOf === pen) continue;
            const p = m.body.position;
            if (p.x >= sn.x0 && p.x <= sn.x1 && p.y >= sn.y0 && p.y <= sn.y1 && this.tunnelFree(pen.coil, m)) { m.coilOf = pen; this.enterTunnel(m, pen.coil); }
          }
        }
        // „po jedné": držené kuličky pouští brána jednu po druhé
        if (pen.stream && pen.stream.length) {
          for (const m of pen.stream) { Body.setPosition(m.body, m.penHold); Body.setVelocity(m.body, { x: 0, y: 0 }); m.lastProgress = this.time; }
          if (this.time >= pen.nextShot && pen.open >= 1) {
            const m = pen.stream.shift();
            m.penHold = null;
            m.body.positionPrev.x = m.body.position.x - pen.s * 1.6;
            m.kickUntil = this.time + 0.4;
            pen.lastOut = this.time; pen.outCount = (pen.outCount || 0) + 1;
            this.events.push({ type: 'streamOut', x: pen.gx, y: pen.gy, s: pen.s, marble: m });
            pen.nextShot = this.time + this.rng.range(0.2, 0.3);
          }
        }
        if (pen.shots && pen.shots.length && this.time >= pen.nextShot) {
          const m = pen.shots.shift();
          const p = m.body.position;
          if (p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1 + 10) {
            const v = this.rng.range(5, 6.4);
            m.body.positionPrev.x = p.x - pen.s * v;
            m.body.positionPrev.y = p.y + this.rng.range(1.2, 2.6);
            m.kickUntil = this.time + 0.8;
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
        if (since > 45) at = Math.min(at ?? 1e9, this.time);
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
        else if (pen.launch === 'stream') {
          pen.stream = lane;
          for (const m of lane) m.penHold = { x: m.body.position.x, y: m.body.position.y };
          pen.nextShot = this.time + 0.3;
        }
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

  // Vítr a magnety: síly nezávislé na hmotnosti → lehké kuličky ovlivní víc. Voda: odpor + vztlak.
  updateFields() {
    const t = this.time;
    if (this.track.waters.length) {
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const b = m.body, p = b.position;
        const wa = this.track.waters.find((q) => p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1);
        if (!wa) { m.inWater = null; continue; }
        if (m.inWater !== wa) {
          m.inWater = wa;
          const vy = p.y - b.positionPrev.y;
          if (vy > 0.5) this.events.push({ type: 'splash', x: p.x, y: wa.y0, f: Math.min(1, vy / 3), color: m.team.color });
        }
        // hustota vůči vodě: těžká a malá kulička klesá rychleji
        const rel = m.weight / (m.r / MARBLE_R) ** 3;
        const buoy = Math.min(0.8, 0.36 / rel);
        Body.applyForce(b, p, { x: 0, y: -b.mass * 0.001 * buoy });
        const d = 0.015;
        b.positionPrev.x = p.x - (p.x - b.positionPrev.x) * (1 - d);
        b.positionPrev.y = p.y - (p.y - b.positionPrev.y) * (1 - d);
      }
    }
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
        if (this.time >= m.trapped.until && !m.trapped.zone) {
          // trest odpykán – pustí se, až kolem nebude jiná kulička
          const p = m.trapped.pos;
          if (this.marbles.some((o) => o !== m && Math.hypot(o.body.position.x - p.x, o.body.position.y - p.y) < o.r + m.r + 4)) continue;
          b.collisionFilter.mask = 0xFFFFFFFF;
          m.trapped = null;
          this.feed.push({ type: 'penaltyOut', marble: m });
          continue;
        }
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
      if (m.finished || m.tunnel) continue;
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
        if (z.tunnel && !this.tunnelFree(z.tunnel, m)) continue;
        if (!this.rng.chance(z.p)) continue;
        z.hits++; z.revealed = true; z.flash = 1;
        if (z.kind === 'secret') {
          z.revealT = z.revealT ?? this.time;
          this.enterTunnel(m, z.tunnel);
          this.feed.push({ type: 'secret', marble: m });
        } else if (z.kind === 'launch') {
          z.revealT = z.revealT ?? this.time;
          this.enterTunnel(m, z.tunnel);
          m.tunnel.wait = this.time + 1.1;
          m.tunnel.v = 8;
          this.feed.push({ type: 'launch', marble: m });
        } else if (z.kind === 'trap') {
          b.collisionFilter.mask = 0;
          m.trapped = { until: this.time + z.hold, zone: z, pos: { x: z.x - z.nx * 2, y: z.y - z.ny * 2 }, hold: z.hold, t0: this.time };
          this.feed.push({ type: 'trap', marble: m, hold: z.hold });
        }
        break;
      }
    }
  }

  // ---------------------------------------------------------------- pořadí
  // Pořadí se počítá z postupu dráhou s hysterezí – předjetí se projeví až o kus vpředu.
  // Na roštu rozhoduje startovní pozice, jinak vyhlazená výška (pořadí se nemění zběsile každou vteřinu).
  updateOrder() {
    const prevLeader = this.order[0];
    const done = this.finishOrder.slice();
    const rest = this.order.filter((m) => !m.finished);
    for (const m of rest) {
      const y = this.courseOf(m);
      if (y !== y) continue; // díly: mimo trasu (pád mezi díly) – pořadí drží
      m.pv = m.pv == null ? y : m.pv + (y - m.pv) * 0.12;
    }
    const gx = this.track.grid.exitY;
    const key = (m) => (m.pit ? gx - 3e6 - m.kslot : m.air ? (m.onGrid ? gx - 1e5 - m.kslot * 1e3 : m.pv) : m.onGrid ? gx - 1e5 - m.kslot * 1e3 + (m.body.position.x - m.holdPos.x) : m.pv);
    for (let pass = 0; pass < rest.length; pass++) {
      let swapped = false;
      for (let i = 0; i < rest.length - 1; i++) {
        const a = rest[i], b = rest[i + 1];
        const ka = key(a), kb = key(b);
        const margin = a.onGrid || b.onGrid ? 0 : SWAP_MARGIN;
        if (kb > ka + margin) { rest[i] = b; rest[i + 1] = a; swapped = true; }
      }
      if (!swapped) break;
    }
    this.order = done.concat(rest);
    const leader = this.order[0];
    if (this.state === 'running' && leader !== prevLeader && !leader.finished && this.time > 2 && !this.qual) {
      this.feed.push({ type: 'lead', marble: leader, prev: prevLeader });
    }
  }

  standings() { return this.order; }

  courseOf(m) { return this.track.freeMode ? freeCourseOf(this, m) : courseY(this.track, m.body.position.x, m.body.position.y); }

  progress(m) {
    if (m.finished) return 1;
    const t = this.track;
    if (t.freeMode) { const c = this.courseOf(m), D = t.free.D0 * t.free.field.C; return Math.max(0, Math.min(1, 1 + (c === c ? c : m.pv ?? -D) / D)); }
    if (t.pieceMode) { const c = courseY(t, m.body.position.x, m.body.position.y); return Math.max(0, Math.min(1, ((c === c ? c : m.pv) - t.grid.exitY) / ((this.qualEndV ?? t.vEnd) - t.grid.exitY))); }
    return Math.max(0, Math.min(1, (courseY(t, m.body.position.x, m.body.position.y) - t.grid.exitY) / ((this.qualEndY ?? t.finishY) - t.grid.exitY)));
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
