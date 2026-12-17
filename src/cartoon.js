// Kreslená grafika dílkových map: kolejnice jako kusy krajiny (hlína, skála, písek, led, dřevo) s travnatým lemem,
// sněhem a rampouchy, obloha s kopci v paralaxe, voda dole a stroje (výtah, tuba, katapult, semafor, dveře).
// Všechno závisí jen na poloze ve světě – dlaždice na sebe navazují a při překreslení se nic nehýbe.
const TAU = Math.PI * 2;
const hash = (x, y) => { let h = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// hladký šum 1D (hodnotový) – pro hrbolatý spodek hroudy
function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return hash(i, seed) * (1 - u) + hash(i + 1, seed) * u;
}

// ---------------------------------------------------------------- textury
const TEX = new Map();
function makeTex(kind) {
  const N = 256, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const P = {
    soil: { base: '#7b4a25', blobs: ['#8e5a2e', '#6a3d1d', '#94603a', '#5c341a'], peb: ['#b59a7e', '#8d7a68', '#d1b48f'], roots: '#4a2a12' },
    rock: { base: '#6f6c78', blobs: ['#7d7a87', '#5f5c68', '#888596', '#56535e'], peb: ['#9a97a5', '#4a4852', '#b3b0bd'], roots: '#45434c' },
    sand: { base: '#c99a52', blobs: ['#d6aa62', '#b8873f', '#e0b872', '#a97a36'], peb: ['#f0d49a', '#9a6e32', '#fff0c8'], roots: null },
    ice: { base: '#6fb8de', blobs: ['#86c8ea', '#5aa6d0', '#a3dcf5', '#4e98c4'], peb: ['#e8f8ff', '#bfe8fa', '#ffffff'], roots: null },
    wall: { base: '#4d4a57', blobs: ['#5a5765', '#423f4b', '#625f6e', '#3a3842'], peb: ['#76737f', '#34323b', '#8a8794'], roots: '#2e2c34' },
  }[kind] || null;
  g.fillStyle = P.base; g.fillRect(0, 0, N, N);
  let h = kind.length * 977;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  const wrap = (fn) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.save(); g.translate(dx, dy); fn(); g.restore(); } };
  for (let i = 0; i < 70; i++) {
    const x = rnd() * N, y = rnd() * N, r = 10 + rnd() * 34, col = P.blobs[Math.floor(rnd() * 4)];
    wrap(() => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col); gr.addColorStop(1, col + '00');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    });
  }
  if (P.roots) {
    g.strokeStyle = P.roots; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      let x = rnd() * N, y = rnd() * N, a = rnd() * TAU;
      g.lineWidth = 1 + rnd() * 1.6;
      wrap(() => { g.beginPath(); g.moveTo(x, y); let xx = x, yy = y, aa = a; for (let k = 0; k < 6; k++) { aa += (rnd() - 0.5) * 1.2; xx += Math.cos(aa) * 7; yy += Math.sin(aa) * 7; g.lineTo(xx, yy); } g.stroke(); });
    }
  }
  for (let i = 0; i < (kind === 'sand' ? 260 : 46); i++) {
    const x = rnd() * N, y = rnd() * N, r = kind === 'sand' ? 0.8 + rnd() * 1.4 : 2 + rnd() * 5.5, col = P.peb[Math.floor(rnd() * 3)], ang = rnd() * TAU;
    wrap(() => {
      g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * 0.72, ang, 0, TAU); g.fill();
      if (kind !== 'sand' && r > 3) {
        g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.25, ang, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r * 0.72, ang, 0, TAU); g.stroke();
      }
    });
  }
  if (kind === 'ice') {
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) { const x = rnd() * N, y = rnd() * N, l = 10 + rnd() * 30; wrap(() => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.6); g.stroke(); }); }
  }
  return c;
}
function pattern(ctx, kind) {
  if (!TEX.has(kind)) TEX.set(kind, makeTex(kind));
  return ctx.createPattern(TEX.get(kind), 'repeat');
}

// ---------------------------------------------------------------- materiály kolejí
const MAT = {
  grass: { tex: 'soil', depth: 30, lump: 16, edge: '#2b170a', cap: 'grass' },
  ramp: { tex: 'rock', depth: 24, lump: 12, edge: '#26242c', cap: 'moss' },
  sand: { tex: 'sand', depth: 26, lump: 12, edge: '#5a3d14', cap: 'sand' },
  ice: { tex: 'ice', depth: 22, lump: 10, edge: '#1d4f72', cap: 'snow' },
  wood: { tex: null, depth: 4, lump: 0, edge: '#3a220e', cap: 'wood' },
  wall: { tex: 'wall', depth: 10, lump: 8, edge: '#1c1b22', cap: null },
};
export const isCartoonRail = (rl) => !!rl.pc;
// rovné těleso (rošt, trychtýř cíle, stěny startu) jako kus krajiny
const AS_RAIL = { ramp: 'ramp', wall: 'wall', grid: 'wood', ice: 'ice', sand: 'sand' };
export function bodyAsRail(b) {
  if (b.len == null || !AS_RAIL[b.kind] || b.hide) return null;
  const c = Math.cos(b.angle), s = Math.sin(b.angle), h = b.len / 2, p = b.position;
  return { pts: [{ x: p.x - c * h, y: p.y - s * h }, { x: p.x + c * h, y: p.y + s * h }], t: b.th * 2, kind: AS_RAIL[b.kind], pc: true, over: 0.3 };
}

// vzorky podél polyline: bod, normála „nahoru" (pro svislé kusy do strany), vzdálenost
function samples(pts, step) {
  const out = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 0.5) continue;
    const tx = (b.x - a.x) / len, ty = (b.y - a.y) / len;
    let nx = ty, ny = -tx;
    if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx > 0)) { nx = -nx; ny = -ny; }
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const u = k / n;
      out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, nx, ny, tx, ty, s: acc + len * u });
    }
    acc += len;
  }
  // hladší normály ve zlomech
  for (let i = 1; i < out.length - 1; i++) {
    const p = out[i], q = out[i - 1], r = out[i + 1];
    let nx = q.nx + 2 * p.nx + r.nx, ny = q.ny + 2 * p.ny + r.ny; const l = Math.hypot(nx, ny) || 1;
    p.snx = nx / l; p.sny = ny / l;
  }
  for (const p of out) if (p.snx == null) { p.snx = p.nx; p.sny = p.ny; }
  return out;
}

// hrouda krajiny pod kolejnicí – vrch přesně na fyzikální ploše, spodek hrbolatý
export function drawTerrainRail(ctx, rail, opt = {}) {
  const M = MAT[rail.kind] || MAT.ramp, t = rail.t, half = t / 2;
  const S = samples(rail.pts, 8);
  if (S.length < 2) return;
  const top = S.map((p) => ({ x: p.x + p.snx * half, y: p.y + p.sny * half }));
  const bot = S.map((p) => {
    const ends = Math.min(1, Math.min(p.s, S[S.length - 1].s - p.s) / 26);
    const d = half + (M.depth + M.lump * (noise1((p.x + p.y * 0.37) / 34, 3) - 0.35)) * (0.35 + 0.65 * ends);
    return { x: p.x - p.snx * d, y: p.y - p.sny * d };
  });
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    for (const q of top) ctx.lineTo(q.x, q.y);
    const e = S[S.length - 1];
    ctx.quadraticCurveTo(e.x + e.tx * (half + 6), e.y + e.ty * (half + 6), bot[bot.length - 1].x, bot[bot.length - 1].y);
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
    const s0 = S[0];
    ctx.quadraticCurveTo(s0.x - s0.tx * (half + 6), s0.y - s0.ty * (half + 6), top[0].x, top[0].y);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // stín na pozadí
  if (!opt.noShadow) { ctx.save(); ctx.translate(7, 12); shape(); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fill(); ctx.restore(); }
  // výplň
  shape();
  if (M.tex) ctx.fillStyle = pattern(ctx, M.tex);
  else ctx.fillStyle = '#9a6a3a';
  ctx.fill();
  // stínování: tmavší spodek, světlejší vrch
  ctx.save(); shape(); ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 16;
  ctx.beginPath(); bot.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 10;
  ctx.beginPath(); top.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y + 6) : ctx.moveTo(q.x, q.y + 6))); ctx.stroke();
  if (M.cap === 'wood') {
    // prkna podél koleje: spáry a hřebíky
    ctx.strokeStyle = 'rgba(60,32,10,0.9)'; ctx.lineWidth = 2;
    let last = -99;
    for (const p of S) {
      if (p.s - last < 34) continue;
      last = p.s;
      ctx.beginPath(); ctx.moveTo(p.x + p.snx * half, p.y + p.sny * half); ctx.lineTo(p.x - p.snx * (half + 4), p.y - p.sny * (half + 4)); ctx.stroke();
      ctx.fillStyle = '#d9d2c4';
      for (const k of [0.45, -0.45]) { ctx.beginPath(); ctx.arc(p.x + p.tx * 8 + p.snx * half * k, p.y + p.ty * 8 + p.sny * half * k, 1.8, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,220,170,0.25)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); S.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
  }
  ctx.restore();
  // obrys
  shape(); ctx.strokeStyle = M.edge; ctx.lineWidth = 3; ctx.stroke();
  // lem nahoře
  if (M.cap) capEdge(ctx, S, top, bot, M.cap, half, rail.over ?? 0.6);
  ctx.restore();
}

function line(ctx, pts, dy = 0) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y + dy) : ctx.moveTo(q.x, q.y + dy))); }
function capEdge(ctx, S, top, bot, cap, half, over) {
  if (cap === 'grass') {
    // drn: tmavý spodek, světle zelený pás, převislé „krápníky" trávy a stébla nahoru
    ctx.strokeStyle = '#2f7a17'; ctx.lineWidth = 13; line(ctx, top, 4); ctx.stroke();
    ctx.fillStyle = '#2f7a17';
    for (let i = 0; i < S.length; i += 1) {
      const p = S[i], q = top[i], h = hash(p.x / 7, p.y / 7);
      if (h < 0.55) continue;
      const r = 3 + h * 5, d = 8 + h * 9;
      ctx.beginPath(); ctx.ellipse(q.x - p.snx * d, q.y - p.sny * d, r * 0.8, r, 0, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = '#4fae22'; ctx.lineWidth = 9; line(ctx, top, 1); ctx.stroke();
    ctx.strokeStyle = '#7fd63a'; ctx.lineWidth = 3.5; line(ctx, top, -2); ctx.stroke();
    // stébla
    ctx.lineCap = 'round';
    for (let i = 0; i < S.length; i++) {
      const p = S[i], q = top[i];
      for (let k = 0; k < 2; k++) {
        const h = hash(p.x / 4 + k * 13, p.y / 4 + 7);
        const len = 4 + h * h * 13, lean = (hash(p.x / 3, k + 3) - 0.5) * 6, x = q.x + (k ? 4 : 0) * p.tx, y = q.y + (k ? 4 : 0) * p.ty;
        ctx.strokeStyle = h > 0.7 ? '#a6ec5c' : '#62c22c'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.quadraticCurveTo(x + lean * 0.3, y - len * 0.6, x + lean, y - len); ctx.stroke();
      }
      const f = hash(p.x / 9 + 3, p.y / 9 - 4);
      if (f > 0.965) {
        const col = ['#ffffff', '#ffe14d', '#ff7fb0', '#8fd0ff'][Math.floor(hash(p.x, 9) * 4)];
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q.x, q.y - 9, 3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffcf33'; ctx.beginPath(); ctx.arc(q.x, q.y - 9, 1.2, 0, TAU); ctx.fill();
      }
    }
    vines(ctx, S, bot, over);
  } else if (cap === 'snow') {
    ctx.fillStyle = '#eef9ff';
    for (let i = 0; i < S.length; i++) {
      const p = S[i], q = top[i], h = hash(p.x / 6, p.y / 6 + 2);
      ctx.beginPath(); ctx.arc(q.x - p.snx * 1, q.y - p.sny * 1, 4.5 + h * 4.5, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; line(ctx, top, -1); ctx.stroke();
    ctx.strokeStyle = '#bfe6fa'; ctx.lineWidth = 2; line(ctx, top, 4); ctx.stroke();
    // rampouchy
    for (let i = 0; i < bot.length; i++) {
      const p = S[i], q = bot[i], h = hash(p.x / 8 + 5, p.y / 8);
      if (h < 0.62) continue;
      const len = 8 + (h - 0.62) * 70, w = 3 + (h - 0.62) * 9;
      const gr = ctx.createLinearGradient(q.x, q.y - 2, q.x, q.y + len);
      gr.addColorStop(0, '#d8f3ff'); gr.addColorStop(1, 'rgba(255,255,255,0.85)');
      ctx.fillStyle = gr; ctx.strokeStyle = 'rgba(40,110,160,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(q.x - w, q.y - 3); ctx.lineTo(q.x + w, q.y - 3); ctx.lineTo(q.x + 0.5, q.y + len); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (cap === 'sand') {
    ctx.strokeStyle = '#e8c27a'; ctx.lineWidth = 9; line(ctx, top, 2); ctx.stroke();
    ctx.strokeStyle = '#f9e2ad'; ctx.lineWidth = 3; line(ctx, top, -1); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,100,40,0.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < S.length; i += 3) {
      const p = S[i], q = top[i];
      if (hash(p.x / 11, 4) < 0.5) continue;
      ctx.beginPath(); ctx.arc(q.x - p.snx * 6, q.y - p.sny * 6, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  } else if (cap === 'moss') {
    ctx.strokeStyle = '#8b8896'; ctx.lineWidth = 5; line(ctx, top, 1); ctx.stroke();
    ctx.strokeStyle = '#b5b2bf'; ctx.lineWidth = 2; line(ctx, top, -1); ctx.stroke();
    for (let i = 0; i < S.length; i++) {
      const p = S[i], q = top[i], h = hash(p.x / 10, p.y / 10 + 9);
      if (h > 0.18 + over * 0.45) continue;
      ctx.fillStyle = h < 0.1 ? '#7fcf3a' : '#4f9a24';
      ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 6 + h * 10, 4, Math.atan2(p.ty, p.tx), 0, TAU); ctx.fill();
    }
    vines(ctx, S, bot, over);
  }
}
// visící liány s lístky (hustota podle zarostlosti mapy)
function vines(ctx, S, bot, over) {
  if (over <= 0.05) return;
  ctx.lineCap = 'round';
  for (let i = 0; i < bot.length; i += 2) {
    const p = S[i], q = bot[i], h = hash(p.x / 13 + 1, p.y / 13 - 3);
    if (h < 1 - over * 0.09) continue;
    const len = 20 + hash(p.x, 31) * (30 + over * 70);
    ctx.strokeStyle = '#2f7a17'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(q.x, q.y - 4);
    for (let y = 0; y <= len; y += 6) ctx.lineTo(q.x + Math.sin(y * 0.15 + p.x) * 3, q.y + y);
    ctx.stroke();
    for (let y = 10; y < len; y += 11) {
      const s = (y / 11) % 2 ? 1 : -1;
      ctx.fillStyle = y % 22 < 11 ? '#5cbf2a' : '#3f9a1e';
      ctx.beginPath(); ctx.ellipse(q.x + Math.sin(y * 0.15 + p.x) * 3 + s * 5, q.y + y, 5, 2.6, s * 0.6, 0, TAU); ctx.fill();
    }
  }
}

// spoj kusů: travnatý keřík
export function drawBush(ctx, j) {
  const o = j.over ?? 0.6, R = 13 + o * 8;
  ctx.save();
  const blobs = [];
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI - Math.PI, h = hash(j.x + k * 17, j.y - k * 5);
    blobs.push({ x: j.x + Math.cos(a) * R * 0.75, y: j.y - 4 + Math.sin(a) * R * 0.55, r: R * (0.45 + h * 0.3) });
  }
  blobs.push({ x: j.x, y: j.y - R * 0.35, r: R * 0.6 });
  ctx.fillStyle = '#1f5a10';
  for (const b of blobs) { ctx.beginPath(); ctx.arc(b.x + 1.5, b.y + 2, b.r + 2.5, 0, TAU); ctx.fill(); }
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, 1, b.x, b.y, b.r);
    g.addColorStop(0, '#9be658'); g.addColorStop(1, '#3c9a1c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
  }
  if (hash(j.x, j.y) > 0.4) {
    const col = ['#ffffff', '#ffe14d', '#ff7fb0'][Math.floor(hash(j.y, j.x) * 3)];
    for (let k = 0; k < 3; k++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(j.x - R * 0.5 + k * R * 0.5, j.y - R * 0.55 + (k % 2) * 5, 2.6, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- obloha, kopce, mraky, voda
const SKY = {
  def: { sky: ['#2c6fd1', '#79b8ee', '#f6d9a8'], hills: ['#9cc4e0', '#6f9fc4', '#3d6f99'], cloud: '#ffffff' },
  forest: { sky: ['#2f7fc4', '#8fd0e8', '#e8f2c8'], hills: ['#9fd1a4', '#5fa36a', '#2f6e3c'], cloud: '#ffffff' },
  jungle: { sky: ['#1f8a9c', '#7fd6c8', '#f2f0b4'], hills: ['#8fd19a', '#3f9a54', '#1f5a2e'], cloud: '#f2fff4' },
  ice: { sky: ['#5a8fd6', '#bfe2fa', '#ffffff'], hills: ['#d8ecfa', '#a9cdea', '#6f9cc6'], cloud: '#ffffff' },
  volcano: { sky: ['#2a0f1f', '#8a2a2a', '#ff9a4a'], hills: ['#7a3a3a', '#4a1f22', '#2a0f12'], cloud: '#a86a6a' },
  desert: { sky: ['#3f86d8', '#9fd0f0', '#ffe2a8'], hills: ['#f0c88a', '#d49a58', '#a8703a'], cloud: '#ffffff' },
  egypt: { sky: ['#3a7ad0', '#a8d4f0', '#ffd99a'], hills: ['#ecc07a', '#c8904a', '#8a5a2a'], cloud: '#fff8ec' },
  space: { sky: ['#05040f', '#1a1440', '#4a2a6a'], hills: ['#3a2f6a', '#241d4a', '#120e2a'], cloud: '#8a7ac8' },
  ocean: { sky: ['#1f6fb8', '#6fc4e8', '#d8f6ff'], hills: ['#8fd4e8', '#4f9fc4', '#226a99'], cloud: '#ffffff' },
  water: { sky: ['#1f6fb8', '#6fc4e8', '#d8f6ff'], hills: ['#8fd4e8', '#4f9fc4', '#226a99'], cloud: '#ffffff' },
  mine: { sky: ['#1a1410', '#3a2a1c', '#6a4a2a'], hills: ['#5a4430', '#3a2c1e', '#22190f'], cloud: '#7a6a5a' },
  japan: { sky: ['#5a7fd0', '#f0b8d0', '#fff0e0'], hills: ['#d8a8c8', '#9a7aa8', '#5a4a78'], cloud: '#ffffff' },
  rome: { sky: ['#3a7ad0', '#a8d4f0', '#fff0d0'], hills: ['#d8c8a0', '#a89a70', '#6a6a48'], cloud: '#ffffff' },
  castle: { sky: ['#2a3a6a', '#7a8ab8', '#e8c8a0'], hills: ['#7a8aa0', '#4a5a72', '#2a3448'], cloud: '#e8e8f0' },
};
export function skyOf(theme) { return SKY[theme?.ambient] || SKY[theme?.id] || SKY.def; }
// kreslí se v souřadnicích obrazovky (W×H), kamera (cx, cy) dává paralaxu
export function drawSky(ctx, W, H, cx, cy, theme, time = 0) {
  const P = skyOf(theme);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky[0]); g.addColorStop(0.6, P.sky[1]); g.addColorStop(1, P.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // slunce
  const sx = W * 0.78, sy = H * 0.22;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.35);
  sg.addColorStop(0, 'rgba(255,250,220,0.55)'); sg.addColorStop(1, 'rgba(255,250,220,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  if ((theme?.ambient || theme?.id) === 'space') {
    for (let i = 0; i < 160; i++) {
      const x = ((hash(i, 1) * W * 3 - cx * 0.05) % W + W) % W, y = ((hash(i, 2) * H * 3 - cy * 0.05) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + hash(i, 3) * 0.7})`; ctx.fillRect(x, y, 2, 2);
    }
  }
  // mraky
  for (let i = 0; i < 9; i++) {
    const f = 0.04 + hash(i, 7) * 0.08, w = 90 + hash(i, 8) * 160;
    const x = (((hash(i, 9) * (W + 400) - cx * f + time * (6 + i)) % (W + 400)) + W + 400) % (W + 400) - 200;
    const y = H * (0.08 + hash(i, 10) * 0.45) - ((cy * f * 0.3) % (H * 0.2));
    ctx.fillStyle = P.cloud; ctx.globalAlpha = 0.75;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + (k - 2) * w * 0.2, y - Math.sin(k * 1.2) * w * 0.1, w * (0.16 + 0.06 * (k % 2)), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // kopce ve třech vrstvách
  [0.08, 0.16, 0.3].forEach((f, li) => {
    const base = H * (0.62 + li * 0.11) - Math.max(-H * 0.25, Math.min(H * 0.25, cy * f * 0.05));
    ctx.fillStyle = P.hills[li];
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 20; x += 20) {
      const wx = x + cx * f;
      const y = base - (Math.sin(wx * 0.004 + li) * 0.5 + 0.5) * H * 0.09 - (Math.sin(wx * 0.011 + li * 2) * 0.5 + 0.5) * H * 0.04 - noise1(wx / 60, li) * H * 0.03;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  });
}
// hladina vody: pod nejnižším místem trati
export function waterLevel(tr) {
  let y = tr.bottom;
  for (const s of tr.sections) y = Math.max(y, s.wy ? s.wy[1] : s.y1);
  return y + 140;
}
// voda na dně světa (ve světových souřadnicích)
export function drawWaterLine(ctx, x0, x1, y, time, theme) {
  const P = skyOf(theme);
  const g = ctx.createLinearGradient(0, y - 20, 0, y + 400);
  g.addColorStop(0, 'rgba(70,150,220,0.85)'); g.addColorStop(1, 'rgba(10,40,90,0.95)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0, y + 600);
  for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + time * 2) * 7 + Math.sin(x * 0.051 - time * 1.3) * 4);
  ctx.lineTo(x1, y + 600); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 16) { const yy = y + Math.sin(x * 0.02 + time * 2) * 7 + Math.sin(x * 0.051 - time * 1.3) * 4; if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
  ctx.stroke();
  void P;
}

// ---------------------------------------------------------------- stroje a tělesa dílů
const CART_KINDS = new Set(['liftcab', 'semabar', 'pdoor', 'pblock']);
export const isCartoonBody = (b) => CART_KINDS.has(b.kind);
function bodyPath(ctx, b) {
  const v = b.vertices;
  ctx.beginPath(); ctx.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
  ctx.closePath();
}
export function drawCartoonBody(ctx, b) {
  ctx.save();
  ctx.lineJoin = 'round';
  if (b.kind === 'liftcab') {
    bodyPath(ctx, b);
    const g = ctx.createLinearGradient(0, b.bounds.min.y, 0, b.bounds.max.y);
    g.addColorStop(0, '#d8dde8'); g.addColorStop(1, '#6a7388');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#ffcc1a';
    for (let x = b.bounds.min.x - 20; x < b.bounds.max.x + 20; x += 18) { ctx.beginPath(); ctx.moveTo(x, b.bounds.max.y + 4); ctx.lineTo(x + 9, b.bounds.max.y + 4); ctx.lineTo(x + 19, b.bounds.max.y - 8); ctx.lineTo(x + 10, b.bounds.max.y - 8); ctx.fill(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = '#1e2433'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (b.kind === 'semabar') {
    bodyPath(ctx, b);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#e8262e';
    for (let y = b.bounds.min.y - 20; y < b.bounds.max.y + 20; y += 20) ctx.fillRect(b.bounds.min.x - 2, y, b.bounds.max.x - b.bounds.min.x + 4, 10);
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = '#3a0a0a'; ctx.lineWidth = 2; ctx.stroke();
  } else if (b.kind === 'pdoor') {
    bodyPath(ctx, b);
    ctx.fillStyle = '#a5672f'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    const d = b.door, a = b.angle, c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = '#5a3412'; ctx.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { const u = (k / 4) * d.h; ctx.beginPath(); ctx.moveTo(d.hx - s * u - c * 10, d.hy + c * u - s * 10); ctx.lineTo(d.hx - s * u + c * 10, d.hy + c * u + s * 10); ctx.stroke(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = '#3a1f08'; ctx.lineWidth = 2.5; ctx.stroke();
  } else if (b.kind === 'pblock') {
    bodyPath(ctx, b);
    ctx.fillStyle = pattern(ctx, 'rock'); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3;
    ctx.save(); bodyPath(ctx, b); ctx.clip(); ctx.translate(0, 3); bodyPath(ctx, b); ctx.stroke(); ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = '#26242c'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

// stroje: layer 'back' (za kuličkami) / 'front' (před nimi)
export function drawMachines(ctx, tr, time, layer, view = null) {
  const vis = (x0, y0, x1, y1) => !view || (x1 > view.x0 - 100 && x0 < view.x1 + 100 && y1 > view.y0 - 100 && y0 < view.y1 + 100);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const L of tr.lifts || []) {
    const s = L.st, d = s.d, xa = s.xc - s.W / 2 - 14, xb = s.xc + s.W / 2 + 14;
    if (!vis(xa, s.yCeil, xb, s.yFloor)) continue;
    const cab = L.cab.position;
    if (layer === 'back') {
      // šachta: tmavé pozadí s nýty a vodicí lišty
      const g = ctx.createLinearGradient(xa, 0, xb, 0);
      g.addColorStop(0, 'rgba(20,28,44,0.85)'); g.addColorStop(0.5, 'rgba(40,52,76,0.75)'); g.addColorStop(1, 'rgba(20,28,44,0.85)');
      ctx.fillStyle = g; ctx.fillRect(xa, s.yCeil, xb - xa, s.yFloor - s.yCeil);
      ctx.strokeStyle = 'rgba(160,180,210,0.35)'; ctx.lineWidth = 3;
      for (const x of [s.xc - s.W / 2 + 10, s.xc + s.W / 2 - 10]) { ctx.beginPath(); ctx.moveTo(x, s.yCeil); ctx.lineTo(x, s.yFloor); ctx.stroke(); }
      ctx.fillStyle = 'rgba(200,215,235,0.35)';
      for (let y = s.yCeil + 30; y < s.yFloor; y += 60) for (const x of [xa + 6, xb - 6]) { ctx.beginPath(); ctx.arc(x, y, 2.5, 0, TAU); ctx.fill(); }
      // kladka a lana
      const py = s.yCeil + 26;
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
      for (const k of [-0.32, 0.32]) { ctx.beginPath(); ctx.moveTo(s.xc + k * s.W, py); ctx.lineTo(s.xc + k * s.W, cab.y - 6 - Math.sin(Math.atan(s.sl)) * k * s.W * d); ctx.stroke(); }
      const ang = (s.off / 22) * d;
      ctx.fillStyle = '#c9ced9'; ctx.strokeStyle = '#2a2f3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.xc, py, 22, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#59606f'; ctx.lineWidth = 3;
      for (let k = 0; k < 3; k++) { const a = ang + (k * TAU) / 3; ctx.beginPath(); ctx.moveTo(s.xc, py); ctx.lineTo(s.xc + Math.cos(a) * 18, py + Math.sin(a) * 18); ctx.stroke(); }
      ctx.fillStyle = '#ffb627'; ctx.beginPath(); ctx.arc(s.xc, py, 6, 0, TAU); ctx.fill();
    } else {
      // klec kabiny (průhledná) a šipka
      const top = cab.y - 78;
      ctx.strokeStyle = 'rgba(230,236,248,0.65)'; ctx.lineWidth = 3;
      ctx.strokeRect(s.xc - s.W / 2 + 4, top, s.W - 8, 70);
      ctx.strokeStyle = 'rgba(230,236,248,0.3)'; ctx.lineWidth = 1.5;
      for (let x = s.xc - s.W / 2 + 22; x < s.xc + s.W / 2 - 10; x += 22) { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + 70); ctx.stroke(); }
      const moving = s.s === 'up' || s.s === 'down';
      ctx.fillStyle = moving ? '#ffcf33' : s.s === 'load' ? '#5fe08a' : '#ff9a3a';
      ctx.beginPath(); ctx.arc(s.xc, top - 10, 7, 0, TAU); ctx.fill();
      ctx.font = 'bold 14px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.fillText(s.s === 'up' ? '▲' : s.s === 'down' ? '▼' : '', s.xc, top - 22);
    }
  }
  for (const T of tr.ptubes || []) {
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    for (const p of T.pts) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); e = Math.max(e, p.y); }
    if (!vis(a - 40, c - 40, b + 40, e + 40)) continue;
    if (layer === 'back') {
      ctx.strokeStyle = 'rgba(20,50,80,0.55)'; ctx.lineWidth = 78; line(ctx, T.pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,200,255,0.18)'; ctx.lineWidth = 60; line(ctx, T.pts); ctx.stroke();
      // proudění: šipky po ose
      ctx.fillStyle = 'rgba(190,240,255,0.55)';
      const step = 70, ph = (time * T.spd * 60) % step;
      for (let s = ph; s < T.len; s += step) {
        let i = 1; while (i < T.cum.length - 1 && T.cum[i] < s) i++;
        const p0 = T.pts[i - 1], p1 = T.pts[i], u = (s - T.cum[i - 1]) / ((T.cum[i] - T.cum[i - 1]) || 1);
        const x = p0.x + (p1.x - p0.x) * u, y = p0.y + (p1.y - p0.y) * u, an = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(an);
        ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -8); ctx.lineTo(-2, 0); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = 'rgba(200,235,255,0.5)'; ctx.lineWidth = 84; line(ctx, T.pts); ctx.globalAlpha = 0.18; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(30,70,110,0.9)'; ctx.lineWidth = 4;
      for (const sg of [-1, 1]) { line(ctx, offsetPts(T.pts, sg * 40)); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
      line(ctx, offsetPts(T.pts, -30)); ctx.stroke();
      // obruče
      ctx.strokeStyle = 'rgba(255,200,60,0.9)'; ctx.lineWidth = 6;
      for (const k of [0, T.pts.length - 1]) {
        const p = T.pts[k], q = T.pts[k ? k - 1 : 1], l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l;
        ctx.beginPath(); ctx.moveTo(p.x + nx * 44, p.y + ny * 44); ctx.lineTo(p.x - nx * 44, p.y - ny * 44); ctx.stroke();
      }
    }
  }
  for (const L of tr.launchers || []) {
    if (!vis(L.x - 60, L.y - 40, L.x + 60, L.y + 60)) continue;
    if (layer !== 'front') continue;
    const k = Math.max(0, 1 - (time - L.fireT) / 0.35), comp = time - L.fireT < 0.08 ? -1 : k;
    const by = L.y + 29 - 9, pad = by - 12 - comp * 10;
    // pružina pod deskou
    ctx.strokeStyle = '#d9dde6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(L.x - 18, by + 8);
    for (let i = 0; i <= 6; i++) ctx.lineTo(L.x + (i % 2 ? 18 : -18), by + 6 - ((by + 6 - pad) * i) / 6);
    ctx.stroke();
    ctx.fillStyle = '#e8262e'; ctx.strokeStyle = '#3a0a0a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(L.x - 34, pad - 7, 68, 10, 4) : ctx.rect(L.x - 34, pad - 7, 68, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcf33'; ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('⤴', L.x + L.d * 4, pad - 14);
  }
  if (layer === 'front') {
    for (const S of tr.semas || []) {
      if (!vis(S.x - 30, S.y - 150, S.x + 30, S.y)) continue;
      const st = S.st, moving = st.cur > -st.up + 1 && st.cur < -1;
      const red = st.want > 0.5 && !moving, green = st.want < 0.5 && !moving;
      const x = S.x, y0 = S.y - 128;
      ctx.fillStyle = '#3a3f4a'; ctx.fillRect(x - 3, y0 + 60, 6, S.y - y0 - 60);
      ctx.fillStyle = '#1d2129'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 13, y0, 26, 64, 7) : ctx.rect(x - 13, y0, 26, 64); ctx.fill(); ctx.stroke();
      const lamp = (yy, on, col) => {
        ctx.fillStyle = on ? col : '#3a3a3a'; ctx.beginPath(); ctx.arc(x, yy, 7, 0, TAU); ctx.fill();
        if (on) { const g = ctx.createRadialGradient(x, yy, 0, x, yy, 22); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, 22, 0, TAU); ctx.fill(); }
      };
      lamp(y0 + 12, red, '#ff3030'); lamp(y0 + 32, moving, '#ffb020'); lamp(y0 + 52, green, '#40e060');
    }
  }
  ctx.restore();
}
function offsetPts(pts, dist) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(c.x - a.x, c.y - a.y) || 1;
    return { x: p.x - ((c.y - a.y) / l) * dist, y: p.y + ((c.x - a.x) / l) * dist };
  });
}
