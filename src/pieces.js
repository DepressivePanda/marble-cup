// Dílkové mapy: trať složená ze startu a dílů, které na sebe přesně navazují (konec jednoho = začátek dalšího).
// Díl vznikne ze šablony a pak jde upravit do detailu: body kolejí, povrch, tloušťka, stropy, překážky a jejich parametry.
// Souřadnice dílu jsou místní – bod (0, 0) je začátek (osa kolejnice, kde díl navazuje na předchozí).
import { MAP_DATA, START_DATA } from './map-data.js';

const KEY = 'marble-cup-pieces';
const START_KEY = 'marble-cup-start';
export const OFF = 29; // střed kuličky nad osou kolejnice

// ---------------------------------------------------------------- povrchy a prvky
export const SURF = {
  ramp: 'Kámen', grass: 'Tráva', ice: 'Led', sand: 'Písek', wood: 'Dřevo', wall: 'Strop / zeď',
};
// překážky – parametry: [klíč, popis, min, max, krok, výchozí]
export const OBST = {
  hammer: { name: 'Kladivo', icon: '⚒', rail: true, p: [['len', 'délka ramene', 40, 200, 5, 85], ['amp', 'rozkmit', 0.3, 1.5, 0.05, 1.2], ['spd', 'rychlost', 0.3, 2, 0.05, 0.9]] },
  wheel: { name: 'Mlýnek', icon: '⚙', rail: true, p: [['r', 'poloměr', 30, 120, 2, 56], ['spd', 'rychlost', 0.3, 4, 0.1, 1.8]] },
  gate: { name: 'Závora', icon: '⛔', rail: true, p: [['h', 'výška', 50, 200, 5, 100], ['per', 'perioda (s)', 2, 12, 0.5, 5], ['shut', 'zavřeno (s)', 0.3, 3, 0.1, 0.8]] },
  flaps: { name: 'Lítačky', icon: '🚪', rail: true, p: [['n', 'počet', 1, 5, 1, 2], ['len', 'délka', 30, 80, 2, 50], ['gap', 'rozestup', 40, 160, 5, 80]] },
  blocks: { name: 'Vyskakovací kameny', icon: '▣', rail: true, p: [['n', 'počet', 1, 6, 1, 3], ['gap', 'rozestup', 50, 200, 5, 100], ['up', 'výška', 10, 40, 1, 24], ['per', 'perioda (s)', 1.5, 6, 0.1, 2.8]] },
  current: { name: 'Proud', icon: '≋', rail: true, p: [['len', 'délka', 100, 1500, 10, 460], ['pow', 'síla', 0.3, 2, 0.05, 1]] },
  bumper: { name: 'Odrážeč', icon: '⬤', p: [['r', 'poloměr', 10, 50, 1, 22], ['bounce', 'odraz', 0.3, 1.2, 0.05, 0.9]] },
  peg: { name: 'Kolík', icon: '•', p: [['r', 'poloměr', 4, 20, 1, 8]] },
  spinner: { name: 'Vrtule', icon: '✢', p: [['r', 'poloměr', 40, 200, 5, 90], ['spd', 'rychlost', -4, 4, 0.1, 1.2], ['cross', 'křížová (0/1)', 0, 1, 1, 0]] },
  switch: { name: 'Výhybka (klapka)', icon: '⤵', p: [['len', 'délka', 60, 200, 2, 116], ['a0', 'úhel rovně', -0.5, 0.5, 0.01, 0.06], ['a1', 'úhel dolů', 0.4, 1.6, 0.01, 1.15], ['d', 'směr (−1/1)', -1, 1, 2, 1]] },
  text: { name: 'Popisek', icon: '🏷', p: [] },
};

// ---------------------------------------------------------------- šablony dílů
// gen(p) → { els, exit: [x, y] } pro jízdu doprava; zrcadlí se podle směru
const R = (pts, k = 'ramp', extra = {}) => ({ t: 'rail', pts: pts.map(([x, y]) => [Math.round(x), Math.round(y)]), k, th: k === 'wall' ? 14 : 18, ...extra });
const arc = (cx, cy, ra, a0, a1) => {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.16));
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * ra, cy + Math.sin(a) * ra]; });
};
const waveRail = (len, sl, bumps, amp = 9) => {
  const pts = [];
  for (let x = 0; x < len; x += 20) {
    let y = x * sl;
    for (let i = 0; i < bumps; i++) { const bx = (len * (i + 1)) / (bumps + 1), u = (x - bx) / 90; if (Math.abs(u) < 1) y -= amp * (1 + Math.cos(u * Math.PI)) / 2; }
    pts.push([x, y]);
  }
  pts.push([len, len * sl]);
  return pts;
};

export const TEMPLATES = {
  slope: {
    name: 'Svah', icon: '╲', desc: 'Rovná kolej z kopce. Povrch, sklon, strop i vlnky jdou nastavit.',
    p: [['len', 'délka', 200, 4000, 20, 1200], ['sl', 'sklon', 0.02, 0.4, 0.005, 0.06], ['k', 'povrch', 'surf', null, null, 'grass'], ['ceil', 'strop (0 = bez)', 0, 220, 2, 0], ['bumps', 'vlnky', 0, 8, 1, 0]],
    gen: (p) => {
      const els = [R(p.bumps ? waveRail(p.len, p.sl, p.bumps) : [[0, 0], [p.len, p.len * p.sl]], p.k)];
      if (p.ceil) els.push(R([[40, 40 * p.sl - p.ceil], [p.len - 20, (p.len - 20) * p.sl - p.ceil]], 'wall'));
      return { els, exit: [p.len, p.len * p.sl] };
    },
  },
  turn: {
    name: 'Otočka', icon: '↩', desc: 'Oblouk dolů a zpět opačným směrem (o patro níž).',
    p: [['rp', 'poloměr', 36, 140, 2, 56], ['tail', 'kolej za obloukem', 100, 2000, 20, 500], ['sl', 'sklon', 0.02, 0.3, 0.005, 0.06], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const ra = p.rp + OFF + 14, cx = 10, cy = -OFF + p.rp;
      const a = arc(cx, cy, ra, -0.8, Math.PI / 2);
      const y1 = cy + ra, x2 = cx - p.tail;
      const tip = a[0];
      return {
        els: [
          R(a.concat([[x2, y1 + p.tail * p.sl]]), p.k),
          R([[tip[0], tip[1]], [tip[0] + 10, tip[1] - 150]], 'wall'),
        ],
        exit: [x2, y1 + p.tail * p.sl], turn: true,
      };
    },
  },
  steps: {
    name: 'Vlnovka', icon: '〰', desc: 'Kolej ze schodků – střídá prudší a mírnější kousky.',
    p: [['len', 'délka', 300, 3000, 20, 1000], ['sl', 'sklon', 0.03, 0.3, 0.005, 0.08], ['n', 'schodů', 3, 30, 1, 10], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const pts = [[0, 0]], tot = p.len * p.sl, w = [];
      for (let i = 0; i < p.n; i++) w.push(i % 2 ? 0.35 : 1.65);
      const ws = w.reduce((a, q) => a + q, 0);
      let y = 0;
      for (let i = 0; i < p.n; i++) { y += (tot * w[i]) / ws; pts.push([(p.len * (i + 1)) / p.n, y]); }
      return { els: [R(pts, p.k)], exit: [p.len, tot] };
    },
  },
  jump: {
    name: 'Skok', icon: '⤴', desc: 'Můstek a mezera. Kdo nedoskočí, spadne do písku pod ní a jede pomaleji.',
    p: [['len', 'rozjezd', 300, 2000, 20, 800], ['gap', 'mezera', 40, 260, 2, 90], ['lift', 'můstek', 0, 30, 1, 9], ['drop', 'doskok níž o', 0, 80, 1, 16], ['land', 'doskok – délka', 200, 2000, 20, 700], ['sl', 'sklon', 0.02, 0.2, 0.005, 0.05], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const yA = p.len * p.sl, x1 = p.len + p.gap, y1 = yA + p.drop, x2 = x1 + p.land, y2 = y1 + p.land * p.sl;
      const lo = (x) => yA + 135 + (x - (p.len - 160)) * 0.09;
      const xe = x2 + 260;
      return {
        els: [
          R([[0, 0], [p.len - 70, (p.len - 70) * p.sl], [p.len, yA - p.lift]], p.k, { lane: 'a' }),
          R([[x1, y1], [x2, y2]], p.k, { lane: 'a' }),
          R([[p.len - 160, lo(p.len - 160)], [xe, lo(xe)]], 'sand', { lane: 'b' }),
          R([[x1 + 140, lo(x1 + 140) - 112], [x2 - 40, lo(x2 - 40) - 112]], 'wall'),
          { t: 'text', x: p.len + p.gap / 2, y: yA - 140, text: '⤴ SKOK', color: '#ffd166' },
        ],
        exit: [xe, lo(xe)],
      };
    },
  },
  lanes: {
    name: 'Dvě dráhy', icon: '⇉', desc: 'Výhybka pošle kuličku nahoru na rychlý led, nebo dolů do pomalejšího písku. Na konci se dráhy spojí.',
    p: [['len', 'délka', 1500, 6000, 50, 3000], ['up', 'sklon ledu', 0.015, 0.08, 0.001, 0.028], ['lo', 'sklon písku', 0.05, 0.16, 0.001, 0.099], ['gap', 'mezera mezi drahami', 110, 220, 2, 135], ['ku', 'horní povrch', 'surf', null, null, 'ice'], ['kl', 'dolní povrch', 'surf', null, null, 'sand']],
    gen: (p) => {
      const uJ = 500, yJ = uJ * 0.08, CEIL = 112, uS = uJ + 130, uM = p.len - 600;
      const upY = (u) => yJ + 8 + (u - uS) * p.up, loY = (u) => yJ + p.gap + (u - (uJ - 40)) * p.lo;
      const cY = (u) => loY(uM + 160) + (u - (uM + 160)) * 0.06, uE = p.len;
      return {
        els: [
          R([[0, 0], [uJ, yJ]], 'ramp'),
          { t: 'switch', x: uJ + 6, y: yJ + 2, len: 116, a0: 0.06, a1: 1.15, d: 1 },
          R([[uS, upY(uS)], [uM, upY(uM)]], p.ku, { lane: 'a' }),
          R([[uS + 40, upY(uS + 40) - CEIL], [uM - 20, upY(uM - 20) - CEIL]], 'wall'),
          R([[uJ - 40, loY(uJ - 40)], [uM + 160, loY(uM + 160)], [uE, cY(uE)]], p.kl, { lane: 'b' }),
          R([[uS + 300, loY(uS + 300) - CEIL], [uM - 160, loY(uM - 160) - CEIL]], 'wall'),
          { t: 'text', x: uS + 450, y: upY(uS + 450) - CEIL - 26, text: '❄ RYCHLÁ DRÁHA', color: '#bff0ff' },
          { t: 'text', x: uS + 760, y: loY(uS + 760) + 46, text: '⏳ POMALEJŠÍ DRÁHA', color: '#ffd9a0' },
        ],
        exit: [uE, cY(uE)],
      };
    },
  },
  shaft: {
    name: 'Šachta s kolíky', icon: '⁘', desc: 'Kulička spadne do šachty plné kolíků, trychtýř ji pošle na další kolej.',
    p: [['w', 'šířka', 240, 900, 10, 420], ['drop', 'hloubka', 300, 2000, 20, 700], ['rows', 'řad kolíků', 0, 14, 1, 4], ['tail', 'kolej pod šachtou', 200, 2000, 20, 600], ['k', 'povrch koleje', 'surf', null, null, 'grass']],
    gen: (p) => {
      const w = p.w, D = p.drop, mid = w / 2, els = [];
      els.push(R([[-70, 50], [-70, D - 160]], 'wall'));
      els.push(R([[w + 60, -220], [w + 60, D - 160]], 'wall'));
      els.push(R([[-70, D - 160], [mid - 52, D - 40]], 'ramp'));
      els.push(R([[w + 60, D - 160], [mid + 52, D - 40]], 'ramp'));
      const sp = 82;
      for (let r = 0; r < p.rows; r++) {
        const y = 160 + ((D - 380) * (r + 0.5)) / Math.max(1, p.rows);
        for (let x = (r % 2 ? sp / 2 : 0) - 20; x <= w + 20; x += sp) els.push({ t: 'peg', x: Math.round(x), y: Math.round(y), r: 8 });
      }
      const y0 = D + 60;
      els.push(R([[mid - 60, y0], [mid + p.tail, y0 + p.tail * 0.06]], p.k));
      return { els, exit: [mid + p.tail, y0 + p.tail * 0.06] };
    },
  },
  free: {
    name: 'Prázdný díl', icon: '✏', desc: 'Jedna krátká kolej – zbytek si nakresli sám.',
    p: [['len', 'délka', 100, 3000, 20, 600], ['sl', 'sklon', 0, 0.5, 0.005, 0.06], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => ({ els: [R([[0, 0], [p.len, p.len * p.sl]], p.k)], exit: [p.len, p.len * p.sl] }),
  },
};

export function tplDefaults(tpl) {
  const o = {};
  for (const [k, , , , , def] of TEMPLATES[tpl].p) o[k] = def;
  return o;
}

// vytvoří díl ze šablony (dir = směr jízdy na začátku dílu)
export function makePiece(tpl, params = null, dir = 1) {
  const T = TEMPLATES[tpl];
  const p = { ...tplDefaults(tpl), ...(params || {}) };
  const g = T.gen(p);
  const piece = { tpl, name: T.name, p, dir, els: g.els, exit: g.exit, dOut: g.turn ? -1 : 1 };
  if (dir < 0) mirrorPiece(piece);
  return piece;
}
export function regenPiece(pc) {
  const np = makePiece(pc.tpl, pc.p, pc.dir);
  pc.els = np.els; pc.exit = np.exit; pc.dOut = np.dOut;
  return pc;
}
// zrcadlení dílu podle svislé osy (směr jízdy se otočí)
export function mirrorPiece(pc) {
  for (const e of pc.els) {
    if (e.pts) e.pts = e.pts.map(([x, y]) => [-x, y]);
    if (e.x != null) e.x = -e.x;
    if (e.t === 'switch') e.d = -(e.d || 1);
  }
  pc.exit = [-pc.exit[0], pc.exit[1]];
  pc.dOut = -pc.dOut;
  return pc;
}

// ---------------------------------------------------------------- start (jeden pro všechny mapy)
export const START_P = [
  ['w', 'délka roštu', 300, 5000, 10, 790], ['slope', 'sklon roštu', 0.04, 0.3, 0.005, 0.12], ['gap', 'mezera mezi řadami', 90, 300, 5, 150],
  ['ex', 'napojení – x od konce', -600, 600, 5, -60], ['ey', 'napojení – y pod koncem', 40, 600, 5, 120],
];
export const DEFAULT_START = Object.fromEntries(START_P.map(([k, , , , , d]) => [k, d]));
const num = (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
export function sanitizeStart(s) {
  const o = {};
  for (const [k, , mn, mx, , d] of START_P) o[k] = num(s?.[k], mn, mx, d);
  return o;
}
export function loadStart() {
  try { const s = JSON.parse(localStorage.getItem(START_KEY)); if (s) return sanitizeStart(s); } catch { /* nic */ }
  return sanitizeStart(START_DATA || DEFAULT_START);
}
export function saveStart(s) { localStorage.setItem(START_KEY, JSON.stringify(sanitizeStart(s))); }

// ---------------------------------------------------------------- validace a ukládání
const P = (v) => num(v, -1e5, 1e5, 0);
function sanitizeEl(e) {
  if (!e || typeof e !== 'object') return null;
  if (e.t === 'rail') {
    const pts = Array.isArray(e.pts) ? e.pts.slice(0, 600).map((q) => [P(q?.[0]), P(q?.[1])]) : [];
    if (pts.length < 2) return null;
    const o = { t: 'rail', pts, k: SURF[e.k] ? e.k : 'ramp', th: num(e.th, 6, 60, 18) };
    if (e.lane === 'a' || e.lane === 'b') o.lane = e.lane;
    return o;
  }
  if (e.t === 'text') return { t: 'text', x: P(e.x), y: P(e.y), text: String(e.text || '').slice(0, 60), color: /^#[0-9a-f]{3,8}$/i.test(e.color) ? e.color : '#ffd166' };
  const O = OBST[e.t];
  if (!O) return null;
  const o = { t: e.t, x: P(e.x), y: P(e.y) };
  for (const [k, , mn, mx, , d] of O.p) o[k] = num(e[k], mn, mx, d);
  if (e.t === 'switch') o.d = o.d < 0 ? -1 : 1;
  return o;
}
export function sanitizePiece(pc) {
  if (!pc || typeof pc !== 'object' || !TEMPLATES[pc.tpl]) return null;
  const p = { ...tplDefaults(pc.tpl) };
  for (const [k, , mn, mx, , d] of TEMPLATES[pc.tpl].p) p[k] = mn === 'surf' ? (SURF[pc.p?.[k]] ? pc.p[k] : d) : num(pc.p?.[k], mn, mx, d);
  const els = Array.isArray(pc.els) ? pc.els.slice(0, 800).map(sanitizeEl).filter(Boolean) : [];
  const exit = Array.isArray(pc.exit) ? [P(pc.exit[0]), P(pc.exit[1])] : [0, 0];
  return { tpl: pc.tpl, name: String(pc.name || TEMPLATES[pc.tpl].name).slice(0, 40), p, dir: pc.dir < 0 ? -1 : 1, dOut: pc.dOut < 0 ? -1 : 1, els, exit };
}
export function sanitizePieceMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.pieces)) return null;
  return {
    id: typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id) ? m.id : newPieceMapId(),
    pieces: true,
    name: String(m.name || 'Moje trať').slice(0, 40),
    desc: String(m.desc || '').slice(0, 200),
    theme: typeof m.theme === 'string' ? m.theme.slice(0, 20) : '',
    slot: typeof m.slot === 'string' ? m.slot.slice(0, 40) : '',
    over: num(m.over, 0, 1, 0.6),
    list: m.pieces.slice(0, 80).map(sanitizePiece).filter(Boolean),
  };
}
// uložený tvar: { id, name, desc, theme, slot, over, pieces: [...] } – v paměti má mapa pole `list`
export function packMap(m) { return { id: m.id, name: m.name, desc: m.desc, theme: m.theme, slot: m.slot, over: m.over, pieces: m.list }; }
export const newPieceMapId = () => 'dil-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

export function loadPieceMaps() {
  let mine = [];
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) mine = l.map(sanitizePieceMap).filter(Boolean); } catch { /* nic */ }
  // mapy přibalené ve hře (složka maps/) – vlastní kopie v prohlížeči má přednost
  const built = (MAP_DATA || []).map(sanitizePieceMap).filter((m) => m && !mine.some((q) => q.id === m.id)).map((m) => ({ ...m, builtIn: true }));
  return mine.concat(built);
}
export function savePieceMap(m) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  const i = l.findIndex((q) => q.id === m.id);
  if (i >= 0) l[i] = packMap(m); else l.push(packMap(m));
  localStorage.setItem(KEY, JSON.stringify(l));
}
export function deletePieceMap(id) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  localStorage.setItem(KEY, JSON.stringify(l.filter((q) => q.id !== id)));
}
// mapa pro konkrétní trať světa (editor: „Použít místo trati světa")
export function pieceMapForSlot(slot) { return loadPieceMaps().find((m) => m.slot === slot) || null; }

// sekvence pro buildTrack: díly nesou start, aby trať nezávisela na tom, kde se staví
export function pieceSequence(m, start = null) {
  const st = sanitizeStart(start || loadStart());
  return m.list.map((pc, i) => ({ type: 'piece', name: pc.name, els: pc.els, exit: pc.exit, dOut: pc.dOut, start: i === 0 ? st : undefined, over: m.over }));
}
