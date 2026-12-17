// Volná stavebnice tratí – editor. Prvky se libovolně umisťují, natáčejí a zrcadlí; konce kolejí se přichytávají
// k sobě i ke vstupům strojů. Start (s kuličkami) i cíl jdou posunout a upravit. Zkušební jízda běží přímo tady
// stejným vykreslováním jako ve hře.
import { Race, STEP_MS } from './race.js';
import { Renderer } from './render.js';
import { TEAMS } from './teams.js';
import { THEMES, THEME_IDS } from './themes.js';
import { WORLD_MAPS } from './maps.js';
import { drawSky } from './cartoon.js';
import {
  DEFS, GROUPS, SURFS, MODES, newItem, newId, blankFreeMap, sanitizeFreeMap, loadFreeMaps, saveFreeMap, deleteFreeMap, newFreeMapId,
  freeSequence, railPts, tubePts, tf, toLocal, snapPoints, startLayout, resample, buildFreeTrack,
} from './free.js';
import { makeRng } from './rng.js';
import { drawFreeStatic, drawFreeDynamic, drawStartLights, itemBox, localRect, previewMarble } from './free-draw.js';

const $ = (id) => document.getElementById(id);
const canvas = $('pc'), ctx = canvas.getContext('2d');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = (k, v) => (k.startsWith('_') ? undefined : v);
const clone = (o) => JSON.parse(JSON.stringify(o, strip));
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const START = '§start', FINISH = '§finish';

// nabídka: předvolby prvků
const PAL = {
  track: [
    ['rail', 'Kolej', {}], ['waves', 'Vlnky', { type: 'rail', wav: 16, wn: 4 }], ['wood', 'Dřevěný most', { type: 'rail', surf: 'wood' }],
    ['ice', 'Led', { type: 'rail', surf: 'ice' }], ['sand', 'Písek', { type: 'rail', surf: 'sand' }], ['mud', 'Bahno', { type: 'rail', surf: 'mud' }],
    ['boost', 'Zrychlovač', { type: 'rail', surf: 'boost' }], ['wall', 'Zeď / strop', {}], ['stairs', 'Schody', {}], ['funnel', 'Trychtýř', {}], ['crate', 'Bedna', {}],
  ],
  pin: [['bumper', 'Odrážeč', {}], ['peg', 'Kolík', {}], ['plinko', 'Plinko', {}], ['spinner', 'Mlýnek', {}], ['grinder', 'Drtič', {}], ['hammer', 'Kladivo', {}], ['flipper', 'Pálka', {}], ['seesaw', 'Houpačka', {}]],
  split: [['switch', 'Výhybka', {}], ['trapdoor', 'Propadlo', {}], ['gate', 'Závora', {}], ['wait', 'Čekárna', {}]],
  move: [['tube', 'Tuba', {}], ['loop', 'Looping', {}], ['cannon', 'Dělo', {}], ['lift', 'Výtah', {}]],
};
function makePreset(key, x, y) {
  const all = Object.values(PAL).flat(), p = all.find((q) => q[0] === key);
  const patch = p ? p[2] : {};
  const type = patch.type || key;
  const it = newItem(type === 'rail' && key === 'wall' ? 'wall' : type, x, y);
  Object.assign(it, patch); it.type = it.type === 'wall' ? 'rail' : it.type;
  if (key === 'wall') { it.type = 'rail'; it.surf = 'wall'; }
  return it;
}

let M = null;
let sel = [];
let cam = { x: 900, y: 400, z: 0.6 };
let tool = 'select';
let drag = null, hover = null, mouse = { sx: 0, sy: 0, wx: 0, wy: 0 };
let undoS = [], redoS = [];
let test = null, renderer = null, testSpeed = 1, acc = 0, lastT = performance.now();
let ver = 0, cache = { c: document.createElement('canvas'), key: '' };
let lastSurf = 'grass', snapHint = null, drawing = null;
let W = 1, H = 1, dpr = 1;

// ---------------------------------------------------------------- pomocné
function toast(text, bad = false) {
  const t = $('toast');
  t.textContent = text; t.className = bad ? 'bad' : ''; t.style.display = 'block';
  clearTimeout(toast.tm); toast.tm = setTimeout(() => (t.style.display = 'none'), 3200);
}
const byId = (id) => M.items.find((q) => q.id === id);
const selItems = () => sel.map(byId).filter(Boolean);
const one = () => (sel.length === 1 ? sel[0] : null);
const snapG = (v, ev) => (ev?.altKey ? v : Math.round(v / 10) * 10);
const toWorld = (sx, sy) => ({ x: (sx - W / 2) / cam.z + cam.x, y: (sy - H / 2) / cam.z + cam.y });
const toScreen = (x, y) => ({ x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2 });
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
}
function polyDist(pts, p) { let d = 1e9; for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(p, pts[i - 1], pts[i])); return d; }
function touch(it) { if (it) it._box = itemBox(it); }
function changed(rebuildSide = true) {
  ver++;
  for (const it of M.items) if (!it._box) touch(it);
  if (rebuildSide) renderSide();
  scheduleSave();
}
function scheduleSave() {
  $('saveState').textContent = 'ukládám…';
  clearTimeout(scheduleSave.tm);
  scheduleSave.tm = setTimeout(() => { saveFreeMap(clone(M)); $('saveState').textContent = 'Uloženo ✓'; fillMapSel(); }, 450);
}
function pushUndo() {
  undoS.push(JSON.stringify(M, strip)); if (undoS.length > 120) undoS.shift();
  redoS = [];
}
function undo() { if (!undoS.length) return; redoS.push(JSON.stringify(M, strip)); M = JSON.parse(undoS.pop()); afterLoad(); }
function redo() { if (!redoS.length) return; undoS.push(JSON.stringify(M, strip)); M = JSON.parse(redoS.pop()); afterLoad(); }
function afterLoad() { for (const it of M.items) touch(it); sel = sel.filter((id) => id === START || id === FINISH || byId(id)); changed(); }

// ---------------------------------------------------------------- mapa
function fillMapSel() {
  const s = $('mapSel'), maps = loadFreeMaps();
  s.innerHTML = maps.map((m) => `<option value="${esc(m.id)}"${m.id === M?.id ? ' selected' : ''}>${esc(m.name)}${m.builtIn ? ' (ve hře)' : ''}</option>`).join('');
}
function loadMap(m) {
  if (test) stopTest();
  M = sanitizeFreeMap(clone(m));
  undoS = []; redoS = []; sel = [];
  for (const it of M.items) touch(it);
  $('mapName').value = M.name;
  fillMapSel(); fit(true); changed();
  history.replaceState(null, '', '?map=' + encodeURIComponent(M.id));
}

// ---------------------------------------------------------------- kamera
function resize() {
  const r = canvas.getBoundingClientRect();
  dpr = window.devicePixelRatio || 1;
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  cache.key = '';
}
function worldBox() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (b) => { x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1); };
  for (const it of M.items) add(it._box || itemBox(it));
  add(startBox()); add(finishBox());
  return { x0, y0, x1, y1 };
}
function fit(instant = false) {
  const b = worldBox();
  const z = Math.max(0.12, Math.min(1.2, Math.min((W - 80) / (b.x1 - b.x0 + 200), (H - 80) / (b.y1 - b.y0 + 200))));
  fly = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z };
  if (instant) { cam = { ...fly }; fly = null; }
}
let fly = null;
function zoomAt(sx, sy, k) {
  const w = toWorld(sx, sy);
  cam.z = Math.max(0.08, Math.min(3, cam.z * k));
  cam.x = w.x - (sx - W / 2) / cam.z; cam.y = w.y - (sy - H / 2) / cam.z;
  fly = null;
}

// ---------------------------------------------------------------- start a cíl: obrysy
const nTest = () => +$('testN').value || 8;
function startBox() {
  const lay = startLayout(M.start, nTest());
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const l of lay.lanes) { x0 = Math.min(x0, l.xb, l.xf); x1 = Math.max(x1, l.xb, l.xf); y0 = Math.min(y0, l.yb - 120, l.yf - 120); y1 = Math.max(y1, l.yb + 80, l.yf + 80); }
  return { x0: x0 - 30, y0: y0 - 40, x1: x1 + 30, y1 };
}
function finishBox() { const f = M.finish; return { x0: f.x - f.w / 2 - 30, y0: f.y - 180, x1: f.x + f.w / 2 + 30, y1: f.y + 30 }; }
function hitStart(p) {
  const lay = startLayout(M.start, nTest());
  return lay.lanes.some((l) => {
    const lo = Math.min(l.xb, l.xf) - 20, hi = Math.max(l.xb, l.xf) + 10;
    if (p.x < lo || p.x > hi) return false;
    const y = l.yf + (l.yb - l.yf) * Math.abs(p.x - l.xf) / Math.max(1, Math.abs(l.xb - l.xf));
    return p.y > y - 70 && p.y < y + 40;
  });
}
function hitFinish(p) { const f = M.finish; return p.x > f.x - f.w / 2 - 20 && p.x < f.x + f.w / 2 + 20 && p.y > f.y - 130 && p.y < f.y + 30; }

// ---------------------------------------------------------------- výběr: zásah do prvku
function hitItem(it, p) {
  const tol = 8 / cam.z;
  if (it.type === 'rail') return polyDist(railPts(it), p) < it.t / 2 + tol + 4;
  if (it.type === 'tube' || it.type === 'loop') return polyDist(tubePts(it), p) < 30 + tol;
  if (it.type === 'bumper' || it.type === 'peg') return Math.hypot(p.x - it.x, p.y - it.y) < it.r + tol + 4;
  if (it.type === 'cannon' && Math.hypot(p.x - it.tx, p.y - it.ty) < 24 && sel.includes(it.id)) return true;
  const q = toLocal(it, p.x, p.y), r = localRect(it);
  return q.x > r[0] - tol && q.x < r[2] + tol && q.y > r[1] - tol && q.y < r[3] + tol;
}
function pick(p) {
  for (let i = M.items.length - 1; i >= 0; i--) {
    const it = M.items[i];
    if (it.type === 'rail' || it.type === 'tube' || it.type === 'loop') continue;
    if (hitItem(it, p)) return it.id;
  }
  // koleje a tuby až po prvcích (jsou dlouhé a prvky na nich leží)
  for (let i = M.items.length - 1; i >= 0; i--) { const it = M.items[i]; if ((it.type === 'rail' || it.type === 'tube' || it.type === 'loop') && hitItem(it, p)) return it.id; }
  if (hitFinish(p)) return FINISH;
  if (hitStart(p)) return START;
  return null;
}

// ---------------------------------------------------------------- úchyty vybraného prvku
function handles() {
  const out = [];
  const id = one();
  if (!id) return out;
  if (id === START) {
    const s = M.start, d = s.fl ? -1 : 1;
    out.push({ x: s.x - d * s.w, y: s.y - s.w * s.sl, shape: 'size', tip: 'délka a sklon startu', apply(p, ev) {
      const w = Math.max(120, Math.min(2400, (s.x - p.x) * d));
      s.w = snapG(w, ev); s.sl = Math.max(-0.2, Math.min(0.6, Math.round(((s.y - p.y) / s.w) * 100) / 100));
    } });
    return out;
  }
  if (id === FINISH) {
    const f = M.finish;
    out.push({ x: f.x + f.w / 2, y: f.y - 55, shape: 'size', tip: 'šířka cíle', apply(p, ev) { f.w = Math.max(120, Math.min(900, snapG((p.x - f.x) * 2, ev))); } });
    return out;
  }
  const it = byId(id);
  if (!it) return out;
  if (it.type === 'rail' && !it.pts) {
    out.push({ x: it.p0.x, y: it.p0.y, shape: 'end', tip: 'začátek koleje', end: 0, apply(p, ev) { moveEnd(it, 'p0', p, ev); } });
    out.push({ x: it.p1.x, y: it.p1.y, shape: 'end', tip: 'konec koleje', end: 1, apply(p, ev) { moveEnd(it, 'p1', p, ev); } });
    const mid = bez(it, 0.5);
    out.push({ x: mid.x, y: mid.y, shape: 'ctl', tip: 'prohnutí', apply(p, ev) {
      // úchyt je na křivce v polovině: řídicí bod = 2·střed − (p0+p1)/2
      it.c = { x: snapG(2 * p.x - (it.p0.x + it.p1.x) / 2, ev), y: snapG(2 * p.y - (it.p0.y + it.p1.y) / 2, ev) };
    } });
    out.push(rotHandle(it));
    return out;
  }
  if (it.pts) {
    it.pts.forEach((q, i) => out.push({ x: q.x, y: q.y, shape: i === 0 || i === it.pts.length - 1 ? 'end' : 'pt', tip: 'bod (pravým tlačítkem smazat)', pi: i, apply(p, ev) {
      let t = { x: snapG(p.x, ev), y: snapG(p.y, ev) };
      if (it.type === 'rail' && (i === 0 || i === it.pts.length - 1)) t = snapTo(p, it.id) || t;
      it.pts[i] = t;
    } }));
    if (it.type === 'rail') out.push(rotHandle(it));
    return out;
  }
  const T = tf(it), r = localRect(it);
  out.push(rotHandle(it));
  const size = (lx, ly, tip, fn) => { const q = T(lx, ly); out.push({ x: q.x, y: q.y, shape: 'size', tip, apply(p, ev) { const l = toLocal(it, p.x, p.y); fn(l, ev); } }); };
  const cl = (k, v) => { const P = DEFS[it.type].P.find((q) => q[0] === k); it[k] = Math.max(P[2], Math.min(P[3], Math.round(v / P[4]) * P[4])); };
  switch (it.type) {
    case 'cannon': out.push({ x: it.tx, y: it.ty, shape: 'target', tip: 'kam dělo střílí', apply(p, ev) { it.tx = snapG(p.x, ev); it.ty = snapG(p.y, ev); } }); break;
    case 'lift': size(0, -it.H, 'výška výtahu', (l) => cl('H', -l.y)); break;
    case 'funnel': size(it.w / 2, -it.h, 'šířka a výška', (l) => { cl('w', Math.abs(l.x) * 2); cl('h', -l.y); }); break;
    case 'stairs': size(it.n * it.sw, (it.n - 1) * it.sh, 'velikost schodů', (l) => { cl('sw', l.x / it.n); cl('sh', l.y / Math.max(1, it.n - 1)); }); break;
    case 'trapdoor': size(it.w, 0, 'šířka propadla', (l) => cl('w', l.x)); break;
    case 'wait': size(it.w / 2, 0, 'šířka čekárny', (l) => cl('w', Math.abs(l.x) * 2)); break;
    case 'crate': size(it.w / 2, it.h / 2, 'velikost bedny', (l) => { cl('w', Math.abs(l.x) * 2); cl('h', Math.abs(l.y) * 2); }); break;
    case 'hammer': size(0, it.len, 'délka kladiva', (l) => cl('len', l.y)); break;
    case 'flipper': size(it.len, 0, 'délka pálky', (l) => cl('len', l.x)); break;
    case 'switch': size(0, it.len, 'délka výhybky', (l) => cl('len', l.y)); break;
    case 'seesaw': size(it.len / 2, -8, 'délka houpačky', (l) => cl('len', Math.abs(l.x) * 2)); break;
    case 'gate': size(0, -it.h, 'výška závory', (l) => cl('h', -l.y)); break;
    case 'spinner': size(it.r, 0, 'velikost mlýnku', (l) => cl('r', Math.hypot(l.x, l.y))); break;
    case 'bumper': case 'peg': size(it.r, 0, 'velikost', (l) => cl('r', Math.hypot(l.x, l.y))); break;
    case 'grinder': size(it.r * 2 + it.gap / 2, 0, 'velikost kol', (l) => cl('r', (Math.abs(l.x) - it.gap / 2) / 2)); break;
    case 'loop': size(70 + 28, -it.r * 2, 'velikost smyčky', (l) => cl('r', -l.y / 2)); break;
  }
  void r;
  return out;
}
function bez(it, u) { const { p0, p1, c } = it, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u; return { x: a * p0.x + b * c.x + d * p1.x, y: a * p0.y + b * c.y + d * p1.y }; }
function itemCenter(it) {
  if (it.type === 'rail' || it.type === 'tube') { const b = it._box || itemBox(it); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }; }
  return { x: it.x, y: it.y };
}
function rotHandle(it) {
  let x, y;
  if (it.type === 'rail' || it.type === 'tube') {
    const pts = it.type === 'rail' ? railPts(it) : it.pts;
    let y0 = 1e9; for (const q of pts) y0 = Math.min(y0, q.y);
    const c = itemCenter(it); x = c.x; y = y0 - 50 / cam.z;
  } else {
    const r = localRect(it), T = tf(it), q = T(0, r[1] - 30 / cam.z); x = q.x; y = q.y;
  }
  return { x, y, shape: 'rot', tip: 'otočit (Shift = po 1°)', rot: true };
}
// konec koleje: přichytí se ke koncům jiných kolejí a ke vstupům strojů; prohnutí se posune s ním (rovná zůstane rovná)
function snapTo(p, ownId) {
  const lim = 22 / cam.z;
  let best = null, bd = lim;
  for (const s of snapPoints(M)) {
    if (s.id === ownId) continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < bd) { bd = d; best = s; }
  }
  snapHint = best;
  return best ? { x: best.x, y: best.y } : null;
}
function moveEnd(it, key, p, ev) {
  const t = snapTo(p, it.id) || { x: snapG(p.x, ev), y: snapG(p.y, ev) };
  const o = it[key], dx = t.x - o.x, dy = t.y - o.y;
  it[key] = t;
  it.c = { x: it.c.x + dx / 2, y: it.c.y + dy / 2 };
}

// ---------------------------------------------------------------- úpravy prvků
function moveItem(it, o, dx, dy) {
  if (it.type === 'rail' && !it.pts) { it.p0 = { x: o.p0.x + dx, y: o.p0.y + dy }; it.p1 = { x: o.p1.x + dx, y: o.p1.y + dy }; it.c = { x: o.c.x + dx, y: o.c.y + dy }; return; }
  if (it.pts) { it.pts = o.pts.map((q) => ({ x: q.x + dx, y: q.y + dy })); return; }
  it.x = o.x + dx; it.y = o.y + dy;
  if (it.type === 'cannon') { it.tx = o.tx + dx; it.ty = o.ty + dy; }
}
function rotPt(q, c, a) { const cs = Math.cos(a), sn = Math.sin(a), dx = q.x - c.x, dy = q.y - c.y; return { x: Math.round((c.x + dx * cs - dy * sn) * 10) / 10, y: Math.round((c.y + dx * sn + dy * cs) * 10) / 10 }; }
function rotateItem(it, o, c, a) {
  if (it.type === 'rail' && !it.pts) { it.p0 = rotPt(o.p0, c, a); it.p1 = rotPt(o.p1, c, a); it.c = rotPt(o.c, c, a); return; }
  if (it.pts) { it.pts = o.pts.map((q) => rotPt(q, c, a)); return; }
  const p = rotPt(o, c, a); it.x = p.x; it.y = p.y;
  it.rot = Math.round((((o.rot + a / D2R) % 360) + 540) % 360 - 180);
  if (it.type === 'cannon') { const q = rotPt({ x: o.tx, y: o.ty }, c, a); it.tx = q.x; it.ty = q.y; }
}
function mirrorItem(it, cx) {
  const mx = (q) => ({ x: 2 * cx - q.x, y: q.y });
  if (it.type === 'rail' && !it.pts) { it.p0 = mx(it.p0); it.p1 = mx(it.p1); it.c = mx(it.c); return; }
  if (it.pts) { it.pts = it.pts.map(mx); return; }
  it.x = 2 * cx - it.x; it.fl = !it.fl; it.rot = -it.rot;
  if (it.type === 'cannon') it.tx = 2 * cx - it.tx;
}
function groupCenter(items) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const it of items) { const c = itemCenter(it); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); }
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}
function act(a) {
  const items = selItems();
  if (a === 'del') {
    if (!items.length) return;
    pushUndo();
    M.items = M.items.filter((q) => !sel.includes(q.id));
    sel = [];
    changed(); return;
  }
  if (a === 'dup') {
    if (!items.length) return;
    pushUndo();
    const add = items.map((it) => { const c = clone(it); c.id = newId(); moveItem(c, clone(c), 60, 60); touch(c); return c; });
    M.items.push(...add); sel = add.map((q) => q.id);
    changed(); toast('Zkopírováno – posuň kopii, kam potřebuješ.'); return;
  }
  if (a === 'rotL' || a === 'rotR') {
    if (!items.length) return;
    pushUndo();
    const c = items.length === 1 ? itemCenter(items[0]) : groupCenter(items), ang = (a === 'rotL' ? -15 : 15) * D2R;
    for (const it of items) { rotateItem(it, clone(it), c, ang); touch(it); }
    changed(); return;
  }
  if (a === 'mirror') {
    if (!items.length) return;
    pushUndo();
    const c = items.length === 1 ? itemCenter(items[0]) : groupCenter(items);
    for (const it of items) { mirrorItem(it, c.x); touch(it); }
    changed(); return;
  }
  if (a === 'reverse') { const it = items[0]; if (!it) return; pushUndo(); if (it.pts) it.pts.reverse(); else { const t = it.p0; it.p0 = it.p1; it.p1 = t; } touch(it); changed(); return; }
  if (a === 'straight') { const it = items[0]; if (!it || it.pts) return; pushUndo(); it.c = { x: (it.p0.x + it.p1.x) / 2, y: (it.p0.y + it.p1.y) / 2 }; touch(it); changed(); return; }
  if (a === 'next') { const it = items[0]; if (!it) return; addAfter(it); return; }
  if (a === 'front' || a === 'back') {
    pushUndo();
    const rest = M.items.filter((q) => !sel.includes(q.id));
    M.items = a === 'front' ? rest.concat(items) : items.concat(rest);
    changed(); return;
  }
}
// další kolej navazující na konec vybrané (stejný povrch, pokračuje stejným směrem)
function addAfter(it) {
  const P = it.type === 'rail' ? railPts(it) : null;
  if (!P) return;
  pushUndo();
  const e = P[P.length - 1], q = P[Math.max(0, P.length - 4)], l = Math.hypot(e.x - q.x, e.y - q.y) || 1;
  const tx = (e.x - q.x) / l, ty = (e.y - q.y) / l;
  const n = newItem('rail', 0, 0);
  n.surf = it.surf === 'wall' ? 'grass' : it.surf;
  n.p0 = { x: e.x, y: e.y }; n.p1 = { x: Math.round(e.x + tx * 280), y: Math.round(e.y + ty * 280 + 8) }; n.c = { x: (n.p0.x + n.p1.x) / 2, y: (n.p0.y + n.p1.y) / 2 };
  touch(n); M.items.push(n); sel = [n.id];
  changed(); toast('Napojená další kolej – táhni její konec.');
}
// přidání z nabídky (na místo, nebo za vybranou kolej)
function addPreset(key, at = null) {
  pushUndo();
  const cur = one() ? byId(one()) : null;
  let p = at;
  if (!p) {
    if (cur && cur.type === 'rail') {
      const P = railPts(cur), e = P[P.length - 1];
      p = { x: e.x + 170, y: e.y + 90 };
    } else p = { x: cam.x, y: cam.y };
  }
  const it = makePreset(key, snapG(p.x), snapG(p.y));
  // kolej z nabídky se napojí na konec vybrané koleje
  if (!at && it.type === 'rail' && it.surf !== 'wall' && cur && cur.type === 'rail' && cur.surf !== 'wall') {
    const P = railPts(cur), e = P[P.length - 1], q = P[Math.max(0, P.length - 4)], l = Math.hypot(e.x - q.x, e.y - q.y) || 1;
    const tx = (e.x - q.x) / l, ty = (e.y - q.y) / l;
    it.p0 = { x: e.x, y: e.y }; it.p1 = { x: Math.round(e.x + tx * 300), y: Math.round(e.y + ty * 300 + 10) };
    it.c = { x: (it.p0.x + it.p1.x) / 2, y: (it.p0.y + it.p1.y) / 2 };
  }
  touch(it); M.items.push(it); sel = [it.id];
  changed();
  toast(`${DEFS[key === 'wall' ? 'wall' : it.type]?.n || 'Prvek'} přidán${it.type === 'rail' ? 'a' : ''} – táhni ho myší, úchyty mění tvar.`);
}

// ---------------------------------------------------------------- myš
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
canvas.addEventListener('pointerdown', (ev) => {
  if (test) { if (ev.button === 0) toast('Běží zkušební jízda – zastav ji tlačítkem ■ nebo mezerníkem.'); return; }
  canvas.setPointerCapture(ev.pointerId);
  const r = canvas.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top, p = toWorld(sx, sy);
  mouse = { sx, sy, wx: p.x, wy: p.y };
  if (ev.button === 1 || ev.button === 2 && !handleAt(sx, sy)) { drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y }; return; }
  if (ev.button === 2) {
    // pravé tlačítko na bodu = smazat bod
    const h = handleAt(sx, sy), it = byId(one());
    if (h && h.pi != null && it?.pts?.length > 2) { pushUndo(); it.pts.splice(h.pi, 1); touch(it); changed(); }
    return;
  }
  if (tool === 'rail' || tool === 'tube') {
    const s = tool === 'rail' ? snapTo(p, null) : null;
    drawing = { kind: tool, pts: [s || { x: p.x, y: p.y }] };
    return;
  }
  const h = handleAt(sx, sy);
  if (h) {
    pushUndo();
    if (h.rot) {
      const items = selItems(), c = items.length === 1 ? itemCenter(items[0]) : groupCenter(items);
      drag = { kind: 'rot', c, a0: Math.atan2(p.y - c.y, p.x - c.x), orig: items.map(clone) };
    } else drag = { kind: 'handle', h };
    return;
  }
  const id = pick(p);
  if (!id) {
    if (!ev.shiftKey) sel = [];
    drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y, click: true };
    renderSide();
    return;
  }
  if (ev.shiftKey && id !== START && id !== FINISH) { sel = sel.includes(id) ? sel.filter((q) => q !== id) : sel.filter((q) => q !== START && q !== FINISH).concat(id); renderSide(); return; }
  if (!sel.includes(id)) { sel = [id]; renderSide(); }
  pushUndo();
  drag = { kind: 'move', p0: p, orig: sel.map((q) => (q === START ? clone(M.start) : q === FINISH ? clone(M.finish) : clone(byId(q)))), moved: false };
});
function handleAt(sx, sy) {
  let best = null, bd = 13;
  for (const h of handles()) { const s = toScreen(h.x, h.y), d = Math.hypot(s.x - sx, s.y - sy); if (d < bd) { bd = d; best = h; } }
  return best;
}
canvas.addEventListener('pointermove', (ev) => {
  const r = canvas.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top, p = toWorld(sx, sy);
  mouse = { sx, sy, wx: p.x, wy: p.y };
  if (test) return;
  if (drawing) {
    const last = drawing.pts[drawing.pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > 10 / cam.z) drawing.pts.push({ x: p.x, y: p.y });
    if (drawing.kind === 'rail') snapTo(p, null);
    return;
  }
  if (!drag) { hover = handleAt(sx, sy) ? null : pick(p); canvas.style.cursor = handleAt(sx, sy) ? 'pointer' : hover ? 'move' : tool === 'select' ? 'default' : 'crosshair'; renderHint(); return; }
  snapHint = null;
  if (drag.kind === 'pan') { cam.x = drag.cx - (sx - drag.sx) / cam.z; cam.y = drag.cy - (sy - drag.sy) / cam.z; if (Math.hypot(sx - drag.sx, sy - drag.sy) > 4) drag.click = false; fly = null; return; }
  if (drag.kind === 'handle') { drag.h.apply(p, ev); for (const it of selItems()) touch(it); ver++; return; }
  if (drag.kind === 'rot') {
    let a = Math.atan2(p.y - drag.c.y, p.x - drag.c.x) - drag.a0;
    a = ev.shiftKey ? Math.round(a / D2R) * D2R : Math.round(a / (15 * D2R)) * 15 * D2R;
    selItems().forEach((it, i) => { rotateItem(it, drag.orig[i], drag.c, a); touch(it); });
    ver++; return;
  }
  if (drag.kind === 'move') {
    let dx = p.x - drag.p0.x, dy = p.y - drag.p0.y;
    if (!drag.moved && Math.hypot(dx, dy) * cam.z < 3) return;
    drag.moved = true;
    dx = snapG(dx, ev); dy = snapG(dy, ev);
    // jediná kolej: konce se přichytí k ostatním
    if (sel.length === 1 && byId(sel[0])?.type === 'rail' && !ev.altKey) {
      const it = byId(sel[0]), o = drag.orig[0], P = railPts(o);
      for (const e of [P[0], P[P.length - 1]]) {
        const s = snapTo({ x: e.x + p.x - drag.p0.x, y: e.y + p.y - drag.p0.y }, it.id);
        if (s) { dx = s.x - e.x; dy = s.y - e.y; break; }
      }
    }
    sel.forEach((id, i) => {
      const o = drag.orig[i];
      if (id === START) { M.start.x = o.x + dx; M.start.y = o.y + dy; }
      else if (id === FINISH) { M.finish.x = o.x + dx; M.finish.y = o.y + dy; }
      else { const it = byId(id); moveItem(it, o, dx, dy); touch(it); }
    });
    ver++;
  }
});
canvas.addEventListener('pointerup', () => {
  if (drawing) { finishDrawing(); return; }
  if (!drag) return;
  const d = drag; drag = null; snapHint = null;
  if (d.kind === 'pan') return;
  if (d.kind === 'move' && !d.moved) { undoS.pop(); return; }
  changed();
});
canvas.addEventListener('dblclick', (ev) => {
  if (test) return;
  const r = canvas.getBoundingClientRect(), p = toWorld(ev.clientX - r.left, ev.clientY - r.top);
  const it = byId(one());
  // dvojklik na tubu / kreslenou kolej = nový bod
  if (it?.pts) {
    let bi = -1, bd = 40 / cam.z;
    for (let i = 1; i < it.pts.length; i++) { const d = segDist(p, it.pts[i - 1], it.pts[i]); if (d < bd) { bd = d; bi = i; } }
    if (bi > 0) { pushUndo(); it.pts.splice(bi, 0, { x: Math.round(p.x), y: Math.round(p.y) }); touch(it); changed(); }
  }
});
canvas.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  if (test) return;
  const r = canvas.getBoundingClientRect();
  if (ev.ctrlKey || Math.abs(ev.deltaY) > 0 && !ev.shiftKey) zoomAt(ev.clientX - r.left, ev.clientY - r.top, Math.exp(-ev.deltaY * 0.0015));
  else { cam.x += ev.deltaY / cam.z; }
}, { passive: false });
function finishDrawing() {
  const d = drawing; drawing = null;
  if (d.pts.length < 3) { snapHint = null; return; }
  pushUndo();
  let pts = resample(d.pts, d.kind === 'tube' ? 55 : 34).map((q) => ({ x: Math.round(q.x), y: Math.round(q.y) }));
  if (d.kind === 'rail') {
    const s = snapTo(pts[pts.length - 1], null); if (s) pts[pts.length - 1] = { x: s.x, y: s.y };
    const it = newItem('rail', 0, 0); it.surf = lastSurf === 'wall' ? 'grass' : lastSurf; it.pts = pts; delete it.p0; it.p0 = pts[0]; it.p1 = pts[pts.length - 1]; it.c = pts[Math.floor(pts.length / 2)];
    touch(it); M.items.push(it); sel = [it.id];
    toast('Kolej nakreslená. Povrch změníš vpravo.');
  } else {
    const it = newItem('tube', 0, 0); it.pts = pts;
    touch(it); M.items.push(it); sel = [it.id];
    toast('Tuba nakreslená – kulička vjede do ústí (trychtýř) a vyjede na konci.');
  }
  snapHint = null;
  setTool('select');
  changed();
}

// ---------------------------------------------------------------- klávesy
window.addEventListener('keydown', (ev) => {
  if (ev.target?.matches?.('input, select, textarea')) return;
  const k = ev.key.toLowerCase(), ctrl = ev.ctrlKey || ev.metaKey;
  if (ctrl && k === 'z') { ev.preventDefault(); undo(); return; }
  if (ctrl && k === 'y') { ev.preventDefault(); redo(); return; }
  if (ctrl && k === 'd') { ev.preventDefault(); act('dup'); return; }
  if (ctrl && k === 'a') { ev.preventDefault(); sel = M.items.map((q) => q.id); renderSide(); return; }
  if (ev.key === ' ') { ev.preventDefault(); test ? stopTest() : startTest(); return; }
  if (test) return;
  if (ev.key === 'Escape') { if (drawing) drawing = null; else { sel = []; setTool('select'); renderSide(); } return; }
  if (ev.key === 'Delete' || ev.key === 'Backspace') { act('del'); return; }
  if (k === 'r') { act(ev.shiftKey ? 'rotL' : 'rotR'); return; }
  if (k === 'm') { act('mirror'); return; }
  if (k === 'f') { fit(); return; }
  if (k === 'n') { const it = byId(one()); if (it?.type === 'rail') addAfter(it); return; }
  if (k === 'v') setTool('select');
  if (k === 'k') setTool('rail');
  if (k === 't') setTool('tube');
  const ar = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  if (ar && sel.length) {
    ev.preventDefault();
    pushUndo();
    const s = ev.shiftKey ? 1 : 10;
    for (const id of sel) {
      if (id === START) { M.start.x += ar[0] * s; M.start.y += ar[1] * s; continue; }
      if (id === FINISH) { M.finish.x += ar[0] * s; M.finish.y += ar[1] * s; continue; }
      const it = byId(id); moveItem(it, clone(it), ar[0] * s, ar[1] * s); touch(it);
    }
    changed(false);
  }
});
function setTool(t) {
  tool = t;
  document.querySelectorAll('#tools button').forEach((b) => b.classList.toggle('on', b.dataset.tool === t));
  renderHint();
}
$('tools').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) setTool(b.dataset.tool); });

// ---------------------------------------------------------------- nabídka prvků
function thumb(key) {
  const c = document.createElement('canvas'), s = 2;
  c.width = 96 * s; c.height = 58 * s;
  const g = c.getContext('2d');
  const it = makePreset(key, 0, 0);
  if (it.type === 'tube') it.pts = [{ x: -150, y: -40 }, { x: -50, y: 40 }, { x: 60, y: -20 }, { x: 150, y: 40 }];
  if (it.type === 'cannon') { it.tx = 300; it.ty = -20; }
  const m = { items: [it], start: { x: -1e5, y: -1e5, w: 200, sl: 0, fl: false }, finish: { x: -1e5, y: -1e5, w: 200 } };
  const b = itemBox(it);
  const k = Math.min((96 * s - 10) / (b.x1 - b.x0), (58 * s - 10) / (b.y1 - b.y0), 1.2);
  g.translate(96 * s / 2, 58 * s / 2); g.scale(k, k); g.translate(-(b.x0 + b.x1) / 2, -(b.y0 + b.y1) / 2);
  try {
    const ms = { ...m, items: [it] };
    drawFreeStaticOnly(g, ms);
    drawFreeDynamic(g, ms, null, 0.4, null, 'back');
    drawFreeDynamic(g, ms, null, 0.4, null, 'front');
  } catch (e) { console.warn(e); }
  return c;
}
function drawFreeStaticOnly(g, m) {
  // bez startu a cíle (náhled jednoho prvku)
  const saveS = m.start, saveF = m.finish;
  drawFreeStatic(g, m, null, { count: 2, noStart: true });
  void saveS; void saveF;
}
function buildPalette() {
  const pal = $('pal');
  pal.innerHTML = '';
  for (const [g, name] of GROUPS) {
    const h = document.createElement('h3'); h.textContent = name; pal.appendChild(h);
    const wrap = document.createElement('div'); wrap.className = 'cards'; pal.appendChild(wrap);
    for (const [key, n] of PAL[g]) {
      const card = document.createElement('div');
      card.className = 'card'; card.dataset.key = key;
      { const pt = makePreset(key, 0, 0); card.title = DEFS[pt.type === 'rail' && pt.surf === 'wall' ? 'wall' : pt.type]?.tip || ''; }
      card.appendChild(thumb(key));
      const b = document.createElement('b'); b.textContent = n; card.appendChild(b);
      wrap.appendChild(card);
    }
  }
  // klik = přidat, tah na plátno = přidat na místo
  let pd = null;
  pal.addEventListener('pointerdown', (ev) => {
    const c = ev.target.closest('.card'); if (!c || test) return;
    pd = { key: c.dataset.key, x: ev.clientX, y: ev.clientY, drag: false, ic: c.querySelector('canvas') };
  });
  window.addEventListener('pointermove', (ev) => {
    if (!pd) return;
    if (!pd.drag && Math.hypot(ev.clientX - pd.x, ev.clientY - pd.y) > 8) {
      pd.drag = true;
      const gh = $('ghost'); gh.innerHTML = ''; const cv = pd.ic.cloneNode(); cv.getContext('2d').drawImage(pd.ic, 0, 0); cv.style.width = '96px'; cv.style.height = '58px'; gh.appendChild(cv); gh.style.display = 'block';
    }
    if (pd.drag) { const gh = $('ghost'); gh.style.left = ev.clientX + 'px'; gh.style.top = ev.clientY + 'px'; }
  });
  window.addEventListener('pointerup', (ev) => {
    if (!pd) return;
    const d = pd; pd = null; $('ghost').style.display = 'none';
    if (!d.drag) { addPreset(d.key); return; }
    const r = canvas.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
    addPreset(d.key, toWorld(ev.clientX - r.left, ev.clientY - r.top));
  });
}

// ---------------------------------------------------------------- panel vlastností
function slider(key, label, min, max, step, val, unit = '') {
  const shown = step < 1 ? (+val).toFixed(step < 0.1 ? 2 : 1) : Math.round(val);
  return `<div class="row"><label>${esc(label)} <span id="v_${key}">${shown}${unit}</span></label><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
}
const KEYS = `<div class="keys"><b>Ovládání</b><br>
  Klik = vybrat · tah = posunout · <kbd>Shift</kbd>+klik = víc prvků<br>
  Tah prázdným místem / pravým tlačítkem = posun pohledu · kolečko = zoom<br>
  <kbd>R</kbd> otočit o 15° · <kbd>M</kbd> zrcadlit · <kbd>Ctrl</kbd>+<kbd>D</kbd> kopie · <kbd>Del</kbd> smazat<br>
  <kbd>N</kbd> napojit další kolej · <kbd>K</kbd> kreslit kolej · <kbd>T</kbd> kreslit tubu<br>
  <kbd>Mezerník</kbd> pustit kuličky · <kbd>F</kbd> celá trať · <kbd>Alt</kbd> = bez mřížky</div>`;
function renderSide() {
  const side = $('side');
  const id = one();
  let h = '';
  if (!sel.length) {
    h += `<h2><span class="ic">🎢</span> ${esc(M.name)}</h2><p class="tip">Vlevo vyber prvek (klik ho přidá, tahem ho položíš kam chceš). Start s kuličkami i cíl můžeš chytit a posunout.</p>`;
    h += `<div class="btns"><button data-a="selStart">🚦 Upravit start</button><button data-a="selFinish">🏁 Upravit cíl</button><button data-a="fit">⤢ Celá trať</button></div>`;
    h += `<div class="row"><label>Název</label><input type="text" id="sName" maxlength="40" value="${esc(M.name)}"></div>`;
    h += `<div class="row"><label>Popis</label><textarea id="sDesc" maxlength="200">${esc(M.desc || '')}</textarea></div>`;
    h += `<div class="row"><label>Prostředí (obloha)</label><select id="sTheme"><option value="">Modrá obloha</option>${THEME_IDS.map((t) => `<option value="${t}"${M.theme === t ? ' selected' : ''}>${THEMES[t].icon} ${esc(THEMES[t].name)}</option>`).join('')}</select></div>`;
    h += `<div class="row"><label>Použít místo trati světa</label><select id="sSlot"><option value="">— ne —</option>${WORLD_MAPS.map((w) => `<option value="${w.id}"${M.slot === w.id ? ' selected' : ''}>${w.icon} ${esc(w.name)}</option>`).join('')}</select></div>`;
    h += `<div class="stat">Prvků na trati: <b>${M.items.length}</b></div>`;
    h += KEYS;
  } else if (id === START) {
    const s = M.start;
    h += `<h2><span class="ic">🚦</span> Start</h2><p class="tip">Plošina, na které kuličky čekají na zhasnutí světel. Chyť ji a posuň; oranžový úchyt vzadu mění délku a sklon. Když se kuličky nevejdou, přibude plošina nad ní.</p>`;
    h += slider('st_w', 'Délka plošiny', 120, 1600, 10, s.w) + slider('st_sl', 'Sklon', -0.2, 0.6, 0.01, s.sl);
    h += `<div class="btns"><button data-a="stFlip">⇄ Kuličky jedou ${s.fl ? 'doleva' : 'doprava'}</button></div>`;
    h += `<div class="stat">Kuliček v náhledu: <b>${nTest()}</b> (počet nahoře u tlačítka ▶)</div>`;
  } else if (id === FINISH) {
    h += `<h2><span class="ic">🏁</span> Cíl</h2><p class="tip">Koš, do kterého kuličky dojedou. Posuň ho pod konec trati.</p>`;
    h += slider('fi_w', 'Šířka', 120, 900, 10, M.finish.w);
  } else if (id) {
    const it = byId(id);
    const dk = it.type === 'rail' && it.surf === 'wall' ? 'wall' : it.type, D = DEFS[dk];
    h += `<h2><span class="ic">${D.i}</span> ${esc(D.n)}</h2><p class="tip">${esc(D.tip)}</p>`;
    if (it.type === 'rail') {
      h += `<div class="row"><label>Povrch</label><div class="surfs">${Object.entries(SURFS).map(([k, s]) => `<div class="surf${it.surf === k ? ' on' : ''}" data-surf="${k}" title="${esc(s.d)}"><i style="background:${s.col}"></i>${esc(s.n)}</div>`).join('')}</div></div>`;
      if (SURFS[it.surf]) h += `<p class="tip">${esc(SURFS[it.surf].n)}: ${esc(SURFS[it.surf].d)}${it.surf === 'boost' ? ' (šipky ukazují směr – „Obrátit směr" je otočí)' : ''}.</p>`;
    }
    if (it.type === 'funnel') h += `<div class="row"><label>Materiál</label><div class="surfs">${['wood', 'stone', 'grass', 'ice'].map((k) => `<div class="surf${it.surf === k ? ' on' : ''}" data-fsurf="${k}"><i style="background:${SURFS[k].col}"></i>${esc(SURFS[k].n)}</div>`).join('')}</div></div>`;
    for (const [k, lab, a, b, st] of D.P) {
      if ((it.type === 'rail' && it.pts && (k === 'wav' || k === 'wn')) || (k === 'wn' && !it.wav)) continue;
      if (k === 'mode') { h += `<div class="row"><label>${esc(lab)}</label><div class="seg">${MODES[it.type].map((m, i) => `<button data-mode="${i}" class="${it.mode === i ? 'on' : ''}">${esc(m)}</button>`).join('')}</div></div>`; continue; }
      if (k === 'walls') { h += `<div class="btns"><button data-a="walls" class="${it.walls ? 'on' : ''}">${it.walls ? '✓ ' : ''}Boční stěny</button></div>`; continue; }
      if (k === 'per' && it.type === 'switch' && it.mode !== 2) continue;
      if (k === 'per' && it.type === 'trapdoor' && false) continue;
      h += slider(k, lab, a, b, st, it[k]);
    }
    h += `<div class="btns">`;
    if (it.type === 'rail') h += `<button data-a="next" title="N">➕ Napojit kolej</button>${it.pts ? '' : '<button data-a="straight">📏 Narovnat</button>'}<button data-a="reverse">⇆ Obrátit směr</button>`;
    h += `<button data-a="rotL" title="Shift+R">↺ 15°</button><button data-a="rotR" title="R">↻ 15°</button><button data-a="mirror" title="M">⇋ Zrcadlit</button>`;
    h += `<button data-a="dup" title="Ctrl+D">⧉ Kopie</button><button data-a="front">⬆ Dopředu</button><button data-a="back">⬇ Dozadu</button><button data-a="del" class="danger" title="Delete">🗑 Smazat</button></div>`;
    if (it.type === 'tube') h += `<p class="tip">Body tuby táhni myší, <b>dvojklik</b> na tubu přidá bod, <b>pravé tlačítko</b> na bodu ho smaže. Kulička vjede do trychtýře na začátku.</p>`;
    if (it.type === 'cannon') h += `<p class="tip">Červenobílý terč táhni tam, kam má dělo střílet. Tečkovaná čára ukazuje let kuličky.</p>`;
    if (it.type === 'lift') h += `<p class="tip">Kuličky vjíždějí do výtahu zleva dole a vyjíždějí vpravo nahoře (zrcadlením opačně). K výjezdu napoj kolej.</p>`;
    h += KEYS;
  } else {
    h += `<h2><span class="ic">🧩</span> ${sel.length} prvků</h2><p class="tip">Táhni je všechny najednou, nebo je otoč / zkopíruj.</p>`;
    h += `<div class="btns"><button data-a="rotL">↺ 15°</button><button data-a="rotR">↻ 15°</button><button data-a="mirror">⇋ Zrcadlit</button><button data-a="dup">⧉ Kopie</button><button data-a="del" class="danger">🗑 Smazat</button></div>`;
    h += KEYS;
  }
  side.innerHTML = h;
  renderHint();
}
let sliderUndoT = 0;
$('side').addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'sName') { M.name = t.value.slice(0, 40) || 'Moje trať'; $('mapName').value = M.name; scheduleSave(); return; }
  if (t.id === 'sDesc') { M.desc = t.value.slice(0, 200); scheduleSave(); return; }
  const k = t.dataset.k; if (!k) return;
  if (performance.now() - sliderUndoT > 900) pushUndo();
  sliderUndoT = performance.now();
  const v = +t.value;
  const lab = $('v_' + k); if (lab) lab.textContent = t.step < 1 ? v.toFixed(+t.step < 0.1 ? 2 : 1) : Math.round(v);
  if (k === 'st_w') M.start.w = v; else if (k === 'st_sl') M.start.sl = v; else if (k === 'fi_w') M.finish.w = v;
  else { const it = byId(one()); if (!it) return; it[k] = v; touch(it); if (k === 'wav' && (v > 0) !== !!$('v_wn')) { changed(); return; } }
  changed(false);
});
$('side').addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.id === 'sTheme') { pushUndo(); M.theme = t.value; changed(false); }
  if (t.id === 'sSlot') {
    pushUndo(); M.slot = t.value;
    // jedna trať světa = jedna náhrada
    if (M.slot) for (const m of loadFreeMaps()) if (m.id !== M.id && m.slot === M.slot) { m.slot = ''; saveFreeMap(m); }
    changed(false);
    toast(M.slot ? 'Ve Světě kuliček se místo této tratě světa pojede tvoje trať.' : 'Trať světa zůstane původní.');
  }
});
$('side').addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-a],[data-surf],[data-fsurf],[data-mode]');
  if (!t) return;
  const it = byId(one());
  if (t.dataset.surf && it) { pushUndo(); it.surf = t.dataset.surf; lastSurf = it.surf; if (it.surf === 'wall') it.t = Math.min(it.t, 18); touch(it); changed(); return; }
  if (t.dataset.fsurf && it) { pushUndo(); it.surf = t.dataset.fsurf; changed(); return; }
  if (t.dataset.mode != null && it) { pushUndo(); it.mode = +t.dataset.mode; changed(); return; }
  const a = t.dataset.a;
  if (a === 'selStart') { sel = [START]; flyTo(startBox()); renderSide(); return; }
  if (a === 'selFinish') { sel = [FINISH]; flyTo(finishBox()); renderSide(); return; }
  if (a === 'fit') { fit(); return; }
  if (a === 'stFlip') { pushUndo(); M.start.fl = !M.start.fl; changed(); return; }
  if (a === 'walls' && it) { pushUndo(); it.walls = it.walls ? 0 : 1; touch(it); changed(); return; }
  act(a);
});
function flyTo(b) { fly = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: Math.max(0.3, Math.min(1.1, Math.min(W / (b.x1 - b.x0 + 300), H / (b.y1 - b.y0 + 300)))) }; }
function renderHint() {
  let t = '';
  if (test) t = 'Zkušební jízda – <kbd>Mezerník</kbd> nebo ■ ji zastaví.';
  else if (tool === 'rail') t = '✏️ Táhni myší a nakresli kolej (konce se přichytí). <kbd>Esc</kbd> zpět na výběr.';
  else if (tool === 'tube') t = '🧪 Táhni myší od ústí tuby k jejímu konci. Kulička pojede ve směru kreslení.';
  else if (drag?.kind === 'handle') t = drag.h.tip;
  else if (!sel.length) t = 'Klikni na prvek v nabídce vlevo, nebo ho přetáhni na plochu. Start a cíl se dají chytit a posunout.';
  else if (one() === START) t = 'Start: tahem posuneš celou plošinu i s kuličkami, oranžový úchyt mění délku a sklon.';
  else if (byId(one())?.type === 'rail') t = 'Modré úchyty = konce (přichytí se k jiným kolejím), žlutý = prohnutí, zelený = otočení. <kbd>N</kbd> napojí další kolej.';
  else if (one()) t = 'Táhni prvek myší · zelený úchyt otáčí · oranžový mění velikost · <kbd>R</kbd> otočit · <kbd>M</kbd> zrcadlit';
  $('hint').innerHTML = t;
}

// ---------------------------------------------------------------- kreslení editoru
function viewRect() { return { x0: cam.x - W / 2 / cam.z, x1: cam.x + W / 2 / cam.z, y0: cam.y - H / 2 / cam.z, y1: cam.y + H / 2 / cam.z }; }
function worldT(g) { g.setTransform(dpr * cam.z, 0, 0, dpr * cam.z, dpr * (W / 2 - cam.x * cam.z), dpr * (H / 2 - cam.y * cam.z)); }
function drawStaticCache() {
  const key = `${ver}|${cam.x.toFixed(2)}|${cam.y.toFixed(2)}|${cam.z.toFixed(4)}|${canvas.width}|${canvas.height}|${nTest()}|${M.theme}`;
  if (cache.key === key) return;
  cache.key = key;
  const c = cache.c;
  if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawSky(g, c.width, c.height, cam.x * cam.z * dpr, cam.y * cam.z * dpr, THEMES[M.theme] || null, 0);
  worldT(g);
  // jemná mřížka
  const v = viewRect(), step = cam.z > 0.5 ? 50 : 100;
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1 / cam.z;
  g.beginPath();
  for (let x = Math.floor(v.x0 / step) * step; x < v.x1; x += step) { g.moveTo(x, v.y0); g.lineTo(x, v.y1); }
  for (let y = Math.floor(v.y0 / step) * step; y < v.y1; y += step) { g.moveTo(v.x0, y); g.lineTo(v.x1, y); }
  g.stroke();
  drawFreeStatic(g, M, v, { count: nTest(), edit: true });
}
function draw() {
  drawStaticCache();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(cache.c, 0, 0);
  worldT(ctx);
  const now = performance.now() / 1000, v = viewRect();
  drawFreeDynamic(ctx, M, null, now, v, 'back', null);
  drawStartLights(ctx, M.start, nTest(), 0, false);
  // kuličky na startu (náhled)
  const lay = startLayout(M.start, nTest());
  lay.slots.forEach((s, i) => previewMarble(ctx, s.x, s.surf - 20.5, 20, TEAMS[i % TEAMS.length].color));
  drawFreeDynamic(ctx, M, null, now, v, 'front', null);
  drawOverlay();
}
function drawOverlay() {
  const lw = 1 / cam.z;
  ctx.save();
  // najetí myší
  if (hover && !sel.includes(hover) && !drag) outline(hover, 'rgba(255,255,255,0.85)', 2.5 * lw, [6 * lw, 5 * lw]);
  for (const id of sel) outline(id, '#ffcf33', 3 * lw, [8 * lw, 6 * lw]);
  // úchyty
  for (const h of handles()) {
    const r = 8 * lw;
    ctx.beginPath();
    if (h.shape === 'ctl') { ctx.moveTo(h.x, h.y - r * 1.3); ctx.lineTo(h.x + r * 1.3, h.y); ctx.lineTo(h.x, h.y + r * 1.3); ctx.lineTo(h.x - r * 1.3, h.y); ctx.closePath(); ctx.fillStyle = '#ffcf33'; }
    else if (h.shape === 'size') { ctx.rect(h.x - r, h.y - r, r * 2, r * 2); ctx.fillStyle = '#ff8a3a'; }
    else if (h.shape === 'rot') { ctx.arc(h.x, h.y, r * 1.15, 0, TAU); ctx.fillStyle = '#5fd16a'; }
    else if (h.shape === 'target') { ctx.arc(h.x, h.y, r * 1.2, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.01)'; }
    else if (h.shape === 'pt') { ctx.arc(h.x, h.y, r * 0.8, 0, TAU); ctx.fillStyle = '#ffffff'; }
    else { ctx.arc(h.x, h.y, r, 0, TAU); ctx.fillStyle = '#3d97e3'; }
    ctx.fill(); ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 2.5 * lw; ctx.setLineDash([]); ctx.stroke();
    if (h.shape === 'rot') {
      ctx.beginPath(); ctx.arc(h.x, h.y, r * 0.6, -2.4, 1.2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * lw; ctx.stroke();
      const id = one(), it = byId(id);
      if (it) { const c = itemCenter(it); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(h.x, h.y); ctx.setLineDash([4 * lw, 4 * lw]); ctx.strokeStyle = 'rgba(42,26,12,0.5)'; ctx.lineWidth = 1.5 * lw; ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  // body, ke kterým se dá přichytit (při tahu konců a kreslení)
  if ((drag && (drag.kind === 'handle' || drag.kind === 'move')) || drawing?.kind === 'rail') {
    for (const s of snapPoints(M)) {
      ctx.beginPath(); ctx.arc(s.x, s.y, 7 * lw, 0, TAU);
      ctx.fillStyle = s.k === 'in' ? 'rgba(95,209,106,0.85)' : s.k === 'out' ? 'rgba(255,138,58,0.85)' : 'rgba(61,151,227,0.75)';
      ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * lw; ctx.stroke();
    }
  }
  if (snapHint) { ctx.beginPath(); ctx.arc(snapHint.x, snapHint.y, 16 * lw, 0, TAU); ctx.strokeStyle = '#ffcf33'; ctx.lineWidth = 4 * lw; ctx.stroke(); }
  if (drawing) {
    ctx.beginPath(); drawing.pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.strokeStyle = drawing.kind === 'tube' ? 'rgba(140,210,255,0.85)' : 'rgba(114,197,44,0.95)'; ctx.lineWidth = drawing.kind === 'tube' ? 50 : 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 2 * lw; ctx.stroke();
  }
  ctx.restore();
}
function outline(id, col, lw, dash) {
  ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw;
  if (id === START || id === FINISH) { const b = id === START ? startBox() : finishBox(); ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); ctx.setLineDash([]); return; }
  const it = byId(id);
  if (!it) return;
  if (it.type === 'rail' || it.type === 'tube' || it.type === 'loop') {
    const P = it.type === 'rail' ? railPts(it) : tubePts(it), w = it.type === 'rail' ? it.t + 16 : 70;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); P.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
    ctx.globalAlpha = 0.28; ctx.lineWidth = w; ctx.setLineDash([]); ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
    return;
  }
  const r = localRect(it), T = tf(it), c = [T(r[0], r[1]), T(r[2], r[1]), T(r[2], r[3]), T(r[0], r[3])];
  ctx.beginPath(); c.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.stroke();
  ctx.setLineDash([]);
}

// ---------------------------------------------------------------- zkušební jízda
function startTest() {
  if (test) return;
  const n = nTest(), NT = TEAMS.length;
  const teams = Array.from({ length: n }, (_, i) => (i < NT ? TEAMS[i] : { ...TEAMS[i % NT], id: TEAMS[i % NT].id + (Math.floor(i / NT) + 1), name: TEAMS[i % NT].name + ' ' + (Math.floor(i / NT) + 1) }));
  const seq = freeSequence(clone(M));
  try {
    test = new Race({ map: { id: M.id, name: M.name, sequence: seq, flow: false }, seed: 'test:' + Date.now(), teams, sequence: seq, theme: THEMES[M.theme] || null, fieldSize: n });
  } catch (e) { console.error(e); toast('Trať nejde spustit: ' + e.message, true); test = null; return; }
  test.start();
  $('mini').style.display = 'block';
  renderer = renderer || new Renderer(canvas, $('mini'));
  renderer.resize();
  renderer.setRace(test);
  acc = 0;
  $('play').textContent = '■ Zastavit'; $('play').classList.add('on');
  renderHint();
}
function stopTest() {
  test = null;
  $('mini').style.display = 'none';
  $('play').textContent = '▶ Pustit kuličky'; $('play').classList.remove('on');
  $('testInfo').textContent = '';
  resize(); renderHint();
}
function stepTest(dt) {
  acc += dt * 1000 * testSpeed;
  let n = 0;
  while (acc >= STEP_MS && n < 40 * testSpeed && test.state !== 'finished') { test.step(); acc -= STEP_MS; n++; }
  if (acc > STEP_MS * 10) acc = 0;
  const done = test.marbles.filter((m) => m.finished).length;
  $('testInfo').textContent = `⏱ ${Math.max(0, test.time).toFixed(1)} s · v cíli ${done}/${test.marbles.length}`;
  if (test.state === 'finished' && !test.reported) {
    test.reported = true;
    const tm = test.finishOrder.map((m) => m.finishTime);
    toast(done === test.marbles.length ? `🏆 Dojely všechny (${done}) · vítěz ${tm[0].toFixed(1)} s, poslední ${tm[tm.length - 1].toFixed(1)} s` : `Dojelo ${done} z ${test.marbles.length}.`, done < test.marbles.length);
  }
}

function frame() {
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;
  if (test) { stepTest(dt); renderer.draw(dt); }
  else {
    if (fly) {
      cam.x += (fly.x - cam.x) * 0.18; cam.y += (fly.y - cam.y) * 0.18; cam.z += (fly.z - cam.z) * 0.18;
      if (Math.hypot(fly.x - cam.x, fly.y - cam.y) * cam.z < 0.5 && Math.abs(fly.z - cam.z) < 0.002) fly = null;
    }
    draw();
  }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- horní lišta
$('mapSel').onchange = () => { const m = loadFreeMaps().find((q) => q.id === $('mapSel').value); if (m) loadMap(m); };
$('mapName').oninput = () => { M.name = $('mapName').value.slice(0, 40) || 'Moje trať'; scheduleSave(); };
$('newMap').onclick = () => { const m = blankFreeMap(); saveFreeMap(m); loadMap(m); toast('Nová trať – přidávej prvky z nabídky vlevo.'); };
$('undo').onclick = undo; $('redo').onclick = redo; $('fit').onclick = () => fit();
$('zoom').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) zoomAt(W / 2, H / 2, +b.dataset.z); });
$('play').onclick = () => (test ? stopTest() : startTest());
$('testSpeed').onchange = () => (testSpeed = +$('testSpeed').value);
$('testN').onchange = () => { cache.key = ''; renderSide(); };
$('raceBtn').onclick = () => { saveFreeMap(clone(M)); location.href = 'index.html?map=' + encodeURIComponent(M.id); };
$('menuBtn').onclick = (ev) => { ev.stopPropagation(); $('menu').hidden = !$('menu').hidden; };
document.addEventListener('click', () => { $('menu').hidden = true; });
$('menu').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  const m = b.dataset.m;
  if (m === 'settings') { sel = []; renderSide(); }
  else if (m === 'dup') { const c = clone(M); c.id = newFreeMapId(); c.name = (M.name + ' (kopie)').slice(0, 40); c.slot = ''; saveFreeMap(c); loadMap(c); toast('Kopie vytvořena.'); }
  else if (m === 'export') { download(M.id + '.json', JSON.stringify(clone(M), null, 1)); toast('Trať stažená – dej soubor do složky maps/ a bude součástí hry.'); }
  else if (m === 'import') $('importFile').click();
  else if (m === 'del') {
    if (!confirm(`Smazat trať „${M.name}“? Nejde to vrátit.`)) return;
    deleteFreeMap(M.id);
    const rest = loadFreeMaps();
    loadMap(rest[0] || (() => { const n = blankFreeMap(); saveFreeMap(n); return n; })());
  }
});
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('importFile').onchange = async () => {
  const f = $('importFile').files[0]; if (!f) return;
  try {
    const m = sanitizeFreeMap(JSON.parse(await f.text()));
    if (!m) throw new Error('to není trať ze stavebnice');
    saveFreeMap(m); loadMap(m); toast('Trať načtena ✓');
  } catch (e) { toast('Načtení selhalo: ' + e.message, true); }
  $('importFile').value = '';
};
window.addEventListener('resize', () => { resize(); if (renderer && test) renderer.resize(); });

// ---------------------------------------------------------------- spuštění
resize();
{
  const want = new URLSearchParams(location.search).get('map');
  const maps = loadFreeMaps();
  let m = maps.find((q) => q.id === want) || maps[0];
  if (!m) { m = blankFreeMap(); saveFreeMap(m); }
  M = sanitizeFreeMap(m);
  loadMap(M);
}
buildPalette();
renderSide();
requestAnimationFrame(frame);

// ladění (konzole / testy): editorDebug.run(sekund, kuliček) – jízda bez vykreslování
window.editorDebug = {
  get map() { return M; }, get test() { return test; }, get sel() { return sel; }, get cam() { return cam; },
  load(m) { const s = sanitizeFreeMap(m); saveFreeMap(s); loadMap(s); },
  add(key, x, y) { addPreset(key, { x, y }); return byId(one()); },
  select(ids) { sel = ids; renderSide(); },
  run(sec = 60, n = 8, budgetMs = 30000) {
    $('testN').value = String(n); startTest();
    const t0 = performance.now();
    while (test.time < sec && test.marbles.some((m) => !m.finished) && performance.now() - t0 < budgetMs) test.step();
    const r = { t: +test.time.toFixed(1), done: test.marbles.filter((m) => m.finished).length, times: test.finishOrder.map((m) => +m.finishTime.toFixed(1)), nudges: test.marbles.reduce((a, m) => a + m.nudges, 0), pos: test.marbles.filter((m) => !m.finished).map((m) => [Math.round(m.body.position.x), Math.round(m.body.position.y)]) };
    return r;
  },
  stop() { stopTest(); },
  buildOnly(n = 8) { const t0 = performance.now(); const tr = buildFreeTrack(clone(M), makeRng('x'), n); return { ms: Math.round(performance.now() - t0), bodies: tr.bodies.length, cells: tr.free.field.nx * tr.free.field.ny, D0: tr.free.D0 }; },
  raceOnly(n = 8) {
    const NT = TEAMS.length, teams = Array.from({ length: n }, (_, i) => ({ ...TEAMS[i % NT], id: TEAMS[i % NT].id + i }));
    const seq = freeSequence(clone(M)), t0 = performance.now();
    const r = new Race({ map: { id: M.id, name: M.name, sequence: seq, flow: false }, seed: 'dbg', teams, sequence: seq, theme: null, fieldSize: n });
    r.start(); const t1 = performance.now();
    for (let i = 0; i < 30; i++) r.step();
    return { build: Math.round(t1 - t0), steps30: Math.round(performance.now() - t1), time: r.time };
  },
  steps(k) { for (let i = 0; i < k && test; i++) test.step(); },
  fit() { fit(true); },
  cam(x, y, z) { cam = { x, y, z }; fly = null; },
};
