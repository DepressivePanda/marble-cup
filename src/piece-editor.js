// Stavebnice tratí: start + dílky, které na sebe přesně navazují (konec jednoho = začátek dalšího).
// Dílek přidáš kliknutím v nabídce (připojí se za vybraný / na konec) nebo přetažením na plátno.
// Konec dílku se dá táhnout myší (mění délku, sklon, výšku zdvihu…), překážky se přetahují po kolejích.
import { buildTrack, WORLD_W, WALL } from './track.js';
import { drawBody, STYLE } from './render.js';
import { drawTerrainRail, drawBush, drawSky, drawWaterLine, drawMachines, drawCartoonBody, isCartoonBody, bodyAsRail, waterLevel } from './cartoon.js';
import { themeStyle, THEMES, THEME_IDS } from './themes.js';
import { makeRng } from './rng.js';
import { WORLD_MAPS } from './maps.js';
import { TEAMS } from './teams.js';
import { Race } from './race.js';
import {
  TEMPLATES, OBST, SURF, START_P, makePiece, regenPiece, mirrorPiece, loadStart, saveStart, sanitizeStart, sanitizePieceMap,
  loadPieceMaps, savePieceMap, deletePieceMap, newPieceMapId, pieceSequence, packMap,
} from './pieces.js';

const $ = (id) => document.getElementById(id);
const canvas = $('pc');
const ctx = canvas.getContext('2d');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));
const XF = WORLD_W - WALL - 70, YA = -150; // konec startovního roštu (jako v buildTrack)
const SURF_COL = { grass: '#4fae22', ramp: '#8b8896', ice: '#bfe8fa', sand: '#e8c27a', wood: '#a5672f', wall: '#4d4a57' };
const OB_ORDER = ['door', 'sema', 'gate', 'flaps', 'switch', 'block', 'blocks', 'hammer', 'wheel', 'bumper', 'peg', 'spinner', 'current', 'text'];

let M = null;                 // trať { id, name, desc, theme, slot, over, list }
let S = loadStart();          // společný start
let sel = { k: 'none', pc: -1, el: -1, pt: -1 }; // k: none | start | piece | el
let shape = false;            // úprava tvaru vybraného dílku (body kolejí)
let drawingRail = null;       // kreslená kolej { pts } (místní souřadnice)
let track = null, theme = null, style = STYLE;
let cam = { x: 600, y: 200, z: 0.45 };
let drag = null, hover = null, mouse = { sx: 0, sy: 0, wx: 0, wy: 0 };
let undoS = [], redoS = [];
let test = null, testSpeed = 1;
let needRebuild = false, dirty = true;
let tiles = new Map(), tileRes = 0;

// ---------------------------------------------------------------- pomocné
function toast(text, bad = false) {
  const t = $('toast');
  t.textContent = text; t.className = bad ? 'bad' : ''; t.style.display = 'block';
  clearTimeout(toast.tm); toast.tm = setTimeout(() => (t.style.display = 'none'), 3200);
}
function origins() {
  const o = [];
  let x = XF + S.ex, y = YA + S.ey;
  for (const pc of M.list) { o.push([x, y]); x += pc.exit[0]; y += pc.exit[1]; }
  o.push([x, y]);
  return o;
}
const curPiece = () => (sel.pc >= 0 ? M.list[sel.pc] : null);
const curEl = () => (sel.k === 'el' ? curPiece()?.els[sel.el] : null);
const snap = (v) => Math.round(v / 5) * 5;
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(ax + dx * u - px, ay + dy * u - py);
}
function polyDist(pts, x, y, ox = 0, oy = 0) {
  let d = 1e9;
  for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(x, y, ox + pts[i - 1][0], oy + pts[i - 1][1], ox + pts[i][0], oy + pts[i][1]));
  return d;
}
const W2S = (x, y) => [(x - cam.x) * cam.z + canvas.clientWidth / 2, (y - cam.y) * cam.z + canvas.clientHeight / 2];
const S2W = (sx, sy) => [(sx - canvas.clientWidth / 2) / cam.z + cam.x, (sy - canvas.clientHeight / 2) / cam.z + cam.y];

// ---------------------------------------------------------------- stav, ukládání, zpět
const snapshot = () => JSON.stringify({ M, S });
function pushUndo() { undoS.push(snapshot()); if (undoS.length > 200) undoS.shift(); redoS = []; }
function restore(s) { const o = JSON.parse(s); M = o.M; S = o.S; fixSel(); changed(); }
function undo() { if (!undoS.length) return toast('Není co vracet.'); redoS.push(snapshot()); restore(undoS.pop()); }
function redo() { if (!redoS.length) return; undoS.push(snapshot()); restore(redoS.pop()); }
function fixSel() {
  if (sel.pc >= M.list.length) sel = { k: 'none', pc: -1, el: -1, pt: -1 };
  if (sel.k === 'el' && !curEl()) sel = { k: 'piece', pc: sel.pc, el: -1, pt: -1 };
}
let saveTm = 0;
function changed(ui = true) {
  needRebuild = true;
  if (test) stopTest();
  clearTimeout(saveTm);
  $('saveState').textContent = 'ukládám…';
  saveTm = setTimeout(() => { savePieceMap(M); saveStart(S); $('saveState').textContent = 'uloženo ✓'; }, 300);
  if (ui) renderUI();
  dirty = true;
}
function rebuild() {
  needRebuild = false;
  theme = M.theme && THEMES[M.theme] ? THEMES[M.theme] : null;
  style = theme ? themeStyle(theme) : STYLE;
  const seq = M.list.length ? pieceSequence(M, S) : [{ type: 'piece', els: [], exit: [0, 0], start: S, over: M.over }];
  try { track = buildTrack(seq, makeRng('editor:' + M.id), 8, theme); }
  catch (e) { console.error(e); toast('Chyba stavby: ' + e.message, true); }
  tiles = new Map();
  dirty = true;
}

function blankMap() {
  const n = loadPieceMaps().filter((m) => !m.builtIn).length + 1;
  const list = [makePiece('straight', { len: 900, sl: 0.05 }), makePiece('waves'), makePiece('turn'), makePiece('straight', { len: 700, sl: 0.06, k: 'ice' }, -1)];
  return { id: newPieceMapId(), pieces: true, name: `Moje trať ${n}`, desc: '', theme: '', slot: '', over: 0.6, list };
}
function loadMap(m) {
  M = clone(m); delete M.builtIn;
  sel = { k: 'none', pc: -1, el: -1, pt: -1 }; shape = false; drawingRail = null;
  undoS = []; redoS = [];
  stopTest();
  rebuild();
  fit();
  history.replaceState(null, '', '?map=' + M.id);
  renderUI();
}

// ---------------------------------------------------------------- nabídka dílků (s náhledy)
function thumb(cv, tpl) {
  const dpr = devicePixelRatio || 1, W = 116, H = 62;
  cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#5aa0e6'); sk.addColorStop(1, '#cfe9f7');
  g.fillStyle = sk; g.fillRect(0, 0, W, H);
  g.fillStyle = '#9cc4a0'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H - 10 - Math.sin(x * 0.08) * 4); g.lineTo(W, H); g.fill();
  const pc = makePiece(tpl);
  const P = [];
  for (const e of pc.els) { if (e.pts) P.push(...e.pts); else if (e.x != null) P.push([e.x, e.y]); if (e.t === 'lift') P.push([e.x, e.y - e.H - 80]); }
  P.push([0, 0], pc.exit);
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
  for (const [x, y] of P) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
  const s = Math.min((W - 16) / Math.max(60, b - a), (H - 16) / Math.max(40, d - c));
  const X = (x) => 8 + (x - a) * s + (W - 16 - (b - a) * s) / 2, Y = (y) => 8 + (y - c) * s + (H - 16 - (d - c) * s) / 2;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const e of pc.els) {
    if (e.t === 'rail') {
      const col = SURF_COL[e.k] || '#888';
      g.strokeStyle = '#2b170a'; g.lineWidth = e.k === 'wall' ? 4 : 7; g.beginPath(); e.pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke();
      g.strokeStyle = col; g.lineWidth = e.k === 'wall' ? 2 : 4; g.stroke();
    } else if (e.t === 'tube') {
      g.strokeStyle = 'rgba(30,80,130,0.8)'; g.lineWidth = 10; g.beginPath(); e.pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke();
      g.strokeStyle = 'rgba(200,240,255,0.9)'; g.lineWidth = 5; g.stroke();
    } else if (e.t === 'lift') {
      g.fillStyle = 'rgba(30,40,60,0.85)'; g.fillRect(X(e.x - e.W / 2), Y(e.y - e.H - 80), e.W * s, (e.H + 110) * s);
      g.fillStyle = '#ffcf33'; g.fillRect(X(e.x - e.W / 2), Y(e.y - e.H * 0.5), e.W * s, 4);
    } else if (e.t === 'path' && pc.tpl === 'launch') {
      g.setLineDash([3, 3]); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); e.pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.setLineDash([]);
    } else if (e.t === 'launch') {
      g.fillStyle = '#e8262e'; g.fillRect(X(e.x) - 5, Y(e.y + 18), 10, 3);
    } else if (e.t === 'switch') {
      g.fillStyle = '#ff8a5a'; g.beginPath(); g.arc(X(e.x), Y(e.y), 3, 0, 7); g.fill();
    } else if (e.t === 'peg') {
      g.fillStyle = '#eee'; g.beginPath(); g.arc(X(e.x), Y(e.y), 1.6, 0, 7); g.fill();
    }
  }
  // kulička na začátku
  g.fillStyle = '#ff4060'; g.strokeStyle = '#300'; g.lineWidth = 1.5;
  g.beginPath(); g.arc(X(0), Y(0) - 5, 4.5, 0, 7); g.fill(); g.stroke();
}
function buildPalette() {
  const tiles = (grp) => Object.entries(TEMPLATES).filter(([, T]) => T.grp === grp)
    .map(([k, T]) => `<div class="tile" data-tpl="${k}" title="${esc(T.desc)}"><canvas data-th="${k}"></canvas><b>${esc(T.name)}</b></div>`).join('');
  $('pal').innerHTML = `
    <h3>Dráhy <small>– klikni nebo přetáhni</small></h3><div class="tiles">${tiles('track')}</div>
    <h3>Nahoru <small>– vyvezou kuličky</small></h3><div class="tiles">${tiles('lift')}</div>
    <h3>Překážky <small>– na vybraný dílek</small></h3><div class="tiles">${OB_ORDER.map((k) => `<div class="tile ob" data-ob="${k}" title="${esc(OBST[k].name)}"><span class="ic">${OBST[k].icon}</span><b>${esc(OBST[k].name)}</b></div>`).join('')}</div>
    <p class="muted" style="margin-top:12px">Tip: dílek přetáhni na konec trati nebo mezi dva dílky. Překážku přetáhni přímo na kolej.</p>`;
  for (const cv of document.querySelectorAll('[data-th]')) thumb(cv, cv.dataset.th);
}

// ---------------------------------------------------------------- pravý panel
function slider(key, label, val, min, max, step, fmt = null) {
  const shown = fmt ? fmt(val) : +(+val).toFixed(3);
  return `<label class="f"><span>${esc(label)} <b data-v="${key}">${shown}</b></span><input type="range" data-k="${key}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
}
function surfPick(key, val, walls = false) {
  return `<div class="surf">${Object.entries(SURF).filter(([k]) => walls || k !== 'wall').map(([k, n]) => `<button data-surf="${key}" data-val="${k}" class="${k === val ? 'sel' : ''}" style="background:${SURF_COL[k]};color:${k === 'ice' || k === 'sand' ? '#1a1a1a' : '#fff'}">${n}</button>`).join('')}</div>`;
}
const pct = (v) => Math.round(v * 100) + ' %';
function renderSide() {
  const P = $('side');
  if (sel.k === 'start') {
    P.innerHTML = `<h2>🏁 Start</h2><p class="desc">Šikmý rošt s kuličkami – <b>stejný pro všechny tratě</b>. Na plátně táhni <b style="color:#7fc8ff">modrý úchyt</b> (délka roštu) a <b style="color:#5fe08a">zelený</b> (kde začíná první dílek).</p>
      ${START_P.map(([k, n, mn, mx, stp]) => slider('s.' + k, n, S[k], mn, mx, stp)).join('')}
      <div class="row"><button data-act="startReset">↺ Výchozí start</button></div>`;
    return;
  }
  if (sel.k === 'piece' || sel.k === 'el') {
    const pc = curPiece(), T = TEMPLATES[pc.tpl];
    let h = `<h2>${T.icon} <input data-name value="${esc(pc.name)}" maxlength="40"></h2><p class="desc">${sel.pc + 1}. dílek · ${esc(T.desc)}</p>`;
    const e = curEl();
    if (e) {
      const O = OBST[e.t];
      h += `<div class="box"><h4>${O.icon} ${esc(O.name)}</h4>`;
      if (e.t === 'text') h += `<label class="f"><span>text</span><input data-text value="${esc(e.text)}" maxlength="60"></label><label class="f"><span>barva</span><input type="color" data-color value="${/^#[0-9a-f]{6}$/i.test(e.color) ? e.color : '#ffd166'}"></label>`;
      h += O.p.filter(([k]) => k !== 'd').map(([k, n, mn, mx, stp]) => slider('e.' + k, n, e[k], mn, mx, stp)).join('');
      if (e.t === 'switch') h += `<div class="row"><button data-act="flipSwitch">⇋ Otočit výhybku</button></div>`;
      h += `<p class="muted">${O.rail ? 'Překážku táhni po trati – sama se přichytí ke koleji.' : 'Překážku táhni myší kamkoli.'}</p>
        <div class="row"><button data-act="delEl" class="danger">🗑 Smazat překážku</button><button data-act="backPiece">← Dílek</button></div></div>`;
    } else {
      if (pc.edited) h += `<div class="warn">✎ Tvar dílku je upravený ručně. Posuvníky ho vytvoří znovu podle šablony (ruční úpravy zmizí).</div>`;
      h += T.p.map(([k, n, mn, mx, stp]) => (mn === 'surf' ? `<div class="f"><span>${esc(n)}</span>${surfPick('p.' + k, pc.p[k])}</div>` : slider('p.' + k, n, pc.p[k], mn, mx, stp))).join('');
      h += `<div class="row">
        <button data-act="mirror" title="Dílek pojede opačným směrem">⇋ Zrcadlit</button>
        <button data-act="dup" title="Vloží kopii za tento dílek">⧉ Kopie</button>
        <button data-act="left" title="Posunout v pořadí dřív" ${sel.pc ? '' : 'disabled'}>◀ Dřív</button>
        <button data-act="right" title="Posunout v pořadí později" ${sel.pc < M.list.length - 1 ? '' : 'disabled'}>Později ▶</button>
        <button data-act="shape" class="${shape ? 'on' : ''}" title="Ukáže body kolejí – můžeš je táhnout, přidávat (dvojklik) a mazat (Delete)">✎ Upravit tvar</button>
        <button data-act="del" class="danger">🗑 Smazat</button></div>`;
      if (pc.edited) h += `<div class="row"><button data-act="regen">↺ Obnovit tvar ze šablony</button></div>`;
      if (shape) {
        const rails = pc.els.map((q, i) => [q, i]).filter(([q]) => q.t === 'rail');
        const r = pc.els[sel.el];
        h += `<div class="box"><h4>✎ Tvar dílku</h4><p class="muted">Táhni body kolejí. Dvojklik na kolej = nový bod, Delete = smazat bod. Klikni na kolej a změň jí povrch.</p>
          <div class="chips">${rails.map(([q, i]) => `<button data-rail="${i}" class="${i === sel.el ? 'sel' : ''}">${q.k === 'wall' ? '▬ strop' : '━ ' + SURF[q.k]}</button>`).join('')}</div>`;
        if (r && r.t === 'rail') {
          h += `<div class="f"><span>povrch koleje</span>${surfPick('r.k', r.k, true)}</div>${slider('r.th', 'tloušťka', r.th, 6, 60, 1)}
            <div class="row"><button data-act="reverse">⇄ Obrátit</button><button data-act="smooth">〰 Zjemnit</button><button data-act="delRail" class="danger">🗑 Kolej</button></div>`;
        }
        h += `<div class="row"><button data-act="drawRail" class="${drawingRail ? 'on' : ''}">✏ Nakreslit novou kolej</button><button data-act="exitToRail" title="Konec dílku přesně na konec poslední koleje">⤓ Konec na kolej</button></div></div>`;
      }
      const obs = pc.els.map((q, i) => [q, i]).filter(([q]) => OBST[q.t] && !OBST[q.t].hidden);
      h += `<div class="box"><h4>Překážky na dílku</h4>${obs.length ? `<div class="chips">${obs.map(([q, i]) => `<button data-elsel="${i}">${OBST[q.t].icon} ${esc(OBST[q.t].name)}</button>`).join('')}</div>` : '<p class="muted">Žádné. Klikni na překážku vlevo nebo ji přetáhni na kolej.</p>'}</div>`;
    }
    P.innerHTML = h;
    return;
  }
  // nic nevybráno: nastavení trati
  const o = origins(), last = o[o.length - 1];
  const len = Math.round(M.list.reduce((a, pc) => a + Math.hypot(pc.exit[0], pc.exit[1]), 0));
  P.innerHTML = `<h2>🗺 Trať</h2>
    <div class="stats">${M.list.length} dílků · ~${(len / 1000).toFixed(1)} km · převýšení ${Math.round(last[1] - o[0][1])} px</div>
    <label class="f"><span>popis</span><input data-mf="desc" value="${esc(M.desc)}" maxlength="200" style="width:100%"></label>
    <label class="f"><span>prostředí (obloha a kopce)</span><select data-mf="theme"><option value="">🌤 Kreslená krajina</option>${THEME_IDS.map((id) => `<option value="${id}"${M.theme === id ? ' selected' : ''}>${THEMES[id].icon} ${esc(THEMES[id].name)}</option>`).join('')}</select></label>
    ${slider('m.over', 'zarostlost (mech, liány)', M.over, 0, 1, 0.05, pct)}
    <label class="f"><span>ve Světě kuliček jet místo trati</span><select data-mf="slot"><option value="">— jen moje trať —</option>${WORLD_MAPS.map((m) => `<option value="${m.id}"${M.slot === m.id ? ' selected' : ''}>${m.icon || ''} ${esc(m.name)}</option>`).join('')}</select></label>
    <div class="box"><h4>Jak na to</h4><ul class="help">
      <li><b>Přidat dílek:</b> klikni na něj vlevo (připojí se na konec nebo za vybraný dílek), nebo ho přetáhni na trať.</li>
      <li><b>Konec dílku</b> (oranžové kolečko ⤢) táhni myší – mění délku, sklon a výšku.</li>
      <li><b>Překážku</b> přetáhni na kolej, pak ji můžeš posouvat.</li>
      <li><b>Start</b> uprav kliknutím na startovní rošt s kuličkami.</li>
      <li>Kolečko myši = zoom, táhni prázdné místo = posun, Delete = smazat, Ctrl+Z = zpět.</li>
      <li><b>▶ Pustit kuličky</b> = zkušební jízda přímo tady.</li></ul></div>`;
}
function renderStrip() {
  const parts = [`<button data-strip="-1" class="${sel.k === 'start' ? 'sel' : ''}">🏁 Start</button>`];
  M.list.forEach((pc, i) => parts.push(`<span class="arr">›</span><button data-strip="${i}" class="${sel.pc === i && sel.k !== 'start' ? 'sel' : ''}">${i + 1}. ${TEMPLATES[pc.tpl].icon} ${esc(pc.name)}</button>`));
  parts.push(`<span class="arr">›</span><button class="add" data-act="addHint">＋ dílek</button><span class="arr">›</span><span class="arr">🏆 cíl</span>`);
  $('strip').innerHTML = parts.join('');
}
function renderTop() {
  const maps = loadPieceMaps();
  $('mapSel').innerHTML = maps.map((m) => `<option value="${esc(m.id)}"${m.id === M.id ? ' selected' : ''}>${m.builtIn ? '📦 ' : ''}${esc(m.name)}${m.slot ? ' 🌍' : ''}</option>`).join('');
  if (document.activeElement !== $('mapName')) $('mapName').value = M.name;
  $('undo').disabled = !undoS.length; $('redo').disabled = !redoS.length;
}
function renderHint() {
  let h;
  if (drag?.kind === 'pal') h = drag.tpl ? 'Pusť dílek u konce trati (nebo mezi dvěma dílky).' : 'Pusť překážku na kolej.';
  else if (drawingRail) h = '✏ Klikáním přidávej body nové koleje. Dvojklik nebo Enter = hotovo, Esc = zrušit.';
  else if (test) h = test.state === 'finished' ? '🏆 Dojeto! Klikni ■ pro návrat k úpravám.' : 'Kuličky jedou… kamera sleduje vedoucí.';
  else if (sel.k === 'start') h = 'Táhni modrý úchyt (délka roštu) nebo zelený (napojení prvního dílku).';
  else if (sel.k === 'el') h = 'Táhni překážku po trati. Delete = smazat.';
  else if (sel.k === 'piece') h = shape ? 'Táhni body kolejí (čtverečky). Dvojklik na kolej = nový bod.' : 'Táhni oranžové kolečko ⤢ na konci dílku. Nový dílek se připojí za tento.';
  else h = M.list.length ? 'Klikni na dílek trati, nebo přidej další z nabídky vlevo.' : 'Začni: klikni vlevo na Rovinku – připojí se ke startu.';
  $('hint').textContent = h;
}
function renderUI() { renderTop(); renderSide(); renderStrip(); renderHint(); }

// ---------------------------------------------------------------- úpravy
function select(s, focus = false) {
  sel = { k: 'none', pc: -1, el: -1, pt: -1, ...s };
  if (sel.k !== 'piece' && sel.k !== 'el') { shape = false; drawingRail = null; }
  renderUI(); dirty = true;
  if (focus) focusSel();
}
function focusSel() {
  const o = origins();
  if (sel.k === 'start') { flyTo(XF - S.w / 2, YA - 120); return; }
  if (sel.pc < 0) return;
  const pc = M.list[sel.pc];
  flyTo(o[sel.pc][0] + pc.exit[0] / 2, o[sel.pc][1] + pc.exit[1] / 2 - 60);
}
let fly = null;
function flyTo(x, y, z = null) { fly = { x, y, z: z ?? cam.z }; dirty = true; }

function addPiece(tpl, at = null) {
  pushUndo();
  if (at == null) at = sel.k === 'start' ? 0 : sel.pc >= 0 ? sel.pc + 1 : M.list.length;
  const prev = M.list[at - 1];
  const pc = makePiece(tpl, null, prev ? prev.dOut : 1);
  M.list.splice(at, 0, pc);
  shape = false;
  select({ k: 'piece', pc: at }, true);
  changed();
  toast(`${TEMPLATES[tpl].icon} ${TEMPLATES[tpl].name} přidán jako ${at + 1}. dílek`);
}
// hlavní kolej dílku a bod v půlce její délky (místní souřadnice)
function railMid(pc) {
  const rails = pc.els.filter((e) => e.t === 'rail' && e.k !== 'wall');
  if (!rails.length) return [0, 0];
  const len = (r) => r.pts.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - r.pts[i - 1][0], q[1] - r.pts[i - 1][1]) : 0), 0);
  const r = rails.reduce((a, q) => (len(q) > len(a) ? q : a));
  let half = len(r) / 2;
  for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], c = r.pts[i], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (half <= l) return [a[0] + ((c[0] - a[0]) * half) / l, a[1] + ((c[1] - a[1]) * half) / l];
    half -= l;
  }
  return r.pts[r.pts.length - 1];
}
function newObstacle(t, x, y) {
  const O = OBST[t], e = { t, x: Math.round(x), y: Math.round(O.rail ? y - 20 : y) };
  for (const [k, , , , , d] of O.p) e[k] = d;
  if (t === 'text') { e.text = 'POZOR!'; e.color = '#ffd166'; }
  return e;
}
function addObstacle(t, pcIdx = null, local = null) {
  const i = pcIdx ?? (sel.pc >= 0 ? sel.pc : M.list.length - 1);
  if (i < 0) { toast('Nejdřív přidej nějaký dílek trati.', true); return; }
  const pc = M.list[i];
  let [x, y] = local || railMid(pc);
  if (!local && !OBST[t].rail) y -= 120;
  pushUndo();
  pc.els.push(newObstacle(t, x, y));
  select({ k: 'el', pc: i, el: pc.els.length - 1 }, !local);
  changed();
}
function pieceAct(act) {
  const pc = curPiece(), L = M.list, i = sel.pc;
  if (act === 'startReset') { pushUndo(); S = sanitizeStart({}); changed(); return; }
  if (act === 'addHint') { document.querySelector('#pal .tile')?.animate([{ boxShadow: '0 0 0 4px #ffd35a' }, { boxShadow: 'none' }], 900); toast('Vyber dílek vlevo – klikni na něj nebo ho přetáhni na trať.'); return; }
  if (!pc) return;
  if (act === 'backPiece') { select({ k: 'piece', pc: i }); return; }
  if (act === 'shape') { shape = !shape; drawingRail = null; sel.el = -1; sel.pt = -1; renderUI(); dirty = true; return; }
  if (act === 'drawRail') { drawingRail = drawingRail ? null : { pts: [] }; renderUI(); dirty = true; return; }
  pushUndo();
  if (act === 'mirror') { mirrorPiece(pc); pc.dir = -pc.dir; }
  else if (act === 'dup') { L.splice(i + 1, 0, clone(pc)); sel.pc = i + 1; }
  else if (act === 'left' && i > 0) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; sel.pc = i - 1; }
  else if (act === 'right' && i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; sel.pc = i + 1; }
  else if (act === 'del') { L.splice(i, 1); sel = { k: 'none', pc: -1, el: -1, pt: -1 }; shape = false; }
  else if (act === 'regen') { regenPiece(pc); pc.edited = false; }
  else if (act === 'delEl') { pc.els.splice(sel.el, 1); sel = { k: 'piece', pc: i, el: -1, pt: -1 }; }
  else if (act === 'flipSwitch') { const e = curEl(); e.d = -(e.d || 1); }
  else if (act === 'reverse') { pc.els[sel.el]?.pts?.reverse(); pc.edited = true; }
  else if (act === 'smooth') {
    const e = pc.els[sel.el]; if (!e?.pts) return;
    const out = [e.pts[0]];
    for (let k = 1; k < e.pts.length; k++) { const a = e.pts[k - 1], c = e.pts[k]; out.push([Math.round((a[0] + c[0]) / 2), Math.round((a[1] + c[1]) / 2)], c); }
    e.pts = out; pc.edited = true;
  } else if (act === 'delRail') { pc.els.splice(sel.el, 1); sel.el = -1; pc.edited = true; }
  else if (act === 'exitToRail') {
    const r = [...pc.els].reverse().find((q) => q.t === 'rail' && q.k !== 'wall');
    if (r) { pc.exit = [...r.pts[r.pts.length - 1]]; pc.edited = true; }
  }
  changed();
}
// posuvník / volba v pravém panelu
function setKey(key, raw) {
  const [a, b] = key.split('.');
  const v = typeof raw === 'string' && raw !== '' && !isNaN(+raw) ? +raw : raw;
  const pc = curPiece();
  if (a === 's') { S[b] = v; S = sanitizeStart(S); }
  else if (a === 'm') M[b] = v;
  else if (a === 'p') { pc.p[b] = v; regenPiece(pc); pc.edited = false; }
  else if (a === 'e') { curEl()[b] = v; }
  else if (a === 'r') { const r = pc.els[sel.el]; if (r) { r[b] = v; pc.edited = true; } }
  const lab = document.querySelector(`[data-v="${key}"]`);
  if (lab) lab.textContent = key === 'm.over' ? pct(v) : +(+v).toFixed(3);
  needRebuild = true; dirty = true;
  clearTimeout(saveTm);
  saveTm = setTimeout(() => { savePieceMap(M); saveStart(S); $('saveState').textContent = 'uloženo ✓'; renderStrip(); }, 400);
}

// ---------------------------------------------------------------- dlaždice statické grafiky (rychlé kreslení)
const TILE = 1024;
function staticBodies(T) {
  const mov = new Set([...T.kinematic.map((k) => k.body), ...T.dynamic]);
  return T.bodies.filter((b) => !mov.has(b) && !b.hide && b.kind !== 'side');
}
function getTile(i, j, res) {
  const key = res + ':' + i + ':' + j;
  let t = tiles.get(key);
  if (t) { t.used = performance.now(); return t; }
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(TILE * res);
  const g = c.getContext('2d');
  g.scale(res, res); g.translate(-j * TILE, -i * TILE);
  const x0 = j * TILE, y0 = i * TILE, x1 = x0 + TILE, y1 = y0 + TILE;
  const T = track;
  const inT = (a, b, cc, d) => b > x0 - 80 && a < x1 + 80 && d > y0 - 80 && cc < y1 + 80;
  for (const rl of T.rails) {
    let a = 1e9, b = -1e9, cc = 1e9, d = -1e9;
    for (const p of rl.pts) { a = Math.min(a, p.x); b = Math.max(b, p.x); cc = Math.min(cc, p.y); d = Math.max(d, p.y); }
    if (inT(a, b, cc, d)) drawTerrainRail(g, { ...rl, pc: true });
  }
  for (const jn of T.joints || []) if (inT(jn.x, jn.x, jn.y, jn.y)) drawBush(g, jn);
  for (const body of staticBodies(T)) {
    const bb = body.bounds;
    if (!inT(bb.min.x, bb.max.x, bb.min.y, bb.max.y)) continue;
    const r = bodyAsRail(body);
    if (r) drawTerrainRail(g, r);
    else if (isCartoonBody(body)) drawCartoonBody(g, body);
    else drawBody(g, body, null, 1, style, theme);
  }
  g.textAlign = 'center'; g.font = 'bold 15px Segoe UI, sans-serif';
  for (const d of T.decor) {
    if (!inT(d.x, d.x, d.y, d.y)) continue;
    const w = g.measureText(d.text).width + 20;
    g.fillStyle = 'rgba(15,22,36,0.75)'; g.beginPath(); g.roundRect(d.x - w / 2, d.y - 17, w, 24, 12); g.fill();
    g.fillStyle = d.color || '#fff'; g.fillText(d.text, d.x, d.y + 1);
  }
  // cíl
  const fx = T.finishX0, fy = T.finishY;
  if (inT(fx, fx + WORLD_W, fy - 60, fy + 20)) {
    for (let x = fx + WALL, k = 0; x < fx + WORLD_W - WALL; x += 20, k++) for (let r = 0; r < 2; r++) { g.fillStyle = (k + r) % 2 ? '#f4f4f4' : '#151515'; g.fillRect(x, fy - 20 + r * 20, 20, 20); }
    g.font = '900 40px Segoe UI'; g.fillStyle = '#ffb627'; g.strokeStyle = '#000'; g.lineWidth = 5;
    g.strokeText('🏆 CÍL', fx + WORLD_W / 2, fy - 40); g.fillText('🏆 CÍL', fx + WORLD_W / 2, fy - 40);
  }
  t = { c, used: performance.now() };
  tiles.set(key, t);
  if (tiles.size > 60) tiles.delete([...tiles.entries()].sort((a, b) => a[1].used - b[1].used)[0][0]);
  return t;
}

// ---------------------------------------------------------------- kreslení
function resize() {
  const r = canvas.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
  dirty = true;
}
function draw() {
  const dpr = devicePixelRatio || 1, cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSky(ctx, cw, ch, cam.x * cam.z, cam.y * cam.z, theme, performance.now() / 1000);
  if (!track) return;
  const T = test ? test.track : track;
  ctx.setTransform(cam.z * dpr, 0, 0, cam.z * dpr, (cw / 2 - cam.x * cam.z) * dpr, (ch / 2 - cam.y * cam.z) * dpr);
  const [vx0, vy0] = S2W(0, 0), [vx1, vy1] = S2W(cw, ch);
  const view = { x0: vx0, x1: vx1, y0: vy0, y1: vy1 };
  const time = test ? test.time : 0;
  drawWaterLine(ctx, vx0 - 50, vx1 + 50, waterLevel(track), performance.now() / 1000, theme);
  // vybraný dílek: jemná záře pod ním
  if ((sel.k === 'piece' || sel.k === 'el') && !test) glowPiece(sel.pc, 'rgba(255,210,80,0.35)', 60);
  if (hover?.pc != null && hover.pc !== sel.pc && !test && !drag) glowPiece(hover.pc, 'rgba(255,255,255,0.22)', 46);
  // statická grafika z dlaždic
  const want = cam.z * dpr, res = want > 1.1 ? 1.5 : want > 0.7 ? 1 : want > 0.4 ? 0.6 : want > 0.2 ? 0.33 : 0.18;
  if (res !== tileRes) { tileRes = res; tiles = new Map(); }
  for (let i = Math.floor(vy0 / TILE); i <= Math.floor(vy1 / TILE); i++) {
    for (let j = Math.floor(vx0 / TILE); j <= Math.floor(vx1 / TILE); j++) ctx.drawImage(getTile(i, j, res).c, j * TILE, i * TILE, TILE, TILE);
  }
  drawMachines(ctx, T, time, 'back', view);
  const mov = T.kinematic.map((k) => k.body).concat(T.dynamic);
  for (const body of mov) {
    const bb = body.bounds;
    if (bb.max.x < vx0 || bb.min.x > vx1 || bb.max.y < vy0 || bb.min.y > vy1) continue;
    if (isCartoonBody(body)) drawCartoonBody(ctx, body); else drawBody(ctx, body, null, 1, style, theme);
  }
  // kuličky: na roštu (bez jízdy) nebo zkušební jízda
  if (test) for (const m of test.marbles) drawMarble(m.body.position.x, m.body.position.y, m.r, m.team.color, m.roll, m.team.id);
  else T.grid.slots.forEach((s, i) => drawMarble(s.x, s.surf - 20, 20, TEAMS[i % TEAMS.length].color, 0, ''));
  drawMachines(ctx, T, time, 'front', view);
  if (!test) drawOverlay();
}
function drawMarble(x, y, r, col, roll, label) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, col); g.addColorStop(1, shadeHex(col, -0.45));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  if (label) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(roll * 0.3);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(r * 0.62)}px Segoe UI`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label.slice(0, 3), 0, 1); ctx.restore();
  }
}
function shadeHex(hex, k) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (k < 0 ? v * k : (255 - v) * k))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function glowPiece(i, col, w) {
  const pc = M.list[i]; if (!pc) return;
  const [ox, oy] = origins()[i];
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const e of pc.els) if (e.pts && e.k !== 'wall') { ctx.beginPath(); e.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y))); ctx.stroke(); }
  ctx.restore();
}
function handle(x, y, col, icon, px, r = 15) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(x + 2 * px, y + 3 * px, r * px, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = '#111'; ctx.lineWidth = 3 * px;
  ctx.beginPath(); ctx.arc(x, y, r * px, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.font = `900 ${r * 1.15 * px}px Segoe UI`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(icon, x, y + px);
  ctx.textBaseline = 'alphabetic';
}
function chip(x, y, text, px, col = 'rgba(15,22,36,0.85)', fg = '#fff') {
  ctx.font = `bold ${13 * px}px Segoe UI`; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 16 * px;
  ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * px;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12 * px, w, 22 * px, 11 * px); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.fillText(text, x, y + 4 * px);
}
function startBox() {
  const lanes = track.grid.lanes;
  const yTop = Math.min(...lanes.map((l) => l.y0)) - 70;
  return { x0: XF - S.w - 20, x1: XF + 60, y0: yTop, y1: YA + 40 };
}
function drawOverlay() {
  const px = 1 / cam.z, o = origins();
  // dráha výstřelu katapultů
  ctx.setLineDash([10 * px, 9 * px]); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3 * px;
  M.list.forEach((pc, i) => {
    if (pc.tpl !== 'launch') return;
    const [ox, oy] = o[i];
    for (const e of pc.els) if (e.t === 'path') { ctx.beginPath(); e.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y))); ctx.stroke(); }
  });
  ctx.setLineDash([]);
  // čísla dílků
  M.list.forEach((pc, i) => {
    const [x, y] = o[i], on = i === sel.pc && sel.k !== 'start';
    const mx = x + pc.exit[0] / 2, my = Math.min(y, y + pc.exit[1]) - 70 * px - (pc.tpl === 'lift' ? pc.p.H : 0);
    chip(mx, my, `${i + 1}. ${pc.name}`, px, on ? '#ffd35a' : 'rgba(15,22,36,0.8)', on ? '#2a1800' : '#fff');
  });
  // start
  const sb = startBox(), stOn = sel.k === 'start';
  ctx.strokeStyle = stOn ? '#7fc8ff' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = (stOn ? 3 : 1.5) * px; ctx.setLineDash([10 * px, 7 * px]);
  ctx.strokeRect(sb.x0, sb.y0, sb.x1 - sb.x0, sb.y1 - sb.y0); ctx.setLineDash([]);
  chip((sb.x0 + sb.x1) / 2, sb.y0 - 16 * px, stOn ? '🏁 START – táhni úchyty' : '🏁 START (klikni)', px, stOn ? '#7fc8ff' : 'rgba(15,22,36,0.8)', stOn ? '#06213a' : '#fff');
  if (stOn) {
    const l0 = track.grid.lanes[0];
    handle(XF - S.w, l0.y0 - 30, '#7fc8ff', '↔', px);
    handle(o[0][0], o[0][1], '#5fe08a', '✥', px);
  }
  // konec trati: místo pro další dílek
  const [lx, ly] = o[o.length - 1];
  ctx.strokeStyle = '#5fe08a'; ctx.lineWidth = 3 * px; ctx.setLineDash([6 * px, 5 * px]);
  ctx.beginPath(); ctx.arc(lx, ly, 26 * px, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  chip(lx, ly + 48 * px, '＋ sem další dílek', px, 'rgba(47,154,44,0.9)');
  // přetahovaný dílek: kam se vloží
  if (drag?.kind === 'pal' && drag.over) {
    if (drag.tpl) {
      const ins = insertAt(mouse.wx, mouse.wy);
      if (ins) { const [x, y] = o[ins.at]; ctx.fillStyle = 'rgba(255,211,90,0.4)'; ctx.beginPath(); ctx.arc(x, y, 40 * px, 0, 7); ctx.fill(); handle(x, y, '#ffd35a', '＋', px, 18); }
    } else {
      const hit = railHit(mouse.wx, mouse.wy, 220);
      if (hit) { ctx.fillStyle = 'rgba(255,211,90,0.5)'; ctx.beginPath(); ctx.arc(hit.wx, hit.wy - 20, 26 * px, 0, 7); ctx.fill(); }
    }
  }
  if (sel.pc < 0 || sel.k === 'start') return;
  const pc = curPiece(); if (!pc) return;
  const [ox, oy] = o[sel.pc];
  // překážky dílku
  pc.els.forEach((e, i) => {
    if (e.x == null || OBST[e.t]?.hidden) return;
    const on = sel.k === 'el' && i === sel.el;
    ctx.strokeStyle = on ? '#ffd35a' : 'rgba(255,211,90,0.6)'; ctx.lineWidth = (on ? 4 : 2) * px;
    ctx.beginPath(); ctx.arc(ox + e.x, oy + e.y, Math.max(22 * px, (e.r || 0) + 6), 0, 7); ctx.stroke();
  });
  // tvar: body kolejí
  if (shape) {
    pc.els.forEach((e, i) => {
      if (e.t !== 'rail') return;
      const on = i === sel.el;
      ctx.strokeStyle = on ? '#ffd35a' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = (on ? 3 : 1.5) * px;
      ctx.beginPath(); e.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y))); ctx.stroke();
      e.pts.forEach(([x, y], k) => {
        ctx.fillStyle = on && k === sel.pt ? '#ff5a5a' : on ? '#ffd35a' : '#ffffff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * px;
        ctx.fillRect(ox + x - 6 * px, oy + y - 6 * px, 12 * px, 12 * px); ctx.strokeRect(ox + x - 6 * px, oy + y - 6 * px, 12 * px, 12 * px);
      });
    });
    if (drawingRail) {
      ctx.strokeStyle = '#5fe08a'; ctx.lineWidth = 4 * px; ctx.setLineDash([8 * px, 6 * px]);
      ctx.beginPath(); drawingRail.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y)));
      ctx.lineTo(mouse.wx, mouse.wy); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // začátek a konec dílku
  ctx.fillStyle = '#5fe08a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2 * px;
  ctx.beginPath(); ctx.arc(ox, oy, 7 * px, 0, 7); ctx.fill(); ctx.stroke();
  handle(ox + pc.exit[0], oy + pc.exit[1], '#ffb627', '⤢', px, 17);
}

// ---------------------------------------------------------------- zásahy myší
function pieceAt(wx, wy) {
  const o = origins(), tol = 26 / cam.z;
  let best = null, bd = 1e9;
  M.list.forEach((pc, i) => {
    const [ox, oy] = o[i];
    for (const e of pc.els) {
      let d = 1e9;
      if (e.pts) d = polyDist(e.pts, wx, wy, ox, oy) - (e.t === 'tube' ? 30 : 0);
      else if (e.t === 'lift') d = Math.abs(wx - ox - e.x) < e.W / 2 + 20 && wy < oy + e.y + 80 && wy > oy + e.y - e.H - 100 ? 0 : 1e9;
      if (d < bd) { bd = d; best = i; }
    }
  });
  return bd < Math.max(tol, 30) ? best : null;
}
// nejbližší kolej (pro puštění překážky): dílek + místní bod
function railHit(wx, wy, maxD) {
  const o = origins();
  let best = null, bd = maxD;
  M.list.forEach((pc, i) => {
    const [ox, oy] = o[i];
    for (const e of pc.els) {
      if (e.t !== 'rail' || e.k === 'wall') continue;
      for (let k = 1; k < e.pts.length; k++) {
        const ax = ox + e.pts[k - 1][0], ay = oy + e.pts[k - 1][1], bx = ox + e.pts[k][0], by = oy + e.pts[k][1];
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((wx - ax) * dx + (wy - ay) * dy) / l2));
        const qx = ax + dx * u, qy = ay + dy * u, d = Math.hypot(qx - wx, qy - wy);
        if (d < bd) { bd = d; best = { pc: i, wx: qx, wy: qy, lx: qx - ox, ly: qy - oy }; }
      }
    }
  });
  return best;
}
// kam vložit přetažený dílek: nejbližší spoj (konec dílku / napojení startu)
function insertAt(wx, wy) {
  const o = origins();
  let best = null, bd = 400 / Math.max(0.3, cam.z);
  o.forEach(([x, y], i) => { const d = Math.hypot(x - wx, y - wy); if (d < bd) { bd = d; best = { at: i }; } });
  return best;
}
function hitTest(wx, wy) {
  const o = origins(), tol = 16 / cam.z;
  if (sel.k === 'start') {
    const l0 = track.grid.lanes[0];
    if (Math.hypot(wx - (XF - S.w), wy - (l0.y0 - 30)) < tol * 1.3) return { kind: 'startW' };
    if (Math.hypot(wx - o[0][0], wy - o[0][1]) < tol * 1.3) return { kind: 'startC' };
  }
  const pc = curPiece();
  if (pc && sel.k !== 'start') {
    const [ox, oy] = o[sel.pc];
    if (Math.hypot(wx - ox - pc.exit[0], wy - oy - pc.exit[1]) < tol * 1.4) return { kind: 'exit', pc: sel.pc };
    if (shape) {
      for (let i = pc.els.length - 1; i >= 0; i--) {
        const e = pc.els[i];
        if (e.t !== 'rail') continue;
        for (let k = 0; k < e.pts.length; k++) if (Math.abs(wx - ox - e.pts[k][0]) < tol && Math.abs(wy - oy - e.pts[k][1]) < tol) return { kind: 'pt', pc: sel.pc, el: i, pt: k };
      }
    }
  }
  // překážky (kteréhokoli dílku)
  for (let i = M.list.length - 1; i >= 0; i--) {
    const [ox, oy] = o[i];
    const els = M.list[i].els;
    for (let k = els.length - 1; k >= 0; k--) {
      const e = els[k];
      if (e.x == null || OBST[e.t]?.hidden) continue;
      if (Math.hypot(wx - ox - e.x, wy - oy - e.y) < Math.max(tol * 1.6, (e.r || 0) + 8)) return { kind: 'el', pc: i, el: k };
    }
  }
  if (pc && shape) {
    const [ox, oy] = o[sel.pc];
    for (let i = pc.els.length - 1; i >= 0; i--) { const e = pc.els[i]; if (e.t === 'rail' && polyDist(e.pts, wx, wy, ox, oy) < tol) return { kind: 'rail', pc: sel.pc, el: i }; }
  }
  const p = pieceAt(wx, wy);
  if (p != null) return { kind: 'piece', pc: p };
  const sb = startBox();
  if (wx > sb.x0 && wx < sb.x1 && wy > sb.y0 && wy < sb.y1) return { kind: 'start' };
  return null;
}

canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
canvas.addEventListener('pointerdown', (ev) => {
  canvas.setPointerCapture(ev.pointerId);
  const r = canvas.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top;
  const [wx, wy] = S2W(sx, sy);
  mouse = { sx, sy, wx, wy };
  fly = null;
  if (ev.button === 1 || ev.button === 2 || test) { drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y }; return; }
  if (drawingRail) {
    const [ox, oy] = origins()[sel.pc];
    drawingRail.pts.push([snap(wx - ox), snap(wy - oy)]);
    dirty = true; return;
  }
  const h = hitTest(wx, wy);
  if (!h) { drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y, click: true }; return; }
  if (h.kind === 'start') { select({ k: 'start' }); drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y }; return; }
  if (h.kind === 'piece') { if (sel.pc !== h.pc || sel.k !== 'piece') { shape = false; select({ k: 'piece', pc: h.pc }); } drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y }; return; }
  if (h.kind === 'rail') { sel.el = h.el; sel.pt = -1; renderSide(); dirty = true; drag = { kind: 'pan', sx, sy, cx: cam.x, cy: cam.y }; return; }
  pushUndo();
  if (h.kind === 'el') { select({ k: 'el', pc: h.pc, el: h.el }); drag = { kind: 'el', pc: h.pc, el: h.el }; return; }
  if (h.kind === 'pt') { sel.el = h.el; sel.pt = h.pt; renderSide(); drag = h; return; }
  drag = h;
});
canvas.addEventListener('pointermove', (ev) => {
  const r = canvas.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top;
  const [wx, wy] = S2W(sx, sy);
  mouse = { sx, sy, wx, wy };
  if (drawingRail) dirty = true;
  if (!drag) {
    const h = test ? null : hitTest(wx, wy);
    const nh = h ? { pc: h.pc ?? null, kind: h.kind } : null;
    if (JSON.stringify(nh) !== JSON.stringify(hover)) { hover = nh; dirty = true; }
    canvas.style.cursor = !h ? 'grab' : h.kind === 'piece' || h.kind === 'start' || h.kind === 'rail' ? 'pointer' : 'move';
    return;
  }
  const o = origins();
  if (drag.kind === 'pan') {
    if (Math.hypot(sx - drag.sx, sy - drag.sy) > 4) drag.click = false;
    cam.x = drag.cx - (sx - drag.sx) / cam.z; cam.y = drag.cy - (sy - drag.sy) / cam.z; dirty = true; return;
  }
  if (drag.kind === 'startW') { S.w = Math.max(300, Math.min(5000, snap(XF - wx))); S = sanitizeStart(S); }
  else if (drag.kind === 'startC') { S.ex = snap(wx - XF); S.ey = snap(wy - YA); S = sanitizeStart(S); }
  else {
    const pc = M.list[drag.pc], [ox, oy] = o[drag.pc], lx = wx - ox, ly = wy - oy;
    if (drag.kind === 'exit') {
      if (pc.edited) pc.exit = [snap(lx), snap(ly)];
      else {
        const T = TEMPLATES[pc.tpl];
        pc.p = T.drag(pc.p, lx * (pc.dir < 0 ? -1 : 1), ly);
        regenPiece(pc);
      }
    } else if (drag.kind === 'el') {
      const e = pc.els[drag.el];
      if (OBST[e.t].rail && !ev.altKey) {
        const hit = railHit(wx, wy, 150);
        if (hit && hit.pc === drag.pc) { e.x = Math.round(hit.lx); e.y = Math.round(hit.ly - 20); }
        else { e.x = snap(lx); e.y = snap(ly); }
      } else { e.x = snap(lx); e.y = snap(ly); }
    } else if (drag.kind === 'pt') {
      pc.els[drag.el].pts[drag.pt] = [snap(lx), snap(ly)];
      pc.edited = true;
    }
  }
  drag.moved = true;
  needRebuild = true; dirty = true;
});
canvas.addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.kind === 'pan' && drag.click && !test) select({ k: 'none' });
  else if (drag.kind !== 'pan') { if (drag.moved) changed(); else { undoS.pop(); renderUI(); } }
  drag = null; dirty = true;
});
canvas.addEventListener('dblclick', (ev) => {
  if (drawingRail) { finishRail(); return; }
  if (!shape || sel.pc < 0) return;
  const r = canvas.getBoundingClientRect(), [wx, wy] = S2W(ev.clientX - r.left, ev.clientY - r.top);
  const pc = curPiece(), [ox, oy] = origins()[sel.pc];
  for (const [i, e] of pc.els.entries()) {
    if (e.t !== 'rail') continue;
    for (let k = 1; k < e.pts.length; k++) {
      if (segDist(wx, wy, ox + e.pts[k - 1][0], oy + e.pts[k - 1][1], ox + e.pts[k][0], oy + e.pts[k][1]) < 14 / cam.z) {
        pushUndo(); e.pts.splice(k, 0, [snap(wx - ox), snap(wy - oy)]); pc.edited = true;
        sel.el = i; sel.pt = k; changed(); return;
      }
    }
  }
});
function finishRail() {
  const pc = curPiece();
  if (pc && drawingRail?.pts.length >= 2) {
    pushUndo();
    pc.els.push({ t: 'rail', pts: drawingRail.pts, k: 'grass', th: 18 });
    pc.edited = true; sel.el = pc.els.length - 1;
    drawingRail = null; changed();
  } else { drawingRail = null; renderUI(); }
  dirty = true;
}
canvas.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  const r = canvas.getBoundingClientRect(), sx = ev.clientX - r.left, sy = ev.clientY - r.top;
  zoomAt(sx, sy, Math.exp(-ev.deltaY * 0.0015));
}, { passive: false });
function zoomAt(sx, sy, k) {
  const [wx, wy] = S2W(sx, sy);
  cam.z = Math.max(0.05, Math.min(2.5, cam.z * k));
  const [nx, ny] = S2W(sx, sy);
  cam.x += wx - nx; cam.y += wy - ny; fly = null; dirty = true;
}
function fit() {
  const T = track; if (!T) return;
  const cw = canvas.clientWidth || 800, ch = canvas.clientHeight || 600;
  const sb = startBox();
  let a = sb.x0, b = sb.x1, c = sb.y0, d = T.finishY + 200;
  for (const s of T.sections) { a = Math.min(a, s.x0); b = Math.max(b, s.x1); if (s.wy) { c = Math.min(c, s.wy[0]); d = Math.max(d, s.wy[1]); } }
  cam.x = (a + b) / 2; cam.y = (c + d) / 2;
  cam.z = Math.max(0.05, Math.min(1, Math.min(cw / (b - a + 100), (ch - 60) / (d - c + 100))));
  fly = null; dirty = true;
}

// ---------------------------------------------------------------- nabídka: klik i přetažení
$('pal').addEventListener('pointerdown', (ev) => {
  const t = ev.target.closest('.tile'); if (!t) return;
  ev.preventDefault();
  drag = { kind: 'pal', tpl: t.dataset.tpl || null, ob: t.dataset.ob || null, x0: ev.clientX, y0: ev.clientY, moved: false, over: false };
  $('ghost').textContent = t.dataset.tpl ? `${TEMPLATES[t.dataset.tpl].icon} ${TEMPLATES[t.dataset.tpl].name}` : `${OBST[t.dataset.ob].icon} ${OBST[t.dataset.ob].name}`;
});
window.addEventListener('pointermove', (ev) => {
  if (drag?.kind !== 'pal') return;
  if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) > 6) drag.moved = true;
  if (!drag.moved) return;
  const g = $('ghost'); g.style.display = 'block'; g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px';
  const r = canvas.getBoundingClientRect();
  drag.over = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
  if (drag.over) { const [wx, wy] = S2W(ev.clientX - r.left, ev.clientY - r.top); mouse = { sx: ev.clientX - r.left, sy: ev.clientY - r.top, wx, wy }; }
  renderHint(); dirty = true;
});
window.addEventListener('pointerup', (ev) => {
  if (drag?.kind !== 'pal') return;
  const d = drag; drag = null; $('ghost').style.display = 'none';
  if (!d.moved) { if (d.tpl) addPiece(d.tpl); else addObstacle(d.ob); return; }
  if (!d.over) { renderHint(); dirty = true; return; }
  const r = canvas.getBoundingClientRect(), [wx, wy] = S2W(ev.clientX - r.left, ev.clientY - r.top);
  if (d.tpl) { const ins = insertAt(wx, wy); addPiece(d.tpl, ins ? ins.at : M.list.length); }
  else {
    const hit = railHit(wx, wy, 260 / Math.max(0.4, cam.z));
    if (hit) addObstacle(d.ob, hit.pc, [hit.lx, OBST[d.ob].rail ? hit.ly : hit.ly - 120]);
    else { const p = pieceAt(wx, wy); if (p != null) { const [ox, oy] = origins()[p]; addObstacle(d.ob, p, [wx - ox, wy - oy]); } else toast('Překážku pusť na kolej nějakého dílku.', true); }
  }
});

// ---------------------------------------------------------------- pravý panel a horní lišta
$('side').addEventListener('pointerdown', (ev) => { if (ev.target.type === 'range') { pushUndo(); ev.target.dataset.u = '1'; } });
$('side').addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.dataset.k) { setKey(t.dataset.k, t.value); return; }
  if (t.dataset.name != null) { curPiece().name = t.value.slice(0, 40) || TEMPLATES[curPiece().tpl].name; changed(false); renderStrip(); return; }
  if (t.dataset.text != null) { curEl().text = t.value.slice(0, 60); changed(false); return; }
  if (t.dataset.mf === 'desc') { M.desc = t.value.slice(0, 200); changed(false); }
});
$('side').addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.k) { if (!t.dataset.u) pushUndo(); changed(true); return; }
  if (t.dataset.color != null) { pushUndo(); curEl().color = t.value; changed(); return; }
  if (t.dataset.mf === 'theme') { pushUndo(); M.theme = t.value; changed(); }
  if (t.dataset.mf === 'slot') {
    const v = t.value, other = loadPieceMaps().find((m) => m.slot === v && m.id !== M.id && v);
    if (other && !confirm(`Tuhle trať světa už nahrazuje „${other.name}“. Přepsat?`)) { t.value = M.slot; return; }
    if (other) { other.slot = ''; savePieceMap(other); }
    M.slot = v; changed();
    toast(v ? 'Ve Světě kuliček se místo této trati pojede tvoje.' : 'Trať nenahrazuje žádnou trať světa.');
  }
});
$('side').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.surf) { pushUndo(); setKey(b.dataset.surf, b.dataset.val); changed(); return; }
  if (b.dataset.elsel) { select({ k: 'el', pc: sel.pc, el: +b.dataset.elsel }); return; }
  if (b.dataset.rail) { sel.el = +b.dataset.rail; sel.pt = -1; renderSide(); dirty = true; return; }
  if (b.dataset.act) pieceAct(b.dataset.act);
});
$('strip').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.act) { pieceAct(b.dataset.act); return; }
  const i = +b.dataset.strip;
  shape = false;
  select(i < 0 ? { k: 'start' } : { k: 'piece', pc: i }, true);
});
$('mapSel').onchange = () => { const m = loadPieceMaps().find((q) => q.id === $('mapSel').value); if (m) loadMap(m); };
$('mapName').oninput = () => { M.name = $('mapName').value.slice(0, 40) || 'Moje trať'; changed(false); renderTop(); };
$('newMap').onclick = () => { const m = blankMap(); savePieceMap(m); loadMap(m); toast('Nová trať – uprav ji nebo přidej dílky z nabídky vlevo.'); };
$('undo').onclick = undo; $('redo').onclick = redo; $('fit').onclick = fit;
$('zoom').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) zoomAt(canvas.clientWidth / 2, canvas.clientHeight / 2, +b.dataset.z); });
$('play').onclick = () => (test ? stopTest() : startTest());
$('testSpeed').onchange = () => (testSpeed = +$('testSpeed').value);
$('raceBtn').onclick = () => { savePieceMap(M); saveStart(S); location.href = 'index.html?map=' + encodeURIComponent(M.id); };
$('menuBtn').onclick = (ev) => { ev.stopPropagation(); $('menu').hidden = !$('menu').hidden; };
document.addEventListener('click', () => { $('menu').hidden = true; });
$('menu').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  const m = b.dataset.m;
  if (m === 'settings') select({ k: 'none' });
  else if (m === 'dup') { const c = clone(M); c.id = newPieceMapId(); c.name = (M.name + ' (kopie)').slice(0, 40); c.slot = ''; savePieceMap(c); loadMap(c); toast('Kopie vytvořena.'); }
  else if (m === 'export') { download(M.id + '.json', JSON.stringify(packMap(M), null, 1)); toast('Trať stažená – dej soubor do složky maps/ a bude součástí hry.'); }
  else if (m === 'exportStart') { download('start.json', JSON.stringify(S, null, 1)); toast('Start stažený (maps/start.json).'); }
  else if (m === 'import') $('importFile').click();
  else if (m === 'del') {
    if (!confirm(`Smazat trať „${M.name}“? Nejde to vrátit.`)) return;
    deletePieceMap(M.id);
    const rest = loadPieceMaps();
    loadMap(rest[0] || blankMap());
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
    const data = JSON.parse(await f.text());
    if (data.pieces) { const m = sanitizePieceMap(data); if (!m) throw new Error('neplatná trať'); savePieceMap(m); loadMap(m); toast('Trať načtena ✓'); }
    else if (data.w) { pushUndo(); S = sanitizeStart(data); changed(); toast('Start načten ✓'); }
    else throw new Error('neznámý soubor');
  } catch (e) { toast('Načtení selhalo: ' + e.message, true); }
  $('importFile').value = '';
};
window.addEventListener('keydown', (ev) => {
  if (ev.target?.matches?.('input, select, textarea')) return;
  const k = ev.key.toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && k === 'z') { ev.preventDefault(); undo(); return; }
  if ((ev.ctrlKey || ev.metaKey) && k === 'y') { ev.preventDefault(); redo(); return; }
  if (ev.key === 'Escape') { if (drawingRail) { drawingRail = null; renderUI(); } else select({ k: 'none' }); dirty = true; }
  if (ev.key === 'Enter' && drawingRail) finishRail();
  if (ev.key === 'Delete' || ev.key === 'Backspace') {
    const pc = curPiece();
    if (sel.k === 'el') pieceAct('delEl');
    else if (shape && pc && sel.el >= 0 && sel.pt >= 0 && pc.els[sel.el]?.pts?.length > 2) { pushUndo(); pc.els[sel.el].pts.splice(sel.pt, 1); sel.pt = -1; pc.edited = true; changed(); }
    else if (sel.k === 'piece' && !shape) pieceAct('del');
  }
  if (k === 'f') fit();
});
window.addEventListener('resize', resize);

// ---------------------------------------------------------------- zkušební jízda přímo v editoru
function startTest() {
  if (!M.list.length) { toast('Nejdřív přidej nějaké dílky.', true); return; }
  if (needRebuild) rebuild();
  const seq = pieceSequence(M, S);
  const n = +$('testN').value || 8, NT = TEAMS.length;
  const teams = Array.from({ length: n }, (_, i) => (i < NT ? TEAMS[i] : { ...TEAMS[i % NT], id: TEAMS[i % NT].id + (Math.floor(i / NT) + 1), name: TEAMS[i % NT].name + ' ' + (Math.floor(i / NT) + 1) }));
  test = new Race({ map: { id: M.id, name: M.name, sequence: seq }, seed: 'test:' + Date.now(), teams, sequence: seq, theme, fieldSize: n });
  test.start();
  test.time = -0.5;
  $('play').textContent = '■ Zastavit'; $('play').classList.add('on');
  renderHint(); dirty = true;
}
function stopTest() {
  test = null;
  $('play').textContent = '▶ Pustit kuličky'; $('play').classList.remove('on');
  $('testInfo').textContent = '';
  renderHint(); dirty = true;
}
function stepTest() {
  const n = Math.round(3 * testSpeed);
  for (let i = 0; i < n && test.state !== 'finished'; i++) test.step();
  const done = test.marbles.filter((m) => m.finished).length;
  $('testInfo').textContent = `⏱ ${Math.max(0, test.time).toFixed(1)} s · v cíli ${done}/${test.marbles.length}`;
  const run = test.marbles.filter((m) => !m.finished);
  const lead = test.order.find((m) => !m.finished) || test.marbles[0];
  if (run.length) { cam.x += (lead.body.position.x - cam.x) * 0.07; cam.y += (lead.body.position.y - cam.y) * 0.07; }
  if (done === test.marbles.length || test.time > 600) {
    test.state = 'finished';
    const tm = test.finishOrder.map((m) => m.finishTime);
    toast(done === test.marbles.length ? `🏆 Dojely všechny (${done}) · vítěz ${tm[0].toFixed(1)} s, poslední ${tm[tm.length - 1].toFixed(1)} s` : `Dojelo ${done} z ${test.marbles.length} – někde se kuličky zasekly.`, done < test.marbles.length);
    renderHint();
  }
}

function frame() {
  if (needRebuild) rebuild();
  if (test && test.state !== 'finished') { stepTest(); dirty = true; }
  if (fly) {
    cam.x += (fly.x - cam.x) * 0.15; cam.y += (fly.y - cam.y) * 0.15; cam.z += (fly.z - cam.z) * 0.15;
    if (Math.hypot(fly.x - cam.x, fly.y - cam.y) * cam.z < 0.5) fly = null;
    dirty = true;
  }
  if (dirty) { dirty = false; draw(); }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- spuštění
buildPalette();
resize();
{
  const want = new URLSearchParams(location.search).get('map');
  const maps = loadPieceMaps();
  let m = maps.find((q) => q.id === want) || maps[0];
  if (!m) { m = blankMap(); savePieceMap(m); }
  loadMap(m);
}
requestAnimationFrame(frame);
// ladění (konzole): editorDebug.run(sekund, kuliček) – zkušební jízda bez vykreslování
window.editorDebug = {
  get map() { return M; }, get track() { return track; }, get test() { return test; }, get sel() { return sel; },
  run(sec = 60, n = 8) {
    $('testN').value = String(n); startTest();
    while (test.time < sec && test.marbles.some((m) => !m.finished)) test.step();
    const r = { t: +test.time.toFixed(1), done: test.marbles.filter((m) => m.finished).length, times: test.finishOrder.map((m) => +m.finishTime.toFixed(1)), nudges: test.marbles.reduce((a, m) => a + m.nudges, 0), pos: test.marbles.filter((m) => !m.finished).map((m) => [Math.round(m.body.position.x), Math.round(m.body.position.y)]) };
    dirty = true; draw();
    return r;
  },
  draw() { if (needRebuild) rebuild(); draw(); }, addPiece, addObstacle, select, makePiece, pieceAct,
  load(m) { savePieceMap(m); loadMap(m); }, fit() { fit(); draw(); }, cam(x, y, z) { cam = { x, y, z }; fly = null; draw(); },
  stepTest(k = 1) { for (let i = 0; i < k; i++) stepTest(); draw(); },
};
