// Editor map – skládání tratě ze sekcí a ruční kreslení vlastních sekcí.
import { buildTrack, SEGMENTS, FLOW, WORLD_W, WALL, MARBLE_R } from './track.js';
import { MAPS, ALL, resolveSequence } from './maps.js';
import { makeRng, randomSeed } from './rng.js';
import { drawBody } from './render.js';
import { loadCustomMaps, upsertMap, deleteMap, newMapId, sanitizeMap, shareUrl } from './custom-maps.js';

const $ = (id) => document.getElementById(id);
const canvas = $('edCanvas');
const ctx = canvas.getContext('2d');

const SIZES = {
  peg: { min: 4, max: 16, label: 'poloměr' },
  bumper: { min: 14, max: 50, label: 'poloměr' },
  spinner: { min: 50, max: 250, label: 'poloměr' },
  cross: { min: 50, max: 250, label: 'poloměr' },
  seesaw: { min: 120, max: 500, label: 'délka' },
};
const sizes = { peg: 8, bumper: 26, spinner: 120, cross: 120, seesaw: 300 };
const ICONS = {
  zigzag: '〰', pegs: '⁘', spinners: '✢', funnel: '⏷', bumpers: '⬤', pistons: '⇆', paddleWheel: '✺', seesaw: '⚖', split: '⑂',
  serpentine: '🚂', tower: '🌀', tank: '🐟', blackhole: '🕳', portals: '🌀', orbit: '🪐', crystals: '💎', geysers: '⛲', wireRamp: '🎢', saucers: '🎯', dropTargets: '🎳', rollers: '⦿', flippers: '🏓', fans: '🌬', magnet: '🧲',
  pendulums: '🔨', drum: '◎', shelves: '☰', switcher: '⤨', threeWay: '⫚', gates: '🚦', sieve: '▦', scale: '⚖️', queue: '⏸', random: '🎲', custom: '✏️',
};
const DESCS = {
  zigzag: 'Klikaté rampy ze strany na stranu.', pegs: 'Pole kolíků (plinko) s jackpot odrážečem.', spinners: 'Rotující vrtule.',
  funnel: 'Trychtýř s úzkým hrdlem a rozrážečem.', bumpers: 'Pinball – odrážeče a praky u stěn.', pistons: 'Posuvné plošiny.',
  paddleWheel: 'Mlýnek s lopatkami.', seesaw: 'Houpačky.', split: 'Rozdvojka – oklika vs. loterie.',
  pendulums: 'Kyvadla – kladiva shazují kuličky zpátky.', drum: 'Rotující buben – kdo vleze dovnitř, točí se.',
  shelves: 'Děravá patra – díry jsou zkratky.', switcher: 'Výhybka – houpačka pošle na krátkou nebo dlouhou cestu.',
  threeWay: 'Tři cesty – zkratka, past s padacími dvířky, oklika.', gates: 'Semafory – dvířka se otevírají v intervalech.', sieve: 'Síto – malé kuličky propadnou zkratkou, velké jedou oklikou.', scale: 'Váha – plošina se propadne jen pod těžkou kuličkou.',
  queue: 'Fronta – kuličky se seřadí v pořadí příjezdu a pak vyrazí hromadně.',
  random: 'Při každém závodě jiný náhodný segment.',
  serpentine: 'Serpentina – skleněná trubka pro jednu kuličku, jede se za sebou jako vláček.',
  tower: 'Spirálová věž – úzká vysoká serpentina, kamera se přiblíží.',
  tank: 'Akvárium – kuličky pomalu klesají vodou, těžké rychleji.',
  blackhole: 'Černá díra – vtáhne kuličku, nechá ji kroužit a vyplivne níž.', portals: 'Portály – kouzelné brány na rampách se v intervalech otevírají, kulička propadne do bočního tunelu a vypadne z chrliče o pár pater níž.',
  orbit: 'Oběžnice – planety kroužící kolem slunce odpalují kuličky.', crystals: 'Krystalové terče – rozbitné terče v mezeře podlahy, po chvíli dorostou.',
  geysers: 'Gejzíry – průduchy na rampách v intervalech vystřelí kuličky vzhůru.',
  wireRamp: 'Looping – drátěná pinballová rampa se smyčkou, kuličky ji projedou jedna za druhou.',
  saucers: 'Pinballové jamky – kulička zapadne, jamka se roztočí a vykopne ji obloukem dál.',
  dropTargets: 'Padací terče – náraz terč srazí, sražená banka se po chvíli zvedne.',
  rollers: 'Válce – poháněné válce, mezerami propadnou malé kuličky.', flippers: 'Plácačky – pinballové páky odpalují kuličky zpět.',
  fans: 'Větrníky – boční vítr, kapsy u stěn.', magnet: 'Magnet – elektromagnet v intervalech přitahuje kuličky.',
};

let map = null;
let sel = -1;
let tool = 'peg';
let previewSeed = 'nahled';
let track = null;
let view = { y: 0, zoom: 1 };
let undoStack = [];
let drag = null;
let mouse = null;
const startTime = performance.now();

// ---------------------------------------------------------------- pomocné
const segName = (it) => (it === 'random' ? 'Náhodná' : SEGMENTS[typeof it === 'string' ? it : it.type]?.name || '?');
const segKey = (it) => (typeof it === 'string' ? it : it.type);
const isCustom = (it) => it && typeof it === 'object' && it.type === 'custom';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(text) {
  let t = $('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = text; t.style.display = 'block';
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.style.display = 'none'), 2200);
}

function blankMap() {
  const n = loadCustomMaps().length + 1;
  return { id: newMapId(), custom: true, name: `Moje mapa ${n}`, desc: '', sequence: ['zigzag', { type: 'custom', height: 600, items: [] }, 'funnel'] };
}

// ---------------------------------------------------------------- stav a ukládání
function snapshot() { return JSON.stringify(map); }

function pushUndo() {
  undoStack.push(snapshot());
  if (undoStack.length > 100) undoStack.shift();
}

function undo() {
  if (!undoStack.length) return;
  map = JSON.parse(undoStack.pop());
  sel = Math.min(sel, map.sequence.length - 1);
  changed(false);
}

function save() {
  upsertMap(map);
  $('saveState').textContent = 'Uloženo ✓';
}

// Po každé změně: přestavět trať, uložit, překreslit seznamy
function changed(withSave = true) {
  rebuild();
  if (withSave) save(); else upsertMap(map);
  renderLists();
}

function rebuild() {
  const rng = makeRng(previewSeed);
  const seq = resolveSequence(map, rng);
  track = buildTrack(seq, rng);
}

function loadMap(m, selectIndex) {
  map = JSON.parse(JSON.stringify(m));
  undoStack = [];
  const firstCustom = map.sequence.findIndex(isCustom);
  sel = selectIndex ?? firstCustom;
  rebuild();
  renderLists();
  const sec = currentSection();
  view.y = sec ? sec.y0 - 80 : track.top - 20;
  $('mapName').value = map.name;
  $('mapDesc').value = map.desc;
  history.replaceState(null, '', '?map=' + map.id);
  save();
}

function currentSection() { return track?.sections.find((s) => s.index === sel) || null; }
function selectedCustom() {
  const it = map.sequence[sel];
  return isCustom(it) ? { item: it, sec: currentSection() } : null;
}

// ---------------------------------------------------------------- UI seznamy
function renderLists() {
  // moje mapy
  const maps = loadCustomMaps();
  $('myMaps').innerHTML = maps.length
    ? maps.map((m) => `<div data-id="${esc(m.id)}" class="${m.id === map.id ? 'active' : ''}">${esc(m.name)}</div>`).join('')
    : '<div class="empty">zatím žádné</div>';

  // sekce
  $('sections').innerHTML = map.sequence.map((it, i) => {
    const sec = track.sections.find((s) => s.index === i);
    let name = segName(it);
    if (it === 'random' && sec) name = `Náhodná <span class="muted">(${esc(sec.name)})</span>`;
    if (isCustom(it)) name += ` <span class="muted">(${it.items.length})</span>`;
    return `<li data-i="${i}" class="${i === sel ? 'sel' : ''} ${isCustom(it) ? 'customsec' : ''}">
      <span>${i + 1}.</span><span>${ICONS[segKey(it)] || ''}</span><span class="nm">${name}</span>
      <button data-act="up" title="Nahoru">↑</button><button data-act="down" title="Dolů">↓</button><button data-act="del" title="Smazat">✕</button></li>`;
  }).join('') || '<li class="muted">Prázdná trať – přidej sekce vlevo.</li>';

  // vlastnosti vybrané sekce
  const it = map.sequence[sel];
  const props = $('props');
  if (it === undefined) props.innerHTML = '';
  else if (isCustom(it)) {
    props.innerHTML = `<b>✏️ Vlastní sekce</b><br>Překážek: ${it.items.length}
      <label>Výška <input type="range" id="secHeight" min="150" max="3000" step="10" value="${it.height}"> <span id="secHeightVal">${it.height}</span></label>
      <p class="muted" style="text-align:left">Pozice překážek jsou pevné. Směr a rychlost vrtulí i náklon houpaček se losují při každém závodě.</p>`;
    $('secHeight').oninput = (e) => {
      if (!drag?.height) { pushUndo(); drag = { height: true }; }
      it.height = Number(e.target.value); $('secHeightVal').textContent = it.height; rebuild();
    };
    $('secHeight').onchange = () => { drag = null; changed(); };
  } else {
    const opts = ['queue', 'random', ...FLOW, ...ALL].map((k) => `<option value="${k}" ${k === it ? 'selected' : ''}>${ICONS[k]} ${k === 'random' ? 'Náhodná' : SEGMENTS[k].name}</option>`).join('');
    props.innerHTML = `<b>${ICONS[it] || ''} ${segName(it)}</b><p class="muted" style="text-align:left">${DESCS[it] || ''}<br>Tvar se při každém závodě vylosuje znovu. Tlačítkem 🎲 náhled uvidíš jinou podobu.</p>
      <label>Změnit typ <select id="secType">${opts}</select></label>`;
    $('secType').onchange = (e) => { pushUndo(); map.sequence[sel] = e.target.value; changed(); };
  }

  // nástroje
  const custom = !!selectedCustom();
  $('tools').classList.toggle('hidden', !custom);
  $('toolHint').classList.toggle('hidden', custom);
  document.querySelectorAll('#tools [data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
  const sz = SIZES[tool];
  $('sizeRange').disabled = !sz;
  if (sz) {
    $('sizeRange').value = (sizes[tool] - sz.min) / (sz.max - sz.min);
    $('sizeVal').textContent = `${sz.label} ${Math.round(sizes[tool])}`;
  } else $('sizeVal').textContent = '';
}

function addSection(entry) {
  pushUndo();
  const at = sel >= 0 ? sel + 1 : map.sequence.length;
  map.sequence.splice(at, 0, entry);
  sel = at;
  changed();
  const sec = currentSection();
  if (sec) view.y = sec.y0 - 80;
}

// palette
$('palette').innerHTML =
  ['queue', 'random', ...FLOW, ...ALL].map((k) => `<button data-seg="${k}" title="${DESCS[k]}">${ICONS[k]} ${k === 'random' ? 'Náhodná' : SEGMENTS[k].name}</button>`).join('') +
  `<button data-seg="custom" class="wide">✏️ Vlastní sekce (kreslení)</button>`;
$('palette').onclick = (e) => {
  const k = e.target.closest('button')?.dataset.seg;
  if (!k) return;
  addSection(k === 'custom' ? { type: 'custom', height: 600, items: [] } : k);
  if (k === 'custom') setTool('ramp');
};

$('sections').onclick = (e) => {
  const li = e.target.closest('li[data-i]');
  if (!li) return;
  const i = Number(li.dataset.i);
  const act = e.target.dataset.act;
  if (act === 'up' && i > 0) { pushUndo(); [map.sequence[i - 1], map.sequence[i]] = [map.sequence[i], map.sequence[i - 1]]; sel = i - 1; changed(); }
  else if (act === 'down' && i < map.sequence.length - 1) { pushUndo(); [map.sequence[i + 1], map.sequence[i]] = [map.sequence[i], map.sequence[i + 1]]; sel = i + 1; changed(); }
  else if (act === 'del') removeSection(i);
  else if (!act) { sel = i; renderLists(); }
  const sec = currentSection();
  if (sec && !act) view.y = sec.y0 - 80;
};

function removeSection(i) {
  const it = map.sequence[i];
  if (isCustom(it) && it.items.length && !confirm('Smazat vlastní sekci i s nakreslenými překážkami?')) return;
  pushUndo();
  map.sequence.splice(i, 1);
  sel = Math.min(sel, map.sequence.length - 1);
  changed();
}

$('myMaps').onclick = (e) => {
  const id = e.target.closest('[data-id]')?.dataset.id;
  const m = id && loadCustomMaps().find((q) => q.id === id);
  if (m) loadMap(m);
};
$('newMap').onclick = () => loadMap(blankMap());
$('dupMap').onclick = () => loadMap({ ...JSON.parse(snapshot()), id: newMapId(), name: (map.name + ' (kopie)').slice(0, 40) });
$('delMap').onclick = () => {
  if (!confirm(`Smazat mapu „${map.name}“?`)) return;
  deleteMap(map.id);
  const rest = loadCustomMaps();
  loadMap(rest[0] || blankMap());
};

for (const m of MAPS) {
  const o = document.createElement('option');
  o.value = m.id; o.textContent = m.name;
  $('templateSelect').appendChild(o);
}
$('templateSelect').onchange = (e) => {
  const t = MAPS.find((m) => m.id === e.target.value);
  e.target.value = '';
  if (!t) return;
  const sequence = t.sequence ? t.sequence.slice() : resolveSequence(t, makeRng(randomSeed()));
  loadMap({ id: newMapId(), custom: true, name: `${t.name.replace(/^\W+\s*/, '')} (moje)`.slice(0, 40), desc: t.desc, sequence });
};

$('mapName').oninput = (e) => { map.name = e.target.value.slice(0, 40) || 'Bez názvu'; save(); renderLists(); };
$('mapDesc').oninput = (e) => { map.desc = e.target.value.slice(0, 200); save(); };

$('reroll').onclick = () => { previewSeed = randomSeed(); rebuild(); renderLists(); };

$('testBtn').onclick = () => {
  if (!map.sequence.length) { toast('Trať je prázdná – přidej aspoň jednu sekci.'); return; }
  save();
  location.href = `index.html?map=${encodeURIComponent(map.id)}&autostart=1`;
};

$('shareBtn').onclick = () => {
  let url = shareUrl(map);
  if (location.protocol === 'file:') url = 'https://depressivepanda.github.io/marble-cup/' + url.slice(url.indexOf('#'));
  navigator.clipboard?.writeText(url).then(() => toast('Odkaz na mapu zkopírován do schránky 🔗'), () => prompt('Zkopíruj odkaz:', url))
    ?? prompt('Zkopíruj odkaz:', url);
};

$('exportBtn').onclick = () => {
  const { id, name, desc, sequence } = map;
  const blob = new Blob([JSON.stringify({ id, name, desc, sequence }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (map.name.replace(/[^\w\- ]+/g, '').trim() || 'mapa') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const m = sanitizeMap(JSON.parse(await f.text()));
    if (!m) throw new Error();
    if (loadCustomMaps().some((q) => q.id === m.id)) m.id = newMapId();
    loadMap(m);
    toast('Mapa naimportována');
  } catch { toast('Tohle není platný soubor mapy.'); }
};

// ---------------------------------------------------------------- nástroje
function setTool(t) { tool = t; renderLists(); }
document.querySelectorAll('#tools [data-tool]').forEach((b) => (b.onclick = () => setTool(b.dataset.tool)));
$('sizeRange').oninput = (e) => {
  const sz = SIZES[tool];
  if (!sz) return;
  sizes[tool] = sz.min + (sz.max - sz.min) * Number(e.target.value);
  $('sizeVal').textContent = `${sz.label} ${Math.round(sizes[tool])}`;
};
$('clearSection').onclick = () => {
  const c = selectedCustom();
  if (!c || !c.item.items.length || !confirm('Smazat všechny překážky v této sekci?')) return;
  pushUndo(); c.item.items = []; changed();
};

window.addEventListener('keydown', (e) => {
  if (e.target.closest('input, select, textarea')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && sel >= 0) { e.preventDefault(); removeSection(sel); }
  const keys = { 1: 'move', 2: 'ramp', 3: 'peg', 4: 'bumper', 5: 'spinner', 6: 'cross', 7: 'seesaw', 8: 'erase' };
  if (keys[e.key] && selectedCustom()) setTool(keys[e.key]);
});

// ---------------------------------------------------------------- souřadnice
function scale() { return (canvas.width / (WORLD_W + 40)) * view.zoom; }
function offsetX() { return (canvas.width - WORLD_W * scale()) / 2; }
function toWorld(e) {
  const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const s = scale();
  return { x: ((e.clientX - r.left) * dpr - offsetX()) / s, y: ((e.clientY - r.top) * dpr) / s + view.y };
}
const snapOn = () => $('snap').checked;
const snapV = (v) => (snapOn() ? Math.round(v / 10) * 10 : Math.round(v));
const clampX = (x) => Math.min(WORLD_W - WALL, Math.max(WALL, x));

function toLocal(p, c) {
  return { x: snapV(clampX(p.x)), y: snapV(Math.min(c.item.height, Math.max(0, p.y - c.sec.y0))) };
}

function distSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// Najde překážku pod kurzorem ve vybrané vlastní sekci
function hitItem(p, c) {
  const lx = p.x, ly = p.y - c.sec.y0;
  let best = null, bestD = Infinity;
  c.item.items.forEach((it, i) => {
    let d = Infinity, part = 'all';
    if (it.t === 'ramp') {
      const da = Math.hypot(lx - it.x1, ly - it.y1), db = Math.hypot(lx - it.x2, ly - it.y2);
      if (da < 14) { d = da - 5; part = 'a'; }
      else if (db < 14) { d = db - 5; part = 'b'; }
      else { const ds = distSeg(lx, ly, it.x1, it.y1, it.x2, it.y2); if (ds < 14) d = ds; }
    } else if (it.t === 'seesaw') {
      const ds = distSeg(lx, ly, it.x - it.len / 2, it.y, it.x + it.len / 2, it.y); if (ds < 14) d = ds;
    } else if (it.t === 'spinner') {
      const dc = Math.hypot(lx - it.x, ly - it.y); if (dc < 26) d = dc;
    } else {
      const dc = Math.hypot(lx - it.x, ly - it.y); if (dc < Math.max(it.r, 8) + 5) d = dc - it.r;
    }
    if (d < bestD) { bestD = d; best = { index: i, item: it, part }; }
  });
  return best;
}

// ---------------------------------------------------------------- myš
canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || !track) return;
  const p = toWorld(e);
  const c = selectedCustom();
  const inSel = c && c.sec && p.y >= c.sec.y0 - 10 && p.y <= c.sec.y1 + 10;

  if (inSel) {
    const hit = hitItem(p, c);
    if (tool === 'move') {
      if (hit) {
        pushUndo();
        drag = { type: 'move', hit, start: toLocal(p, c), orig: { ...hit.item } };
      }
      return;
    }
    if (tool === 'erase') {
      if (hit) { pushUndo(); c.item.items.splice(hit.index, 1); changed(); }
      return;
    }
    const q = toLocal(p, c);
    if (tool === 'ramp') { drag = { type: 'ramp', a: q, b: q }; return; }
    pushUndo();
    if (tool === 'peg' || tool === 'bumper') c.item.items.push({ t: tool, x: q.x, y: q.y, r: Math.round(sizes[tool]) });
    else if (tool === 'spinner' || tool === 'cross') c.item.items.push({ t: 'spinner', x: q.x, y: q.y, r: Math.round(sizes[tool]), cross: tool === 'cross' });
    else if (tool === 'seesaw') c.item.items.push({ t: 'seesaw', x: q.x, y: q.y, len: Math.round(sizes.seesaw) });
    changed();
    return;
  }

  // klik mimo vybranou vlastní sekci = výběr sekce
  const sec = track.sections.find((s) => p.y >= s.y0 && p.y < s.y1);
  if (sec) { sel = sec.index; renderLists(); }
});

window.addEventListener('mousemove', (e) => {
  mouse = toWorld(e);
  if (!drag || !drag.type) return;
  const c = selectedCustom();
  if (!c) { drag = null; return; }
  const q = toLocal(mouse, c);
  if (drag.type === 'ramp') drag.b = q;
  else if (drag.type === 'move') {
    const it = drag.hit.item, o = drag.orig, dx = q.x - drag.start.x, dy = q.y - drag.start.y;
    if (it.t === 'ramp') {
      if (drag.hit.part === 'a') { it.x1 = q.x; it.y1 = q.y; }
      else if (drag.hit.part === 'b') { it.x2 = q.x; it.y2 = q.y; }
      else { it.x1 = o.x1 + dx; it.y1 = o.y1 + dy; it.x2 = o.x2 + dx; it.y2 = o.y2 + dy; }
    } else { it.x = clampX(o.x + dx); it.y = o.y + dy; }
    rebuild();
  }
});

window.addEventListener('mouseup', () => {
  if (!drag || !drag.type) return;
  const c = selectedCustom();
  if (drag.type === 'ramp' && c) {
    const { a, b } = drag;
    if (Math.hypot(b.x - a.x, b.y - a.y) > 20) {
      pushUndo();
      c.item.items.push({ t: 'ramp', x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
  }
  drag = null;
  changed();
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const dpr = window.devicePixelRatio || 1;
  if (e.ctrlKey) {
    const before = toWorld(e);
    view.zoom = Math.min(3, Math.max(0.3, view.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
    const after = toWorld(e);
    view.y += before.y - after.y;
  } else view.y += (e.deltaY * dpr) / scale();
}, { passive: false });

// ---------------------------------------------------------------- kreslení
function resize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

function draw() {
  resize();
  const W = canvas.width, H = canvas.height, s = scale(), ox = offsetX();
  ctx.fillStyle = '#0b0e15'; ctx.fillRect(0, 0, W, H);
  if (!track) return requestAnimationFrame(draw);

  // omezení posunu
  const visH = H / s;
  view.y = Math.min(Math.max(view.y, track.top - 100), Math.max(track.top - 100, track.bottom - visH + 100));

  const t = (performance.now() - startTime) / 1000;
  for (const k of track.kinematic) k.update(t);

  ctx.save();
  ctx.translate(ox, -view.y * s);
  ctx.scale(s, s);
  const top = view.y - 50, bot = view.y + visH + 50;

  ctx.fillStyle = '#121a2c';
  ctx.fillRect(0, track.top, WORLD_W, track.bottom - track.top);

  // sekce
  const csel = selectedCustom();
  for (const sec of track.sections) {
    if (sec.y1 < top || sec.y0 > bot) continue;
    const it = map.sequence[sec.index];
    if (isCustom(it)) {
      ctx.fillStyle = sec.index === sel ? 'rgba(255,182,39,0.07)' : 'rgba(255,182,39,0.025)';
      ctx.fillRect(WALL, sec.y0, WORLD_W - 2 * WALL, sec.y1 - sec.y0);
      if (sec.index === sel) {
        // mřížka
        ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1 / s;
        for (let x = 0; x <= WORLD_W; x += 50) { ctx.beginPath(); ctx.moveTo(x, sec.y0); ctx.lineTo(x, sec.y1); ctx.stroke(); }
        for (let y = sec.y0; y <= sec.y1; y += 50) { ctx.beginPath(); ctx.moveTo(WALL, y); ctx.lineTo(WORLD_W - WALL, y); ctx.stroke(); }
      }
    }
    ctx.strokeStyle = sec.index === sel ? '#ffb627' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = (sec.index === sel ? 2 : 1) / s;
    ctx.setLineDash([10 / s, 8 / s]);
    ctx.beginPath(); ctx.moveTo(0, sec.y0); ctx.lineTo(WORLD_W, sec.y0); ctx.stroke();
    if (sec.index === sel) { ctx.beginPath(); ctx.moveTo(0, sec.y1); ctx.lineTo(WORLD_W, sec.y1); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.font = `bold ${14 / Math.min(1, s)}px Segoe UI, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = sec.index === sel ? '#ffb627' : 'rgba(255,255,255,0.4)';
    ctx.fillText(`${sec.index + 1}. ${it === 'random' ? '🎲 ' : ''}${sec.name}`, WALL + 8, sec.y0 + 18 / Math.min(1, s));
  }

  // start a cíl
  ctx.font = 'bold 28px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb627';
  ctx.fillText('START', WORLD_W / 2, track.top + 70);
  const fy = track.finishY;
  for (let x = 20, i = 0; x < WORLD_W - 20; x += 20, i++) for (let r = 0; r < 2; r++) {
    ctx.fillStyle = (i + r) % 2 ? '#fff' : '#111'; ctx.fillRect(x, fy - 20 + r * 20, 20, 20);
  }
  ctx.fillStyle = '#ffb627'; ctx.fillText('CÍL', WORLD_W / 2, fy - 34);

  // tělesa
  const bodies = track.bodies.concat(track.dynamic);
  for (const b of bodies) if (b.bounds.max.y >= top && b.bounds.min.y <= bot) drawBody(ctx, b);

  // ukázkové kuličky na startu
  for (const st of track.grid.slots) {
    ctx.beginPath(); ctx.arc(st.x, st.surf - MARBLE_R, MARBLE_R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
  }

  // úchyty ve vybrané vlastní sekci
  if (csel && csel.sec) {
    const y0 = csel.sec.y0;
    const hover = mouse && !drag?.type && (tool === 'move' || tool === 'erase') ? hitItem(mouse, csel) : null;
    csel.item.items.forEach((it, i) => {
      const hl = hover && hover.index === i;
      ctx.fillStyle = tool === 'erase' && hl ? '#ff4d4d' : hl ? '#fff' : '#ffb627';
      const dot = (x, y, r = 5) => { ctx.beginPath(); ctx.arc(x, y0 + y, r / Math.min(1, s), 0, Math.PI * 2); ctx.fill(); };
      if (it.t === 'ramp') { dot(it.x1, it.y1); dot(it.x2, it.y2); }
      else dot(it.x, it.y, 3.5);
      if (hl) {
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2 / s;
        ctx.beginPath();
        if (it.t === 'ramp') { ctx.moveTo(it.x1, y0 + it.y1); ctx.lineTo(it.x2, y0 + it.y2); }
        else if (it.t === 'seesaw') { ctx.moveTo(it.x - it.len / 2, y0 + it.y); ctx.lineTo(it.x + it.len / 2, y0 + it.y); }
        else ctx.arc(it.x, y0 + it.y, (it.t === 'spinner' ? 26 : it.r + 4), 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // náhled kreslení
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2 / s;
    if (drag?.type === 'ramp') {
      ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(125,147,201,0.6)';
      ctx.beginPath(); ctx.moveTo(drag.a.x, y0 + drag.a.y); ctx.lineTo(drag.b.x, y0 + drag.b.y); ctx.stroke();
    } else if (mouse && mouse.y >= y0 && mouse.y <= csel.sec.y1 && !drag) {
      const q = toLocal(mouse, csel), X = q.x, Y = y0 + q.y;
      ctx.beginPath();
      if (tool === 'peg' || tool === 'bumper') ctx.arc(X, Y, sizes[tool], 0, Math.PI * 2);
      else if (tool === 'spinner' || tool === 'cross') {
        const r = sizes[tool];
        ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.moveTo(X - r, Y); ctx.lineTo(X + r, Y);
        if (tool === 'cross') { ctx.moveTo(X, Y - r); ctx.lineTo(X, Y + r); }
      } else if (tool === 'seesaw') { ctx.moveTo(X - sizes.seesaw / 2, Y); ctx.lineTo(X + sizes.seesaw / 2, Y); }
      else if (tool === 'ramp') ctx.arc(X, Y, 6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
  requestAnimationFrame(draw);
}

// ---------------------------------------------------------------- start
(function init() {
  const params = new URLSearchParams(location.search);
  const maps = loadCustomMaps();
  const wanted = maps.find((m) => m.id === params.get('map'));
  loadMap(wanted || maps[0] || blankMap());
  setTool(selectedCustom() ? 'ramp' : 'peg');
  requestAnimationFrame(draw);
})();
