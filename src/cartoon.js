// Kreslená grafika dílkových map (styl plošinovky): hroudy hlíny z oblých kamenů s tlustým zvlněným travnatým lemem
// a tmavým obrysem, sníh s rampouchy, písek, skála, dřevěné mosty; obloha s mraky, modré hory a jehličnatý les v paralaxe,
// stromy, keře a kytky na trati, cedule START a CÍL, stroje (páternoster, tuba, katapult, semafor, dveře, šipky).
// Všechno závisí jen na poloze ve světě – dlaždice na sebe navazují a při překreslení se nic nehýbe.
const TAU = Math.PI * 2;
const hash = (x, y) => { let h = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const OUT = '#2a1a0c'; // hlavní tmavý obrys

// ---------------------------------------------------------------- textury: oblé kameny v maltě
const TEX = new Map();
const PAL = {
  soil: { base: '#7a3f18', st: ['#c27838', '#b56c30', '#cc8443', '#bb7334'], edge: '#5e2f10' },
  rock: { base: '#555a68', st: ['#9ea4b2', '#9298a7', '#aab0bd', '#8d93a2'], edge: '#40434f' },
  sand: { base: '#a87b38', st: ['#e4bb6c', '#d9ae5f', '#edc77e', '#d4a758'], edge: '#8c6427' },
  ice: { base: '#4f8fbd', st: ['#acdcf4', '#9dd2ee', '#bfe6f9', '#94cbea'], edge: '#3f78a3' },
  wall: { base: '#353845', st: ['#6c7180', '#636877', '#777c8b', '#5d6271'], edge: '#2a2c37' },
  mud: { base: '#2e1a0b', st: ['#5a3a1e', '#4f3219', '#654324', '#553620'], edge: '#24140a' },
  metal: { base: '#3c4150', st: ['#8d95a6', '#838b9c', '#99a1b1', '#7d8596'], edge: '#2c303b' },
};
function makeTex(kind) {
  const N = 240, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d'), P = PAL[kind];
  g.fillStyle = P.base; g.fillRect(0, 0, N, N);
  let h = kind.length * 7919 + 17;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  const rows = 8, rh = N / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 6, cw = N / cols, sh = (r % 2) * cw / 2;
    for (let k = 0; k < cols; k++) {
      const w = cw - 5 - rnd() * 6, hh = rh - 5 - rnd() * 5;
      const x = k * cw + sh + (cw - w) / 2 + (rnd() - 0.5) * 4, y = r * rh + (rh - hh) / 2 + (rnd() - 0.5) * 3;
      const col = P.st[Math.floor(rnd() * 4)];
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
        g.beginPath(); g.roundRect(x + dx, y + dy, w, hh, Math.min(w, hh) * 0.42);
        g.fillStyle = col; g.fill();
        g.lineWidth = 2.5; g.strokeStyle = P.edge; g.stroke();
        g.beginPath(); g.roundRect(x + dx + 4, y + dy + 3, w * 0.45, 4, 2); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill();
      }
    }
  }
  return c;
}
export function pattern(ctx, kind) {
  if (!TEX.has(kind)) TEX.set(kind, makeTex(kind));
  return ctx.createPattern(TEX.get(kind), 'repeat');
}

// ---------------------------------------------------------------- materiály kolejí
const MAT = {
  grass: { tex: 'soil', depth: 58, edge: '#3a1d08', cap: 'grass' },
  ramp: { tex: 'rock', depth: 44, edge: '#2c2e38', cap: 'stone' },
  sand: { tex: 'sand', depth: 46, edge: '#5a3d14', cap: 'sand' },
  ice: { tex: 'ice', depth: 34, edge: '#1d4f72', cap: 'snow' },
  wood: { tex: null, depth: 6, edge: '#3a1d08', cap: 'wood' },
  wall: { tex: 'wall', depth: 10, edge: '#1c1d25', cap: null },
  mud: { tex: 'mud', depth: 44, edge: '#1e1006', cap: 'mud' },
  boost: { tex: 'metal', depth: 24, edge: '#22252e', cap: 'boost' },
};
const CAP = {
  grass: { fill: '#72c52c', hi: '#b2ea5c', line: '#2c5e12', h: 15, lobe: 7 },
  snow: { fill: '#f3fbff', hi: '#ffffff', line: '#6e9fc0', h: 13, lobe: 6 },
  sand: { fill: '#efcd82', hi: '#fff0c4', line: '#a27530', h: 9, lobe: 4 },
  stone: { fill: '#b8bcc8', hi: '#e2e5ee', line: '#4f5362', h: 7, lobe: 3 },
  mud: { fill: '#6b4423', hi: '#9a6a3c', line: '#2a170a', h: 12, lobe: 6 },
  boost: { fill: '#3a3f4c', hi: '#6c7384', line: '#15171d', h: 9, lobe: 0 },
};
export const isCartoonRail = (rl) => !!rl.pc;
// rovné těleso (rošt, trychtýř cíle, stěny startu, dno výtahu) jako kus krajiny
const AS_RAIL = { ramp: 'ramp', wall: 'wall', grid: 'wood', ice: 'ice', sand: 'sand', liftfloor: 'ramp' };
export function bodyAsRail(b) {
  if (b.len == null || !AS_RAIL[b.kind] || b.hide) return null;
  const c = Math.cos(b.angle), s = Math.sin(b.angle), h = b.len / 2, p = b.position;
  return { pts: [{ x: p.x - c * h, y: p.y - s * h }, { x: p.x + c * h, y: p.y + s * h }], t: b.th * 2, kind: AS_RAIL[b.kind], pc: true, over: 0.3, noProps: true };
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
    for (let k = out.length ? 1 : 0; k <= n; k++) {
      const u = k / n;
      out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, nx, ny, tx, ty, s: acc + len * u });
    }
    acc += len;
  }
  for (let i = 0; i < out.length; i++) {
    const q = out[Math.max(0, i - 1)], p = out[i], r = out[Math.min(out.length - 1, i + 1)];
    const nx = q.nx + 2 * p.nx + r.nx, ny = q.ny + 2 * p.ny + r.ny, l = Math.hypot(nx, ny) || 1;
    p.snx = nx / l; p.sny = ny / l;
  }
  return out;
}
const off = (p, d) => ({ x: p.x + p.snx * d, y: p.y + p.sny * d });
function path(ctx, pts) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); }

// hrouda krajiny pod kolejnicí – vrch přesně na fyzikální ploše, spodek oblý
export function drawTerrainRail(ctx, rail, opt = {}) {
  const M = MAT[rail.kind] || MAT.ramp, half = rail.t / 2;
  const S = samples(rail.pts, 6);
  if (S.length < 2) return;
  const L = S[S.length - 1].s, seed = hash(S[0].x, S[0].y) * 9;
  const top = S.map((p) => off(p, half));
  const bot = S.map((p) => {
    const e = Math.min(1, Math.min(p.s, L - p.s) / 46);
    const d = half + M.depth * (0.86 + 0.14 * Math.sin(p.s / 70 + seed)) * Math.sqrt(e) * (0.55 + 0.45 * Math.min(1, L / 160));
    return off(p, -Math.max(half, d));
  });
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    for (const q of top) ctx.lineTo(q.x, q.y);
    const e = S[S.length - 1];
    ctx.quadraticCurveTo(e.x + e.tx * (half + 8), e.y + e.ty * (half + 8), bot[bot.length - 1].x, bot[bot.length - 1].y);
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
    const s0 = S[0];
    ctx.quadraticCurveTo(s0.x - s0.tx * (half + 8), s0.y - s0.ty * (half + 8), top[0].x, top[0].y);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!opt.noShadow) { ctx.save(); ctx.translate(6, 9); shape(); ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.fill(); ctx.restore(); }
  shape();
  ctx.fillStyle = M.tex ? pattern(ctx, M.tex) : '#b9773a';
  ctx.fill();
  // stínování: tmavší spodek
  ctx.save(); shape(); ctx.clip();
  ctx.strokeStyle = 'rgba(30,10,0,0.28)'; ctx.lineWidth = 14; path(ctx, bot); ctx.stroke();
  if (M.cap === 'wood') {
    let last = -99;
    ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2.5;
    for (const p of S) {
      if (p.s - last < 30) continue;
      last = p.s;
      const a = off(p, half + 2), b = off(p, -half - 8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = '#e6dccb';
      for (const k of [0.45, -0.45]) { const q = off(p, half * k); ctx.beginPath(); ctx.arc(q.x + p.tx * 7, q.y + p.ty * 7, 1.8, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,220,170,0.4)'; ctx.lineWidth = 2; path(ctx, S.map((p) => off(p, half - 3))); ctx.stroke();
  }
  ctx.restore();
  // předměty na trávě (stromy, keře, kytky) – za lemem, aby „rostly" z trávy
  if (M.cap === 'grass' && !rail.noProps && !opt.noProps) props(ctx, S, top, L);
  shape(); ctx.strokeStyle = M.edge; ctx.lineWidth = 4; ctx.stroke();
  if (CAP[M.cap]) cap(ctx, S, top, CAP[M.cap], M.cap);
  if (M.cap === 'snow') icicles(ctx, S, bot);
  if (M.cap === 'mud') mudBubbles(ctx, S, top);
  if (M.cap === 'boost') chevrons(ctx, S, top, rail.dir || 1);
  if ((M.cap === 'grass' || M.cap === 'stone') && (rail.over ?? 0.6) > 0.05) vines(ctx, S, bot, rail.over ?? 0.6);
  ctx.restore();
}

// zvlněný lem (tráva / sníh / písek / skála): pás přes horní hranu, dole oblé laloky, tmavý obrys
function cap(ctx, S, top, C, kind) {
  const upper = S.map((p, i) => ({ x: top[i].x + p.snx * 3, y: top[i].y + p.sny * 3 }));
  const lower = S.map((p, i) => {
    const u = ((p.s % 22) + 22) % 22 / 22, lobe = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    const d = C.h + C.lobe * lobe * (0.7 + 0.3 * hash(Math.floor(p.s / 22), 5));
    return { x: top[i].x - p.snx * d, y: top[i].y - p.sny * d };
  });
  ctx.beginPath();
  upper.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(lower[i].x, lower[i].y);
  ctx.closePath();
  ctx.fillStyle = C.fill; ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = C.hi; ctx.lineWidth = 3; path(ctx, S.map((p, i) => ({ x: top[i].x - p.snx * 1.5, y: top[i].y - p.sny * 1.5 }))); ctx.stroke();
  if (kind === 'grass') {
    // trsy trávy nad hranou
    for (const p of S) {
      const h = hash(p.x / 6, p.y / 6 + 3);
      if (h < 0.86) continue;
      const q = off(p, 0), b = { x: q.x + p.snx * 2, y: q.y + p.sny * 2 }, sz = 5 + (h - 0.86) * 40;
      ctx.beginPath();
      ctx.moveTo(b.x - 6, b.y); ctx.lineTo(b.x - 4, b.y - sz * 0.8); ctx.lineTo(b.x - 1, b.y - 2); ctx.lineTo(b.x + 1, b.y - sz); ctx.lineTo(b.x + 3, b.y - 2); ctx.lineTo(b.x + 6, b.y - sz * 0.7); ctx.lineTo(b.x + 7, b.y);
      ctx.fillStyle = '#86d63a'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.8; ctx.stroke();
    }
  }
}
function mudBubbles(ctx, S, top) {
  for (let i = 0; i < S.length; i++) {
    const p = S[i], h = hash(p.x / 7 + 2, p.y / 7);
    if (h < 0.8) continue;
    const q = top[i], r = 2.5 + (h - 0.8) * 25, x = q.x - p.snx * 6, y = q.y - p.sny * 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#7d5230'; ctx.fill(); ctx.strokeStyle = '#2a170a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); ctx.fillStyle = 'rgba(255,230,190,0.5)'; ctx.fill();
  }
}
// šipky zrychlovače (směr od začátku kolejnice ke konci)
function chevrons(ctx, S, top, dir) {
  let last = -99;
  for (let i = 0; i < S.length; i++) {
    const p = S[i];
    if (p.s - last < 34 || p.s < 14 || p.s > S[S.length - 1].s - 14) continue;
    last = p.s;
    const q = top[i], cx = q.x - p.snx * 4.5, cy = q.y - p.sny * 4.5, tx = p.tx * dir, ty = p.ty * dir, nx = p.snx, ny = p.sny;
    ctx.beginPath();
    ctx.moveTo(cx - tx * 7 + nx * 4, cy - ty * 7 + ny * 4); ctx.lineTo(cx + tx * 3, cy + ty * 3); ctx.lineTo(cx - tx * 7 - nx * 4, cy - ty * 7 - ny * 4);
    ctx.lineTo(cx - tx * 2 - nx * 4, cy - ty * 2 - ny * 4); ctx.lineTo(cx + tx * 8, cy + ty * 8); ctx.lineTo(cx - tx * 2 + nx * 4, cy - ty * 2 + ny * 4); ctx.closePath();
    ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = '#6a4a00'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
function icicles(ctx, S, bot) {
  for (let i = 0; i < bot.length; i++) {
    const p = S[i], q = bot[i], h = hash(p.x / 9 + 5, p.y / 9);
    if (h < 0.7) continue;
    const len = 10 + (h - 0.7) * 70, w = 4 + (h - 0.7) * 10;
    ctx.beginPath(); ctx.moveTo(q.x - w, q.y - 3); ctx.lineTo(q.x + w, q.y - 3); ctx.lineTo(q.x + 0.5, q.y + len); ctx.closePath();
    ctx.fillStyle = '#dff4ff'; ctx.fill(); ctx.strokeStyle = '#4f86ad'; ctx.lineWidth = 2; ctx.stroke();
  }
}
function vines(ctx, S, bot, over) {
  ctx.lineCap = 'round';
  for (let i = 0; i < bot.length; i += 3) {
    const p = S[i], q = bot[i], h = hash(p.x / 13 + 1, p.y / 13 - 3);
    if (h < 1 - over * 0.07) continue;
    const len = 24 + hash(p.x, 31) * (30 + over * 60);
    const pts = [];
    for (let y = 0; y <= len; y += 6) pts.push({ x: q.x + Math.sin(y * 0.15 + p.x) * 3, y: q.y - 4 + y });
    ctx.strokeStyle = '#1f4a0c'; ctx.lineWidth = 5; path(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#4fa622'; ctx.lineWidth = 2.5; path(ctx, pts); ctx.stroke();
    for (let k = 2; k < pts.length; k += 2) {
      const s = k % 4 ? 1 : -1, c = pts[k];
      ctx.beginPath(); ctx.ellipse(c.x + s * 6, c.y, 6, 3.2, s * 0.6, 0, TAU);
      ctx.fillStyle = '#6cc22c'; ctx.fill(); ctx.strokeStyle = '#1f4a0c'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- stromy, keře, kytky, kameny
export function outlined(ctx, fn, fill, line = OUT, w = 3) { fn(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = w; ctx.stroke(); }
export function drawTree(ctx, x, y, s = 1) {
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 6 * s, y + 2); ctx.lineTo(x - 4 * s, y - 34 * s); ctx.lineTo(x + 4 * s, y - 34 * s); ctx.lineTo(x + 6 * s, y + 2); ctx.closePath(); }, '#8a4f22');
  const blobs = [[0, -62, 24], [-17, -48, 17], [17, -48, 17], [-9, -76, 15], [11, -74, 15]];
  ctx.fillStyle = OUT;
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s + 3, 0, TAU); ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fillStyle = '#4fae24'; ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s - r * s * 0.25, y + dy * s - r * s * 0.3, r * s * 0.55, 0, TAU); ctx.fillStyle = '#7fd33c'; ctx.fill(); }
}
export function drawShrub(ctx, x, y, s = 1) {
  const blobs = [[-14, -9, 11], [0, -14, 14], [14, -9, 11]];
  ctx.fillStyle = OUT;
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s + 3, 0, TAU); ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fillStyle = '#4fae24'; ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s - 3, y + dy * s - 4, r * s * 0.5, 0, TAU); ctx.fillStyle = '#86d84a'; ctx.fill(); }
}
export function flowers(ctx, x, y, h) {
  for (let k = 0; k < 3; k++) {
    const fx = x + (k - 1) * 9, fy = y - 9 - (k % 2) * 5;
    ctx.strokeStyle = '#2c6e12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, y); ctx.lineTo(fx, fy); ctx.stroke();
    const col = ['#ffffff', '#ff4a4a', '#ffd23a'][Math.floor(hash(x + k, h * 10) * 3)];
    for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(fx + Math.cos(a * 1.26) * 3.2, fy + Math.sin(a * 1.26) * 3.2, 2.6, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(fx, fy, 2, 0, TAU); ctx.fillStyle = '#ffb000'; ctx.fill();
  }
}
function rock(ctx, x, y) {
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 14, y + 2); ctx.lineTo(x - 10, y - 10); ctx.lineTo(x - 2, y - 16); ctx.lineTo(x + 8, y - 12); ctx.lineTo(x + 14, y + 2); ctx.closePath(); }, '#9aa0ae', '#3d404c', 2.5);
  ctx.strokeStyle = '#c8ccd6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x - 2, y - 13); ctx.stroke();
}
function props(ctx, S, top, L) {
  if (L < 260) return;
  const step = 150;
  for (let s = 90; s < L - 90; s += step) {
    let i = 0; while (i < S.length - 1 && S[i].s < s) i++;
    const p = S[i], q = top[i];
    if (Math.abs(p.ty) > 0.3 || p.sny > -0.8) continue;
    const h = hash(Math.round(q.x / step), Math.round(q.y / 40) + 11);
    const x = q.x + (hash(q.x, 2) - 0.5) * 50, y = q.y + 6;
    if (h < 0.1) drawTree(ctx, x, y, 0.8 + hash(x, 3) * 0.35);
    else if (h < 0.3) drawShrub(ctx, x, y, 0.8 + hash(x, 4) * 0.4);
    else if (h < 0.46) flowers(ctx, x, y - 4, h);
    else if (h < 0.53) rock(ctx, x, y - 4);
  }
}

// spoj kusů: keřík
export function drawBush(ctx, j) { ctx.save(); drawShrub(ctx, j.x, j.y + 6, 0.8 + (j.over ?? 0.6) * 0.4); ctx.restore(); }

// ---------------------------------------------------------------- obloha, hory, les, mraky, voda
const SKY = {
  def: { sky: ['#3d97e3', '#86c9f3', '#cdeefc'], far: '#7aafdc', mid: '#5f9fd2', near: '#3f80b8', cloud: '#ffffff', cl: '#a9cfe8' },
  forest: { sky: ['#3d97e3', '#8fd0f0', '#d8f2d0'], far: '#a4d0c8', mid: '#5fa58a', near: '#3d7d60', cloud: '#ffffff', cl: '#a9d8c8' },
  jungle: { sky: ['#2a9ab8', '#7fd6c8', '#eaf4b8'], far: '#8fcfa8', mid: '#3f9a64', near: '#246a40', cloud: '#f4fff6', cl: '#a9e0c0' },
  ice: { sky: ['#5a8fd6', '#bfe2fa', '#ffffff'], far: '#e0f0fb', mid: '#a9cdea', near: '#7aa5cc', cloud: '#ffffff', cl: '#bcd8ee' },
  volcano: { sky: ['#3a1424', '#9a3a2a', '#ffa04a'], far: '#8a4a3a', mid: '#5a2a26', near: '#3a1616', cloud: '#e0a080', cl: '#9a5a4a' },
  desert: { sky: ['#3f8ad8', '#a3d2f0', '#ffe6b0'], far: '#f2cd92', mid: '#d6a060', near: '#ad7840', cloud: '#ffffff', cl: '#e0c8a0' },
  egypt: { sky: ['#3a7ad0', '#a8d4f0', '#ffdc9e'], far: '#eec482', mid: '#cc9450', near: '#956030', cloud: '#fff8ec', cl: '#e0c8a0' },
  space: { sky: ['#06051a', '#1d1650', '#4a2a7a'], far: '#3a2f7a', mid: '#271f58', near: '#151036', cloud: '#8a7ac8', cl: '#5a4a98' },
  ocean: { sky: ['#1f78c8', '#6fc8ea', '#d8f6ff'], far: '#94d6ea', mid: '#4fa2c8', near: '#2a70a0', cloud: '#ffffff', cl: '#a9d8ee' },
  water: { sky: ['#1f78c8', '#6fc8ea', '#d8f6ff'], far: '#94d6ea', mid: '#4fa2c8', near: '#2a70a0', cloud: '#ffffff', cl: '#a9d8ee' },
  mine: { sky: ['#2a2018', '#4a3826', '#7a5a36'], far: '#6a5236', mid: '#4a3a26', near: '#2e2418', cloud: '#8a7a6a', cl: '#5a4a3a' },
  japan: { sky: ['#5a86d8', '#f0bcd4', '#fff2e4'], far: '#e0b4cc', mid: '#a07eac', near: '#6a5482', cloud: '#ffffff', cl: '#e0c0d8' },
  rome: { sky: ['#3a7ad0', '#a8d4f0', '#fff0d0'], far: '#dccca4', mid: '#aa9c72', near: '#707048', cloud: '#ffffff', cl: '#d8d0b8' },
  castle: { sky: ['#2f4a80', '#7f92c0', '#ecd0a8'], far: '#8a98b4', mid: '#56667e', near: '#323c52', cloud: '#eeeef6', cl: '#a8b0c8' },
};
export function skyOf(theme) { return SKY[theme?.ambient] || SKY[theme?.id] || SKY.def; }
function cloud(ctx, x, y, w, P) {
  const puffs = [[-0.32, 0.02, 0.2], [-0.12, -0.12, 0.26], [0.12, -0.08, 0.24], [0.32, 0.03, 0.18], [0, 0.06, 0.22]];
  ctx.fillStyle = P.cl;
  for (const [dx, dy, r] of puffs) { ctx.beginPath(); ctx.arc(x + dx * w, y + dy * w + 3, r * w + 2.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = P.cloud;
  for (const [dx, dy, r] of puffs) { ctx.beginPath(); ctx.arc(x + dx * w, y + dy * w, r * w, 0, TAU); ctx.fill(); }
}
// kreslí se v souřadnicích obrazovky (W×H), kamera (cx, cy) dává paralaxu
export function drawSky(ctx, W, H, cx, cy, theme, time = 0) {
  const P = skyOf(theme);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky[0]); g.addColorStop(0.55, P.sky[1]); g.addColorStop(1, P.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if ((theme?.ambient || theme?.id) === 'space') {
    for (let i = 0; i < 160; i++) {
      const x = ((hash(i, 1) * W * 3 - cx * 0.05) % W + W) % W, y = ((hash(i, 2) * H * 3 - cy * 0.05) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + hash(i, 3) * 0.7})`; ctx.fillRect(x, y, 2, 2);
    }
  }
  const sc = Math.max(0.7, Math.min(1.6, H / 700));
  for (let i = 0; i < 8; i++) {
    const f = 0.03 + hash(i, 7) * 0.05, w = (110 + hash(i, 8) * 130) * sc;
    const x = (((hash(i, 9) * (W + 500) - cx * f + time * (5 + i * 1.5)) % (W + 500)) + W + 500) % (W + 500) - 250;
    const y = H * (0.07 + hash(i, 10) * 0.32);
    cloud(ctx, x, y, w, P);
  }
  const vy = Math.max(-H * 0.2, Math.min(H * 0.2, -cy * 0.03));
  // hory se zasněženými vrcholky
  const mw = 300 * sc, sh = (cx * 0.05) % mw, k0 = Math.floor((cx * 0.05) / mw);
  for (let i = -1; i < W / mw + 2; i++) {
    const k = k0 + i, x = i * mw - sh + (hash(k, 22) - 0.5) * mw * 0.4, ph = H * (0.2 + hash(k, 21) * 0.13) * Math.min(1.4, sc);
    const base = H * 0.66 + vy * 0.5, top = base - ph * 1.6, w = mw * (0.75 + hash(k, 23) * 0.3);
    ctx.fillStyle = P.far; ctx.beginPath(); ctx.moveTo(x - w, base); ctx.lineTo(x, top); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(x - w * 0.22, top + ph * 0.35); ctx.lineTo(x, top); ctx.lineTo(x + w * 0.22, top + ph * 0.35);
    ctx.lineTo(x + w * 0.08, top + ph * 0.28); ctx.lineTo(x, top + ph * 0.38); ctx.lineTo(x - w * 0.1, top + ph * 0.27); ctx.closePath(); ctx.fill();
  }
  // jehličnatý les ve dvou vrstvách
  for (const [f, col, base, sz] of [[0.12, P.mid, 0.66, 1], [0.22, P.near, 0.78, 1.35]]) {
    const yb = H * base + vy * (f * 4);
    ctx.fillStyle = col;
    ctx.fillRect(0, yb, W, H - yb);
    const stepX = 26 * sz * sc, shift = (cx * f) % stepX, k0 = Math.floor((cx * f) / stepX);
    for (let i = -1; i < W / stepX + 2; i++) {
      const x = i * stepX - shift, k = k0 + i, h = (40 + hash(k, f * 100) * 46) * sz * sc, w = h * 0.42;
      ctx.beginPath(); ctx.moveTo(x - w, yb + 4); ctx.lineTo(x, yb - h); ctx.lineTo(x + w, yb + 4); ctx.closePath(); ctx.fill();
    }
  }
}
// hladina vody: pod nejnižším místem trati
export function waterLevel(tr) {
  let y = tr.bottom;
  for (const s of tr.sections) y = Math.max(y, s.wy ? s.wy[1] : s.y1);
  return y + 140;
}
const wave = (x, y, time) => y + Math.sin(x * 0.02 + time * 2) * 6 + Math.sin(x * 0.051 - time * 1.3) * 3;
export function drawWaterLine(ctx, x0, x1, y, time) {
  const g = ctx.createLinearGradient(0, y - 10, 0, y + 500);
  g.addColorStop(0, '#3f9ae0'); g.addColorStop(1, '#13457e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0, y + 900);
  for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, wave(x, y, time));
  ctx.lineTo(x1, y + 900); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e6f6ff'; ctx.lineWidth = 4;
  ctx.beginPath(); for (let x = x0; x <= x1; x += 16) (x === x0 ? ctx.moveTo(x, wave(x, y, time)) : ctx.lineTo(x, wave(x, y, time))); ctx.stroke();
}

// ---------------------------------------------------------------- cedule START a CÍL
export function board(ctx, x, y, text, col = '#c27a3a') {
  ctx.save();
  ctx.font = '900 28px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 34, h = 46;
  for (const px of [x - w / 2 + 16, x + w / 2 - 16]) outlined(ctx, () => { ctx.beginPath(); ctx.rect(px - 5, y - 6, 10, 70); }, '#8a4f22');
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 8); }, col, OUT, 4);
  ctx.strokeStyle = 'rgba(90,40,10,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.strokeText(text, x, y + 1);
  ctx.fillStyle = '#ffffff'; ctx.fillText(text, x, y + 1);
  ctx.restore();
}
export function flag(ctx, x, y) {
  outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 4, y - 120, 8, 122); }, '#c9a06a');
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 4, y - 118, 66, 44); ctx.clip();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { ctx.fillStyle = (r + c) % 2 ? '#1a1a1a' : '#ffffff'; ctx.fillRect(x + 4 + c * 11, y - 118 + r * 11, 11, 11); }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y - 118, 66, 44);
  ctx.beginPath(); ctx.arc(x, y - 122, 6, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.stroke();
}
export function drawSigns(ctx, tr, WORLD_W, WALL) {
  const top = tr.grid.lanes[tr.grid.lanes.length - 1], gL = (tr.grid.pit?.x ?? 300) - 92;
  board(ctx, gL + 90, top.y0 - 110, 'START', '#c27a3a');
  const fx = tr.finishX0 ?? 0, fy = tr.finishY;
  flag(ctx, fx + WALL + 30, fy - 22);
  flag(ctx, fx + WORLD_W - WALL - 100, fy - 22);
  board(ctx, fx + WORLD_W / 2, fy - 120, 'CÍL', '#c27a3a');
}

// ---------------------------------------------------------------- styl ostatních překážek (kladiva, mlýnky…)
export function cartoonStyle(base) {
  const m = (fill, hi, lo, stroke = OUT) => ({ fill, hi, lo, stroke });
  return {
    ...base,
    wall: m('#6c7180', '#a9aebb', '#3f424f'), ramp: m('#8a8f9c', '#c8ccd6', '#4a4e5a'),
    peg: m('#e8e8e8', '#ffffff', '#8a8a8a'), hub: m('#ffcc1a', '#fff3b0', '#b07a00'),
    bumper: m('#ff3a3a', '#ffc0c0', '#9a1010'), kicker: m('#ff3a3a', '#ffc0c0', '#9a1010'),
    spinner: m('#ff9a1a', '#ffe0a0', '#a85a00'), pendulum: m('#a9aebb', '#ffffff', '#5a5f6c'),
    drum: m('#3a9ae8', '#cfe9ff', '#14508e'), door: { ...m('#e8262e', '#ffc0c0', '#8a1010'), hazard: true },
    gate: { ...m('#ffcc1a', '#ffffff', '#a87a00'), hazard: true }, flap: m('#c27a3a', '#f0c080', '#7a4218'),
    block: m('#9aa0ae', '#d6dae2', '#5a5f6c'), grate: m('#a9aebb', '#ffffff', '#5a5f6c'), switchflap: m('#c27a3a', '#f0c080', '#7a4218'),
  };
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
  if (b.lhide) return;
  ctx.save();
  ctx.lineJoin = 'round';
  if (b.kind === 'liftcab') {
    // police páternosteru: kovová deska s červenou hranou
    bodyPath(ctx, b); ctx.fillStyle = '#c9ced9'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#e8262e'; ctx.fillRect(b.bounds.min.x - 5, b.position.y + 1, b.bounds.max.x - b.bounds.min.x + 10, 12);
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'semabar') {
    bodyPath(ctx, b); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#e8262e';
    for (let y = b.bounds.min.y - 20; y < b.bounds.max.y + 20; y += 20) { ctx.beginPath(); ctx.moveTo(b.bounds.min.x - 2, y); ctx.lineTo(b.bounds.max.x + 2, y + 6); ctx.lineTo(b.bounds.max.x + 2, y + 16); ctx.lineTo(b.bounds.min.x - 2, y + 10); ctx.fill(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'pdoor') {
    bodyPath(ctx, b); ctx.fillStyle = '#c27a3a'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    const d = b.door, a = b.angle, c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2;
    for (let k = 1; k < 4; k++) { const u = (k / 4) * d.h; ctx.beginPath(); ctx.moveTo(d.hx - s * u - c * 10, d.hy + c * u - s * 10); ctx.lineTo(d.hx - s * u + c * 10, d.hy + c * u + s * 10); ctx.stroke(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'pblock') {
    // dřevěná bedna (nad kolejí)
    bodyPath(ctx, b); ctx.fillStyle = '#d08a3e'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    const bb = b.bounds;
    ctx.strokeStyle = '#7a4218'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bb.min.x, bb.min.y); ctx.lineTo(bb.max.x, bb.max.y); ctx.moveTo(bb.max.x, bb.min.y); ctx.lineTo(bb.min.x, bb.max.y); ctx.stroke();
    ctx.strokeStyle = '#a0602a'; ctx.lineWidth = 8; bodyPath(ctx, b); ctx.stroke();
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
function gear(ctx, x, y, r, a) {
  ctx.beginPath();
  for (let k = 0; k < 20; k++) { const an = a + (k / 20) * TAU, rr = k % 2 ? r : r + 5; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  ctx.closePath(); ctx.fillStyle = '#9aa0ae'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, TAU); ctx.fillStyle = '#ffcc1a'; ctx.fill(); ctx.stroke();
}

// stroje: layer 'back' (za kuličkami) / 'front' (před nimi)
export function drawMachines(ctx, tr, time, layer, view = null) {
  const vis = (x0, y0, x1, y1) => !view || (x1 > view.x0 - 100 && x0 < view.x1 + 100 && y1 > view.y0 - 100 && y0 < view.y1 + 100);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const L of tr.lifts || []) {
    const P = L.pat; if (!P) continue;
    const xa = P.xc - P.W / 2 - 14, xb = P.xc + P.W / 2 + 14;
    if (!vis(xa, P.yCeil, xb, P.yFloor)) continue;
    if (layer !== 'back') continue;
    // šachta: tmavé pozadí, nýty, řetězy a ozubená kola (páternoster)
    ctx.fillStyle = 'rgba(30,40,60,0.82)'; ctx.fillRect(xa, P.yCeil, xb - xa, P.yFloor - P.yCeil);
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.strokeRect(xa, P.yCeil, xb - xa, P.yFloor - P.yCeil);
    const yt = P.yCeil + 40, yb = P.yFloor - 10, ph = (P.t * P.spd) % 24;
    for (const cxl of [P.xc - P.W / 2 + 6, P.xc + P.W / 2 - 6]) {
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cxl, yt); ctx.lineTo(cxl, yb); ctx.stroke();
      ctx.strokeStyle = '#c9ced9'; ctx.lineWidth = 3; ctx.setLineDash([8, 4]); ctx.lineDashOffset = ph;
      ctx.beginPath(); ctx.moveTo(cxl, yb); ctx.lineTo(cxl, yt); ctx.stroke(); ctx.setLineDash([]);
    }
    // vracející se police (vzadu, dolů)
    ctx.globalAlpha = 0.35;
    for (let k = 0; k < P.shelves.length; k++) {
      const y = P.yCeil + 50 + ((((P.t * P.spd + k * P.gap + P.gap / 2) % P.span) + P.span) % P.span) * ((P.yFloor - P.yCeil - 60) / P.span);
      ctx.fillStyle = '#c9ced9'; ctx.fillRect(P.xc - P.W / 2 + 12, y, P.W - 24, 6);
    }
    ctx.globalAlpha = 1;
    const ang = (P.t * P.spd) / 26 * P.d;
    gear(ctx, P.xc, yt, 22, -ang);
    gear(ctx, P.xc, P.yFloor - 18, 16, ang);
  }
  for (const T of tr.ptubes || []) {
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    for (const p of T.pts) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); e = Math.max(e, p.y); }
    if (!vis(a - 40, c - 40, b + 40, e + 40)) continue;
    if (layer === 'back') {
      ctx.strokeStyle = OUT; ctx.lineWidth = 92; path(ctx, T.pts); ctx.stroke();
      ctx.strokeStyle = '#2f5f8f'; ctx.lineWidth = 84; path(ctx, T.pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,210,255,0.35)'; ctx.lineWidth = 60; path(ctx, T.pts); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,90,0.85)';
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
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; path(ctx, offsetPts(T.pts, -30)); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 80; path(ctx, T.pts); ctx.stroke();
      // kamenné obruče na koncích
      for (const k of [0, T.pts.length - 1]) {
        const p = T.pts[k], q = T.pts[k ? k - 1 : 1], l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l;
        ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(p.x + nx * 48, p.y + ny * 48); ctx.lineTo(p.x - nx * 48, p.y - ny * 48); ctx.stroke();
        ctx.strokeStyle = '#a9aebb'; ctx.lineWidth = 10; ctx.stroke();
      }
    }
  }
  for (const L of tr.launchers || []) {
    if (!vis(L.x - 60, L.y - 40, L.x + 60, L.y + 60) || layer !== 'front') continue;
    const k = Math.max(0, 1 - (time - L.fireT) / 0.35), comp = time - L.fireT < 0.08 ? -1 : k;
    const by = L.y + 29 - 9, pad = by - 14 - comp * 10;
    ctx.strokeStyle = OUT; ctx.lineWidth = 6;
    const coil = () => { ctx.beginPath(); ctx.moveTo(L.x - 16, by); for (let i = 0; i <= 6; i++) ctx.lineTo(L.x + (i % 2 ? 16 : -16), by - ((by - pad) * i) / 6); };
    coil(); ctx.stroke(); ctx.strokeStyle = '#c9ced9'; ctx.lineWidth = 3; coil(); ctx.stroke();
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(L.x - 30, pad - 10, 60, 12, 5); }, '#e8262e');
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(L.x - 24, by - 2, 48, 8, 3); }, '#8a8f9c');
  }
  if (layer === 'back') {
    // proud = žluté šipky zrychlení na koleji
    for (const C of tr.currents || []) {
      if (!vis(C.x0, Math.min(C.y0, C.y1) - 30, C.x1, Math.max(C.y0, C.y1))) continue;
      const step = 56, ph = (time * 90 * (C.pow ?? 1)) % step;
      for (let x = C.x0 + (C.d > 0 ? ph : step - ph); x < C.x1 - 10; x += step) {
        const y = C.y0 + ((C.y1 - C.y0) * (x - C.x0)) / (C.x1 - C.x0) - 12;
        ctx.save(); ctx.translate(x, y); ctx.scale(C.d, 1);
        ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(2, 0); ctx.lineTo(-10, 9); ctx.lineTo(-3, 9); ctx.lineTo(9, 0); ctx.lineTo(-3, -9); ctx.closePath();
        ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
    }
  }
  if (layer === 'front') {
    for (const S of tr.semas || []) {
      if (!vis(S.x - 30, S.y - 150, S.x + 30, S.y)) continue;
      const st = S.st, moving = st.cur > -st.up + 1 && st.cur < -1;
      const red = st.want > 0.5 && !moving, green = st.want < 0.5 && !moving;
      const x = S.x, y0 = S.y - 128;
      outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 3, y0 + 60, 6, S.y - y0 - 60); }, '#6c7180');
      outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 14, y0, 28, 66, 8); }, '#2a2d36');
      const lamp = (yy, on, col) => {
        ctx.beginPath(); ctx.arc(x, yy, 7, 0, TAU); ctx.fillStyle = on ? col : '#4a4a4a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
        if (on) { const g = ctx.createRadialGradient(x, yy, 0, x, yy, 22); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, 22, 0, TAU); ctx.fill(); }
      };
      lamp(y0 + 13, red, '#ff3030'); lamp(y0 + 33, moving, '#ffb020'); lamp(y0 + 53, green, '#40e060');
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
