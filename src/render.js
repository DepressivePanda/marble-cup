// Vykreslování na canvas: kamera, trať, kuličky, efekty, minimapa.
import { WORLD_W, MARBLE_R } from './track.js';
import { makeMarbleTexture } from './teams.js';

export const STYLE = {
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
  kicker:  { fill: '#e0367a', stroke: '#ff9cc4' },
  pendulum:{ fill: '#c0c8d8', stroke: '#ffffff' },
  drum:    { fill: '#3aa0ff', stroke: '#b5dcff' },
  door:    { fill: '#ff5a5a', stroke: '#ffc2c2' },
  scale:   { fill: '#c98a2b', stroke: '#ffe0a3' },
  grate:   { fill: '#9fb1d6', stroke: '#e6eeff' },
  floor:   { fill: '#6b5a2a', stroke: '#ffb627' },
};

export function drawBody(ctx, body) {
  let st = STYLE[body.kind] || STYLE.wall;
  const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
  let fill = st.fill;
  if ((body.kind === 'bumper' || body.kind === 'kicker') && body.flash > 0) {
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
    let targetY, wantH = 850;

    const running = race.marbles.filter((m) => !m.finished);
    const pool = running.length ? running : race.marbles;
    const sorted = pool.slice().sort((a, b) => b.body.position.y - a.body.position.y);

    if (this.mode === 'free' && this.freeY !== null) {
      targetY = this.freeY;
    } else if (this.mode === 'team' && this.followTeam) {
      const m = race.marbles.find((q) => q.team.id === this.followTeam);
      targetY = m.body.position.y + 60;
      wantH = 700;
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
      const pen = race.activePen();
      if (pen && lead.waiting) {
        // fronta se plní – ukaž frontu i přijíždějící
        const minY = Math.min(...pool.map((m) => m.body.position.y));
        targetY = (Math.max(minY, pen.y1 - 1500) + pen.y1) / 2 + 40;
        wantH = Math.min(Math.max(pen.y1 - minY + 300, 800), 1600);
      } else if (span < 650) {
        targetY = (lead.body.position.y + third.body.position.y) / 2 + 90;
        wantH = Math.max(780, span + 450);
      } else {
        targetY = lead.body.position.y + 120;
        wantH = 800;
      }
      if (race.state === 'ready') { targetY = race.track.top + 330; wantH = 760; }
    }
    if (race.state === 'finished' && this.mode !== 'free' && this.mode !== 'team') {
      targetY = race.track.finishY + 120; wantH = 800;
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
      if (body.removed || body.bounds.max.y < viewTop || body.bounds.min.y > viewBot) continue;
      drawBody(this.ctx, body);
    }

    // stopy
    for (const m of race.marbles) {
      if (m.trail.length < 2) continue;
      ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        ctx.globalAlpha = (i / m.trail.length) * 0.35;
        ctx.lineWidth = (i / m.trail.length) * m.r * 1.2;
        ctx.beginPath(); ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); ctx.lineTo(m.trail[i].x, m.trail[i].y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // popisky cest (ZKRATKA, PAST…)
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px Segoe UI, sans-serif';
    for (const d of race.track.decor) {
      if (d.y < viewTop || d.y > viewBot) continue;
      ctx.fillStyle = d.color || 'rgba(255,255,255,0.55)';
      ctx.fillText(d.text, d.x, d.y);
    }
    this.drawPens(viewTop, viewBot);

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

  drawPens(viewTop, viewBot) {
    const ctx = this.ctx, race = this.race;
    const racing = race.marbles.filter((m) => !m.finished).length;
    for (const pen of race.track.pens) {
      if (pen.released || pen.labelY < viewTop - 100 || pen.labelY > viewBot) continue;
      const n = pen.arrivals.filter((m) => m.waiting).length;
      ctx.textAlign = 'center';
      let text = `FRONTA ${n}/${racing}`;
      let color = '#ffb627';
      if (pen.releaseAt !== null) {
        const left = Math.max(0, pen.releaseAt - race.time);
        text = left > 0.05 ? `START ZA ${Math.ceil(left)}` : 'START!';
        color = '#ff5a5a';
      }
      ctx.font = 'bold 30px Segoe UI, sans-serif';
      const w = ctx.measureText(text).width + 30;
      ctx.fillStyle = 'rgba(8,10,16,0.75)';
      ctx.fillRect(pen.labelX - w / 2, pen.labelY - 30, w, 42);
      ctx.fillStyle = color;
      ctx.fillText(text, pen.labelX, pen.labelY + 2);
    }
  }

  drawMarble(m) {
    const ctx = this.ctx, b = m.body, r = m.r;
    const x = b.position.x, y = b.position.y;
    // stín
    ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    ctx.save();
    ctx.translate(x, y); ctx.rotate(m.roll);
    ctx.drawImage(this.textures.get(m.team.id), -r, -r, r * 2, r * 2);
    ctx.restore();
    // skleněný lesk (nerotuje)
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.0)');
    g.addColorStop(0.85, 'rgba(0,0,0,0.0)');
    g.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = this.followTeam === m.team.id ? 4 : 2.5; ctx.strokeStyle = this.followTeam === m.team.id ? '#ffb627' : 'rgba(255,255,255,0.85)'; ctx.stroke();

    // jmenovka
    if (this.cam.scale > 0.3) {
      const pos = this.race.standings().indexOf(m) + 1;
      const label = `${pos}. ${m.team.short || m.team.id}`;
      const fs = Math.max(14, 13 / this.cam.scale);
      ctx.font = `bold ${fs}px Segoe UI, sans-serif`;
      const w = ctx.measureText(label).width + 10;
      ctx.fillStyle = pos === 1 ? 'rgba(255,182,39,0.92)' : 'rgba(0,0,0,0.65)';
      ctx.fillRect(x - w / 2, y - r - fs - 8, w, fs + 5);
      ctx.fillStyle = pos === 1 ? '#111' : '#fff'; ctx.textAlign = 'center';
      ctx.fillText(label, x, y - r - 7);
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
