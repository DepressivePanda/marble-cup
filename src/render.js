// Vykreslování na canvas: kamera, trať, kuličky, efekty, minimapa.
// Statická část tratě se kreslí jednou do dlaždic (stíny, přechody, lesky) – za běhu se jen kopíruje.
import { WORLD_W, MARBLE_R, WALL } from './track.js';
import { makeMarbleTexture } from './teams.js';
import { ruleText } from './track.js';

// materiály: [světlá hrana, tělo, tmavá hrana, obrys]
export const STYLE = {
  side:    { fill: '#141a2b', hi: '#2a3554', lo: '#0c101b', stroke: '#2f3b57' },
  wall:    { fill: '#36446a', hi: '#6f84bb', lo: '#1f2840', stroke: '#16203a' },
  ramp:    { fill: '#4b5f93', hi: '#a9c0f2', lo: '#28345a', stroke: '#1a2442' },
  peg:     { fill: '#c9d3e8', hi: '#ffffff', lo: '#5b6787', stroke: '#2a3350' },
  hub:     { fill: '#ffb627', hi: '#fff2c4', lo: '#a86a00', stroke: '#5a3a00' },
  bumper:  { fill: '#ff2f7d', hi: '#ffd0e3', lo: '#8a0f3e', stroke: '#ff9cc4' },
  spinner: { fill: '#ff8a1f', hi: '#ffd29e', lo: '#a34c00', stroke: '#5c2b00' },
  piston:  { fill: '#1fc39a', hi: '#a6ffe6', lo: '#0b6b52', stroke: '#063d2f' },
  seesaw:  { fill: '#a46cff', hi: '#e6d6ff', lo: '#5a2fb0', stroke: '#2f1666' },
  gate:    { fill: '#ffb627', hi: '#fff', lo: '#a86a00', stroke: '#3a2600', hazard: true },
  kicker:  { fill: '#ff2f7d', hi: '#ffd0e3', lo: '#8a0f3e', stroke: '#ff9cc4' },
  pendulum:{ fill: '#b9c3d8', hi: '#ffffff', lo: '#59647f', stroke: '#2a3350' },
  drum:    { fill: '#3aa0ff', hi: '#d5ecff', lo: '#145a9e', stroke: '#0b3363' },
  door:    { fill: '#ff5a5a', hi: '#ffc2c2', lo: '#8f1d1d', stroke: '#3d0a0a', hazard: true },
  scale:   { fill: '#c98a2b', hi: '#ffe0a3', lo: '#6b4410', stroke: '#3a2405' },
  grate:   { fill: '#9fb1d6', hi: '#f2f6ff', lo: '#55658a', stroke: '#2a3350' },
  floor:   { fill: '#9a6a2a', hi: '#f0c27a', lo: '#5a3a12', stroke: '#2e1d06' },
  roller:  { fill: '#2b3145', hi: '#8b97b8', lo: '#11141f', stroke: '#0a0c14' },
  flipper: { fill: '#f2f2f2', hi: '#ffffff', lo: '#9aa3b5', stroke: '#c8102e' },
  magnet:  { fill: '#d22f3b', hi: '#ffb3b8', lo: '#6d0d14', stroke: '#2b0306' },
  rail:    { fill: '#b9c4da', hi: '#ffffff', lo: '#4e5872', stroke: '#1d2333' },
  glass:   { fill: '#6fb4ea', hi: '#eaf7ff', lo: '#21507c', stroke: '#0f3050' },
  grid:    { fill: '#2e323d', hi: '#7c8394', lo: '#111318', stroke: '#e9e9e9' },
};

const TILE_H = 640;
const TAU = Math.PI * 2;

let hazardPat = null;
function hazard(ctx, color) {
  if (!hazardPat) {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d');
    x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, 24, 24);
    x.fillStyle = color;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(12, 0); x.lineTo(0, 12); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(24, 0); x.lineTo(24, 12); x.lineTo(12, 24); x.lineTo(0, 24); x.closePath(); x.fill();
    hazardPat = ctx.createPattern(c, 'repeat');
  }
  return hazardPat;
}

function partPath(ctx, part) {
  ctx.beginPath();
  if (part.circleRadius) ctx.arc(part.position.x, part.position.y, part.circleRadius, 0, TAU);
  else {
    const v = part.vertices;
    ctx.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
    ctx.closePath();
  }
}

// přechod přes těleso kolmo k jeho ose (světlo shora)
function partGradient(ctx, part, st, body) {
  if (part.circleRadius) {
    const r = part.circleRadius, x = part.position.x, y = part.position.y;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    g.addColorStop(0, st.hi); g.addColorStop(0.45, st.fill); g.addColorStop(1, st.lo);
    return g;
  }
  const a = body.angle + (part.angle - body.angle);
  let nx = -Math.sin(a), ny = Math.cos(a);
  if (ny > 0) { nx = -nx; ny = -ny; }
  let h = 1;
  for (const v of part.vertices) h = Math.max(h, Math.abs((v.x - part.position.x) * nx + (v.y - part.position.y) * ny));
  if (h > 40) { nx = -1; ny = 0; h = 40; } // svislé / široké díly: světlo zleva
  const x = part.position.x, y = part.position.y;
  const g = ctx.createLinearGradient(x + nx * h, y + ny * h, x - nx * h, y - ny * h);
  g.addColorStop(0, st.hi); g.addColorStop(0.28, st.fill); g.addColorStop(0.8, st.fill); g.addColorStop(1, st.lo);
  return g;
}

// Kreslení tělesa. shadow: 'blur' (dlaždice) | 'cheap' (pohyblivé) | null (editor)
export function drawBody(ctx, body, shadow = null, res = 1) {
  const st = STYLE[body.kind] || STYLE.wall;
  const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
  if (body.kind === 'side') {
    for (const part of parts) {
      partPath(ctx, part);
      ctx.fillStyle = '#0e1320'; ctx.fill();
    }
    return;
  }
  if (shadow === 'cheap') {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.save(); ctx.translate(5, 7);
    for (const part of parts) { partPath(ctx, part); ctx.fill(); }
    ctx.restore();
  }
  for (const part of parts) {
    partPath(ctx, part);
    if (shadow === 'blur') {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14 * res; ctx.shadowOffsetX = 4 * res; ctx.shadowOffsetY = 9 * res;
      ctx.fillStyle = st.lo; ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = st.hazard ? hazard(ctx, st.fill) : partGradient(ctx, part, st, body);
    ctx.fill();
    if (st.hazard) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(); }
    ctx.lineWidth = 2; ctx.strokeStyle = st.stroke; ctx.stroke();
  }
  if (body.kind === 'bumper' || body.kind === 'peg' || body.kind === 'hub') {
    const r = body.circleRadius, x = body.position.x, y = body.position.y;
    if (body.kind === 'bumper') {
      ctx.lineWidth = Math.max(3, r * 0.22); ctx.strokeStyle = '#ffd0e3';
      ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.36, Math.max(1.5, r * 0.22), 0, TAU); ctx.fill();
    }
  }
  if (body.kind === 'magnet') {
    const r = body.circleRadius, x = body.position.x, y = body.position.y;
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 3;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(x, y, r * (0.3 + k * 0.17), 0, TAU); ctx.stroke(); }
  }
}

export class Renderer {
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
    this.flashes = [];
    this.tiles = new Map();
    this.tileRes = 0;
    this.shake = 0;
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
    this.flashes = [];
    this.tiles = new Map();
    this.cam.y = race.track.top + 300;
    this.freeY = null;
    const t = race.track;
    this.moving = new Set([...t.kinematic.map((k) => k.body), ...t.dynamic, ...t.rollers.map((r) => r.body)]);
    this.staticBodies = t.bodies.filter((b) => !this.moving.has(b));
    this.movingBodies = t.bodies.filter((b) => this.moving.has(b)).concat(t.dynamic);
    this.bumpers = t.bodies.filter((b) => b.kind === 'bumper' || b.kind === 'kicker');
    // pozadí: světélka v různých hloubkách (deterministicky podle seedu)
    let h = 0; for (const ch of String(race.seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    this.bokeh = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), r: 8 + rnd() * 50, d: 0.15 + rnd() * 0.5, hue: [210, 260, 30, 190][Math.floor(rnd() * 4)], a: 0.04 + rnd() * 0.08 }));
    this.sectionHue = t.sections.map((_, i) => (220 + i * 37) % 360);
    for (const m of race.marbles) { this.ensureTexture(m.team); for (const l of m.team.legs || []) this.ensureTexture(l); }
  }

  ensureTexture(team) {
    if (!this.textures.has(team.id)) this.textures.set(team.id, makeMarbleTexture(team));
    return this.textures.get(team.id);
  }

  // ------------------------------------------------------------- kamera
  updateCamera(realDt) {
    const race = this.race;
    if (!race) return;
    const W = this.canvas.width, H = this.canvas.height;
    let targetY, wantH = 850, focusY = null;

    const running = race.marbles.filter((m) => !m.finished);
    const pool = running.length ? running : race.marbles;
    const sorted = pool.slice().sort((a, b) => b.body.position.y - a.body.position.y);

    if (this.mode === 'free' && this.freeY !== null) {
      targetY = this.freeY;
    } else if (this.mode === 'team' && this.followTeam) {
      const m = race.marbles.find((q) => q.team.id === this.followTeam || q.teamKey === this.followTeam) || sorted[0];
      targetY = m.body.position.y + 60;
      wantH = 700; focusY = m.body.position.y;
    } else if (this.mode === 'pack') {
      const ys = pool.map((m) => m.body.position.y);
      const min = Math.min(...ys), max = Math.max(...ys);
      targetY = (min + max) / 2;
      wantH = Math.min(Math.max(max - min + 500, 900), 4000);
    } else {
      const lead = sorted[0];
      const third = sorted[Math.min(2, sorted.length - 1)];
      const span = lead.body.position.y - third.body.position.y;
      const pen = race.activePen();
      focusY = lead.body.position.y;
      if (pen && lead.waiting) {
        const minY = Math.min(...pool.map((m) => m.body.position.y));
        targetY = (Math.max(minY, pen.y1 - 1500) + pen.y1) / 2 + 40;
        wantH = Math.min(Math.max(pen.y1 - minY + 300, 800), 1600);
        focusY = null;
      } else if (span < 650) {
        targetY = (lead.body.position.y + third.body.position.y) / 2 + 90;
        wantH = Math.max(760, span + 420);
      } else {
        targetY = lead.body.position.y + 120;
        wantH = 780;
      }
      if (race.state === 'ready' || race.time < 0.6) { targetY = race.track.grid.cy + 20; wantH = 640; focusY = null; }
    }
    if (race.state === 'finished' && this.mode !== 'free' && this.mode !== 'team') {
      targetY = race.track.finishY + 120; wantH = 800; focusY = null;
    }
    // úzké sekce (věž, akvárium): kamera se posune a přiblíží
    let targetX = WORLD_W / 2, spanX = WORLD_W + 60;
    if (focusY !== null) {
      const sec = race.track.sections.find((q) => focusY >= q.y0 && focusY < q.y1);
      if (sec && sec.narrow && focusY > sec.narrow.y) {
        targetX = (sec.narrow.x0 + sec.narrow.x1) / 2;
        spanX = sec.narrow.x1 - sec.narrow.x0 + 80;
        wantH = Math.min(wantH, 640);
      }
    }
    const targetScale = Math.min(W / spanX, H / wantH);
    const k = 1 - Math.pow(0.03, realDt);
    this.cam.y += (targetY - this.cam.y) * k;
    this.cam.scale += (targetScale - this.cam.scale) * k;
    // nevyjet mimo trať
    const halfW = W / 2 / this.cam.scale;
    const tx = halfW * 2 >= WORLD_W ? WORLD_W / 2 : Math.min(WORLD_W - halfW + 20, Math.max(halfW - 20, targetX));
    this.cam.x += (tx - this.cam.x) * k;
  }

  worldToScreen(x, y) {
    const c = this.cam;
    return [(x - c.x) * c.scale + this.canvas.width / 2, (y - c.y) * c.scale + this.canvas.height / 2];
  }

  // ------------------------------------------------------------- dlaždice statické tratě
  tileResFor(scale) {
    const q = Math.pow(2, Math.round(Math.log2(scale) * 2) / 2);
    return Math.min(2.5, Math.max(0.35, q));
  }

  getTile(i) {
    let t = this.tiles.get(i);
    if (t) { t.used = performance.now(); return t; }
    const res = this.tileRes, race = this.race, tr = race.track;
    const c = document.createElement('canvas');
    c.width = Math.ceil(WORLD_W * res); c.height = Math.ceil(TILE_H * res);
    const ctx = c.getContext('2d');
    const y0 = tr.top + i * TILE_H, y1 = y0 + TILE_H;
    ctx.scale(res, res);
    ctx.translate(0, -y0);
    // podklad dráhy – každá sekce má jemně jiný odstín
    ctx.fillStyle = '#121a2c'; ctx.fillRect(0, y0, WORLD_W, TILE_H);
    tr.sections.forEach((s, k) => {
      if (s.y1 < y0 || s.y0 > y1) return;
      const hue = this.sectionHue[k];
      const g = ctx.createLinearGradient(0, s.y0, 0, s.y1);
      g.addColorStop(0, `hsla(${hue},45%,22%,0.55)`); g.addColorStop(1, `hsla(${hue},40%,12%,0.35)`);
      ctx.fillStyle = g; ctx.fillRect(WALL, s.y0, WORLD_W - 2 * WALL, s.y1 - s.y0);
      ctx.fillStyle = `hsla(${hue},70%,70%,0.08)`; ctx.fillRect(WALL, s.y0, WORLD_W - 2 * WALL, 3);
    });
    // jemná šestiúhelníková síť
    ctx.strokeStyle = 'rgba(255,255,255,0.028)'; ctx.lineWidth = 1;
    const hs = 46, hh = hs * Math.sqrt(3) / 2;
    for (let yy = Math.floor(y0 / hh) * hh; yy < y1 + hh; yy += hh) {
      const odd = Math.round(yy / hh) % 2;
      for (let xx = odd ? hs * 1.5 : 0; xx < WORLD_W + hs; xx += hs * 3) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.lineTo(xx + Math.cos(a) * hs * 0.5, yy + Math.sin(a) * hs * 0.5); }
        ctx.closePath(); ctx.stroke();
      }
    }
    // úzké sekce: mimo dráhu skála
    tr.sections.forEach((s, k) => {
      const n = s.narrow;
      if (!n || s.y1 < y0 || n.y > y1) return;
      const hue = this.sectionHue[k];
      for (const [a, b2] of [[0, n.x0], [n.x1, WORLD_W]]) {
        if (b2 - a < 2) continue;
        const g = ctx.createLinearGradient(a < n.x0 ? n.x0 : n.x1, 0, a < n.x0 ? n.x0 - 160 : n.x1 + 160, 0);
        g.addColorStop(0, 'rgba(5,7,13,0.55)'); g.addColorStop(1, 'rgba(5,7,13,0.88)');
        ctx.fillStyle = g; ctx.fillRect(a, n.y, b2 - a, s.y1 - n.y);
      }
      ctx.strokeStyle = `hsla(${hue},80%,65%,0.22)`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(n.x0, n.y); ctx.lineTo(n.x0, s.y1); ctx.moveTo(n.x1, n.y); ctx.lineTo(n.x1, s.y1); ctx.stroke();
    });
    // skleněné trubky (serpentiny)
    for (const tb of tr.tubes) {
      if (Math.max(tb.y1, tb.y2) + 60 < y0 || Math.min(tb.y1, tb.y2) - 60 > y1) continue;
      const h = tb.h;
      ctx.beginPath(); ctx.moveTo(tb.x1, tb.y1 - h); ctx.lineTo(tb.x2, tb.y2 - h); ctx.lineTo(tb.x2, tb.y2 + h); ctx.lineTo(tb.x1, tb.y1 + h); ctx.closePath();
      const my = (tb.y1 + tb.y2) / 2;
      const g = ctx.createLinearGradient(0, my - h, 0, my + h);
      g.addColorStop(0, 'rgba(190,230,255,0.16)'); g.addColorStop(0.45, 'rgba(120,180,255,0.04)'); g.addColorStop(1, 'rgba(150,200,255,0.12)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tb.x1, tb.y1 - h + 7); ctx.lineTo(tb.x2, tb.y2 - h + 7); ctx.stroke();
    }
    for (const bd of tr.bends) {
      if (bd.y + bd.r + 60 < y0 || bd.y - bd.r - 60 > y1) continue;
      ctx.beginPath();
      ctx.arc(bd.x, bd.y, bd.r + bd.h, -Math.PI / 2, Math.PI / 2, bd.s < 0);
      ctx.arc(bd.x, bd.y, bd.r - bd.h, Math.PI / 2, -Math.PI / 2, bd.s > 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(150,205,255,0.10)'; ctx.fill();
    }
    // názvy sekcí
    tr.sections.forEach((s, k) => {
      if (s.y0 + 60 < y0 - 60 || s.y0 > y1 + 60) return;
      ctx.font = '900 64px Segoe UI, sans-serif'; ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillText(s.name.toUpperCase(), WORLD_W - 40, s.y0 + 78);
      ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.textAlign = 'left';
      const label = `${k + 1}  ${s.name.toUpperCase()}`;
      const w = ctx.measureText(label).width + 22;
      ctx.fillStyle = `hsla(${this.sectionHue[k]},60%,55%,0.22)`;
      roundRect(ctx, WALL + 10, s.y0 + 10, w, 26, 13); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(label, WALL + 21, s.y0 + 28);
    });
    // cíl
    const fy = tr.finishY;
    if (fy > y0 - 80 && fy < y1 + 80) {
      const sq = 20;
      for (let x = WALL, k = 0; x < WORLD_W - WALL; x += sq, k++) {
        for (let r = 0; r < 2; r++) { ctx.fillStyle = (k + r) % 2 ? '#f4f4f4' : '#151515'; ctx.fillRect(x, fy - sq + r * sq, sq, sq); }
      }
      const g = ctx.createLinearGradient(0, fy - 90, 0, fy - 20);
      g.addColorStop(0, 'rgba(255,182,39,0)'); g.addColorStop(1, 'rgba(255,182,39,0.25)');
      ctx.fillStyle = g; ctx.fillRect(WALL, fy - 90, WORLD_W - 2 * WALL, 70);
      ctx.font = '900 34px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb627';
      ctx.fillText('CÍL', WORLD_W / 2, fy - 36);
    }
    // statická tělesa se stíny
    for (const body of this.staticBodies) {
      if (body.bounds.max.y < y0 - 40 || body.bounds.min.y > y1 + 40) continue;
      drawBody(ctx, body, 'blur', res);
    }
    // čísla startovních pozic na roštu
    const gr = tr.grid;
    if (gr.cy - 400 < y1 && gr.cy + 400 > y0) {
      ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      gr.slots.forEach((sl, i) => {
        ctx.fillStyle = i === 0 ? '#ffb627' : 'rgba(255,255,255,0.8)';
        ctx.fillText(String(i + 1), sl.x, sl.surf + 13);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(sl.x + 26, sl.surf - 2, 2, 4);
      });
      ctx.font = '900 22px Segoe UI, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.textAlign = 'left';
      ctx.fillText('STARTOVNÍ ROŠT', WALL + 16, gr.lanes[0].yf + 60);
    }
    // popisky cest
    ctx.textAlign = 'center'; ctx.font = 'bold 15px Segoe UI, sans-serif';
    for (const d of tr.decor) {
      if (d.y < y0 - 40 || d.y > y1 + 40) continue;
      const w = ctx.measureText(d.text).width + 20;
      ctx.fillStyle = 'rgba(6,9,16,0.7)'; roundRect(ctx, d.x - w / 2, d.y - 17, w, 24, 12); ctx.fill();
      ctx.strokeStyle = d.color || 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = d.color || 'rgba(255,255,255,0.75)'; ctx.fillText(d.text, d.x, d.y + 1);
    }
    t = { c, used: performance.now() };
    this.tiles.set(i, t);
    if (this.tiles.size > 16) {
      const old = [...this.tiles.entries()].sort((a, b) => a[1].used - b[1].used)[0];
      this.tiles.delete(old[0]);
    }
    return t;
  }

  // ------------------------------------------------------------- kreslení
  draw(realDt) {
    const dpr = window.devicePixelRatio || 1;
    if (Math.abs(this.canvas.clientWidth * dpr - this.canvas.width) > 2 || Math.abs(this.canvas.clientHeight * dpr - this.canvas.height) > 2 ||
        Math.abs(this.mini.clientHeight * dpr - this.mini.height) > 2) this.resize();
    const { ctx, canvas, race } = this;
    const W = canvas.width, H = canvas.height;
    // pozadí plynule mění barvu podle sekce, ve které je kamera
    if (race) {
      const sk = race.track.sections.findIndex((q) => this.cam.y >= q.y0 && this.cam.y < q.y1);
      const want = sk >= 0 ? this.sectionHue[sk] : 225;
      let d = ((want - (this.bgHue ?? want)) % 360 + 540) % 360 - 180;
      this.bgHue = ((this.bgHue ?? want) + d * Math.min(1, realDt * 0.8) + 360) % 360;
    }
    const hue = this.bgHue ?? 225;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `hsl(${hue},42%,11%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360},45%,4%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!race) return;
    this.updateCamera(realDt);
    this.time = race.time;

    const c = this.cam;
    // pomalé „polární záře“ v pozadí
    const tt = performance.now() / 1000;
    for (let k = 0; k < 3; k++) {
      const ax = W * (0.5 + 0.38 * Math.sin(tt * 0.07 + k * 2.1)), ay = H * (0.5 + 0.4 * Math.cos(tt * 0.05 + k * 1.3));
      const ar = Math.max(W, H) * 0.55;
      const ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, ar);
      ag.addColorStop(0, `hsla(${(hue + 60 + k * 70) % 360},80%,55%,0.07)`); ag.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);
    }
    // světélka v pozadí (paralaxa)
    for (const b of this.bokeh) {
      const x = b.x * W, y = ((b.y * 3000 - c.y * b.d * 0.4) % H + H) % H;
      const r = b.r * dpr;
      const bh = (b.hue + hue - 225 + 360) % 360;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
      gg.addColorStop(0, `hsla(${bh},80%,65%,${b.a})`); gg.addColorStop(1, `hsla(${bh},80%,65%,0)`);
      ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    const res = this.tileResFor(c.scale);
    if (res !== this.tileRes) { this.tileRes = res; this.tiles = new Map(); }
    let sx = 0, sy = 0;
    if (this.shake > 0) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - realDt * 40); }

    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(c.scale, c.scale);
    ctx.translate(-c.x, -c.y);
    const viewTop = c.y - H / 2 / c.scale - 50, viewBot = c.y + H / 2 / c.scale + 50;
    const tr = race.track;

    // dlaždice
    const i0 = Math.max(0, Math.floor((viewTop - tr.top) / TILE_H)), i1 = Math.floor((Math.min(viewBot, tr.bottom) - tr.top) / TILE_H);
    for (let i = i0; i <= i1; i++) {
      const t = this.getTile(i);
      ctx.drawImage(t.c, 0, tr.top + i * TILE_H, WORLD_W, TILE_H);
    }

    this.drawFields(viewTop, viewBot);
    this.drawZones(viewTop, viewBot);
    this.drawWater(viewTop, viewBot, false);
    this.drawStart(viewTop, viewBot);

    // pohyblivá tělesa
    const all = this.movingBodies.slice();
    for (const body of all) {
      if (body.removed || body.bounds.max.y < viewTop || body.bounds.min.y > viewBot) continue;
      if (body.kind === 'roller') continue;
      drawBody(ctx, body, 'cheap');
    }
    this.drawRollers(viewTop, viewBot);
    // záblesky odrážečů
    for (const b of this.bumpers) {
      if (!(b.flash > 0) || b.position.y < viewTop || b.position.y > viewBot) continue;
      const r = (b.circleRadius || 30) * (1.1 + (1 - b.flash) * 0.6);
      const gg = ctx.createRadialGradient(b.position.x, b.position.y, 0, b.position.x, b.position.y, r * 1.6);
      gg.addColorStop(0, `rgba(255,120,190,${0.6 * b.flash})`); gg.addColorStop(1, 'rgba(255,120,190,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, r * 1.6, 0, TAU); ctx.fill();
      b.flash = Math.max(0, b.flash - realDt * 4);
    }

    // stopy
    ctx.globalCompositeOperation = 'lighter';
    for (const m of race.marbles) {
      if (m.trail.length < 2) continue;
      ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        ctx.globalAlpha = (i / m.trail.length) * 0.22;
        ctx.lineWidth = (i / m.trail.length) * m.r * 1.3;
        ctx.beginPath(); ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); ctx.lineTo(m.trail[i].x, m.trail[i].y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    this.drawPens(viewTop, viewBot);

    // kuličky
    const standings = race.standings();
    for (const m of race.marbles) this.drawMarble(m, standings.indexOf(m) + 1);
    this.drawWater(viewTop, viewBot, true);

    // částice
    this.handleEvents();
    this.drawParticles(realDt);

    ctx.restore();

    // vinětace
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    this.drawMinimap();
  }

  // vítr a magnety
  drawFields(viewTop, viewBot) {
    const ctx = this.ctx, tr = this.race.track, t = this.race.time;
    for (const wd of tr.winds) {
      if (wd.y1 < viewTop || wd.y0 > viewBot) continue;
      const on = wd.active;
      ctx.fillStyle = on ? 'rgba(140,220,255,0.07)' : 'rgba(140,220,255,0.025)';
      ctx.fillRect(WALL, wd.y0, WORLD_W - 2 * WALL, wd.y1 - wd.y0);
      // ventilátor u stěny
      const fx = wd.dir > 0 ? WALL + 8 : WORLD_W - WALL - 8, fy = (wd.y0 + wd.y1) / 2;
      ctx.fillStyle = '#26324f'; ctx.beginPath(); ctx.arc(fx, fy, 46, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8fb8ff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(on ? t * 18 : t * 1.5);
      ctx.fillStyle = on ? '#cfe9ff' : '#6b7fa8';
      for (let k = 0; k < 4; k++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.ellipse(20, 0, 20, 8, 0.4, 0, TAU); ctx.fill(); }
      ctx.restore();
      if (on) {
        ctx.strokeStyle = 'rgba(200,240,255,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        const span = WORLD_W - 2 * WALL;
        for (let k = 0; k < 16; k++) {
          const base = ((k * 211.7 + t * 520 * wd.dir * wd.str) % span + span) % span;
          const x = WALL + base, y = wd.y0 + 12 + ((k * 53) % (wd.y1 - wd.y0 - 24));
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wd.dir * 46, y); ctx.stroke();
        }
      }
    }
    for (const mg of tr.magnets) {
      if (mg.y + mg.R < viewTop || mg.y - mg.R > viewBot) continue;
      if (mg.active) {
        const ph = (t * 1.6) % 1;
        for (let k = 0; k < 3; k++) {
          const rr = mg.R * (1 - ((ph + k / 3) % 1));
          ctx.strokeStyle = `rgba(120,190,255,${0.35 * (1 - rr / mg.R) + 0.05})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(mg.x, mg.y, rr, 0, TAU); ctx.stroke();
        }
        const gg = ctx.createRadialGradient(mg.x, mg.y, 10, mg.x, mg.y, 90);
        gg.addColorStop(0, 'rgba(120,190,255,0.5)'); gg.addColorStop(1, 'rgba(120,190,255,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(mg.x, mg.y, 90, 0, TAU); ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(120,190,255,0.08)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]);
        ctx.beginPath(); ctx.arc(mg.x, mg.y, mg.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }

  // tajné chodby, pasti, zrychlovače
  drawZones(viewTop, viewBot) {
    const ctx = this.ctx, t = this.race.time;
    for (const z of this.race.track.zones) {
      if (z.y < viewTop - 50 || z.y > viewBot + 50) continue;
      ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(Math.atan2(z.dy, z.dx));
      const fl = z.flash || 0;
      if (z.kind === 'boost') {
        for (let k = 0; k < 3; k++) {
          const a = 0.35 + 0.65 * ((Math.sin(t * 8 - k * 1.2) + 1) / 2);
          ctx.fillStyle = `rgba(80,240,255,${Math.min(1, a * 0.8 + fl)})`;
          ctx.beginPath(); ctx.moveTo(-26 + k * 16, -7); ctx.lineTo(-16 + k * 16, 0); ctx.lineTo(-26 + k * 16, 7); ctx.lineTo(-20 + k * 16, 7); ctx.lineTo(-10 + k * 16, 0); ctx.lineTo(-20 + k * 16, -7); ctx.closePath(); ctx.fill();
        }
      } else if (!z.revealed) {
        // poklop s otazníkem – nikdo neví, jestli je to chodba, nebo past
        ctx.fillStyle = '#2a2f3d'; roundRect(ctx, -22, -6, 44, 9, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(255,214,102,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = 'rgba(255,214,102,0.75)'; ctx.font = 'bold 11px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('?', 0, 2.5);
      } else if (z.kind === 'secret') {
        const gg = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
        gg.addColorStop(0, `rgba(10,255,140,${0.7 + 0.3 * fl})`); gg.addColorStop(1, 'rgba(10,255,140,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, 30, 10, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#04140c'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 5, 0, 0, TAU); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255,60,60,${0.55 + 0.45 * fl})`; roundRect(ctx, -22, -6, 44, 9, 4); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('PAST', 0, 2.5);
      }
      ctx.restore();
      if (z.flash) z.flash = Math.max(0, z.flash - 0.02);
      if (z.kind === 'secret' && z.revealed) {
        // výstup tajné chodby
        const d = z.dest;
        const gg = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, 44);
        gg.addColorStop(0, 'rgba(10,255,140,0.35)'); gg.addColorStop(1, 'rgba(10,255,140,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d.x, d.y, 44, 0, TAU); ctx.fill();
      }
    }
  }

  // vodní nádrže: front = hladina a jemný závoj přes kuličky
  waterPath(wa, t) {
    const ctx = this.ctx;
    const wave = (x) => Math.sin(x * 0.03 + t * 2.2) * 4 + Math.sin(x * 0.011 - t * 1.4) * 3;
    ctx.beginPath();
    ctx.moveTo(wa.x0, wa.y0 + wave(wa.x0));
    for (let x = wa.x0 + 16; x < wa.x1; x += 16) ctx.lineTo(x, wa.y0 + wave(x));
    ctx.lineTo(wa.x1, wa.y0 + wave(wa.x1));
    ctx.lineTo(wa.x1, wa.yb);
    ctx.lineTo(wa.cx + wa.hole / 2, wa.y1);
    ctx.lineTo(wa.cx - wa.hole / 2, wa.y1);
    ctx.lineTo(wa.x0, wa.yb);
    ctx.closePath();
    return wave;
  }

  drawWater(viewTop, viewBot, front) {
    const ctx = this.ctx, t = performance.now() / 1000;
    for (const wa of this.race.track.waters) {
      if (wa.y1 < viewTop || wa.y0 > viewBot) continue;
      const wave = this.waterPath(wa, t);
      if (front) {
        ctx.fillStyle = 'rgba(80,170,255,0.10)'; ctx.fill();
        ctx.strokeStyle = 'rgba(210,240,255,0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(wa.x0, wa.y0 + wave(wa.x0));
        for (let x = wa.x0 + 16; x < wa.x1; x += 16) ctx.lineTo(x, wa.y0 + wave(x));
        ctx.stroke();
        continue;
      }
      const g = ctx.createLinearGradient(0, wa.y0, 0, wa.y1);
      g.addColorStop(0, 'rgba(60,170,255,0.34)'); g.addColorStop(1, 'rgba(8,40,120,0.55)');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      // světelné vlnky (kaustika)
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let k = 0; k < 9; k++) {
        const yy = wa.y0 + 40 + k * ((wa.y1 - wa.y0) / 9);
        ctx.strokeStyle = `rgba(170,230,255,${0.05 + 0.03 * Math.sin(t * 1.3 + k)})`;
        ctx.beginPath();
        for (let x = wa.x0; x <= wa.x1; x += 24) ctx.lineTo(x, yy + Math.sin(x * 0.02 + t * 1.6 + k * 1.7) * 12);
        ctx.stroke();
      }
      // bublinky
      const w = wa.x1 - wa.x0, hgt = wa.yb - wa.y0 - 10;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 28; k++) {
        const sp = 28 + ((k * 53) % 45);
        const by = wa.yb - ((t * sp + k * 97) % hgt);
        const bx = wa.x0 + 12 + ((k * 137.5) % (w - 24)) + Math.sin(t * 2 + k) * 6;
        ctx.strokeStyle = `rgba(220,245,255,${0.25 + 0.2 * ((k * 7) % 3) / 2})`;
        ctx.beginPath(); ctx.arc(bx, by, 2 + (k % 4), 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // startovní rošt: světla a kolíky
  drawStart(viewTop, viewBot) {
    const ctx = this.ctx, race = this.race, gr = race.track.grid;
    if (gr.lightsY > viewBot || gr.lanes[0].yf + 60 < viewTop) return;
    // kolíky před drženými kuličkami
    for (const m of race.marbles) {
      if (!m.held) continue;
      const ln = gr.lanes[m.lane];
      const px = m.holdPos.x + m.r + 6, py = ln.yf - (ln.xf - px) * ln.slope - 9;
      ctx.fillStyle = '#ffb627'; roundRect(ctx, px - 3, py - 22, 6, 22, 3); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.fillRect(px - 1.5, py - 20, 1.5, 16);
    }
    // světelná rampa
    const n = race.lights.n, on = race.lightsOn(), t = race.time;
    const cx = WORLD_W / 2, y = gr.lightsY, gap = 74;
    const x0 = cx - ((n - 1) * gap) / 2;
    ctx.fillStyle = '#14161c'; roundRect(ctx, x0 - 52, y - 40, (n - 1) * gap + 104, 80, 18); ctx.fill();
    ctx.strokeStyle = '#3b404d'; ctx.lineWidth = 3; ctx.stroke();
    const go = t >= 0 && t < 1.4;
    for (let k = 0; k < n; k++) {
      const x = x0 + k * gap;
      const lit = k < on;
      ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(x, y, 25, 0, TAU); ctx.fill();
      if (lit || go) {
        const col = go ? '80,255,140' : '255,40,40';
        const gg = ctx.createRadialGradient(x, y, 2, x, y, 60);
        gg.addColorStop(0, `rgba(${col},0.95)`); gg.addColorStop(0.35, `rgba(${col},0.55)`); gg.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 60, 0, TAU); ctx.fill();
        ctx.fillStyle = go ? '#c8ffd9' : '#ffd0d0'; ctx.beginPath(); ctx.arc(x - 6, y - 7, 6, 0, TAU); ctx.fill();
      } else { ctx.fillStyle = '#2a1012'; ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill(); }
    }
  }

  drawRollers(viewTop, viewBot) {
    const ctx = this.ctx;
    for (const ro of this.race.track.rollers) {
      if (ro.y < viewTop - 40 || ro.y > viewBot + 40) continue;
      const k = ro.body.rollerKind;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(ro.x + 4, ro.y + 6, ro.r, 0, TAU); ctx.fill();
      const gg = ctx.createRadialGradient(ro.x - ro.r * 0.3, ro.y - ro.r * 0.35, 1, ro.x, ro.y, ro.r);
      const base = k === 'turbo' ? ['#ffb3a6', '#e0442b', '#5c1408'] : k === 'slow' ? ['#b3d4ff', '#3a74c9', '#0f2750'] : ['#9aa6c4', '#3a4260', '#141824'];
      gg.addColorStop(0, base[0]); gg.addColorStop(0.5, base[1]); gg.addColorStop(1, base[2]);
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ro.x, ro.y, ro.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(ro.x, ro.y); ctx.rotate(ro.a);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.5;
      for (let q = 0; q < 3; q++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(ro.r * 0.25, 0); ctx.lineTo(ro.r * 0.85, 0); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#d6dbe8'; ctx.beginPath(); ctx.arc(ro.x, ro.y, 4, 0, TAU); ctx.fill();
    }
  }

  drawPens(viewTop, viewBot) {
    const ctx = this.ctx, race = this.race;
    const racing = race.marbles.filter((m) => !m.finished && !m.trapped).length;
    for (const pen of race.track.pens) {
      if (pen.labelY < viewTop - 140 || pen.labelY > viewBot + 40) continue;
      // dělo u brány
      if (pen.launch === 'cannon') {
        const rec = pen.recoil || 0;
        ctx.save(); ctx.translate(pen.gx + pen.s * (24 - rec * 8), pen.gy + 10);
        ctx.fillStyle = '#2b2f3a'; roundRect(ctx, -26, -14, 52, 28, 10); ctx.fill();
        ctx.fillStyle = '#4a5166'; roundRect(ctx, pen.s > 0 ? 6 : -36, -10, 30, 20, 6); ctx.fill();
        ctx.strokeStyle = '#ff8a1f'; ctx.lineWidth = 2; ctx.strokeRect(-20, -3, 40, 6);
        ctx.restore();
        pen.recoil = Math.max(0, rec - 0.08);
      }
      if (pen.released && pen.open >= 1) continue;
      const n = pen.arrivals.filter((m) => m.waiting).length;
      ctx.textAlign = 'center';
      let big, color = '#ffb627', sub = ruleText(pen.rule);
      if (pen.released) { big = pen.launch === 'cannon' ? 'PAL!' : 'JEĎ!'; color = '#5fe08a'; }
      else if (pen.releaseAt !== null) {
        const left = Math.max(0, pen.releaseAt - race.time);
        big = left > 0.05 ? `START ZA ${Math.ceil(left)}` : 'START!';
        color = '#ff5a5a';
      } else big = `FRONTA ${n}/${racing}`;
      ctx.font = '900 30px Segoe UI, sans-serif';
      const w = Math.max(ctx.measureText(big).width, 220) + 40;
      const x = pen.labelX, y = pen.labelY;
      ctx.fillStyle = 'rgba(6,9,16,0.82)'; roundRect(ctx, x - w / 2, y - 36, w, 72, 16); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = color; ctx.fillText(big, x, y + 2);
      ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText(sub + (pen.launch === 'cannon' ? ' · 💥 DĚLO' : ' · BRÁNA'), x, y + 26);
      // odpočet jako prstenec
      if (pen.releaseAt !== null && !pen.released) {
        const total = Math.max(1, pen.releaseAt - (pen.goT ?? (pen.goT = race.time)));
        const f = Math.max(0, Math.min(1, (pen.releaseAt - race.time) / total));
        ctx.strokeStyle = color; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(x - w / 2 + 30, y - 2, 16, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
      }
    }
  }

  drawMarble(m, pos) {
    const ctx = this.ctx, b = m.body, r = m.r;
    const race = this.race;
    let hop = 0;
    if (m.held && race.state === 'running' && race.time < 0) {
      // nervózní poskakování na roštu – odvážní skáčou víc
      hop = (m.risky ? 7 : 2.5) * Math.max(0, Math.sin(race.time * 9 + m.hopPh)) ** 2;
    }
    const x = b.position.x, y = b.position.y - hop;
    if (m.inWater && !m.finished && Math.random() < 0.25) {
      this.particles.push({ k: 'bubble', x: x + (Math.random() - 0.5) * r, y: y - r * 0.5, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 40, life: 1 + Math.random() * 0.6, s: 1.5 + Math.random() * 3, color: '#dff4ff', nog: true });
    }
    // barevná záře pod kuličkou
    ctx.globalCompositeOperation = 'lighter';
    const ug = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2);
    ug.addColorStop(0, m.team.color); ug.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.16; ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (m.trapped && m.trapped.penalty) ctx.globalAlpha = 0.55;
    // měkký stín
    const sg = ctx.createRadialGradient(x + r * 0.3, y + r * 0.45, r * 0.2, x + r * 0.3, y + r * 0.45, r * 1.25);
    sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.45, r * 1.25, 0, TAU); ctx.fill();
    // záře vedoucí / sledované kuličky
    const followed = this.followTeam === m.team.id;
    if ((pos === 1 && !m.finished) || followed) {
      const gg = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.2);
      gg.addColorStop(0, followed ? 'rgba(255,182,39,0.45)' : 'rgba(255,214,102,0.35)'); gg.addColorStop(1, 'rgba(255,182,39,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.translate(x, y); ctx.rotate(m.roll);
    ctx.drawImage(this.ensureTexture(m.leg || m.team), -r, -r, r * 2, r * 2);
    ctx.restore();
    // sklo: lesk, odraz, tmavý okraj
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.08)');
    g.addColorStop(0.75, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,20,0.5)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.16, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.82, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    ctx.lineWidth = followed ? 3.5 : 1.8; ctx.strokeStyle = followed ? '#ffb627' : 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();

    ctx.globalAlpha = 1;
    // past: klec a odpočet
    if (m.trapped) {
      const left = Math.max(0, m.trapped.until - this.race.time);
      ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.45, y - r - 6); ctx.lineTo(x + k * r * 0.45, y + r + 6); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x, y, r + 10, -Math.PI / 2, -Math.PI / 2 + TAU * (left / m.trapped.hold)); ctx.stroke();
      ctx.font = 'bold 16px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffdddd';
      ctx.fillText(m.trapped.penalty ? `TREST ${Math.ceil(left)} s` : `${Math.ceil(left)} s`, x, y + r + 26);
    }

    // jmenovka
    if (this.cam.scale > 0.28) {
      const label = `${pos}. ${m.team.short || m.team.id}${m.leg ? ` ${m.legIdx + 1}/${m.team.legs.length} ${m.leg.short}` : ''}`;
      const fs = Math.max(14, 13 / this.cam.scale);
      ctx.font = `bold ${fs}px Segoe UI, sans-serif`;
      const w = ctx.measureText(label).width + 16;
      const lx = x - w / 2, ly = y - r - fs - 10;
      ctx.fillStyle = pos === 1 ? 'rgba(255,182,39,0.95)' : 'rgba(8,10,18,0.78)';
      roundRect(ctx, lx, ly, w, fs + 6, (fs + 6) / 2); ctx.fill();
      ctx.fillStyle = m.team.color; ctx.beginPath(); ctx.arc(lx + 7, ly + (fs + 6) / 2, 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = pos === 1 ? '#111' : '#fff'; ctx.textAlign = 'center';
      ctx.fillText(label, x + 3, y - r - 9);
    }
  }

  handleEvents() {
    const race = this.race;
    while (race.events.length) {
      const e = race.events.shift();
      if (e.type === 'finish') {
        const n = e.rank === 1 ? 160 : 30;
        const p = e.marble.body.position;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, s = 150 + Math.random() * (e.rank === 1 ? 560 : 220);
          this.particles.push({
            k: 'conf', x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 320, life: 1.6 + Math.random(), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
            s: 5 + Math.random() * 6, color: Math.random() < 0.5 ? e.marble.team.color : ['#fff', '#ffb627', '#5fe08a'][i % 3],
          });
        }
        if (e.rank === 1) { this.ring(p.x, p.y, '#ffb627', 220); this.shake = 10; }
      } else if (e.type === 'nudge') {
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * TAU;
          this.particles.push({ k: 'dot', x: e.x, y: e.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.5, s: 3, color: '#9aa6bf' });
        }
      } else if (e.type === 'spark') {
        for (let i = 0; i < 6; i++) {
          const a = Math.atan2(e.ny, e.nx) + (Math.random() - 0.5) * 1.8, s = 200 + Math.random() * 300 * e.f;
          this.particles.push({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.25 + Math.random() * 0.25, s: 2, color: '#ffe7a3' });
        }
      } else if (e.type === 'shot') {
        for (let i = 0; i < 14; i++) {
          const a = (e.s > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.9, s = 150 + Math.random() * 380;
          this.particles.push({ k: 'smoke', x: e.x + e.s * 40, y: e.y + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6 + Math.random() * 0.5, s: 8 + Math.random() * 10, color: i < 4 ? '#ffd27a' : '#9aa1b3' });
        }
        const pen = this.race.track.pens.find((p) => Math.abs(p.gx - e.x) < 2 && Math.abs(p.gy - e.y) < 2);
        if (pen) pen.recoil = 1;
        this.shake = Math.max(this.shake, 5);
      } else if (e.type === 'splash') {
        for (let i = 0; i < 18; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, sp = 120 + Math.random() * 260 * e.f;
          this.particles.push({ k: 'dot', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.4, s: 3 + Math.random() * 3, color: i % 3 ? '#bfe6ff' : '#ffffff' });
        }
        this.ring(e.x, e.y, 'rgba(200,240,255,0.8)', 50);
      } else if (e.type === 'jump') {
        const p = e.marble.body.position;
        this.ring(p.x, p.y, '#ff3b3b', 90);
        this.ring(p.x, p.y, '#ff3b3b', 150);
      } else if (e.type === 'warp') {
        this.ring(e.x, e.y, '#2bff9a', 90);
        this.ring(e.x2, e.y2, '#2bff9a', 120);
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * TAU, s = 60 + Math.random() * 200;
          this.particles.push({ k: 'dot', x: e.x2, y: e.y2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.8, s: 4, color: '#7dffc4', nog: true });
        }
      }
    }
  }

  ring(x, y, color, R) { this.particles.push({ k: 'ring', x, y, vx: 0, vy: 0, life: 0.7, max: 0.7, R, color }); }

  drawParticles(realDt) {
    const ctx = this.ctx;
    for (const p of this.particles) {
      p.x += p.vx * realDt; p.y += p.vy * realDt; p.life -= realDt;
      if (p.k !== 'ring' && !p.nog) p.vy += (p.k === 'smoke' ? -60 : 650) * realDt;
      if (p.k === 'smoke') { p.vx *= 0.94; p.vy *= 0.94; p.s += realDt * 30; }
      const a = Math.max(0, Math.min(1, p.life * (p.k === 'spark' ? 3 : 1)));
      ctx.globalAlpha = a;
      if (p.k === 'ring') {
        const f = 1 - p.life / p.max;
        ctx.strokeStyle = p.color; ctx.lineWidth = 6 * (1 - f) + 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.R * f, 0, TAU); ctx.stroke();
      } else if (p.k === 'spark') {
        ctx.strokeStyle = p.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.k === 'smoke') {
        ctx.globalAlpha = a * 0.45; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
      } else if (p.k === 'bubble') {
        p.vx += Math.sin(p.life * 9) * 6;
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.stroke();
      } else if (p.k === 'conf') {
        p.rot += p.vr * realDt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
    }
    ctx.globalAlpha = 1;
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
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
      cx.fillStyle = '#080b12'; cx.fillRect(0, 0, c.width, c.height);
      cx.save(); cx.translate(ox, -top * s); cx.scale(s, s);
      race.track.sections.forEach((sec, k) => { cx.fillStyle = `hsla(${this.sectionHue[k]},40%,18%,1)`; cx.fillRect(0, sec.y0, WORLD_W, sec.y1 - sec.y0); });
      for (const body of race.track.bodies.concat(race.track.dynamic)) {
        if (body.kind === 'side') continue;
        cx.fillStyle = (STYLE[body.kind] || STYLE.wall).hi;
        const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
        for (const part of parts) {
          cx.beginPath();
          if (part.circleRadius) cx.arc(part.position.x, part.position.y, Math.max(part.circleRadius, 8), 0, TAU);
          else { const v = part.vertices; cx.moveTo(v[0].x, v[0].y); for (const p of v) cx.lineTo(p.x, p.y); }
          cx.fill();
        }
      }
      for (const wa of race.track.waters) { cx.fillStyle = 'rgba(60,160,255,0.55)'; cx.fillRect(wa.x0, wa.y0, wa.x1 - wa.x0, wa.yb - wa.y0); }
      for (const pen of race.track.pens) { cx.fillStyle = 'rgba(255,182,39,0.6)'; cx.fillRect(0, pen.y1 - 10, WORLD_W, 20); }
      cx.fillStyle = '#fff'; cx.fillRect(0, race.track.finishY - 15, WORLD_W, 30);
      cx.restore();
      this.miniCache = c;
    }
    ctx.drawImage(this.miniCache, 0, 0);
    const c = this.cam, H = this.canvas.height;
    const vy0 = c.y - H / 2 / c.scale, vy1 = c.y + H / 2 / c.scale;
    ctx.fillStyle = 'rgba(255,182,39,0.08)'; ctx.fillRect(ox, (vy0 - top) * s, WORLD_W * s, (vy1 - vy0) * s);
    ctx.strokeStyle = 'rgba(255,182,39,0.85)'; ctx.lineWidth = 1.5 * this.dpr;
    ctx.strokeRect(ox, (vy0 - top) * s, WORLD_W * s, (vy1 - vy0) * s);
    for (const m of race.marbles) {
      ctx.beginPath();
      ctx.arc(ox + m.body.position.x * s, (m.body.position.y - top) * s, 3.4 * this.dpr, 0, TAU);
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

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
