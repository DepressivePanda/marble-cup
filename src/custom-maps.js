// Vlastní mapy z editoru – uložení v prohlížeči, export/import a sdílecí odkazy.
import { SEGMENTS, WORLD_W } from './track.js';

const KEY = 'marble-cup-maps';
const MAX_ITEMS = 400;

export function loadCustomMaps() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.map(sanitizeMap).filter(Boolean) : [];
  } catch { return []; }
}

function saveAll(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

export function upsertMap(map) {
  const list = loadCustomMaps();
  const i = list.findIndex((m) => m.id === map.id);
  if (i >= 0) list[i] = map; else list.push(map);
  saveAll(list);
}

export function deleteMap(id) { saveAll(loadCustomMaps().filter((m) => m.id !== id)); }

export function newMapId() { return 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

// ---------------------------------------------------------------- validace
const num = (v, min, max, def) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

function sanitizeItem(it) {
  if (!it || typeof it !== 'object') return null;
  const X = (v) => num(v, 0, WORLD_W, WORLD_W / 2), Y = (v) => num(v, 0, 3000, 0);
  switch (it.t) {
    case 'ramp': return { t: 'ramp', x1: X(it.x1), y1: Y(it.y1), x2: X(it.x2), y2: Y(it.y2) };
    case 'peg': return { t: 'peg', x: X(it.x), y: Y(it.y), r: num(it.r, 4, 20, 8) };
    case 'bumper': return { t: 'bumper', x: X(it.x), y: Y(it.y), r: num(it.r, 12, 60, 26) };
    case 'spinner': return { t: 'spinner', x: X(it.x), y: Y(it.y), r: num(it.r, 40, 300, 120), cross: !!it.cross };
    case 'seesaw': return { t: 'seesaw', x: X(it.x), y: Y(it.y), len: num(it.len, 100, 600, 300) };
    default: return null;
  }
}

function sanitizeEntry(e) {
  if (typeof e === 'string') return e === 'random' || (SEGMENTS[e] && e !== 'custom') ? e : null;
  if (e && typeof e === 'object' && e.type === 'custom') {
    const items = Array.isArray(e.items) ? e.items.slice(0, MAX_ITEMS).map(sanitizeItem).filter(Boolean) : [];
    return { type: 'custom', height: num(e.height, 150, 3000, 600), items };
  }
  return null;
}

export function sanitizeMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.sequence)) return null;
  const sequence = m.sequence.slice(0, 60).map(sanitizeEntry).filter(Boolean);
  const id = typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id) ? m.id : newMapId();
  return {
    id, custom: true,
    name: String(m.name || 'Moje mapa').slice(0, 40),
    desc: String(m.desc || '').slice(0, 200),
    sequence,
  };
}

// ---------------------------------------------------------------- sdílení
export function encodeMap(map) {
  const { id, name, desc, sequence } = map;
  const json = JSON.stringify({ id, name, desc, sequence });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeMap(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return sanitizeMap(JSON.parse(new TextDecoder().decode(bytes)));
}

export function shareUrl(map) {
  const url = new URL('index.html', location.href);
  url.search = '';
  url.hash = 'map=' + encodeMap(map);
  return url.toString();
}

// Pokud stránka přišla se sdílenou mapou v adrese, uloží ji a vrátí její id.
export function importFromHash() {
  const m = location.hash.match(/^#map=([\w-]+)$/);
  if (!m) return null;
  try {
    const map = decodeMap(m[1]);
    if (!map) return null;
    const existing = loadCustomMaps().find((q) => q.id === map.id);
    if (existing && JSON.stringify(existing.sequence) !== JSON.stringify(map.sequence)) map.id = newMapId();
    upsertMap(map);
    history.replaceState(null, '', location.pathname + location.search);
    return map.id;
  } catch { return null; }
}
