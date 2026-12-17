// Editor dílkových map: start + díly ze šablon, které na sebe navazují. Každý díl jde upravit do detailu.
import { buildTrack, WORLD_W, WALL } from './track.js';
import { drawRail, drawBody, drawJoint, STYLE } from './render.js';
import { themeStyle, THEMES, THEME_IDS } from './themes.js';
import { makeRng } from './rng.js';
import { WORLD_MAPS } from './maps.js';
import { TEAMS } from './teams.js';
import { Race } from './race.js';
import {
  TEMPLATES, OBST, SURF, START_P, makePiece, regenPiece, mirrorPiece, loadStart, saveStart, sanitizeStart, sanitizePieceMap,
  loadPieceMaps, savePieceMap, deletePieceMap, newPieceMapId, pieceSequence, packMap, tplDefaults,
} from './pieces.js';

const $ = (id) => document.getElementById(id);
const canvas = $('pc');
const ctx = canvas.getContext('2d');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const XF = WORLD_W - WALL - 70, YA = -150; // konec roštu (jako v buildTrack)

let M = null;            // aktuální mapa { id, name, desc, theme, slot, over, list }
let S = loadStart();     // společný start
let sel = { pc: 0, el: -1, pt: -1 }; // pc = -1 → start
let tool = 'select', toolSurf = 'grass';
let track = null, theme = null, style = STYLE;
let cam = { x: 400, y: 200, z: 0.5 };
let drag = null, mouse = { x: 0, y: 0, wx: 0, wy: 0 };
let drawing = null;      // rozkreslená kolej { pts: [[x,y]...] } (místní souřadnice vybraného dílu)
let undoS = [], redoS = [];
let test = null, testSpeed = 1, follow = true;
let anim = false, animT = 0;
let dirty = true;

// ---------------------------------------------------------------- pomocné
function toast(text, bad = false) {
  const t = $('toast');
  t.textContent = text; t.className = bad ? 'bad' : ''; t.style.display = 'block';
  clearTimeout(toast.tm); toast.tm = setTimeout(() => (t.style.display = 'none'), 2600);
}
const clone = (o) => JSON.parse(JSON.stringify(o));
function origins() {
  const o = [];
  let x = XF + S.ex, y = YA + S.ey;
  for (const pc of M.list) { o.push([x, y]); x += pc.exit[0]; y += pc.exit[1]; }
  o.push([x, y]);
  return o;
}
const curPiece = () => (sel.pc >= 0 ? M.list[sel.pc] : null);
const curEl = () => curPiece()?.els[sel.el] || null;
const snapOn = () => $('snap').checked;
const snap = (v) => (snapOn() ? Math.round(v / 10) * 10 : Math.round(v));
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(ax + dx * u - px, ay + dy * u - py);
}
function railY(pts, x) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], c = pts[i];
    if ((x - a[0]) * (x - c[0]) <= 0 && a[0] !== c[0]) return a[1] + ((c[1] - a[1]) * (x - a[0])) / (c[0] - a[0]);
  }
  return null;
}

// ---------------------------------------------------------------- stav, ukládání, zpět
function snapshot() { return JSON.stringify({ M, S }); }
function pushUndo() { undoS.push(snapshot()); if (undoS.length > 150) undoS.shift(); redoS = []; }
function restore(s) { const o = JSON.parse(s); M = o.M; S = o.S; fixSel(); changed(false); }
function undo() { if (!undoS.length) return; redoS.push(snapshot()); restore(undoS.pop()); }
function redo() { if (!redoS.length) return; undoS.push(snapshot()); restore(redoS.pop()); }
function fixSel() {
  if (sel.pc >= M.list.length) sel.pc = M.list.length - 1;
  const pc = curPiece();
  if (!pc || sel.el >= pc.els.length) { sel.el = -1; sel.pt = -1; }
}
let saveTm = 0;
function changed(rebuildNow = true, ui = true) {
  if (rebuildNow) rebuild();
  clearTimeout(saveTm);
  saveTm = setTimeout(() => { savePieceMap(M); saveStart(S); $('saveState').textContent = 'Uloženo ✓'; }, 250);
  $('saveState').textContent = '…';
  if (ui) renderUI();
  dirty = true;
}

function rebuild() {
  theme = M.theme && THEMES[M.theme] ? THEMES[M.theme] : null;
  style = theme ? themeStyle(theme) : STYLE;
  const seq = M.list.length ? pieceSequence(M, S) : [{ type: 'piece', els: [], exit: [0, 0], start: S, over: M.over }];
  try {
    track = buildTrack(seq, makeRng('editor:' + M.id), 8, theme);
    $('err').textContent = '';
  } catch (e) {
    console.error(e);
    $('err').textContent = 'Chyba stavby: ' + e.message;
  }
}

function blankMap() {
  const n = loadPieceMaps().filter((m) => !m.builtIn).length + 1;
  const list = [makePiece('slope', { len: 1400, sl: 0.05 }), makePiece('turn'), makePiece('slope', { len: 1200, sl: 0.06, k: 'ice' }, -1)];
  return { id: newPieceMapId(), pieces: true, name: `Moje trať ${n}`, desc: '', theme: '', slot: '', over: 0.6, list };
}
function loadMap(m) {
  M = clone(m); delete M.builtIn;
  sel = { pc: M.list.length ? 0 : -1, el: -1, pt: -1 };
  undoS = []; redoS = [];
  stopTest();
  rebuild();
  const o = origins();
  cam.x = o[0][0] + 600; cam.y = o[0][1] + 300;
  history.replaceState(null, '', '?map=' + M.id);
  renderUI();
  dirty = true;
}

// ---------------------------------------------------------------- UI: levý panel
function renderLeft() {
  const maps = loadPieceMaps();
  $('maps').innerHTML = maps.map((m) => `<div data-id="${esc(m.id)}" class="${m.id === M.id ? 'active' : ''}">${m.builtIn ? '📦 ' : ''}${esc(m.name)}${m.slot ? ' <span class="slot">🌍</span>' : ''}</div>`).join('');
}
function buildPalettes() {
  $('tpls').innerHTML = Object.entries(TEMPLATES).map(([k, T]) => `<button data-tpl="${k}" title="${esc(T.desc)}"><b>${T.icon}</b> ${esc(T.name)}</button>`).join('');
  $('obsts').innerHTML = Object.entries(OBST).map(([k, O]) => `<button data-tool="${k}" title="Klikni do trati – ${esc(O.name)}"><b>${O.icon}</b> ${esc(O.name)}</button>`).join('');
  $('surfSel').innerHTML = Object.entries(SURF).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('surfSel').value = toolSurf;
  $('themeSel').innerHTML = '<option value="">— bez prostředí —</option>' + THEME_IDS.map((id) => `<option value="${id}">${THEMES[id].icon} ${esc(THEMES[id].name)}</option>`).join('');
  $('slotSel').innerHTML = '<option value="">— jen moje mapa —</option>' + WORLD_MAPS.map((m) => `<option value="${m.id}">${m.icon || ''} ${esc(m.name)} (${m.len}${m.lg ? ', ' + m.lg + '. liga' : ''})</option>`).join('');
}
function setTool(t) {
  tool = t; drawing = null;
  document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
  const hint = {
    select: 'Klikni na díl nebo prvek. Táhni body kolejí, překážky i konec dílu (červený kosočtverec). Dvojklik na kolej = nový bod.',
    rail: 'Klikáním přidávej body nové koleje do vybraného dílu. Dvojklik nebo Enter = hotovo, Esc = zrušit.',
    erase: 'Klikni na prvek, který chceš smazat.',
  }[t] || `Klikni do trati – vloží se ${OBST[t]?.name.toLowerCase()} (na kolej se sám přichytí).`;
  $('hint').textContent = hint;
  canvas.style.cursor = t === 'select' ? 'default' : 'crosshair';
  dirty = true;
}

// ---------------------------------------------------------------- UI: pravý panel
function field(id, label, val, min, max, step) {
  return `<label class="f"><span>${label}</span><input type="number" data-f="${id}" value="${+(+val).toFixed(4)}" min="${min}" max="${max}" step="${step}"><input type="range" data-r="${id}" value="${val}" min="${min}" max="${max}" step="${step}"></label>`;
}
function surfField(id, label, val) {
  return `<label class="f"><span>${label}</span><select data-f="${id}">${Object.entries(SURF).filter(([k]) => k !== 'wall' || id === 'k!').map(([k, n]) => `<option value="${k}"${k === val ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
}
function renderPieces() {
  const o = origins();
  $('pieces').innerHTML = `<li data-pc="-1" class="${sel.pc === -1 ? 'sel' : ''} start"><span class="nm">🏁 Start <small>(společný)</small></span></li>` +
    M.list.map((pc, i) => `<li data-pc="${i}" class="${i === sel.pc ? 'sel' : ''}">
      <span class="nm">${i + 1}. ${TEMPLATES[pc.tpl].icon} ${esc(pc.name)}${pc.edited ? ' <small>✎</small>' : ''} <small>${pc.dir < 0 ? '←' : '→'}${pc.dOut !== pc.dir ? (pc.dOut < 0 ? '←' : '→') : ''}</small></span>
      <button data-act="up" title="Posunout výš">▲</button><button data-act="down" title="Posunout níž">▼</button>
      <button data-act="dup" title="Zkopírovat díl">⧉</button><button data-act="del" title="Smazat díl">🗑</button></li>`).join('');
  void o;
}
function renderProps() {
  const P = $('props');
  if (sel.pc === -1) {
    P.innerHTML = `<h4>🏁 Start – stejný pro všechny mapy</h4>
      <p class="muted">Šikmý rošt, na kterém kuličky stojí. Může být libovolně dlouhý (víc kuliček v řadě). Napojení = kde začíná první díl.</p>
      ${START_P.map(([k, n, mn, mx, stp]) => field('s.' + k, n, S[k], mn, mx, stp)).join('')}
      <button data-act="startReset">Výchozí start</button>`;
    return;
  }
  const pc = curPiece();
  if (!pc) { P.innerHTML = '<p class="muted">Přidej první díl z nabídky vlevo.</p>'; return; }
  const T = TEMPLATES[pc.tpl];
  let h = `<h4>${T.icon} Díl ${sel.pc + 1}</h4>
    <label class="f"><span>název</span><input data-f="pc.name" value="${esc(pc.name)}" maxlength="40"></label>
    <details ${pc.edited ? '' : 'open'}><summary>Šablona: ${esc(T.name)}${pc.edited ? ' (díl je ručně upravený)' : ''}</summary>
    <p class="muted">${esc(T.desc)}</p>
    ${T.p.map(([k, n, mn, mx, stp]) => (mn === 'surf' ? surfField('p.' + k, n, pc.p[k]) : field('p.' + k, n, pc.p[k], mn, mx, stp))).join('')}
    <button data-act="regen">↻ Přegenerovat ze šablony</button></details>
    <div class="row"><button data-act="mirror" title="Otočit díl zrcadlově (jede opačným směrem)">⇋ Zrcadlit</button>
    <button data-act="snapExit" title="Konec dílu přesně na konec poslední koleje">⤓ Konec na kolej</button></div>
    ${field('x.0', 'konec dílu – x', pc.exit[0], -8000, 8000, 1)}${field('x.1', 'konec dílu – y', pc.exit[1], -500, 6000, 1)}
    <h4>Prvky dílu</h4><ol class="els">${pc.els.map((e, i) => `<li data-el="${i}" class="${i === sel.el ? 'sel' : ''}">${e.t === 'rail' ? (e.k === 'wall' ? '▬ Strop/zeď' : '━ Kolej – ' + SURF[e.k]) + ` <small>${e.pts.length} b.${e.lane ? ' · dráha ' + e.lane.toUpperCase() : ''}</small>` : (OBST[e.t]?.icon || '') + ' ' + (e.t === 'text' ? '„' + esc(e.text) + '“' : OBST[e.t]?.name)}</li>`).join('')}</ol>`;
  const e = curEl();
  if (e) {
    h += `<div class="elbox"><h4>Vybraný prvek</h4>`;
    if (e.t === 'rail') {
      h += `<label class="f"><span>povrch</span><select data-f="e.k">${Object.entries(SURF).map(([k, n]) => `<option value="${k}"${k === e.k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        ${field('e.th', 'tloušťka', e.th, 6, 60, 1)}
        <label class="f"><span>dráha (pořadí)</span><select data-f="e.lane"><option value="">společná</option><option value="a"${e.lane === 'a' ? ' selected' : ''}>A (horní)</option><option value="b"${e.lane === 'b' ? ' selected' : ''}>B (dolní)</option></select></label>
        <div class="row"><button data-act="reverse" title="Obrátit pořadí bodů (směr jízdy)">⇄ Obrátit</button><button data-act="smooth" title="Zjemnit – přidá body mezi stávající">〰 Zjemnit</button><button data-act="delPt" ${sel.pt < 0 ? 'disabled' : ''}>✕ bod</button></div>
        <div class="pts">${e.pts.map((q, i) => `<div class="${i === sel.pt ? 'sel' : ''}" data-pt="${i}"><b>${i + 1}</b><input type="number" data-f="pt.${i}.0" value="${q[0]}"><input type="number" data-f="pt.${i}.1" value="${q[1]}"></div>`).join('')}</div>`;
    } else if (e.t === 'text') {
      h += `<label class="f"><span>text</span><input data-f="e.text" value="${esc(e.text)}" maxlength="60"></label>
        <label class="f"><span>barva</span><input type="color" data-f="e.color" value="${e.color.length === 7 ? e.color : '#ffd166'}"></label>
        ${field('e.x', 'x', e.x, -9000, 9000, 1)}${field('e.y', 'y', e.y, -2000, 9000, 1)}`;
    } else {
      const O = OBST[e.t];
      h += `<p class="muted">${O.rail ? 'Přichytí se na nejbližší kolej pod sebou.' : ''}</p>` +
        field('e.x', 'x', e.x, -9000, 9000, 1) + field('e.y', 'y', e.y, -2000, 9000, 1) +
        O.p.map(([k, n, mn, mx, stp]) => field('e.' + k, n, e[k], mn, mx, stp)).join('');
    }
    h += `<button data-act="delEl" class="danger">🗑 Smazat prvek</button></div>`;
  }
  P.innerHTML = h;
}
function renderMapFields() {
  $('mapName').value = M.name; $('mapDesc').value = M.desc;
  $('themeSel').value = M.theme || ''; $('slotSel').value = M.slot || '';
  $('over').value = M.over; $('overV').textContent = Math.round(M.over * 100) + ' %';
  const o = origins(), last = o[o.length - 1];
  const est = Math.round(M.list.reduce((a, pc) => a + Math.hypot(pc.exit[0], pc.exit[1]), 0));
  $('stats').textContent = `${M.list.length} dílů · ~${(est / 1000).toFixed(1)} km dráhy · výška ${Math.round(last[1] - o[0][1])} px`;
}
function renderUI() { renderLeft(); renderPieces(); renderProps(); renderMapFields(); }

// změna pole v pravém panelu
function setField(key, raw, live) {
  const pc = curPiece(), e = curEl();
  const v = typeof raw === 'string' && raw !== '' && !isNaN(+raw) ? +raw : raw;
  if (!live) pushUndo();
  const [a, b, c] = key.split('.');
  if (a === 's') { S[b] = v; S = sanitizeStart(S); }
  else if (a === 'pc') pc.name = String(v).slice(0, 40);
  else if (a === 'p') {
    pc.p[b] = v;
    if (pc.edited && !live && !confirm('Díl je ručně upravený. Přegenerovat ho ze šablony s novým nastavením? (ruční úpravy dílu se ztratí)')) return renderProps();
    if (!pc.edited) regenPiece(pc);
    else if (!live) { regenPiece(pc); pc.edited = false; }
  } else if (a === 'x') { pc.exit[+b] = v; pc.edited = true; }
  else if (a === 'e') {
    if (b === 'lane') { if (v) e.lane = v; else delete e.lane; } else e[b] = v;
    pc.edited = true;
  } else if (a === 'pt') { e.pts[+b][+c] = v; pc.edited = true; }
  changed(true, !live);
  if (live) { renderMapFields(); syncInputs(key, v); }
}
function syncInputs(key, v) {
  document.querySelectorAll(`[data-f="${key}"],[data-r="${key}"]`).forEach((i) => { if (document.activeElement !== i) i.value = v; });
}

// ---------------------------------------------------------------- akce s díly
function addPiece(tpl) {
  pushUndo();
  const at = sel.pc >= 0 ? sel.pc + 1 : 0;
  const prev = M.list[at - 1];
  const dir = prev ? prev.dOut : 1;
  const pc = makePiece(tpl, null, dir);
  M.list.splice(at, 0, pc);
  sel = { pc: at, el: -1, pt: -1 };
  changed();
  focusPiece(at);
}
function focusPiece(i) {
  const o = origins();
  if (i < 0) { cam.x = XF - S.w / 2; cam.y = YA - 80; return; }
  const pc = M.list[i]; if (!pc) return;
  cam.x = o[i][0] + pc.exit[0] / 2; cam.y = o[i][1] + pc.exit[1] / 2;
  dirty = true;
}
function pieceAction(i, act) {
  pushUndo();
  const L = M.list;
  if (act === 'up' && i > 0) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; sel.pc = i - 1; }
  else if (act === 'down' && i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; sel.pc = i + 1; }
  else if (act === 'dup') { L.splice(i + 1, 0, clone(L[i])); sel.pc = i + 1; }
  else if (act === 'del') { L.splice(i, 1); sel.pc = Math.min(i, L.length - 1); }
  sel.el = -1; sel.pt = -1;
  changed();
}
function propAction(act) {
  const pc = curPiece(), e = curEl();
  pushUndo();
  if (act === 'startReset') { S = sanitizeStart({}); }
  else if (act === 'regen') { regenPiece(pc); pc.edited = false; sel.el = -1; }
  else if (act === 'mirror') { mirrorPiece(pc); pc.dir = -pc.dir; }
  else if (act === 'snapExit') {
    const r = [...pc.els].reverse().find((q) => q.t === 'rail' && q.k !== 'wall');
    if (r) { const q = r.pts[r.pts.length - 1]; pc.exit = [q[0], q[1]]; pc.edited = true; }
  } else if (act === 'reverse') { e.pts.reverse(); pc.edited = true; }
  else if (act === 'smooth') {
    const out = [e.pts[0]];
    for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], c = e.pts[i]; out.push([Math.round((a[0] + c[0]) / 2), Math.round((a[1] + c[1]) / 2)], c); }
    e.pts = out; pc.edited = true;
  } else if (act === 'delPt') {
    if (e.pts.length > 2 && sel.pt >= 0) { e.pts.splice(sel.pt, 1); sel.pt = -1; pc.edited = true; }
  } else if (act === 'delEl') { pc.els.splice(sel.el, 1); sel.el = -1; sel.pt = -1; pc.edited = true; }
  changed();
}

// ---------------------------------------------------------------- kreslení
function resize() {
  const r = canvas.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  dirty = true;
}
const W2S = (x, y) => [(x - cam.x) * cam.z + canvas.clientWidth / 2, (y - cam.y) * cam.z + canvas.clientHeight / 2];
const S2W = (sx, sy) => [(sx - canvas.clientWidth / 2) / cam.z + cam.x, (sy - canvas.clientHeight / 2) / cam.z + cam.y];

function draw() {
  const dpr = devicePixelRatio || 1, cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = theme ? theme.bg[1] : '#070a12'; ctx.fillRect(0, 0, cw, ch);
  if (!track) return;
  const T = test ? test.track : track;
  ctx.setTransform(cam.z * dpr, 0, 0, cam.z * dpr, (cw / 2 - cam.x * cam.z) * dpr, (ch / 2 - cam.y * cam.z) * dpr);
  const [vx0, vy0] = S2W(0, 0), [vx1, vy1] = S2W(cw, ch);
  // okna dílů (podklad)
  const o = origins();
  ctx.fillStyle = theme ? theme.bg[0] : '#141b2e';
  for (const w of T.wins || []) ctx.fillRect(w.x0 + WALL, w.y0, w.x1 - w.x0 - 2 * WALL, w.y1 - w.y0);
  // mřížka
  if (cam.z > 0.25) {
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1 / cam.z;
    const g = cam.z > 0.8 ? 50 : 100;
    ctx.beginPath();
    for (let x = Math.floor(vx0 / g) * g; x < vx1; x += g) { ctx.moveTo(x, vy0); ctx.lineTo(x, vy1); }
    for (let y = Math.floor(vy0 / g) * g; y < vy1; y += g) { ctx.moveTo(vx0, y); ctx.lineTo(vx1, y); }
    ctx.stroke();
  }
  // vybraný díl – zvýraznění
  const sec = sel.pc >= 0 ? T.sections[sel.pc] : null;
  if (sec) { ctx.fillStyle = 'rgba(255,182,39,0.06)'; ctx.fillRect(sec.x0, Math.min(sec.y0, o[sel.pc][1]) - 200, sec.x1 - sec.x0, sec.y1 - sec.y0 + 260); }
  const inView = (x0, y0, x1, y1) => x1 > vx0 - 80 && x0 < vx1 + 80 && y1 > vy0 - 80 && y0 < vy1 + 80;
  for (const rl of T.rails) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of rl.pts) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); d = Math.max(d, p.y); }
    if (inView(a, c, b, d)) drawRail(ctx, rl, null, 1, style, theme);
  }
  for (const j of T.joints || []) if (inView(j.x, j.y, j.x, j.y)) drawJoint(ctx, j);
  for (const body of T.bodies.concat(T.dynamic)) {
    if (body.hide || body.kind === 'side') continue;
    const bb = body.bounds;
    if (inView(bb.min.x, bb.min.y, bb.max.x, bb.max.y)) drawBody(ctx, body, null, 1, style, theme);
  }
  // proudy
  ctx.fillStyle = 'rgba(120,220,255,0.35)';
  for (const c of T.currents || []) { ctx.beginPath(); ctx.moveTo(c.x0, c.y0); ctx.lineTo(c.x1, c.y1); ctx.lineTo(c.x1, c.y1 - 14); ctx.lineTo(c.x0, c.y0 - 14); ctx.fill(); }
  // popisky
  ctx.textAlign = 'center'; ctx.font = 'bold 15px Segoe UI, sans-serif';
  for (const d of T.decor) { ctx.fillStyle = d.color || '#fff'; ctx.fillText(d.text, d.x, d.y); }
  // startovní pozice
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (const s of T.grid.slots) { ctx.beginPath(); ctx.arc(s.x, s.surf - 20, 18, 0, Math.PI * 2); ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1; }
  // cíl
  ctx.fillStyle = '#ffb627'; ctx.font = '900 34px Segoe UI'; ctx.fillText('CÍL', (T.finishX0 + T.finishX1) / 2, T.finishY - 30);
  // kuličky (zkušební jízda)
  if (test) {
    for (const m of test.marbles) {
      const p = m.body.position;
      ctx.fillStyle = m.team.color; ctx.beginPath(); ctx.arc(p.x, p.y, m.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Segoe UI'; ctx.fillText(m.team.id, p.x, p.y + 4);
    }
  }
  drawOverlay(o);
}

function drawOverlay(o) {
  const z = cam.z, px = 1 / z;
  ctx.lineWidth = 2 * px;
  // body napojení všech dílů
  o.forEach(([x, y], i) => {
    ctx.fillStyle = i === 0 ? '#5fe08a' : 'rgba(95,224,138,0.5)';
    ctx.beginPath(); ctx.arc(x, y, 7 * px, 0, Math.PI * 2); ctx.fill();
    if (i < M.list.length && z > 0.12) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = `bold ${13 * px}px Segoe UI`; ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}. ${M.list[i].name}`, x + 10 * px, y - 40 * px);
    }
  });
  if (sel.pc === -1) {
    // start: konec roštu a napojení
    const [x, y] = o[0];
    ctx.strokeStyle = '#ffb627'; ctx.setLineDash([6 * px, 5 * px]);
    ctx.strokeRect(XF - S.w - 20, YA - S.w * S.slope - 60 - (track.grid.lanes.length - 1) * S.gap, S.w + 80, S.w * S.slope + 100 + (track.grid.lanes.length - 1) * S.gap);
    ctx.setLineDash([]);
    diamond(x, y, '#ff5a5a', px);
    return;
  }
  const pc = curPiece(); if (!pc) return;
  const [ox, oy] = o[sel.pc];
  // prvky dílu: obrysy kolejí a body
  pc.els.forEach((e, i) => {
    const on = i === sel.el;
    if (e.t === 'rail') {
      ctx.strokeStyle = on ? '#ffb627' : 'rgba(255,182,39,0.35)'; ctx.lineWidth = (on ? 2.5 : 1.2) * px;
      ctx.beginPath(); e.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y))); ctx.stroke();
      if (on || e.pts.length <= 3) e.pts.forEach(([x, y], k) => {
        ctx.fillStyle = k === sel.pt && on ? '#ff5a5a' : on ? '#ffb627' : 'rgba(255,182,39,0.6)';
        ctx.fillRect(ox + x - 5 * px, oy + y - 5 * px, 10 * px, 10 * px);
      });
      if (on) { // šipka směru
        const a = e.pts[e.pts.length - 2], b = e.pts[e.pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        ctx.fillStyle = '#ffb627'; ctx.beginPath();
        ctx.moveTo(ox + b[0] + Math.cos(ang) * 16 * px, oy + b[1] + Math.sin(ang) * 16 * px);
        ctx.lineTo(ox + b[0] + Math.cos(ang + 2.5) * 12 * px, oy + b[1] + Math.sin(ang + 2.5) * 12 * px);
        ctx.lineTo(ox + b[0] + Math.cos(ang - 2.5) * 12 * px, oy + b[1] + Math.sin(ang - 2.5) * 12 * px); ctx.fill();
      }
    } else {
      ctx.strokeStyle = on ? '#ffb627' : 'rgba(255,182,39,0.45)'; ctx.lineWidth = (on ? 2.5 : 1.2) * px;
      ctx.beginPath(); ctx.arc(ox + e.x, oy + e.y, Math.max(14 * px, (e.r || 18)), 0, Math.PI * 2); ctx.stroke();
    }
  });
  diamond(ox + pc.exit[0], oy + pc.exit[1], '#ff5a5a', px);
  // rozkreslená kolej
  if (drawing) {
    ctx.strokeStyle = '#5fe08a'; ctx.lineWidth = 3 * px; ctx.setLineDash([8 * px, 6 * px]);
    ctx.beginPath(); drawing.pts.forEach(([x, y], k) => (k ? ctx.lineTo(ox + x, oy + y) : ctx.moveTo(ox + x, oy + y)));
    ctx.lineTo(mouse.wx, mouse.wy); ctx.stroke(); ctx.setLineDash([]);
  }
}
function diamond(x, y, c, px) {
  ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * px;
  ctx.beginPath(); ctx.moveTo(x, y - 11 * px); ctx.lineTo(x + 11 * px, y); ctx.lineTo(x, y + 11 * px); ctx.lineTo(x - 11 * px, y); ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---------------------------------------------------------------- myš
function hitTest(wx, wy) {
  const o = origins(), tol = 10 / cam.z;
  // 1) vybraný díl: konec, body vybrané koleje
  if (sel.pc >= 0 && curPiece()) {
    const pc = curPiece(), [ox, oy] = o[sel.pc];
    if (Math.hypot(wx - ox - pc.exit[0], wy - oy - pc.exit[1]) < tol * 1.4) return { kind: 'exit', pc: sel.pc };
    const e = curEl();
    if (e?.t === 'rail') for (let k = 0; k < e.pts.length; k++) if (Math.hypot(wx - ox - e.pts[k][0], wy - oy - e.pts[k][1]) < tol) return { kind: 'pt', pc: sel.pc, el: sel.el, pt: k };
    for (let i = 0; i < pc.els.length; i++) { const q = pc.els[i]; if (q.t === 'rail' && q.pts.length <= 3) for (let k = 0; k < q.pts.length; k++) if (Math.hypot(wx - ox - q.pts[k][0], wy - oy - q.pts[k][1]) < tol) return { kind: 'pt', pc: sel.pc, el: i, pt: k }; }
  }
  // 2) překážky, 3) koleje – vybraný díl má přednost
  const order = [...M.list.keys()].sort((a, b) => (a === sel.pc ? -1 : b === sel.pc ? 1 : 0));
  for (const i of order) {
    const pc = M.list[i], [ox, oy] = o[i];
    for (let k = pc.els.length - 1; k >= 0; k--) {
      const e = pc.els[k];
      if (e.t !== 'rail' && Math.hypot(wx - ox - e.x, wy - oy - e.y) < Math.max(tol * 1.5, (e.r || 20))) return { kind: 'el', pc: i, el: k };
    }
  }
  for (const i of order) {
    const pc = M.list[i], [ox, oy] = o[i];
    for (let k = pc.els.length - 1; k >= 0; k--) {
      const e = pc.els[k];
      if (e.t !== 'rail') continue;
      for (let j = 1; j < e.pts.length; j++) {
        if (segDist(wx - ox, wy - oy, e.pts[j - 1][0], e.pts[j - 1][1], e.pts[j][0], e.pts[j][1]) < e.th / 2 + tol * 0.6) return { kind: 'el', pc: i, el: k, seg: j };
      }
    }
  }
  // 4) start
  if (wx < XF + 60 && wx > XF - S.w - 60 && wy < YA + 40 && wy > YA - S.w * S.slope - 120 - (track.grid.lanes.length - 1) * S.gap) return { kind: 'start' };
  // 5) okno dílu
  for (let i = 0; i < track.sections.length && i < M.list.length; i++) {
    const s = track.sections[i];
    if (wx > s.x0 && wx < s.x1 && wy > Math.min(s.y0, o[i][1]) - 150 && wy < s.y1 + 60) return { kind: 'pc', pc: i };
  }
  return null;
}
function local(pcI, wx, wy) { const o = origins()[pcI]; return [snap(wx - o[0]), snap(wy - o[1])]; }
// y povrchu koleje pod bodem (místní souřadnice dílu) – překážky na koleje se přichytí
function snapToRail(pc, x, y) {
  let best = null, bd = 1e9;
  for (const e of pc.els) {
    if (e.t !== 'rail' || e.k === 'wall') continue;
    const ry = railY(e.pts, x);
    if (ry != null && Math.abs(ry - y) < bd) { bd = Math.abs(ry - y); best = ry; }
  }
  return best != null && bd < 300 ? Math.round(best) : y;
}

canvas.addEventListener('mousedown', (ev) => {
  const [wx, wy] = S2W(ev.offsetX, ev.offsetY);
  if (ev.button === 1 || ev.button === 2) { drag = { kind: 'pan', sx: ev.offsetX, sy: ev.offsetY, cx: cam.x, cy: cam.y }; return; }
  if (tool === 'rail') {
    if (sel.pc < 0) { toast('Nejdřív vyber díl, do kterého kreslíš.', true); return; }
    const p = local(sel.pc, wx, wy);
    if (!drawing) drawing = { pts: [p] }; else drawing.pts.push(p);
    dirty = true; return;
  }
  if (OBST[tool]) {
    const h = hitTest(wx, wy);
    const pi = h?.pc ?? (sel.pc >= 0 ? sel.pc : M.list.length - 1);
    if (pi < 0) return;
    const pc = M.list[pi];
    let [x, y] = local(pi, wx, wy);
    const e = { t: tool, x, y };
    for (const [k, , , , , d] of OBST[tool].p) e[k] = d;
    if (OBST[tool].rail) e.y = snapToRail(pc, x, y);
    if (tool === 'text') { const t = prompt('Text popisku:', 'ZKRATKA'); if (!t) return; e.text = t.slice(0, 60); e.color = '#ffd166'; }
    if (tool === 'switch') e.d = pc.dOut < 0 ? -1 : 1;
    pushUndo();
    pc.els.push(e); pc.edited = true;
    sel = { pc: pi, el: pc.els.length - 1, pt: -1 };
    if (!ev.shiftKey) setTool('select');
    changed(); return;
  }
  const h = hitTest(wx, wy);
  if (tool === 'erase') {
    if (h?.kind === 'el') { pushUndo(); M.list[h.pc].els.splice(h.el, 1); M.list[h.pc].edited = true; sel = { pc: h.pc, el: -1, pt: -1 }; changed(); }
    return;
  }
  if (!h) { drag = { kind: 'pan', sx: ev.offsetX, sy: ev.offsetY, cx: cam.x, cy: cam.y }; return; }
  if (h.kind === 'start') { sel = { pc: -1, el: -1, pt: -1 }; renderUI(); dirty = true; return; }
  if (h.kind === 'pc') { sel = { pc: h.pc, el: -1, pt: -1 }; renderUI(); drag = { kind: 'pan', sx: ev.offsetX, sy: ev.offsetY, cx: cam.x, cy: cam.y }; dirty = true; return; }
  const before = snapshot();
  sel = { pc: h.pc, el: h.el ?? -1, pt: h.pt ?? -1 };
  drag = { ...h, before, wx, wy, moved: false, orig: clone(M.list[h.pc]) };
  renderUI(); dirty = true;
});
canvas.addEventListener('mousemove', (ev) => {
  const [wx, wy] = S2W(ev.offsetX, ev.offsetY);
  mouse = { x: ev.offsetX, y: ev.offsetY, wx, wy };
  $('coords').textContent = sel.pc >= 0 && M.list[sel.pc] ? (() => { const l = local(sel.pc, wx, wy); return `díl ${sel.pc + 1}: x ${l[0]}, y ${l[1]}`; })() : `x ${Math.round(wx)}, y ${Math.round(wy)}`;
  if (drawing) dirty = true;
  if (!drag) return;
  if (drag.kind === 'pan') { cam.x = drag.cx - (ev.offsetX - drag.sx) / cam.z; cam.y = drag.cy - (ev.offsetY - drag.sy) / cam.z; dirty = true; return; }
  const pc = M.list[drag.pc], dx = wx - drag.wx, dy = wy - drag.wy;
  if (!drag.moved && Math.hypot(dx, dy) * cam.z < 3) return;
  drag.moved = true;
  const R = (v) => snap(v);
  if (drag.kind === 'exit') pc.exit = [R(drag.orig.exit[0] + dx), R(drag.orig.exit[1] + dy)];
  else if (drag.kind === 'pt') pc.els[drag.el].pts[drag.pt] = [R(drag.orig.els[drag.el].pts[drag.pt][0] + dx), R(drag.orig.els[drag.el].pts[drag.pt][1] + dy)];
  else if (drag.kind === 'el') {
    const e = pc.els[drag.el], oe = drag.orig.els[drag.el];
    if (e.t === 'rail') e.pts = oe.pts.map(([x, y]) => [R(x + dx), R(y + dy)]);
    else { e.x = R(oe.x + dx); e.y = R(oe.y + dy); if (OBST[e.t]?.rail && !ev.altKey) e.y = snapToRail(pc, e.x, e.y); }
  }
  pc.edited = true;
  rebuildSoon();
});
let rbPending = false;
function rebuildSoon() { if (rbPending) return; rbPending = true; requestAnimationFrame(() => { rbPending = false; rebuild(); dirty = true; }); }
window.addEventListener('mouseup', () => {
  if (drag && drag.kind !== 'pan' && drag.moved) {
    undoS.push(drag.before); redoS = [];
    changed();
  }
  drag = null;
});
canvas.addEventListener('dblclick', (ev) => {
  const [wx, wy] = S2W(ev.offsetX, ev.offsetY);
  if (drawing) { finishDrawing(); return; }
  const h = hitTest(wx, wy);
  if (h?.kind === 'el' && h.seg) {
    const pc = M.list[h.pc], e = pc.els[h.el];
    pushUndo();
    e.pts.splice(h.seg, 0, local(h.pc, wx, wy));
    pc.edited = true;
    sel = { pc: h.pc, el: h.el, pt: h.seg };
    changed();
  }
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
canvas.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  const [wx, wy] = S2W(ev.offsetX, ev.offsetY);
  if (ev.ctrlKey || !ev.shiftKey) {
    const k = Math.exp(-ev.deltaY * 0.0015);
    cam.z = Math.min(3, Math.max(0.04, cam.z * k));
    cam.x = wx - (ev.offsetX - canvas.clientWidth / 2) / cam.z; cam.y = wy - (ev.offsetY - canvas.clientHeight / 2) / cam.z;
  } else { cam.x += ev.deltaY / cam.z; }
  dirty = true;
}, { passive: false });
function finishDrawing() {
  const pc = curPiece();
  if (drawing && pc && drawing.pts.length >= 2) {
    pushUndo();
    pc.els.push({ t: 'rail', pts: drawing.pts, k: toolSurf, th: toolSurf === 'wall' ? 14 : 18 });
    pc.edited = true;
    sel.el = pc.els.length - 1; sel.pt = -1;
    drawing = null;
    changed();
  } else drawing = null;
  dirty = true;
}
window.addEventListener('keydown', (ev) => {
  if (ev.target?.matches?.('input, select, textarea')) return;
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); undo(); return; }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y') { ev.preventDefault(); redo(); return; }
  if (ev.key === 'Escape') { drawing = null; setTool('select'); }
  if (ev.key === 'Enter' && drawing) finishDrawing();
  if (ev.key === 'Delete' || ev.key === 'Backspace') {
    const e = curEl();
    if (e?.t === 'rail' && sel.pt >= 0 && e.pts.length > 2) propAction('delPt');
    else if (e) propAction('delEl');
  }
  if (ev.key === 'f') focusPiece(sel.pc);
});

// ---------------------------------------------------------------- zkušební jízda přímo v editoru
function startTest() {
  stopTest();
  const seq = pieceSequence(M, S);
  if (!seq.length) return;
  const n = +$('testN').value || 8, NT = TEAMS.length;
  const teams = Array.from({ length: n }, (_, i) => (i < NT ? TEAMS[i] : { ...TEAMS[i % NT], id: TEAMS[i % NT].id + (Math.floor(i / NT) + 1), name: TEAMS[i % NT].name + ' ' + (Math.floor(i / NT) + 1) }));
  test = new Race({ map: { id: M.id, name: M.name, sequence: seq }, seed: 'test:' + Date.now(), teams, sequence: seq, theme, fieldSize: n });
  test.start();
  test.time = -0.5;
  $('testBtn').textContent = '⏹ Zastavit';
}
function stopTest() { test = null; $('testBtn').textContent = '▶ Pustit kuličky'; $('testInfo').textContent = ''; dirty = true; }
function stepTest() {
  const n = Math.round(3 * testSpeed);
  for (let i = 0; i < n && test.state !== 'finished'; i++) test.step();
  const done = test.marbles.filter((m) => m.finished).length;
  $('testInfo').textContent = `${Math.max(0, test.time).toFixed(1)} s · v cíli ${done}/${test.marbles.length}`;
  if (follow) {
    const run = test.marbles.filter((m) => !m.finished);
    const lead = (run.length ? run : test.marbles).reduce((a, m) => (m.body.position.y > a.body.position.y ? m : a));
    cam.x += (lead.body.position.x - cam.x) * 0.08; cam.y += (lead.body.position.y - cam.y) * 0.08;
  }
  if (done === test.marbles.length || test.time > 600) { $('testInfo').textContent += ' · hotovo'; test.state = 'finished'; }
}

// ---------------------------------------------------------------- export / import
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------------------------------------------------------------- události UI
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('button, [data-id], [data-pc], [data-el], [data-pt]');
  if (!t) return;
  if (t.dataset.tpl) { addPiece(t.dataset.tpl); return; }
  if (t.dataset.tool) { setTool(t.dataset.tool === tool && tool !== 'select' ? 'select' : t.dataset.tool); return; }
  if (t.dataset.id) { const m = loadPieceMaps().find((q) => q.id === t.dataset.id); if (m) loadMap(m); return; }
  if (t.dataset.act && t.closest('#pieces')) { ev.stopPropagation(); pieceAction(+t.closest('li').dataset.pc, t.dataset.act); return; }
  if (t.dataset.act) { propAction(t.dataset.act); return; }
  if (t.dataset.pc != null && t.closest('#pieces')) { sel = { pc: +t.dataset.pc, el: -1, pt: -1 }; focusPiece(sel.pc); renderUI(); dirty = true; return; }
  if (t.dataset.el != null) { sel.el = +t.dataset.el; sel.pt = -1; renderProps(); dirty = true; return; }
  if (t.dataset.pt != null && ev.target.tagName !== 'INPUT') { sel.pt = +t.dataset.pt; renderProps(); dirty = true; }
});
$('props').addEventListener('input', (ev) => {
  const k = ev.target.dataset.f || ev.target.dataset.r;
  if (!k || ev.target.tagName === 'SELECT' || ev.target.type === 'color' || k === 'pc.name' || k === 'e.text') return;
  if (!$('props').dataset.live) { pushUndo(); $('props').dataset.live = '1'; }
  setField(k, ev.target.value, true);
});
$('props').addEventListener('change', (ev) => {
  const k = ev.target.dataset.f || ev.target.dataset.r;
  if (!k) return;
  const wasLive = $('props').dataset.live; delete $('props').dataset.live;
  if (wasLive && ev.target.tagName !== 'SELECT' && !(k.startsWith('p.') && curPiece()?.edited)) { changed(true, true); return; }
  setField(k, ev.target.value, false);
});
$('mapName').oninput = () => { M.name = $('mapName').value.slice(0, 40) || 'Moje trať'; changed(false); };
$('mapDesc').oninput = () => { M.desc = $('mapDesc').value.slice(0, 200); changed(false, false); };
$('themeSel').onchange = () => { pushUndo(); M.theme = $('themeSel').value; changed(); };
$('slotSel').onchange = () => {
  const v = $('slotSel').value;
  const other = loadPieceMaps().find((m) => m.slot === v && m.id !== M.id && v);
  if (other && !confirm(`Trať světa už nahrazuje mapa „${other.name}“. Přepsat? (u ní se nahrazení zruší)`)) { $('slotSel').value = M.slot; return; }
  if (other) { other.slot = ''; savePieceMap(other); }
  M.slot = v; changed(false);
  toast(v ? 'Ve Světě kuliček se teď místo této trati jede tvoje mapa.' : 'Mapa nenahrazuje žádnou trať světa.');
};
$('over').oninput = () => { M.over = +$('over').value; $('overV').textContent = Math.round(M.over * 100) + ' %'; changed(true, false); };
$('surfSel').onchange = () => { toolSurf = $('surfSel').value; setTool('rail'); };
$('newMap').onclick = () => { const m = blankMap(); savePieceMap(m); loadMap(m); };
$('dupMap').onclick = () => { const m = clone(M); m.id = newPieceMapId(); m.name = (M.name + ' (kopie)').slice(0, 40); m.slot = ''; savePieceMap(m); loadMap(m); };
$('delMap').onclick = () => {
  if (!confirm(`Smazat mapu „${M.name}“? Nejde to vrátit.`)) return;
  deletePieceMap(M.id);
  const rest = loadPieceMaps();
  loadMap(rest[0] || blankMap());
};
$('testBtn').onclick = () => (test ? stopTest() : startTest());
$('testSpeed').onchange = () => (testSpeed = +$('testSpeed').value);
$('follow').onchange = () => (follow = $('follow').checked);
$('animBtn').onclick = () => { anim = !anim; $('animBtn').classList.toggle('active', anim); if (!anim) rebuild(); dirty = true; };
$('raceBtn').onclick = () => { savePieceMap(M); saveStart(S); location.href = 'index.html?map=' + encodeURIComponent(M.id); };
$('exportBtn').onclick = () => { download(M.id + '.json', JSON.stringify(packMap(M), null, 1)); toast('Mapa stažená – soubor dej do složky maps/ a bude součástí hry.'); };
$('exportStart').onclick = () => { download('start.json', JSON.stringify(S, null, 1)); toast('Start stažený – soubor dej do složky maps/ (start.json).'); };
$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async () => {
  const f = $('importFile').files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.pieces) {
      const m = sanitizePieceMap(data);
      if (!m) throw new Error('neplatná mapa');
      savePieceMap(m); loadMap(m); toast('Mapa načtena ✓');
    } else if (data.w) { pushUndo(); S = sanitizeStart(data); changed(); toast('Start načten ✓'); }
    else throw new Error('neznámý soubor');
  } catch (e) { toast('Import selhal: ' + e.message, true); }
  $('importFile').value = '';
};
$('fitBtn').onclick = () => {
  const t = track; if (!t) return;
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  cam.x = (t.xMin + t.xMax) / 2; cam.y = (t.top + t.bottom) / 2;
  cam.z = Math.max(0.04, Math.min(cw / (t.xMax - t.xMin + 200), ch / (t.bottom - t.top + 200)));
  dirty = true;
};
window.addEventListener('resize', resize);

function frame() {
  if (test && test.state !== 'finished') { stepTest(); dirty = true; }
  if (anim && !test && track) { animT += 1 / 60; for (const k of track.kinematic) k.update(animT); dirty = true; }
  if (dirty) { dirty = false; draw(); }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- start
buildPalettes();
setTool('select');
resize();
{
  const want = new URLSearchParams(location.search).get('map');
  const maps = loadPieceMaps();
  let m = maps.find((q) => q.id === want) || maps[0];
  if (!m) { m = blankMap(); savePieceMap(m); }
  loadMap(m);
}
requestAnimationFrame(frame);
void tplDefaults;
// ladění (konzole): editorDebug.run(sekund) – zkušební jízda bez vykreslování
window.editorDebug = {
  get map() { return M; }, get track() { return track; }, get test() { return test; },
  run(sec = 60, n = 8) {
    $('testN').value = String(n); startTest();
    while (test.time < sec && test.marbles.some((m) => !m.finished)) test.step();
    const r = { t: +test.time.toFixed(1), done: test.marbles.filter((m) => m.finished).length, times: test.marbles.filter((m) => m.finished).map((m) => +m.finishTime.toFixed(1)), pos: test.marbles.filter((m) => !m.finished).map((m) => [Math.round(m.body.position.x), Math.round(m.body.position.y)]) };
    dirty = true; draw();
    return r;
  },
  draw() { draw(); },
  makePiece, load(m) { savePieceMap(m); loadMap(m); }, fit() { $('fitBtn').click(); draw(); },
  cam(x, y, z) { cam = { x, y, z }; draw(); },
};
