// Volná stavebnice tratí (pinballový styl). Trať = start + cíl + libovolně umístěné a natočené prvky:
// koleje (oblouk / vlnka / kreslená), zdi a stropy jen kde je uživatel chce, schody, trychtýře, bedny,
// odrážeče, kolíky, plinko, mlýnky, drtiče, kladiva, pálky, houpačky, výhybky, propadla, závory, čekárny,
// a doprava: tuba, looping, dělo, páternoster. Pořadí v závodě počítá „mapa vzdálenosti" k cíli po mřížce
// (gravitace: dolů levně, nahoru draze; tuby, děla a výtahy jsou zkratky v mapě).
const { Bodies, Body, Constraint } = Matter;
import { MAP_DATA } from './map-data.js';

const STEP = 1 / 180, STEP_MS = 1000 / 180;
const R0 = 20; // poloměr kuličky
const D2R = Math.PI / 180;
const clampN = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };

// ---------------------------------------------------------------- katalog prvků
export const SURFS = {
  grass: { n: 'Tráva', d: 'běžná kolej', col: '#62b62a' },
  stone: { n: 'Kámen', d: 'tvrdá, víc odráží', col: '#9aa0ad' },
  wood: { n: 'Dřevo', d: 'most z prken', col: '#b9773a' },
  ice: { n: 'Led', d: 'rychlá – klouže', col: '#bfe8fa' },
  sand: { n: 'Písek', d: 'pomalá', col: '#e8c27a' },
  mud: { n: 'Bahno', d: 'velmi pomalá', col: '#6b4423' },
  boost: { n: 'Zrychlovač', d: 'žene kuličky po šipkách', col: '#ffcf33' },
  wall: { n: 'Zeď', d: 'stěna / strop', col: '#5d6271' },
};
const REST = { grass: 0.2, stone: 0.3, wood: 0.32, ice: 0.12, sand: 0.05, mud: 0.02, boost: 0.2, wall: 0.3 };

// P: [klíč, popis, min, max, krok, jednotka]
export const DEFS = {
  rail: { n: 'Kolej', i: '〰', g: 'track', tip: 'Rovná nebo prohnutá kolej. Táhni konce a prostřední úchyt.', P: [['wav', 'Vlnky – výška', 0, 40, 1], ['wn', 'Vlnky – počet', 1, 12, 1], ['t', 'Tloušťka', 12, 40, 1]] },
  wall: { n: 'Zeď / strop', i: '▮', g: 'track', tip: 'Zeď nebo strop – jen tam, kde nechceš, aby kuličky vyletěly.', P: [['t', 'Tloušťka', 12, 40, 1]] },
  stairs: { n: 'Schody', i: '▟', g: 'track', tip: 'Kuličky skáčou ze schodu na schod.', P: [['n', 'Počet schodů', 2, 12, 1], ['sw', 'Šířka schodu', 40, 140, 5], ['sh', 'Výška schodu', 14, 60, 2]] },
  funnel: { n: 'Trychtýř', i: '⏬', g: 'track', tip: 'Posbírá kuličky a pustí je úzkým hrdlem.', P: [['w', 'Šířka nahoře', 140, 700, 10], ['h', 'Výška', 60, 400, 10], ['gap', 'Hrdlo', 46, 140, 2]] },
  crate: { n: 'Bedna', i: '📦', g: 'track', tip: 'Dřevěná bedna – překážka, přes kterou se dá přeskočit.', P: [['w', 'Šířka', 24, 200, 2], ['h', 'Výška', 14, 160, 2]] },

  bumper: { n: 'Odrážeč', i: '🔴', g: 'pin', tip: 'Pinballový odrážeč – kuličku odpálí pryč.', P: [['r', 'Velikost', 14, 60, 1]] },
  peg: { n: 'Kolík', i: '•', g: 'pin', tip: 'Malý kolík, o který se kuličky odrazí.', P: [['r', 'Velikost', 5, 24, 1]] },
  plinko: { n: 'Plinko', i: '⁘', g: 'pin', tip: 'Deska s kolíky – kulička náhodně padá doleva nebo doprava.', P: [['cols', 'Sloupce', 2, 12, 1], ['rows', 'Řady', 2, 14, 1], ['sp', 'Rozestup', 62, 110, 2], ['walls', 'Boční stěny', 0, 1, 1]] },
  spinner: { n: 'Mlýnek', i: '✢', g: 'pin', tip: 'Otáčivý mlýnek s lopatkami.', P: [['r', 'Poloměr', 40, 180, 5], ['arms', 'Lopatky', 2, 6, 1], ['spd', 'Rychlost (°/s)', -360, 360, 10]] },
  grinder: { n: 'Drtič', i: '⚙', g: 'pin', tip: 'Dvě ozubená kola – kuličky se protlačí mezerou.', P: [['r', 'Velikost kol', 36, 110, 2], ['gap', 'Mezera', 44, 90, 1], ['spd', 'Rychlost (°/s)', 20, 240, 5]] },
  hammer: { n: 'Kladivo', i: '🔨', g: 'pin', tip: 'Houpající se kladivo – načasuj průjezd.', P: [['len', 'Délka', 60, 260, 5], ['amp', 'Rozkmit (°)', 10, 80, 1], ['per', 'Perioda (s)', 1, 6, 0.1]] },
  flipper: { n: 'Pálka', i: '🏓', g: 'pin', tip: 'Automatická pinballová pálka – odpaluje kuličky.', P: [['len', 'Délka', 60, 160, 5], ['per', 'Perioda (s)', 0.6, 4, 0.1]] },
  seesaw: { n: 'Houpačka', i: '⚖', g: 'pin', tip: 'Prkno na čepu – nakloní se podle kuliček.', P: [['len', 'Délka', 120, 400, 10]] },

  switch: { n: 'Výhybka', i: '⑂', g: 'split', tip: 'Pošle kuličky doleva nebo doprava – střídavě, náhodně nebo podle času.', P: [['len', 'Délka', 60, 200, 5], ['ang', 'Úhel (°)', 15, 60, 1], ['mode', 'Režim', 0, 2, 1], ['per', 'Perioda (s)', 1, 8, 0.5]] },
  trapdoor: { n: 'Propadlo', i: '⬇', g: 'split', tip: 'Část podlahy, která se otevírá – pod ní dej tubu nebo jinou cestu.', P: [['w', 'Šířka', 50, 200, 5], ['per', 'Perioda (s)', 1, 10, 0.5], ['open', 'Otevřeno (podíl)', 0.1, 0.8, 0.05], ['mode', 'Náhodně', 0, 1, 1]] },
  gate: { n: 'Závora', i: '🚧', g: 'split', tip: 'Závora na koleji – chvíli zavřená, chvíli otevřená. Nikoho neskřípne.', P: [['h', 'Výška', 30, 120, 2], ['per', 'Perioda (s)', 1, 8, 0.5], ['open', 'Otevřeno (podíl)', 0.2, 0.9, 0.05]] },
  wait: { n: 'Čekárna', i: '⏳', g: 'split', tip: 'Plošina, která počká na více kuliček (nebo na čas) a pak je pustí.', P: [['w', 'Šířka', 120, 400, 10], ['n', 'Čeká na kuliček', 2, 10, 1], ['t', 'Nejdéle (s)', 1, 15, 0.5]] },

  tube: { n: 'Tuba', i: '🧪', g: 'move', tip: 'Skleněná tuba – nasaje kuličku u ústí a dopraví ji na konec. Body táhni, dvojklikem přidáš.', P: [['spd', 'Rychlost', 200, 1100, 20]] },
  loop: { n: 'Looping', i: '➰', g: 'move', tip: 'Smyčka – kulička projede kruh a pokračuje dál.', P: [['r', 'Poloměr', 60, 200, 5], ['spd', 'Rychlost', 300, 1100, 20]] },
  cannon: { n: 'Dělo', i: '💣', g: 'move', tip: 'Nabere kuličku a vystřelí ji na cíl (táhni terč).', P: [['arc', 'Výška oblouku', 30, 600, 10], ['rate', 'Kadence (s)', 0.2, 2, 0.05]] },
  lift: { n: 'Výtah', i: '🛗', g: 'move', tip: 'Páternoster – police jezdí pořád dokola a vyvezou kuličky nahoru.', P: [['H', 'Výška', 120, 1200, 10], ['W', 'Šířka', 100, 200, 5], ['spd', 'Rychlost', 60, 400, 10], ['gap', 'Rozestup polic', 90, 300, 10]] },
};
export const GROUPS = [['track', 'Dráha'], ['pin', 'Pinball'], ['split', 'Rozcestí'], ['move', 'Doprava']];
export const MODES = { switch: ['střídavě', 'náhodně', 'podle času'], trapdoor: ['podle času', 'náhodně'] };

let uid = 0;
export const newId = () => 'i' + Date.now().toString(36).slice(-5) + (uid++).toString(36) + Math.floor(Math.random() * 1296).toString(36);

// výchozí prvek v bodě (x, y)
export function newItem(type, x, y) {
  const b = { id: newId(), type, x: Math.round(x), y: Math.round(y), rot: 0, fl: false };
  switch (type) {
    case 'rail': return { id: b.id, type, p0: { x: x - 150, y: y - 15 }, p1: { x: x + 150, y: y + 15 }, c: { x, y }, surf: 'grass', t: 18, wav: 0, wn: 3 };
    case 'wall': return { id: b.id, type: 'rail', p0: { x, y: y - 120 }, p1: { x, y: y + 120 }, c: { x, y }, surf: 'wall', t: 16, wav: 0, wn: 3 };
    case 'stairs': return { ...b, n: 5, sw: 70, sh: 28 };
    case 'funnel': return { ...b, w: 340, h: 160, gap: 56, surf: 'wood' };
    case 'crate': return { ...b, w: 46, h: 20 };
    case 'bumper': return { ...b, r: 28 };
    case 'peg': return { ...b, r: 9 };
    case 'plinko': return { ...b, cols: 5, rows: 5, sp: 72, walls: 1 };
    case 'spinner': return { ...b, r: 80, arms: 4, spd: 90 };
    case 'grinder': return { ...b, r: 60, gap: 48, spd: 70 };
    case 'hammer': return { ...b, len: 150, amp: 45, per: 2.6 };
    case 'flipper': return { ...b, len: 100, per: 1.6 };
    case 'seesaw': return { ...b, len: 220 };
    case 'switch': return { ...b, len: 110, ang: 32, mode: 0, per: 3 };
    case 'trapdoor': return { ...b, w: 110, per: 4, open: 0.35, mode: 0 };
    case 'gate': return { ...b, h: 60, per: 3, open: 0.55 };
    case 'wait': return { ...b, w: 200, n: 3, t: 5 };
    case 'tube': return { id: b.id, type, spd: 600, pts: [{ x: x - 160, y: y - 60 }, { x: x - 40, y: y + 40 }, { x: x + 80, y: y - 20 }, { x: x + 170, y: y + 50 }] };
    case 'loop': return { ...b, r: 100, spd: 650 };
    case 'cannon': return { ...b, tx: x + 420, ty: y - 60, arc: 160, rate: 0.5 };
    case 'lift': return { ...b, H: 420, W: 130, spd: 160, gap: 140 };
  }
  return b;
}
export const DEFAULT_START = { x: 700, y: 0, w: 520, sl: 0.1, fl: false };
export const DEFAULT_FINISH = { x: 900, y: 900, w: 320 };

export function blankFreeMap(name = 'Moje trať') {
  const items = [];
  const r1 = newItem('rail', 0, 0); r1.p0 = { x: 760, y: 60 }; r1.p1 = { x: 1240, y: 130 }; r1.c = { x: 1000, y: 95 };
  const r2 = newItem('rail', 0, 0); r2.p0 = { x: 1400, y: 300 }; r2.p1 = { x: 880, y: 400 }; r2.c = { x: 1140, y: 350 }; r2.surf = 'wood';
  const r3 = newItem('rail', 0, 0); r3.p0 = { x: 720, y: 560 }; r3.p1 = { x: 1200, y: 660 }; r3.c = { x: 960, y: 640 }; r3.wav = 14; r3.wn = 3;
  const w1 = newItem('wall', 1440, 210);
  const bp = newItem('bumper', 1000, 230);
  items.push(r1, w1, r2, bp, r3);
  return { id: newFreeMapId(), name, desc: '', theme: '', slot: '', v: 2, start: { ...DEFAULT_START, x: 720, y: 40 }, finish: { x: 1400, y: 860, w: 320 }, items };
}

// ---------------------------------------------------------------- uložení
const KEY = 'marble-cup-free';
export const newFreeMapId = () => 'vol-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
const P2 = (p, d) => ({ x: clampN(p?.x, -50000, 50000, d.x), y: clampN(p?.y, -50000, 50000, d.y) });
export function sanitizeItem(it) {
  if (!it || typeof it !== 'object' || !DEFS[it.type === 'rail' && it.surf === 'wall' ? 'wall' : it.type]) return null;
  const base = newItem(it.type, 0, 0);
  const o = { ...base, id: typeof it.id === 'string' ? it.id.slice(0, 24) : newId() };
  if (it.type === 'rail') {
    o.p0 = P2(it.p0, { x: -150, y: 0 }); o.p1 = P2(it.p1, { x: 150, y: 0 }); o.c = P2(it.c, { x: (o.p0.x + o.p1.x) / 2, y: (o.p0.y + o.p1.y) / 2 });
    o.surf = SURFS[it.surf] ? it.surf : 'grass';
    o.t = clampN(it.t, 10, 50, 18); o.wav = clampN(it.wav, 0, 60, 0); o.wn = clampN(it.wn, 1, 20, 3);
    if (Array.isArray(it.pts) && it.pts.length >= 2) o.pts = it.pts.slice(0, 400).map((p) => P2(p, { x: 0, y: 0 }));
    return o;
  }
  if (it.type === 'tube') {
    o.pts = Array.isArray(it.pts) && it.pts.length >= 2 ? it.pts.slice(0, 200).map((p) => P2(p, { x: 0, y: 0 })) : base.pts;
    o.spd = clampN(it.spd, 100, 1500, 600);
    return o;
  }
  o.x = clampN(it.x, -50000, 50000, 0); o.y = clampN(it.y, -50000, 50000, 0);
  o.rot = clampN(it.rot, -360, 360, 0); o.fl = !!it.fl;
  for (const [k, , a, b] of DEFS[it.type].P) o[k] = clampN(it[k], a, b, base[k]);
  if (it.type === 'funnel') o.surf = SURFS[it.surf] ? it.surf : 'wood';
  if (it.type === 'cannon') { o.tx = clampN(it.tx, -50000, 50000, o.x + 400); o.ty = clampN(it.ty, -50000, 50000, o.y); }
  return o;
}
export function sanitizeFreeMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.items)) return null;
  const s = m.start || {}, f = m.finish || {};
  return {
    id: typeof m.id === 'string' && m.id ? m.id.slice(0, 40) : newFreeMapId(),
    name: String(m.name || 'Moje trať').slice(0, 40), desc: String(m.desc || '').slice(0, 200),
    theme: typeof m.theme === 'string' ? m.theme : '', slot: typeof m.slot === 'string' ? m.slot : '', v: 2,
    start: { x: clampN(s.x, -50000, 50000, 700), y: clampN(s.y, -50000, 50000, 0), w: clampN(s.w, 120, 2400, 520), sl: clampN(s.sl, -0.2, 0.6, 0.1), fl: !!s.fl },
    finish: { x: clampN(f.x, -50000, 50000, 900), y: clampN(f.y, -50000, 50000, 900), w: clampN(f.w, 120, 900, 320) },
    items: m.items.slice(0, 600).map(sanitizeItem).filter(Boolean),
  };
}
export function loadFreeMaps() {
  let mine = [];
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) mine = l.map(sanitizeFreeMap).filter(Boolean); } catch { /* nic */ }
  const built = (MAP_DATA || []).filter((d) => Array.isArray(d.items)).map(sanitizeFreeMap).filter((m) => m && !mine.some((q) => q.id === m.id)).map((m) => ({ ...m, builtIn: true }));
  return mine.concat(built);
}
export function saveFreeMap(m) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  const { builtIn, ...clean } = m; void builtIn;
  const i = l.findIndex((q) => q.id === m.id);
  if (i >= 0) l[i] = clean; else l.push(clean);
  localStorage.setItem(KEY, JSON.stringify(l));
}
export function deleteFreeMap(id) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  localStorage.setItem(KEY, JSON.stringify(l.filter((q) => q.id !== id)));
}
export function freeMapForSlot(slot) { return loadFreeMaps().find((m) => m.slot === slot) || null; }
export function freeSequence(m) { return [{ type: 'free', map: m }]; }

// ---------------------------------------------------------------- geometrie
// místní souřadnice prvku → svět (zrcadlení podle osy y prvku, pak otočení)
export function tf(it) {
  const a = (it.rot || 0) * D2R, c = Math.cos(a), s = Math.sin(a), f = it.fl ? -1 : 1;
  return (lx, ly) => ({ x: it.x + f * lx * c - ly * s, y: it.y + f * lx * s + ly * c });
}
// úhel tělesa (úsečky) z místního úhlu
export const tfAng = (it, a) => (it.fl ? -a : a) + (it.rot || 0) * D2R;
export const toLocal = (it, x, y) => {
  const a = -(it.rot || 0) * D2R, c = Math.cos(a), s = Math.sin(a), dx = x - it.x, dy = y - it.y;
  const lx = dx * c - dy * s, ly = dx * s + dy * c;
  return { x: it.fl ? -lx : lx, y: ly };
};

// body osy kolejnice (horní plocha = osa − t/2 ve směru normály „nahoru")
export function railPts(it) {
  let pts;
  if (it.pts) pts = it.pts.map((p) => ({ x: p.x, y: p.y }));
  else {
    const { p0, p1, c } = it;
    const L = Math.hypot(c.x - p0.x, c.y - p0.y) + Math.hypot(p1.x - c.x, p1.y - c.y);
    const n = Math.max(2, Math.ceil(L / 8));
    pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u;
      pts.push({ x: a * p0.x + b * c.x + d * p1.x, y: a * p0.y + b * c.y + d * p1.y, u });
    }
    if (it.wav > 0) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)];
        const dx = r.x - q.x, dy = r.y - q.y, l = Math.hypot(dx, dy) || 1;
        let nx = dy / l, ny = -dx / l; if (ny > 0) { nx = -nx; ny = -ny; }
        const w = it.wav * Math.sin(Math.PI * 2 * it.wn * p.u);
        out.push({ x: p.x + nx * w, y: p.y + ny * w });
      }
      pts = out;
    }
  }
  return pts;
}
export function resample(pts, step) {
  const out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    let s = step - acc;
    while (s <= l) { out.push({ x: a.x + (b.x - a.x) * s / l, y: a.y + (b.y - a.y) * s / l }); s += step; }
    acc = l - (s - step);
  }
  const last = pts[pts.length - 1], q = out[out.length - 1];
  if (Math.hypot(last.x - q.x, last.y - q.y) > step * 0.35) out.push(last); else out[out.length - 1] = last;
  return out;
}
export function cumLen(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); return c; }
export function pathAt(P, s) {
  const { pts, cum } = P;
  let i = 1;
  while (i < pts.length - 1 && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], l = cum[i] - cum[i - 1] || 1, u = Math.max(0, Math.min(1, (s - cum[i - 1]) / l));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx: (b.x - a.x) / l, ty: (b.y - a.y) / l };
}
// dráha loopingu (osa = střed kuličky): nájezd, kruh nahoru a dokola, výjezd o kus dál
export function loopPts(it) {
  const T = tf(it), r = it.r, run = 70, sh = 56, pts = [];
  pts.push(T(0, 0), T(run, 0));
  const N = 48;
  for (let k = 1; k <= N; k++) {
    const a = Math.PI / 2 - (k / N) * Math.PI * 2, u = k / N;
    pts.push(T(run + sh * u + Math.cos(a) * r, -r + Math.sin(a) * r));
  }
  pts.push(T(run * 2 + sh, 0));
  return pts;
}
export function tubePts(it) { return it.type === 'loop' ? loopPts(it) : resample(smoothPts(it.pts), 10); }
// Catmull-Rom – kreslená tuba je plynulá
export function smoothPts(P) {
  if (P.length < 3) return P;
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 12));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
// start: plošiny (dráhy) a místa kuliček
export function startLayout(st, n) {
  const d = st.fl ? -1 : 1, sp = 46, gapY = 96;
  const cap = Math.max(1, Math.floor((st.w - 34) / sp));
  const nl = Math.max(1, Math.ceil(n / cap));
  const lanes = [], slots = [];
  for (let li = 0; li < nl; li++) {
    const xf = st.x - d * li * 26, yf = st.y - li * gapY;
    lanes.push({ xf, yf, xb: xf - d * st.w, yb: yf - st.w * st.sl, d, slope: st.sl });
  }
  for (let i = 0; i < n; i++) {
    const li = Math.floor(i / cap), k = i % cap, ln = lanes[li];
    const x = ln.xf - d * (24 + k * sp);
    slots.push({ x, lane: li, surf: ln.yf - Math.abs(ln.xf - x) * st.sl });
  }
  return { lanes, slots, d };
}
// body, na které se dají napojit konce kolejí
export function snapPoints(map) {
  const out = [];
  const st = map.start, d = st.fl ? -1 : 1;
  out.push({ x: st.x + d * 4, y: st.y + 9, k: 'start' });
  const f = map.finish;
  out.push({ x: f.x - f.w / 2 - 10, y: f.y - 110, k: 'fin' }, { x: f.x + f.w / 2 + 10, y: f.y - 110, k: 'fin' });
  for (const it of map.items) {
    if (it.type === 'rail') { const P = railPts(it); out.push({ x: P[0].x, y: P[0].y, k: 'end', id: it.id, e: 0 }, { x: P[P.length - 1].x, y: P[P.length - 1].y, k: 'end', id: it.id, e: 1 }); continue; }
    if (it.type === 'tube' || it.type === 'loop') {
      const P = tubePts(it), a = P[0], b = P[P.length - 1];
      out.push({ x: a.x, y: a.y + R0 + 9, k: 'in', id: it.id }, { x: b.x, y: b.y + R0 + 9, k: 'out', id: it.id });
      continue;
    }
    const T = tf(it);
    if (it.type === 'lift') { out.push({ ...T(-it.W / 2 - 12, 9), k: 'in', id: it.id }, { ...T(it.W / 2 + 14, -it.H + 11), k: 'out', id: it.id }); }
    if (it.type === 'funnel') out.push({ ...T(0, 30), k: 'out', id: it.id });
    if (it.type === 'cannon') out.push({ ...T(-30, 30), k: 'in', id: it.id });
    if (it.type === 'wait') out.push({ ...T(-it.w / 2, 9), k: 'in', id: it.id }, { ...T(it.w / 2, 9 + it.w * 0.05), k: 'out', id: it.id });
    if (it.type === 'stairs') out.push({ ...T(0, 9), k: 'in', id: it.id }, { ...T(it.n * it.sw, (it.n - 1) * it.sh + 9), k: 'out', id: it.id });
    if (it.type === 'trapdoor') out.push({ ...T(0, 9), k: 'end', id: it.id }, { ...T(it.w, 9), k: 'end', id: it.id });
  }
  return out;
}
// řešič střely (gravitace + odpor vzduchu po krocích): vrcholem nad výš položeným z bodů, dopad na cíl
export function aimShot(x, y, tx, ty, arc, fa = 0.0012) {
  const g = 0.001 * STEP_MS * STEP_MS, apexY = Math.min(y, ty) - arc;
  let lo = 0.3, hi = 16;
  for (let it = 0; it < 26; it++) { const v0 = (lo + hi) / 2; let yy = y, v = -v0, n = 0; while (v < 0 && n < 4000) { v = v * (1 - fa) + g; yy += v; n++; } if (yy > apexY) lo = v0; else hi = v0; }
  const vy0 = -(lo + hi) / 2;
  let yy = y, v = vy0, n = 0;
  while (n < 4000 && !(v > 0 && yy >= ty)) { v = v * (1 - fa) + g; yy += v; n++; }
  let sum = 0, f = 1;
  for (let k = 0; k < n; k++) { f *= 1 - fa; sum += f; }
  return { vx: (tx - x) / Math.max(1, sum), vy: vy0, n };
}
export function shotPath(x, y, s, fa = 0.0012) {
  const g = 0.001 * STEP_MS * STEP_MS, out = [{ x, y }];
  let vx = s.vx, vy = s.vy;
  for (let k = 0; k < s.n; k++) { vx *= 1 - fa; vy = vy * (1 - fa) + g; x += vx; y += vy; if (k % 4 === 3) out.push({ x, y }); }
  out.push({ x, y });
  return out;
}
// police páternosteru: posun nad dnem (−30 … H+60)
export const liftOff = (L, k, t) => ((((t * L.spd + k * L.gap) % L.span) + L.span) % L.span) - 30;
// časové otevření (perioda, podíl otevřeno, fáze)
const opened = (t, per, frac, ph) => (((t + ph * per) % per) + per) % per < per * frac;

// ---------------------------------------------------------------- stavba fyziky
function capsule(B, a, c, t, kind, o = {}) {
  const len = Math.hypot(c.x - a.x, c.y - a.y);
  const body = Bodies.rectangle((a.x + c.x) / 2, (a.y + c.y) / 2, len + t, t, {
    isStatic: true, angle: Math.atan2(c.y - a.y, c.x - a.x), chamfer: { radius: t / 2 - 0.5 }, friction: 0, restitution: o.rest ?? 0.2,
  });
  body.kind = kind; body.len = len; body.th = t / 2;
  if (o.surf && o.surf !== 'grass' && o.surf !== 'stone' && o.surf !== 'wood' && o.surf !== 'wall') {
    body.surf = o.surf; body.dh = Math.sign((c.y - a.y) * (c.x - a.x)) || 0;
    const l = len || 1; body.btx = (c.x - a.x) / l; body.bty = (c.y - a.y) / l;
  }
  B.bodies.push(body);
  if (!o.noField) B.caps.push({ ax: a.x, ay: a.y, bx: c.x, by: c.y, r: t / 2 });
  return body;
}
function polyRail(B, pts, t, kind, o = {}) {
  const P = resample(pts, o.step || 28);
  for (let i = 1; i < P.length; i++) capsule(B, P[i - 1], P[i], t, kind, o);
}
function circle(B, x, y, r, kind, o = {}) {
  const body = Bodies.circle(x, y, r, { isStatic: true, friction: 0, restitution: o.rest ?? 0.4 });
  body.kind = kind; B.bodies.push(body);
  if (!o.noField) B.caps.push({ ax: x, ay: y, bx: x, by: y, r });
  return body;
}
function rect(B, cx, cy, w, h, ang, kind, o = {}) {
  const body = Bodies.rectangle(cx, cy, w, h, { isStatic: true, angle: ang, chamfer: { radius: o.ch ?? Math.min(6, h / 2 - 0.5, w / 2 - 0.5) }, friction: 0, restitution: o.rest ?? 0.2 });
  body.kind = kind;
  if (!o.moving) B.bodies.push(body);
  if (!o.noField) {
    const c = Math.cos(ang), s = Math.sin(ang), long = w >= h, hl = Math.abs(w - h) / 2;
    const ux = long ? c : -s, uy = long ? s : c;
    B.caps.push({ ax: cx - ux * hl, ay: cy - uy * hl, bx: cx + ux * hl, by: cy + uy * hl, r: Math.min(w, h) / 2 });
  }
  return body;
}
// kinematické těleso: obdélník otáčený kolem čepu (px, py), dál od čepu o `off` podél své osy
function swingRect(B, len, th, kind, rest = 0.25) {
  const body = Bodies.rectangle(0, 0, len, th, { isStatic: true, chamfer: { radius: th / 2 - 0.5 }, friction: 0, restitution: rest });
  body.kind = kind; B.bodies.push(body);
  return body;
}
function placeSwing(body, px, py, len, ang, first = false) {
  const c = Math.cos(ang), s = Math.sin(ang);
  Body.setAngle(body, ang, !first);
  Body.setPosition(body, { x: px + c * len / 2, y: py + s * len / 2 }, !first);
}
function gearBody(x, y, r, teeth) {
  const parts = [Bodies.circle(x, y, r - 9, { restitution: 0.3 })];
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * Math.PI * 2;
    parts.push(Bodies.rectangle(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6), 22, 16, { angle: a, chamfer: { radius: 5 }, restitution: 0.3 }));
  }
  const body = Body.create({ parts, isStatic: true, friction: 0, restitution: 0.3 });
  return body;
}

export function buildFreeTrack(map, rng, count = 8) {
  const B = { bodies: [], dynamic: [], constraints: [], kinematic: [], caps: [], live: { bodies: [] } };
  const F = { map, rides: [], lifts: [], cannons: [], waits: [], links: [], st: {}, boosts: [], count: Math.max(2, count) };
  const st = map.start, fin = map.finish;
  const kine = (body, update) => { B.kinematic.push({ body, update }); update(0, true); };

  // start
  const lay = startLayout(st, Math.max(2, count));
  for (const ln of lay.lanes) {
    const ext = 10;
    capsule(B, { x: ln.xb - ln.d * ext, y: ln.yb + 9 - ext * st.sl }, { x: ln.xf, y: ln.yf + 9 }, 18, 'fstart', { rest: 0.1 });
    // zarážka vzadu
    capsule(B, { x: ln.xb - ln.d * 16, y: ln.yb + 9 }, { x: ln.xb - ln.d * 16, y: ln.yb - 40 }, 12, 'fstart', { noField: true });
  }
  // cíl: koš s podlahou a bočnicemi
  const fx0 = fin.x - fin.w / 2, fx1 = fin.x + fin.w / 2;
  capsule(B, { x: fx0, y: fin.y + 9 }, { x: fx1, y: fin.y + 9 }, 18, 'ffinish', { rest: 0.05 });
  capsule(B, { x: fx0, y: fin.y + 9 }, { x: fx0 - 6, y: fin.y - 110 }, 14, 'ffinish', { rest: 0.1 });
  capsule(B, { x: fx1, y: fin.y + 9 }, { x: fx1 + 6, y: fin.y - 110 }, 14, 'ffinish', { rest: 0.1 });

  for (const it of map.items) {
    const S = (F.st[it.id] = {});
    if (it.type === 'rail') {
      const pts = railPts(it), kind = it.surf === 'wall' ? 'fwall' : 'frail';
      polyRail(B, pts, it.t, kind, { surf: it.surf, rest: REST[it.surf], step: it.wav > 0 || it.pts ? 14 : 28 });
      if (it.surf === 'boost') F.boosts.push(it);
      continue;
    }
    if (it.type === 'tube' || it.type === 'loop') {
      const pts = it.type === 'loop' ? loopPts(it) : resample(smoothPts(it.pts), 10);
      const cum = cumLen(pts);
      const R = { it, pts, cum, len: cum[cum.length - 1] || 1, spd: it.spd, mouth: pts[0] };
      F.rides.push(R);
      F.links.push({ from: pts[0], to: pts[pts.length - 1], cost: R.len * 0.25 });
      continue;
    }
    const T = tf(it), A = (a) => tfAng(it, a);
    switch (it.type) {
      case 'stairs': {
        for (let k = 0; k < it.n; k++) {
          const h = it.sh + 26, c = T((k + 0.5) * it.sw, k * it.sh + h / 2);
          rect(B, c.x, c.y, it.sw, h, A(0), 'fstep', { rest: 0.25, ch: 7 });
        }
        break;
      }
      case 'funnel': {
        const g = it.gap / 2 + 8;
        polyRail(B, [T(-it.w / 2, -it.h), T(-g, 0)], 16, 'frail', { rest: REST[it.surf] ?? 0.25 });
        polyRail(B, [T(it.w / 2, -it.h), T(g, 0)], 16, 'frail', { rest: REST[it.surf] ?? 0.25 });
        break;
      }
      case 'crate': rect(B, it.x, it.y, it.w, it.h, A(0), 'fcrate', { rest: 0.15, ch: Math.min(10, it.h / 2 - 1) }); break;
      case 'bumper': { const b = circle(B, it.x, it.y, it.r, 'bumper', { rest: 0.6 }); b.fid = it.id; S.body = b; break; }
      case 'peg': circle(B, it.x, it.y, it.r, 'fpeg', { rest: 0.45 }); break;
      case 'plinko': {
        const rows = it.rows, cols = it.cols, sp = it.sp, dy = sp * 0.86;
        for (let i = 0; i < rows; i++) {
          const n = i % 2 ? cols - 1 : cols;
          for (let j = 0; j < n; j++) { const p = T((j - (n - 1) / 2) * sp, i * dy); circle(B, p.x, p.y, 8, 'plinkpeg', { rest: 0.4 }); }
        }
        if (it.walls) {
          const wx = (cols - 1) / 2 * sp + sp * 0.55;
          for (const sg of [-1, 1]) polyRail(B, [T(sg * wx, -sp * 0.8), T(sg * wx, (rows - 1) * dy + sp * 0.4)], 14, 'fwall', { rest: 0.3 });
        }
        break;
      }
      case 'spinner': {
        const parts = [Bodies.circle(it.x, it.y, 14)];
        const n = it.arms;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          parts.push(Bodies.rectangle(it.x + Math.cos(a) * it.r / 2, it.y + Math.sin(a) * it.r / 2, it.r, 14, { angle: a, chamfer: { radius: 6 } }));
        }
        const body = Body.create({ parts, isStatic: true, friction: 0, restitution: 0.35 });
        body.kind = 'fspin'; B.bodies.push(body);
        const w = (it.spd * D2R) * (it.fl ? -1 : 1), a0 = it.rot * D2R;
        kine(body, (t, first) => { S.ang = a0 + w * t; Body.setAngle(body, S.ang, !first); });
        break;
      }
      case 'grinder': {
        const off = it.r + it.gap / 2, teeth = Math.max(6, Math.round(it.r / 7));
        const w = it.spd * D2R;
        S.gears = [];
        for (const sg of [-1, 1]) {
          const c = T(sg * off, 0), body = gearBody(c.x, c.y, it.r, teeth);
          body.kind = 'fgear'; B.bodies.push(body);
          B.caps.push({ ax: c.x, ay: c.y, bx: c.x, by: c.y, r: it.r - 4 });
          const g = { x: c.x, y: c.y, ang: 0 };
          S.gears.push(g);
          // levé kolo po směru hodin, pravé proti – obě táhnou kuličky do mezery dolů
          kine(body, (t, first) => { g.ang = -sg * w * t * (it.fl ? -1 : 1) + it.rot * D2R; Body.setAngle(body, g.ang, !first); });
        }
        S.teeth = teeth;
        break;
      }
      case 'hammer': {
        const stick = swingRect(B, it.len, 12, 'fhammer', 0.3);
        const head = Bodies.rectangle(0, 0, 34, 58, { isStatic: true, chamfer: { radius: 8 }, friction: 0, restitution: 0.55 });
        head.kind = 'fhammer'; B.bodies.push(head);
        const ph = rng.range(0, 1);
        kine(stick, (t, first) => {
          const a = Math.PI / 2 + (it.fl ? -1 : 1) * it.amp * D2R * Math.sin((t / it.per + ph) * Math.PI * 2) + it.rot * D2R;
          S.ang = a;
          placeSwing(stick, it.x, it.y, it.len, a, first);
          const hx = it.x + Math.cos(a) * it.len, hy = it.y + Math.sin(a) * it.len;
          Body.setAngle(head, a, !first); Body.setPosition(head, { x: hx, y: hy }, !first);
        });
        B.kinematic.push({ body: head, update: () => {} });
        break;
      }
      case 'flipper': {
        const body = swingRect(B, it.len, 20, 'fflip', 0.35);
        const ph = rng.range(0, it.per);
        const rest = 28 * D2R, up = -30 * D2R;
        kine(body, (t, first) => {
          const u = ((t + ph) % it.per + it.per) % it.per;
          const k = u < 0.08 ? u / 0.08 : u < 0.22 ? 1 : u < 0.55 ? 1 - (u - 0.22) / 0.33 : 0;
          S.ang = A(rest + (up - rest) * k);
          const px = it.x, py = it.y, c = Math.cos(S.ang), s = Math.sin(S.ang);
          Body.setAngle(body, S.ang, !first);
          Body.setPosition(body, { x: px + c * it.len / 2, y: py + s * it.len / 2 }, !first);
        });
        break;
      }
      case 'seesaw': {
        const p = T(0, -8);
        const plank = Bodies.rectangle(p.x, p.y, it.len, 14, { angle: A(0), chamfer: { radius: 6 }, density: 0.003, frictionAir: 0.04, friction: 0, restitution: 0.15 });
        plank.kind = 'fseesaw'; B.dynamic.push(plank);
        B.constraints.push(Constraint.create({ bodyA: plank, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        for (const sg of [-1, 1]) { const q = T(sg * (it.len / 2 - 22), 30); circle(B, q.x, q.y, 9, 'fstop', { rest: 0.1, noField: true }); }
        S.body = plank;
        break;
      }
      case 'switch': {
        const body = swingRect(B, it.len, 14, 'fswitch', 0.15);
        const a = it.ang * D2R, states = [A(Math.PI / 2 - a), A(Math.PI / 2 + a)];
        body.flip = { i: 0, states, last: -9, rand: it.mode === 1 };
        S.flip = body.flip;
        let cur = states[0];
        kine(body, (t, first) => {
          if (it.mode === 2) body.flip.i = Math.floor(t / it.per) % 2;
          const want = states[body.flip.i];
          cur = first ? want : cur + Math.max(-0.05, Math.min(0.05, want - cur));
          S.ang = cur;
          placeSwing(body, it.x, it.y, it.len, cur, first);
        });
        break;
      }
      case 'trapdoor': {
        const body = swingRect(B, it.w, 16, 'ftrap', 0.15);
        let open = 0, nextT = rng.range(1, it.per), until = -1;
        const ph = rng.range(0, 1);
        kine(body, (t, first) => {
          let want;
          if (it.mode === 1) {
            if (t >= nextT) { until = t + it.per * it.open; nextT = until + rng.range(0.4, 1.6) * it.per * (1 - it.open); }
            want = t < until ? 1 : 0;
          } else want = opened(t, it.per, it.open, ph) ? 1 : 0;
          open = first ? want : open + Math.max(-0.02, Math.min(0.06, want - open));
          S.open = open;
          const ang = A(open * 80 * D2R);
          placeSwing(body, it.x, it.y, it.w, ang, first);
        });
        // podlaha zavřeného propadla je v mapě vzdálenosti průchozí (cesta dolů)
        break;
      }
      case 'gate': {
        const body = rect(B, 0, 0, 12, it.h, A(0), 'fgate', { moving: true, noField: true, ch: 5 });
        B.bodies.push(body);
        const ph = rng.range(0, 1);
        let cur = 0; // 0 = nahoře (zavřeno), 1 = dole (otevřeno)
        kine(body, (t, first) => {
          const want = opened(t, it.per, it.open, ph) ? 1 : 0;
          if (want < cur) {
            // zavírá se: ne, když nad ní je kulička
            const base = T(0, 0);
            const blocked = B.live.bodies.some((m) => Math.hypot(m.position.x - base.x, m.position.y - base.y) < m.circleRadius + it.h * 0.7);
            if (!blocked || first) cur = Math.max(want, cur - 0.05);
          } else cur = Math.min(want, cur + 0.05);
          if (first) cur = want;
          S.open = cur;
          const c = T(0, -it.h / 2 + 2 + cur * (it.h + 6));
          Body.setPosition(body, c, !first);
        });
        break;
      }
      case 'wait': {
        const sl = 0.05;
        polyRail(B, [T(-it.w / 2, 9), T(it.w / 2, 9 + it.w * sl)], 18, 'frail', { rest: 0.1 });
        capsule(B, T(-it.w / 2 - 8, 9), T(-it.w / 2 - 8, -46), 12, 'fwall', { noField: true });
        const gh = 64, body = rect(B, 0, 0, 12, gh, A(0), 'fgate', { moving: true, noField: true, ch: 5 });
        B.bodies.push(body);
        const W = { it, S, n: it.n, t: it.t, first: null, openUntil: -1, cnt: 0 };
        F.waits.push(W);
        let cur = 0;
        const gx = it.w / 2 - 10;
        kine(body, (t, first) => {
          // kuličky na plošině
          let cnt = 0;
          for (const m of B.live.bodies) { const q = toLocal(it, m.position.x, m.position.y); if (q.x > -it.w / 2 - 4 && q.x < gx + 4 && q.y > -80 && q.y < 10) cnt++; }
          W.cnt = cnt;
          if (cnt && W.first == null) W.first = t;
          if (!cnt && t > W.openUntil) W.first = null;
          if (t > W.openUntil && W.first != null && (cnt >= it.n || t - W.first >= it.t)) { W.openUntil = t + 1.6; W.first = null; }
          const want = t < W.openUntil ? 1 : 0;
          if (want < cur) {
            const base = T(gx, 0);
            const blocked = B.live.bodies.some((m) => Math.hypot(m.position.x - base.x, m.position.y - base.y) < m.circleRadius + 30);
            if (!blocked) cur = Math.max(0, cur - 0.05);
          } else cur = Math.min(1, cur + 0.06);
          if (first) cur = 0;
          S.open = cur; S.cnt = cnt; S.left = W.first != null ? Math.max(0, it.t - (t - W.first)) : it.t;
          Body.setPosition(body, T(gx, 9 + gx * sl - 9 - gh / 2 + cur * (gh + 8)), !first);
        });
        F.links.push({ from: T(0, -30), to: T(it.w / 2 + 30, 0), cost: 2 });
        break;
      }
      case 'cannon': {
        const C = { it, x: it.x, y: it.y, tx: it.tx, ty: it.ty, arc: it.arc, rate: it.rate, queue: [], fireT: -9, S };
        C.shot = aimShot(C.x, C.y, C.tx, C.ty, C.arc);
        S.ang = Math.atan2(C.shot.vy, C.shot.vx);
        F.cannons.push(C);
        // podstavec (v mapě pevný)
        B.caps.push({ ax: it.x - 30, ay: it.y + 34, bx: it.x + 30, by: it.y + 34, r: 12 });
        F.links.push({ from: { x: it.x, y: it.y }, to: { x: it.tx, y: it.ty - 24 }, cost: Math.hypot(it.tx - it.x, it.ty - it.y) * 0.2 });
        break;
      }
      case 'lift': {
        const d = it.fl ? -1 : 1, H = it.H, W = it.W;
        // dno a horní výjezdová police (polička se sklonem k výjezdu)
        polyRail(B, [T(-W / 2 - 20, 9), T(W / 2 + 6, 9)], 18, 'frail', { rest: 0.05 });
        capsule(B, T(W / 2 + 10, 9), T(W / 2 + 10, -70), 14, 'fwall', { noField: true });
        polyRail(B, [T(-W / 2 + 4, -H + 7), T(W / 2 + 16, -H + 11)], 14, 'frail', { rest: 0.05 });
        capsule(B, T(-W / 2 - 4, -H + 7), T(-W / 2 - 4, -H - 60), 12, 'fwall', { noField: true });
        const L = { it, T, d, H, W, spd: it.spd, gap: it.gap, span: H + 100, queue: [], prev: [], S };
        L.n = Math.max(2, Math.ceil(L.span / L.gap));
        F.lifts.push(L);
        F.links.push({ from: T(0, -30), to: T(W / 2 + 40, -H - 26), cost: H * 0.12 });
        break;
      }
    }
  }

  // hranice světa
  let x0 = Math.min(st.x - st.w - 80, st.x + st.w + 80, fx0), x1 = Math.max(st.x - st.w - 80, st.x + st.w + 80, fx1);
  let y0 = Math.min(st.y - 260 - lay.lanes.length * 96, fin.y - 200), y1 = fin.y + 60;
  const ext = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const c of B.caps) { ext(c.ax - c.r, c.ay - c.r); ext(c.bx + c.r, c.by + c.r); }
  for (const R of F.rides) for (const p of R.pts) ext(p.x, p.y);
  for (const C of F.cannons) ext(C.tx, C.ty - C.arc);
  for (const it of map.items) if (it.type === 'lift') { const T = tf(it); const p = T(0, -it.H - 80); ext(p.x, p.y); }
  x0 -= 400; x1 += 400; y0 -= 500; y1 += 500;

  const field = buildField(B.caps, F.links, { x0: fx0 + 4, x1: fx1 - 4, y0: fin.y - 110, y1: fin.y - 2 }, x0, y0, x1, y1);
  F.field = field;
  const fc = (p) => freeCourseXY(F, p.x, p.y);
  const front = lay.lanes[0];
  const d0 = fieldAt(field, front.xf, front.yf - 30);
  F.D0 = Number.isFinite(d0) && d0 > 0 ? d0 : Math.max(10, Math.hypot(fin.x - st.x, fin.y - st.y) / field.C);
  for (const R of F.rides) { R.c0 = fc(R.pts[0]); R.c1 = fc(R.pts[R.pts.length - 1]); if (!(R.c1 === R.c1)) R.c1 = R.c0; }
  for (const L of F.lifts) { L.c0 = fc(L.T(0, -30)); L.c1 = fc(L.T(L.W / 2 + 40, -L.H - 26)); }
  for (const C of F.cannons) { C.c0 = fc(C); }

  const top = y0 + 200, bottom = y1 - 100;
  const finishY = fin.y - 112;
  const gridInfo = {
    lanes: lay.lanes.map((l) => ({ xf: l.xf, yf: l.yf + 0, slope: st.sl, y0: l.yb, d: l.d })),
    slots: lay.slots, exitY: st.y + 40, lightsY: lay.lanes[lay.lanes.length - 1].yb - 170, cy: st.y - 60,
    pit: { x: st.x, y: st.y - 300, lane: 0, land: { x: st.x, y: st.y - 10 } },
  };
  const wide = { x0: x0 - 4000, x1: x1 + 4000, y0: top - 2000, y1: bottom + 2000 };
  return {
    bodies: B.bodies, dynamic: B.dynamic, constraints: B.constraints, kinematic: B.kinematic,
    sections: [{ index: 0, key: 'free', name: map.name || 'Trať', y0: top, y1: bottom, x0, x1, ox: x0, free: true, paths: null }],
    labels: [], decor: [], pens: [], scales: [], rollers: [], winds: [], magnets: [], zones: [], gate: null, finishY, top, bottom,
    grid: gridInfo, tubes: [], bends: [], waters: [], wells: [], portals: [], orbits: [], crystals: [], geysers: [], saucers: [], drops: [], wires: [],
    noHop: [], rails: [], joints: [], wins: [wide], xMin: x0, xMax: x1, finishX0: fx0, finishX1: fx1, live: B.live, currents: [],
    waterY: Math.max(...B.caps.map((c) => Math.max(c.ay, c.by) + c.r), fin.y + 40) + 260,
    pieceMode: false, freeMode: true, vEnd: 0, lifts: [], ptubes: [], launchers: [], semas: [], free: F, fin,
  };
}

// ---------------------------------------------------------------- mapa vzdálenosti k cíli
function buildField(caps, links, fin, x0, y0, x1, y1) {
  let C = 24;
  while (((x1 - x0) / C) * ((y1 - y0) / C) > 360000) C += 4;
  const nx = Math.ceil((x1 - x0) / C), ny = Math.ceil((y1 - y0) / C), N = nx * ny;
  const solid = new Uint8Array(N);
  for (const c of caps) {
    const r = c.r + 3;
    const i0 = Math.max(0, Math.floor((Math.min(c.ax, c.bx) - r - x0) / C)), i1 = Math.min(nx - 1, Math.floor((Math.max(c.ax, c.bx) + r - x0) / C));
    const j0 = Math.max(0, Math.floor((Math.min(c.ay, c.by) - r - y0) / C)), j1 = Math.min(ny - 1, Math.floor((Math.max(c.ay, c.by) + r - y0) / C));
    const dx = c.bx - c.ax, dy = c.by - c.ay, l2 = dx * dx + dy * dy || 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = x0 + (i + 0.5) * C, py = y0 + (j + 0.5) * C;
      const u = Math.max(0, Math.min(1, ((px - c.ax) * dx + (py - c.ay) * dy) / l2));
      if (Math.hypot(c.ax + dx * u - px, c.ay + dy * u - py) < r) solid[j * nx + i] = 1;
    }
  }
  const dist = new Float64Array(N).fill(Infinity);
  const F = { x0, y0, nx, ny, C, solid, dist };
  // halda
  const hp = [], hi = [];
  const push = (p, i) => {
    let k = hp.length; hp.push(p); hi.push(i);
    while (k > 0) { const q = (k - 1) >> 1; if (hp[q] <= p) break; hp[k] = hp[q]; hi[k] = hi[q]; k = q; }
    hp[k] = p; hi[k] = i;
  };
  const pop = () => {
    const rp = hp[0], ri = hi[0], lp = hp.pop(), li = hi.pop();
    if (hp.length) {
      let k = 0;
      for (;;) {
        const a = 2 * k + 1, b = a + 1;
        if (a >= hp.length) break;
        const c = b < hp.length && hp[b] < hp[a] ? b : a;
        if (hp[c] >= lp) break;
        hp[k] = hp[c]; hi[k] = hi[c]; k = c;
      }
      hp[k] = lp; hi[k] = li;
    }
    return [rp, ri];
  };
  const cellOf = (x, y) => { const i = Math.floor((x - x0) / C), j = Math.floor((y - y0) / C); return i < 0 || j < 0 || i >= nx || j >= ny ? -1 : j * nx + i; };
  F.cellOf = cellOf;
  const nearFree = (x, y) => {
    const c = cellOf(x, y);
    if (c < 0) return -1;
    if (!solid[c]) return c;
    for (let r = 1; r <= 3; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const k = cellOf(x + di * C, y + dj * C);
      if (k >= 0 && !solid[k]) return k;
    }
    return -1;
  };
  const byTo = new Map();
  for (const L of links) {
    const a = nearFree(L.from.x, L.from.y), b = nearFree(L.to.x, L.to.y);
    if (a < 0 || b < 0) continue;
    if (!byTo.has(b)) byTo.set(b, []);
    byTo.get(b).push({ a, cost: L.cost / C });
  }
  for (let j = Math.max(0, Math.floor((fin.y0 - y0) / C)); j <= Math.min(ny - 1, Math.floor((fin.y1 - y0) / C)); j++) {
    for (let i = Math.max(0, Math.floor((fin.x0 - x0) / C)); i <= Math.min(nx - 1, Math.floor((fin.x1 - x0) / C)); i++) {
      const k = j * nx + i;
      if (!solid[k]) { dist[k] = 0; push(0, k); }
    }
  }
  const sup = (k) => (k + nx < N && solid[k + nx]) || (k + 2 * nx < N && solid[k + 2 * nx]);
  while (hp.length) {
    const [d, b] = pop();
    if (d > dist[b]) continue;
    const bx = b % nx, by = (b / nx) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const ax = bx - dx, ay = by - dy;
      if (ax < 0 || ay < 0 || ax >= nx || ay >= ny) continue;
      const a = ay * nx + ax;
      if (solid[a]) continue;
      if (dx && dy && (solid[ay * nx + bx] || solid[by * nx + ax])) continue;
      const cost = dy > 0 ? (dx ? 1.45 : 1) : dy < 0 ? (dx ? 9.5 : 9) : sup(a) ? 1.2 : 2.4;
      const nd = d + cost;
      if (nd < dist[a]) { dist[a] = nd; push(nd, a); }
    }
    const ls = byTo.get(b);
    if (ls) for (const L of ls) { const nd = d + L.cost; if (nd < dist[L.a]) { dist[L.a] = nd; push(nd, L.a); } }
  }
  return F;
}
export function fieldAt(F, x, y) {
  const c = F.cellOf(x, y);
  if (c >= 0 && !F.solid[c] && Number.isFinite(F.dist[c])) return F.dist[c];
  let best = Infinity;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const k = F.cellOf(x + di * F.C, y + dj * F.C); if (k >= 0 && F.dist[k] < best) best = F.dist[k]; }
  return best;
}
// „vyšší = blíž cíli" (záporná vzdálenost v px); NaN mimo dosah
export function freeCourseXY(Fr, x, y) { const d = fieldAt(Fr.field, x, y); return Number.isFinite(d) ? -d * Fr.field.C : NaN; }
export function freeDirXY(Fr, x, y) {
  const F = Fr.field, here = fieldAt(F, x, y);
  let best = here, bx = 0, by = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!di && !dj) continue;
    const k = F.cellOf(x + di * F.C, y + dj * F.C);
    if (k < 0 || F.solid[k]) continue;
    if (F.dist[k] < best) { best = F.dist[k]; bx = di; by = dj; }
  }
  if (!bx && !by) return null;
  const l = Math.hypot(bx, by);
  return { tx: bx / l, ty: by / l };
}

// ---------------------------------------------------------------- běh závodu (stroje)
function grab(m) {
  const b = m.body;
  if (m.maskSave == null) m.maskSave = b.collisionFilter.mask;
  b.collisionFilter.mask = 0;
}
function release(race, m, vx, vy) {
  const b = m.body;
  b.collisionFilter.mask = m.maskSave ?? -1;
  m.maskSave = null;
  b.positionPrev.x = b.position.x - vx; b.positionPrev.y = b.position.y - vy;
  m.ride = null; m.cool = race.time + 0.6; m.kickUntil = race.time + 0.35;
  m.lastProgress = race.time;
}
function hold(m, x, y, vx = 0, vy = 0) {
  const b = m.body;
  Body.setPosition(b, { x, y });
  b.positionPrev.x = x - vx; b.positionPrev.y = y - vy;
  Body.setAngularVelocity(b, 0);
}
// volá závod v každém kroku (před fyzikou)
export function freeTick(race) {
  const tr = race.track, F = tr.free, t = race.time;
  if (t < 0) return;
  // páternoster: police projíždějící dnem naberou čekající kuličky
  for (const L of F.lifts) {
    for (let k = 0; k < L.n; k++) {
      const off = liftOff(L, k, t), pv = L.prev[k];
      L.prev[k] = off;
      if (pv == null || !(pv < 0 && off >= 0)) continue;
      const take = L.queue.splice(0, 3);
      take.forEach((m, j) => { m.ride = { kind: 'lift', L, k, j: take.length === 1 ? 1 : take.length === 2 ? j * 2 : j }; });
    }
  }
  for (const C of F.cannons) {
    if (!C.queue.length || t - C.fireT < C.rate) continue;
    const m = C.queue.shift();
    const b = m.body, s = aimShot(C.x, C.y, C.tx, C.ty, C.arc, b.frictionAir);
    const k = 1 + race.rng.range(-0.012, 0.012);
    hold(m, C.x, C.y);
    release(race, m, s.vx * k, s.vy);
    m.flyUntil = t + s.n * STEP * 0.92; m.kickUntil = m.flyUntil;
    C.fireT = t; C.S.fireT = t;
    race.events.push({ type: 'launch', x: C.x, y: C.y });
    race.events.push({ type: 'spark', x: C.x + Math.cos(C.S.ang) * 50, y: C.y + Math.sin(C.S.ang) * 50, nx: Math.cos(C.S.ang), ny: Math.sin(C.S.ang), f: 1 });
  }
  for (const m of race.marbles) {
    if (m.finished || m.held || m.air) { continue; }
    const b = m.body, p = b.position;
    if (!m.ride && !(m.cool > t)) {
      for (const R of F.rides) {
        if (Math.hypot(p.x - R.mouth.x, p.y - R.mouth.y) < 34) { grab(m); m.ride = { kind: 'path', R, s: 0 }; race.events.push({ type: 'tubeIn', x: p.x, y: p.y }); break; }
      }
      if (!m.ride) for (const L of F.lifts) {
        const q = toLocal(L.it, p.x, p.y);
        if (q.x > -L.W / 2 - 16 && q.x < L.W / 2 + 6 && q.y > -80 && q.y < 4) { grab(m); m.ride = { kind: 'liftq', L }; L.queue.push(m); break; }
      }
      if (!m.ride) for (const C of F.cannons) {
        if (Math.hypot(p.x - C.x, p.y - C.y) < 46) { grab(m); m.ride = { kind: 'cannonq', C }; C.queue.push(m); break; }
      }
    }
    const rd = m.ride;
    if (rd) {
      if (rd.kind === 'path') {
        const R = rd.R, v = R.spd * STEP;
        rd.s += v;
        if (rd.s >= R.len) {
          const e = pathAt(R, R.len);
          const ve = Math.min(v, 5.2);
          hold(m, e.x, e.y);
          release(race, m, e.tx * ve, e.ty * ve);
        } else { const q = pathAt(R, rd.s); hold(m, q.x, q.y, q.tx * v, q.ty * v); }
      } else if (rd.kind === 'liftq') {
        const L = rd.L, j = L.queue.indexOf(m);
        const q = L.T(((j % 3) - 1) * 42, -m.r - 1 - Math.floor(j / 3) * 42);
        hold(m, q.x, q.y);
      } else if (rd.kind === 'lift') {
        const L = rd.L, off = liftOff(L, rd.k, t), sx = (rd.j - 1) * 40;
        if (off >= L.H) {
          const q = L.T(sx, -L.H - m.r - 1);
          hold(m, q.x, q.y);
          const dir = L.T(1, 0), dx = dir.x - L.it.x, dy = dir.y - L.it.y;
          release(race, m, dx * 1.6, dy * 1.6 - 0.2);
        } else {
          const q = L.T(sx, -off - m.r - 1), q2 = L.T(sx, -off - m.r - 1 - L.spd * STEP);
          hold(m, q.x, q.y, q2.x - q.x, q2.y - q.y);
        }
      } else if (rd.kind === 'cannonq') {
        const C = rd.C, j = C.queue.indexOf(m);
        hold(m, C.x - Math.cos(C.S.ang) * (j * 30), C.y - Math.sin(C.S.ang) * (j * 30) + (j ? 8 : 0));
      }
      m.lastProgress = t;
    }
    m.mach = !!m.ride || m.flyUntil > t;
    // zrychlovač: tah po šipkách (směr kolejnice od začátku ke konci)
    if (!m.ride && m.surf === 'boost' && t - m.surfT < 0.06 && m.surfB) {
      const sb = m.surfB, vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
      if (vx * sb.btx + vy * sb.bty < 5.2) { b.positionPrev.x -= sb.btx * 0.06; b.positionPrev.y -= sb.bty * 0.06; }
      m.kickUntil = t + 0.15;
    }
  }
}
// postup kuličky (pro pořadí): stroje mají postup podle toho, kde v nich kulička je
export function freeCourseOf(race, m) {
  const F = race.track.free, p = m.body.position, rd = m.ride;
  if (rd) {
    if (rd.kind === 'path') return rd.R.c0 + (rd.R.c1 - rd.R.c0) * (rd.s / rd.R.len);
    if (rd.kind === 'liftq') return rd.L.c0;
    if (rd.kind === 'lift') return rd.L.c0 + (rd.L.c1 - rd.L.c0) * Math.max(0, Math.min(1, liftOff(rd.L, rd.k, race.time) / rd.L.H));
    if (rd.kind === 'cannonq') return rd.C.c0;
  }
  return freeCourseXY(F, p.x, p.y);
}
// hlídání: zaseknutí → šťouchnutí po spádu mapy, pád mimo trať → návrat na poslední bezpečné místo
export function freeWatch(race, m) {
  const tr = race.track, F = tr.free, b = m.body, p = b.position, t = race.time;
  if (m.held || m.ride || m.air) { m.lastProgress = t; m.anchor = null; return; }
  const out = p.y > tr.bottom + 200 || p.y < tr.top - 1500 || p.x < tr.xMin - 800 || p.x > tr.xMax + 800;
  if (!m.anchor || Math.hypot(p.x - m.anchor.x, p.y - m.anchor.y) > 34) { m.anchor = { x: p.x, y: p.y }; m.lastProgress = t; m.stuckN = 0; }
  // čekárna: čekání není zaseknutí
  for (const W of F.waits) { const q = toLocal(W.it, p.x, p.y); if (q.x > -W.it.w / 2 - 4 && q.x < W.it.w / 2 + 4 && q.y > -80 && q.y < 12) { m.lastProgress = t; break; } }
  if ((race.steps + m.slot) % 40 === 0 && !out) {
    const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
    const c = freeCourseXY(F, p.x, p.y);
    // bezpečné místo: kulička leží/jede po něčem a pod ní je pevná trať (ne na hraně)
    const Fd = F.field, k0 = Fd.cellOf(p.x, p.y + 30), k1 = Fd.cellOf(p.x, p.y + 30 + Fd.C);
    const firm = (k0 >= 0 && Fd.solid[k0]) || (k1 >= 0 && Fd.solid[k1]);
    if (c === c && firm && Math.hypot(vx, vy) < 4 && t - (m.touchT ?? -9) < 0.1) {
      const L = (m.safes ||= []), last = L[L.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 90) { L.push({ x: p.x, y: p.y - 4 }); if (L.length > 6) L.shift(); }
    }
  }
  if (out || (m.stuckN >= 5 && t - m.lastProgress > 2)) { respawn(race, m); return; }
  if (t - m.lastProgress > (m.stuckN ? 2 : 3.2)) {
    const k = Math.min(2.4, 1 + (m.stuckN || 0) * 0.4);
    m.stuckN = (m.stuckN || 0) + 1;
    const dir = freeDirXY(F, p.x, p.y) || { tx: race.rng.chance(0.5) ? 1 : -1, ty: 0 };
    const hx = Math.abs(dir.tx) > 0.2 ? Math.sign(dir.tx) : race.rng.chance(0.5) ? 1 : -1;
    b.positionPrev.x = p.x - hx * race.rng.range(1.4, 2.2) * k;
    b.positionPrev.y = p.y + race.rng.range(0.8, 1.4) * k;
    m.kickUntil = t + 0.2; m.lastProgress = t; m.nudges++;
    race.events.push({ type: 'nudge', x: p.x, y: p.y });
  }
}
function respawn(race, m) {
  const tr = race.track, b = m.body;
  // opakovaný pád: vrátit se o místo dál zpátky
  const L = m.safes || [];
  if (race.time - (m.respT ?? -99) < 12 && L.length > 1) L.pop();
  m.respT = race.time;
  const s = L[L.length - 1] || { x: tr.grid.lanes[0].xf - tr.grid.lanes[0].d * 30, y: tr.grid.lanes[0].yf - m.r - 12 };
  Body.setPosition(b, { x: s.x, y: s.y - 6 });
  b.positionPrev.x = s.x; b.positionPrev.y = s.y - 6;
  m.stuckN = 0; m.lastProgress = race.time; m.anchor = null; m.nudges++;
  race.events.push({ type: 'nudge', x: s.x, y: s.y });
}
export function freeFinishOk(race, m) {
  const f = race.track.fin, p = m.body.position;
  return p.x > f.x - f.w / 2 - 6 && p.x < f.x + f.w / 2 + 6 && p.y > f.y - 112 && p.y < f.y + 20;
}
