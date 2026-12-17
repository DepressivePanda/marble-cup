// Hlavní smyčka a UI.
import { TEAMS, flagDataUrl } from './teams.js';
import { MAPS, resolveSequence } from './maps.js';
import { Race, STEP_MS } from './race.js';
import { ruleText } from './track.js';
import { Renderer } from './render.js';
import { randomSeed, makeRng } from './rng.js';
import { pickTheme } from './themes.js';
import { loadCustomMaps, importFromHash } from './custom-maps.js';
import { loadPieceMaps, pieceSequence } from './pieces.js';
import { loadFreeMaps, freeSequence } from './free.js';
import { Music } from './music.js';

const $ = (id) => document.getElementById(id);
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const CHAMP_KEY = 'marble-cup-championship';
const SIM_RATE = 0.8;      // závod běží o něco pomaleji než realita
const SLOWMO_RATE = 0.35;  // dramatické zpomalení před cílem

const renderer = new Renderer($('game'), $('minimap'));
// hudba: AudioContext se smí pustit až po kliknutí → zapne se při první interakci
const music = new Music();
document.addEventListener('pointerdown', () => music.ensure());
document.addEventListener('keydown', () => music.ensure());
const syncMusicBtn = () => { $('musicBtn').textContent = music.enabled ? '🎵 Hudba' : '🔇 Hudba'; $('musicBtn').classList.toggle('active', music.enabled); };
$('musicBtn').onclick = () => { music.toggle(); syncMusicBtn(); };
syncMusicBtn();
let lastLightsOn = -1;
function updateMusic() {
  if (!race) return;
  if (phase === 'qual') return music.setMode(Q.watch && !Q.skipping ? 'qual' : 'grid');
  if (phase === 'grid') return music.setMode('grid');
  if (race.state === 'finished') return music.setMode('win');
  if (race.time < 0) {
    const on = race.lightsOn();
    if (race.state === 'running' && on !== lastLightsOn && on > 0) music.sfx('beep');
    lastLightsOn = on;
    return music.setMode('grid');
  }
  if (lastLightsOn > 0) { music.sfx('go'); lastLightsOn = 0; }
  const lead = race.standings()[0];
  music.setMode(race.isDramatic() || (lead && race.progress(lead) > 0.82) ? 'final' : 'race');
}
let race = null;
let speed = 1;
let countdown = 0;
let acc = 0;
let resultsShown = false;
let phase = 'idle';   // qual (sólo jízdy) → grid (startovní rošt) → race
let Q = null;         // stav kvalifikace
// Živý závod ze Světa kuliček (world.html) – účastníci a trať přicházejí přes localStorage
const LIVE_KEY = 'marble-live-race', LIVE_RESULT_KEY = 'marble-live-result';
const live = new URLSearchParams(location.search).get('live') ? (() => { try { return JSON.parse(localStorage.getItem(LIVE_KEY)); } catch { return null; } })() : null;
const RACERS = live ? live.racers : TEAMS;
const flags = Object.fromEntries(RACERS.map((t) => [t.id, flagDataUrl(t)]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- UI setup
const sharedId = importFromHash(); // mapa ze sdíleného odkazu
const customMaps = loadCustomMaps();
// tratě z editoru dílů: start + díly (pevná podoba – trackSeed nezávislý na seedu závodu)
const pieceMaps = loadPieceMaps().map((m) => ({ id: m.id, name: m.name, desc: m.desc || 'Trať z editoru dílů.', theme: m.theme || undefined, sequence: pieceSequence(m), trackSeed: 'dil:' + m.id, pieces: true, wide: true, flow: false }));
// tratě z nové volné stavebnice
const freeMaps = loadFreeMaps().map((m) => ({ id: m.id, name: m.name, desc: m.desc || 'Trať ze stavebnice.', theme: m.theme || undefined, sequence: freeSequence(m), trackSeed: 'vol:' + m.id, freeMap: true, wide: true, flow: false }));
const allMaps = () => MAPS.concat(customMaps, pieceMaps, freeMaps);

function fillMapSelect() {
  const sel = $('mapSelect');
  const add = (parent, m) => { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; parent.appendChild(o); };
  const g0 = document.createElement('optgroup'); g0.label = 'Tratě světa (50)';
  MAPS.filter((m) => m.wide).forEach((m) => add(g0, m));
  sel.appendChild(g0);
  const g1 = document.createElement('optgroup'); g1.label = 'Staré tratě';
  MAPS.filter((m) => !m.wide).forEach((m) => add(g1, m));
  sel.appendChild(g1);
  if (pieceMaps.length) {
    const g3 = document.createElement('optgroup'); g3.label = 'Moje tratě z editoru dílů';
    pieceMaps.forEach((m) => add(g3, { ...m, name: '🧩 ' + m.name }));
    sel.insertBefore(g3, sel.firstChild);
  }
  if (freeMaps.length) {
    const g4 = document.createElement('optgroup'); g4.label = 'Moje tratě ze stavebnice';
    freeMaps.forEach((m) => add(g4, { ...m, name: '🎢 ' + m.name }));
    sel.insertBefore(g4, sel.firstChild);
  }
  if (customMaps.length) {
    const g2 = document.createElement('optgroup'); g2.label = 'Moje mapy';
    customMaps.forEach((m) => add(g2, { ...m, name: '★ ' + m.name }));
    sel.appendChild(g2);
  }
}
fillMapSelect();

const params = new URLSearchParams(location.search);
const wantedMap = sharedId || params.get('map');
if (wantedMap && allMaps().some((m) => m.id === wantedMap)) $('mapSelect').value = wantedMap;
$('editorLink').onclick = () => {
  const m = allMaps().find((q) => q.id === $('mapSelect').value);
  location.href = m?.custom ? 'editor-sekce.html?map=' + encodeURIComponent(m.id) : 'editor.html' + (m?.freeMap ? '?map=' + encodeURIComponent(m.id) : '');
};
if (params.get('seed')) $('seedInput').value = params.get('seed');

document.querySelectorAll('#speedGroup button').forEach((btn) => {
  btn.onclick = () => {
    speed = parseFloat(btn.dataset.speed);
    document.querySelectorAll('#speedGroup button').forEach((b) => b.classList.toggle('active', b === btn));
  };
});
$('cameraSelect').onchange = (e) => {
  renderer.mode = e.target.value;
  if (renderer.mode === 'team' && !renderer.followTeam && race) renderer.followTeam = race.standings()[0].team.id;
  if (renderer.mode === 'free') renderer.freeY = renderer.cam.y;
};
$('game').addEventListener('wheel', (e) => {
  e.preventDefault();
  setCamera('free');
  renderer.freeY = (renderer.freeY ?? renderer.cam.y) + e.deltaY * 1.5;
}, { passive: false });
$('minimap').addEventListener('click', (e) => {
  if (!race) return;
  setCamera('free');
  renderer.freeY = renderer.minimapToWorldY(e.clientY);
});

function setCamera(mode) {
  renderer.mode = mode;
  $('cameraSelect').value = mode;
  if (typeof renderFavBar === 'function' && favBar) renderFavBar();
}

$('startBtn').onclick = startRace;
$('introStart').onclick = startRace;
$('resetChamp').onclick = () => {
  if (confirm('Opravdu vynulovat šampionát?')) { localStorage.removeItem(CHAMP_KEY); renderChamp(); }
};

// ---------------------------------------------------------------- závod
// Každý závod začíná kvalifikací: kuličky jedou po jedné krátký okruh (první etapa trati).
// Podle časů se seřadí startovní rošt, pak hlavní závod se startovními světly.
function startRace(opts = {}) {
  const map = live ? { id: 'live', name: live.title, desc: `📍 ${live.venue} · živý přenos ze Světa kuliček`, sequence: live.seq, flow: false, trackSeed: live.trackSeed || null }
    : allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = live ? live.seed : opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  // pevná trať (50 tratí světa): podoba trati nezávisí na seedu závodu – kuličky se ji můžou naučit
  const trackSeed = map.trackSeed || seed;
  const seq = resolveSequence(map, makeRng(trackSeed));
  const theme = pickTheme(live ? live.theme : $('themeSelect').value || map.theme, trackSeed);
  // kvalifikace jede po stejné trati jako závod (stejný seed a velikost pole); sledovat ji jde volitelně
  const watch = $('watchQual').checked;
  Q = { map, seed, order: makeRng(seed + ':poradi').shuffle(RACERS), idx: 0, times: new Map(), next: null, skipping: !watch, watch, theme, trackSeed };
  void seq;
  $('seedLabel').textContent = `${map.name.startsWith(theme.icon) ? '' : theme.icon + ' '}${map.name} · seed: ${seed}`;
  $('intro').classList.add('hidden');
  $('results').classList.add('hidden');
  $('banner').classList.add('hidden');
  $('feed').innerHTML = '';
  lastLeadMsg = -99; lastBanner = -99;
  if (!live) {
    const url = new URL(location.href);
    url.searchParams.set('map', map.id); url.searchParams.set('seed', seed);
    history.replaceState(null, '', url);
  }
  phase = 'qual';
  buildStandings(RACERS);
  qualBar.classList.remove('hidden');
  if (watch) startQualRun();
  else startGhostQual(RACERS);
}

// rychlá (nesledovaná) kvalifikace: všechny zbylé kuličky jedou naráz jako „duchové" – navzájem se nedotknou
function startGhostQual(teams) {
  Q.skipping = true; Q.ghost = true; Q.next = null;
  race = new Race({ map: Q.map, seed: `${Q.seed}:q`, teams, qual: true, ghost: true, trackSeed: Q.trackSeed, fieldSize: RACERS.length, theme: Q.theme });
  race.start();
  updateQualBar();
}

function startQualRun() {
  const team = Q.order[Q.idx];
  race = new Race({ map: Q.map, seed: `${Q.seed}:q:${team.id}`, teams: [team], qual: true, trackSeed: Q.trackSeed, fieldSize: RACERS.length, theme: Q.theme });
  race.start();
  resultsShown = false; acc = 0;
  if (!Q.skipping) {
    renderer.setRace(race);
    if (renderer.mode === 'free' || renderer.mode === 'team') setCamera('auto');
    if (Q.idx === 0) $('mapInfo').innerHTML = `<b>Kvalifikace</b><br>Každá kulička jede sama po trati závodu: ${race.qualSections} ${race.qualSections === 1 ? 'úsek' : race.qualSections < 5 ? 'úseky' : 'úseků'} první etapy. Podle času se seřadí startovní rošt.`;
    say(`⏱ Kvalifikace ${Q.idx + 1}/${Q.order.length}: jede ${nm(race.marbles[0])}.`);
  }
  updateQualBar();
}

// dokončená sólo jízda → zapsat čas, pak další
function qualDone() {
  const m = race.marbles[0];
  const t = m.finished ? m.finishTime : null;
  Q.times.set(m.team.id, t);
  if (!Q.skipping) {
    const best = Math.min(...[...Q.times.values()].filter((v) => v !== null));
    const pos = [...Q.times.values()].filter((v) => v !== null && t !== null && v < t).length + 1;
    if (t === null) banner(`${esc(m.team.name)}<small>bez času</small>`, 'hot', 1800);
    else if (t <= best) { banner(`⏱ ${fmtTime(t)}<small>${esc(m.team.name)} · NEJLEPŠÍ ČAS</small>`, 'gold', 1900); say(`⏱ ${nm(m)} zajela ${fmtTime(t)} – nejlepší čas!`, 'hot'); }
    else { banner(`⏱ ${fmtTime(t)}<small>${esc(m.team.name)} · +${(t - best).toFixed(2)} s · průběžně ${pos}.</small>`, '', 1700); say(`⏱ ${nm(m)}: ${fmtTime(t)} (+${(t - best).toFixed(2)} s), průběžně ${pos}.`); }
  }
  Q.idx++;
  if (Q.idx >= Q.order.length) return finishQual();
  if (Q.skipping) startQualRun();
  else Q.next = performance.now() + 1900;
}

function skipQual() {
  if (phase !== 'qual' || Q.skipping) return;
  // zbytek kvalifikace naráz (rozjetá jízda se zahodí a pojede znovu s ostatními)
  startGhostQual(Q.order.filter((t) => !Q.times.has(t.id)));
}

function gridOrder() {
  return Q.order.slice().sort((a, b) => {
    const ta = Q.times.get(a.id), tb = Q.times.get(b.id);
    return (ta ?? 1e9) - (tb ?? 1e9);
  });
}

function finishQual() {
  phase = 'grid';
  Q.skipping = false; Q.ghost = false;
  qualBar.classList.add('hidden');
  const list = gridOrder();
  const best = Q.times.get(list[0].id);
  // hlavní závod se postaví hned – za tabulkou je vidět startovní rošt
  race = new Race({ map: Q.map, seed: Q.seed, teams: RACERS, grid: list.map((t) => t.id), theme: Q.theme, trackSeed: Q.trackSeed });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  const rows = list.map((t, i) => {
    const v = Q.times.get(t.id);
    return `<tr class="${isFav(t.id) ? 'fav' : ''}"><td>${i + 1}.</td><td><img class="flag" src="${flags[t.id]}"> ${esc(t.name)}${isFav(t.id) ? ' ★' : ''}</td><td class="num">${v === null ? 'bez času' : i === 0 ? fmtTime(v) : '+' + (v - best).toFixed(2) + ' s'}</td></tr>`;
  }).join('');
  showBox(`<h2>🚦 Startovní rošt</h2>
    <div class="podium">Kvalifikace${Q.watch ? '' : ' (simulovaná)'} · pole position: <b>${esc(list[0].name)}</b></div>
    <div class="tbl${list.length > 10 ? ' cols' : ''}"><table>${rows}</table></div>`,
    `<button class="primary" id="goRace">🏁 Na start!</button>`);
  $('goRace').onclick = startMain;
  $('goRace').focus();
  say(`🅿 Pole position: ${'<b>' + esc(list[0].name) + '</b>'}.`, 'big');
}

// overlay s výsledky: obsah se posouvá uvnitř, tlačítka jsou vždy vidět dole
function showBox(body, buttons) {
  $('results').innerHTML = `<div class="box"><div class="body">${body}</div><div class="buttons">${buttons}</div></div>`;
  $('results').classList.remove('hidden');
}

function startMain() {
  $('results').classList.add('hidden');
  if (!race || race.qual || race.state !== 'ready') {
    race = new Race({ map: Q.map, seed: Q.seed, teams: RACERS, grid: gridOrder().map((t) => t.id), theme: Q.theme, trackSeed: Q.trackSeed });
    renderer.setRace(race);
  }
  if (renderer.mode === 'free') setCamera('auto');
  race.start();
  phase = 'race';
  // oblíbený jezdec od startu
  const fav = favsInRace()[0];
  if (fav && $('favFromStart').checked) { renderer.followTeam = fav.id; setCamera('team'); }
  renderFavBar();
  $('mapInfo').innerHTML = `<b>${esc(Q.map.name)}</b><br>${Q.theme.icon} ${esc(Q.theme.name)}<br>${esc(Q.map.desc || '')}<br><br>Úseků: ${race.sequence.filter((s) => s !== 'queue').length}<br>Etap: ${race.track.pens.length + 1}`;
  buildStandings(race.marbles.map((m) => m.team));
  resultsShown = false;
  acc = 0;
}

// lišta kvalifikace nad tratí
const qualBar = document.createElement('div');
qualBar.id = 'qualBar'; qualBar.className = 'hidden';
$('stage').appendChild(qualBar);
function qualPct() {
  if (!Q.ghost || !race) return Math.round(100 * Q.idx / Q.order.length);
  const done = Q.times.size + race.finishOrder.length;
  const tp = Math.min(0.95, Math.max(0, race.time) / 30);
  return Math.round(100 * Math.max(done / Q.order.length, (Q.times.size + tp * race.marbles.length) / Q.order.length));
}
function updateQualBar() {
  if (!Q) return;
  const t = Q.order[Q.idx];
  qualBar.innerHTML = Q.skipping
    ? `⏱ ${Q.watch ? 'Kvalifikace se dojíždí' : 'Simuluje se kvalifikace'}… <span class="qprog"><i style="width:${qualPct()}%"></i></span>`
    : `⏱ KVALIFIKACE · jízda ${Q.idx + 1}/${Q.order.length}${t ? ` · <img class="flag" src="${flags[t.id]}"> <b>${esc(t.name)}</b>` : ''} <button id="skipQual">⏩ Přeskočit kvalifikaci</button>`;
  const b = document.getElementById('skipQual');
  if (b) b.onclick = skipQual;
}

// startovní světla (malá lišta nahoře)
const lightsEl = document.createElement('div');
lightsEl.id = 'lightsHud'; lightsEl.className = 'hidden';
$('stage').appendChild(lightsEl);
function updateLights() {
  if (!race || race.state !== 'running' || race.time > 0.9) { lightsEl.classList.add('hidden'); return; }
  lightsEl.classList.remove('hidden');
  const on = race.lightsOn(), go = race.time >= 0;
  lightsEl.innerHTML = Array.from({ length: race.lights.n }, (_, k) => `<i class="${go ? 'go' : k < on ? 'on' : ''}"></i>`).join('') + (go ? '<b>START!</b>' : '');
}

function fmtTime(t) {
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

// ---------------------------------------------------------------- živé pořadí
const ROW_H = 50;
let rows = new Map();      // team.id -> { el, rank, flashUntil, deltaUntil, delta }

function buildStandings(teams) {
  const box = $('standings');
  box.innerHTML = '';
  rows = new Map();
  teams.forEach((team) => {
    const el = document.createElement('div');
    el.className = 'row' + (isFav(team.id) ? ' fav' : '');
    el.dataset.team = team.id;
    el.innerHTML = `<span class="pos"></span><img class="flag" src="${flags[team.id]}"><span class="nm"><span class="name" title="${team.name}">${team.name}</span><span class="sub"><span class="info"></span><span class="delta"></span></span></span><button class="star${isFav(team.id) ? ' on' : ''}" title="Oblíbený jezdec">${isFav(team.id) ? '★' : '☆'}</button>`;
    box.appendChild(el);
    rows.set(team.id, { el, rank: null, flashUntil: 0, deltaUntil: 0, delta: 0 });
  });
  box.style.height = teams.length * ROW_H + 'px';
}

// pořadí kvalifikace: zajeté časy, pak právě jedoucí, pak čekající
function renderQualStandings() {
  const cur = Q.order[Q.idx];
  const done = Q.order.filter((t) => Q.times.has(t.id)).sort((a, b) => (Q.times.get(a.id) ?? 1e9) - (Q.times.get(b.id) ?? 1e9));
  const wait = Q.order.filter((t) => !Q.times.has(t.id) && t !== cur);
  const list = done.concat(cur ? [cur] : [], wait);
  const best = done.length ? Q.times.get(done[0].id) : null;
  list.forEach((t, i) => {
    const r = rows.get(t.id);
    if (!r) return;
    if (r.rank !== i) { r.el.style.transform = `translateY(${i * ROW_H}px)`; r.rank = i; }
    r.el.querySelector('.pos').textContent = i + 1 + '.';
    r.el.querySelector('.delta').textContent = '';
    const v = Q.times.get(t.id);
    let info = '—';
    if (Q.times.has(t.id)) info = v === null ? 'bez času' : v === best ? fmtTime(v) : `+${(v - best).toFixed(2)} s`;
    else if (t === cur && race && race.qual) info = Q.skipping ? '…' : `⏱ ${fmtTime(race.time)}`;
    r.el.querySelector('.info').textContent = info;
    r.el.classList.toggle('leader', t === cur);
    r.el.classList.toggle('finished', Q.times.has(t.id));
    r.el.classList.remove('waiting', 'up', 'down', 'followed');
  });
  $('stageInfo').textContent = 'kvalifikace';
}

function renderStandings(now) {
  if (!race) return;
  if (phase === 'qual' || phase === 'grid') return renderQualStandings();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  if (followPlace && renderer.mode === 'team') {
    const t = list[followPlace - 1]?.team.id;
    if (t && t !== renderer.followTeam) { if (fpCand !== t) { fpCand = t; fpSince = now; } else if (now - fpSince > 700) { renderer.followTeam = t; fpCand = null; } }
  }
  if (live?.table && now - (lgLiveAt || 0) > 400) { lgLiveAt = now; renderLiveTable(list); }
  list.forEach((m, i) => {
    const r = rows.get(m.team.id);
    if (!r) return;
    const el = r.el;
    if (r.rank !== null && r.rank !== i && race.state !== 'ready') {
      const d = r.rank - i;
      r.delta = d; r.deltaUntil = now + 3000; r.flashUntil = now + 900;
      el.classList.toggle('up', d > 0); el.classList.toggle('down', d < 0);
    }
    if (r.rank !== i) { el.style.transform = `translateY(${i * ROW_H}px)`; r.rank = i; el.style.zIndex = 20 - i; }
    if (now > r.flashUntil) { el.classList.remove('up'); el.classList.remove('down'); }
    el.querySelector('.pos').textContent = i + 1 + '.';
    const dEl = el.querySelector('.delta');
    if (now < r.deltaUntil) { dEl.textContent = (r.delta > 0 ? '▲' : '▼') + Math.abs(r.delta); dEl.className = 'delta ' + (r.delta > 0 ? 'pos-up' : 'pos-down'); }
    else dEl.textContent = '';
    let info;
    if (m.finished) info = i === 0 ? fmtTime(m.finishTime) : `+${(m.finishTime - winnerT).toFixed(2)} s`;
    else if (m.dnf) info = 'DNF';
    else if (m.trapped) info = `🪤 ${Math.max(0, m.trapped.until - race.time).toFixed(0)} s`;
    else if (m.waiting) info = '⏸ fronta';
    else if (m.pit) info = '🔧 box';
    else if (m.air) info = '🦘 skok';
    else if (m.onGrid && race.time < 0.5) info = `rošt ${m.slot + 1}.`;
    else info = `${Math.round(race.progress(m) * 100)} %`;
    el.querySelector('.info').textContent = info;
    el.classList.toggle('finished', m.finished);
    el.classList.toggle('waiting', !!m.waiting && !m.finished);
    el.classList.toggle('leader', i === 0);
    el.classList.toggle('followed', renderer.followTeam === m.team.id && renderer.mode === 'team');
  });
  const pens = race.track.pens;
  const stage = pens.filter((p) => p.released).length + 1;
  $('stageInfo').textContent = pens.length ? `etapa ${Math.min(stage, pens.length + 1)}/${pens.length + 1}` : '';
}

// ---------------------------------------------------------------- živá ligová tabulka (jak by vypadala, kdyby závod teď skončil)
function renderLiveTable(list) {
  const T = live.table;
  if (!lgLiveBox) {
    lgLiveBox = document.createElement('section');
    lgLiveBox.id = 'lgLive';
    document.querySelector('aside.right').insertBefore(lgLiveBox, $('camBox').nextSibling);
  }
  const pos = new Map(list.map((m, i) => [m.team.id, i]));
  const before = T.rows.map((r, i) => ({ ...r, was: i }));
  const proj = before.map((r) => { const i = pos.get(r.id); const gain = i == null ? 0 : T.pts[i] ?? 0; return { ...r, gain, tot: r.p + gain, racing: i != null }; })
    .sort((a, b) => b.tot - a.tot || b.w - a.w || a.was - b.was);
  const n = proj.length, leftAfter = Math.max(0, T.left - 1), maxGain = leftAfter * T.pts[0];
  const safeIdx = n - T.down - 1, safe = T.down && safeIdx >= 0 ? proj[safeIdx].tot : null, upLine = T.up ? proj[T.up - 1].tot : null;
  const hint = (r, i) => {
    if (T.champ && i === 0) return proj[1] && r.tot - proj[1].tot > maxGain ? `<b class="gold">🏆 ${T.champ}!</b>` : `náskok ${r.tot - (proj[1]?.tot ?? 0)}`;
    if (T.champ && i > 0) { const g = proj[0].tot - r.tot; if (g <= maxGain && i < 6) return `na 1. −${g}`; }
    if (T.up && i < T.up) return leftAfter ? '⬆ postupové místo' : '<b class="upz">⬆ postup!</b>';
    if (T.up && i >= T.up && i < T.up + 3 && upLine - r.tot <= maxGain) return `na postup −${upLine - r.tot}`;
    if (T.down && i > safeIdx) { const g = safe - r.tot; return !leftAfter || g > maxGain ? '<b class="dnz">⬇ sestup</b>' : `⬇ na záchranu −${g}`; }
    if (T.champ && i > 0 && proj[0].tot - r.tot > maxGain && i < 4) return '<span class="muted">✖ titul</span>';
    return '';
  };
  lgLiveBox.innerHTML = `<h3>📊 ${esc(T.name)} – kdyby teď dojeli</h3><div class="muted small">${leftAfter ? `po tomto kole zbývá ${leftAfter} ${leftAfter < 5 ? 'kola' : 'kol'} · max +${maxGain} b.` : '🏁 poslední kolo sezóny!'}</div>
    <table class="lgl">${proj.map((r, i) => {
      const d = r.was - i, zone = T.champ && i === 0 ? 'ch' : T.up && i < T.up ? 'up' : T.down && i > safeIdx ? 'dn' : '';
      return `<tr class="${zone}${isFav(r.id) ? ' fav' : ''}${renderer.followTeam === r.id ? ' fol' : ''}" data-team="${r.id}"><td class="n">${i + 1}.</td><td class="d">${d > 0 ? `<span class="pos-up">▲${d}</span>` : d < 0 ? `<span class="pos-down">▼${-d}</span>` : ''}</td>
        <td class="nm">${isFav(r.id) ? '★ ' : ''}${esc(r.name)}</td><td class="n g">${r.racing ? '+' + r.gain : ''}</td><td class="n"><b>${r.tot}</b></td><td class="h">${hint(r, i)}</td></tr>`;
    }).join('')}</table>`;
}
document.addEventListener('click', (e) => {
  const tr = e.target.closest('#lgLive tr[data-team]');
  if (!tr || !teamById(tr.dataset.team)) return;
  followPlace = 0; renderer.followTeam = tr.dataset.team; setCamera('team');
});

$('standings').addEventListener('click', (e) => {
  const row = e.target.closest('.row');
  if (!row) return;
  if (e.target.closest('.star')) { toggleFav(row.dataset.team); return; }
  followPlace = 0;
  renderer.followTeam = row.dataset.team;
  setCamera('team');
});

// ---------------------------------------------------------------- oblíbení jezdci (vpravo dole, rychlé přepínání kamery)
const FAV_KEY = 'marble-favs', FAV_AUTO_KEY = 'marble-fav-auto', WATCH_QUAL_KEY = 'marble-watch-qual';
let favs = (() => { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; } })();
const isFav = (id) => favs.includes(id);
// oblíbení ze Světa kuliček (kulička id 123 → jezdec 'M123') platí i v živém přenosu a naopak
const WFAV_KEY = 'marble-world-favs';
const worldFavs = () => { try { return JSON.parse(localStorage.getItem(WFAV_KEY)) || []; } catch { return []; } };
if (live) for (const id of worldFavs()) if (!favs.includes('M' + id)) favs.push('M' + id);
renderer.favs = new Set(favs);
const teamById = (id) => RACERS.find((t) => t.id === id);
const favsInRace = () => favs.map(teamById).filter(Boolean);
function toggleFav(id) {
  favs = isFav(id) ? favs.filter((f) => f !== id) : favs.concat(id);
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  if (live && /^M\d+$/.test(id)) {
    const wid = +id.slice(1), wf = worldFavs().filter((x) => x !== wid);
    localStorage.setItem(WFAV_KEY, JSON.stringify(isFav(id) ? wf.concat(wid) : wf));
  }
  const r = rows.get(id);
  if (r) { const b = r.el.querySelector('.star'); b.classList.toggle('on', isFav(id)); b.textContent = isFav(id) ? '★' : '☆'; r.el.classList.toggle('fav', isFav(id)); }
  renderer.favs = new Set(favs);
  renderFavBar();
}
// vpravo nahoře (nad tratí a startovkou): kamera + oblíbení
const camBox = document.createElement('section');
camBox.id = 'camBox';
camBox.innerHTML = '<h3>🎥 Kamera</h3>';
camBox.appendChild($('cameraSelect').closest('label'));
let followPlace = 0, fpCand = null, fpSince = 0;
let lgLiveAt = 0, lgLiveBox = null;
const favBar = document.createElement('div');
favBar.id = 'favBar';
camBox.appendChild(favBar);
document.querySelector('aside.right').prepend(camBox);
function renderFavBar() {
  const list = favsInRace();
  const cur = renderer.mode === 'team' ? renderer.followTeam : null;
  favBar.innerHTML = `<div class="fh">★ Oblíbení <label title="Na startu závodu kamera rovnou sleduje prvního oblíbeného"><input type="checkbox" id="favFromStart"${localStorage.getItem(FAV_AUTO_KEY) !== '0' ? ' checked' : ''}> od startu</label></div>` +
    (list.length ? list.map((t, i) => `<button data-fav="${t.id}" class="${cur === t.id ? 'active' : ''}" title="Klávesa ${i + 1}"><kbd>${i + 1}</kbd><img class="flag" src="${flags[t.id]}"> ${esc(t.name)}</button>`).join('')
      : '<div class="muted">Přidej si jezdce hvězdičkou ☆ v pořadí vlevo.</div>') +
    `<button data-fav="" class="${renderer.mode === 'auto' ? 'active' : ''}" title="Klávesa 0"><kbd>0</kbd>🏁 Čelo závodu</button>` +
    `<div class="fplace"><span>Sledovat místo:</span>${[1, 2, 3, 4].map((p) => `<button data-place="${p}" class="${followPlace === p && renderer.mode === 'team' ? 'active' : ''}" title="Kamera drží toho, kdo je právě ${p}. (Shift+${p})">${p}.</button>`).join('')}</div>`;
  $('favFromStart').onchange = (e) => localStorage.setItem(FAV_AUTO_KEY, e.target.checked ? '1' : '0');
}
favBar.addEventListener('click', (e) => {
  const pl = e.target.closest('button[data-place]');
  if (pl) { followPlaceN(+pl.dataset.place); return; }
  const b = e.target.closest('button[data-fav]');
  if (!b) return;
  followFav(b.dataset.fav);
});
// rychlá volba „sleduj, kdo je právě N." – kamera přeskočí, jakmile se pořadí na chvíli ustálí
function followPlaceN(n) {
  followPlace = n; fpCand = null;
  const t = race?.standings()[n - 1];
  if (t) renderer.followTeam = t.team.id;
  setCamera('team');
}
function followFav(id) {
  followPlace = 0;
  if (id) { renderer.followTeam = id; setCamera('team'); } else setCamera('auto');
  renderFavBar();
}
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, select, textarea')) return;
  if (e.shiftKey && /^Digit[1-4]$/.test(e.code)) return followPlaceN(+e.code.slice(5));
  if (e.key === '0') return followFav('');
  const k = parseInt(e.key, 10);
  if (k >= 1 && k <= 9) { const t = favsInRace()[k - 1]; if (t) followFav(t.id); }
  if (e.key === 'Enter') { const b = document.querySelector('#results:not(.hidden) .buttons button.primary'); if (b) b.click(); }
});
$('watchQual').checked = localStorage.getItem(WATCH_QUAL_KEY) === '1';
$('watchQual').onchange = (e) => localStorage.setItem(WATCH_QUAL_KEY, e.target.checked ? '1' : '0');

// ---------------------------------------------------------------- komentář a bannery
let bannerTimer = null, lastLeadMsg = -99, lastBanner = -99;

function banner(html, cls = '', dur = 2200) {
  const b = $('banner');
  b.className = cls;
  b.innerHTML = html;
  void b.offsetWidth; // restart animace
  b.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.add('hidden'), dur);
  lastBanner = race.time;
}

function say(text, cls = '') {
  const li = document.createElement('li');
  li.className = cls;
  li.innerHTML = `<span class="t">${fmtTime(race.time)}</span>${text}`;
  const feed = $('feed');
  feed.prepend(li);
  while (feed.children.length > 8) feed.lastChild.remove();
}

const nm = (m) => `<b>${m.team.name}</b>`;

function processFeed() {
  while (race.feed.length) {
    const e = race.feed.shift();
    if (race.qual && !['secret', 'trap', 'trapOut'].includes(e.type)) continue;
    switch (e.type) {
      case 'lights':
        say('🚦 Kuličky na roštu, rozsvěcují se světla…');
        break;
      case 'start':
        say('🟢 Světla zhasla – závod odstartoval!', 'big');
        break;
      case 'jump':
        say(`🚨 Předčasný start! ${nm(e.marble)} vyrazila ${e.early.toFixed(2)} s před zhasnutím – jde do boxu a startuje poslední.`, 'hot');
        banner(`🚨 PŘEDČASNÝ START!<small>${esc(e.marble.team.name)} · start z boxu</small>`, 'hot', 2400);
        break;
      case 'duel':
        say(`⚔ Souboj! ${nm(e.a)} se opřela do ${nm(e.b)} a bere si stopu.`);
        break;
      case 'leapGo':
        music.sfx('leap');
        say(`🦘 ${nm(e.marble)} riskuje SKOK přes startovní pole!`, 'hot');
        break;
      case 'leapLand':
        say(`🚀 Skok vyšel! ${nm(e.marble)} přeskočila ${e.gained} ${e.gained === 1 ? 'soupeřku' : e.gained < 5 ? 'soupeřky' : 'soupeřek'}.`, 'big');
        banner(`🦘 SKOK VYŠEL!<small>${esc(e.marble.team.name)} · +${e.gained} ${e.gained < 5 ? 'místa' : 'míst'}</small>`, 'gold', 2200);
        break;
      case 'leapFail':
        music.sfx('fail');
        say(`💥 Skok se nepovedl! ${nm(e.marble)} zakopla a startuje z boxu na konci pole.`, 'hot');
        banner(`💥 ULITÝ START!<small>${esc(e.marble.team.name)} · start z boxu</small>`, 'hot', 2200);
        break;
      case 'pitOut':
        say(`🔧 ${nm(e.marble)} vyjíždí z boxu – teď to bude dohánět.`);
        break;
      case 'bestStart':
        say(`⚡ Bleskový start: ${nm(e.marble)} – reakce ${Math.round(e.react * 1000)} ms.`);
        break;
      case 'portal':
        say(`🌀 ${nm(e.marble)} propadla kouzelnou bránou do bočního tunelu!`);
        break;
      case 'swallow':
        say(`🕳 ${nm(e.marble)} spadla do víru – ${esc(race.theme?.names?.blackhole || 'černá díra')} ji chvíli nepustí!`, 'hot');
        if (race.time - lastBanner > 4) banner(`🕳 ${esc((race.theme?.names?.blackhole || 'Černá díra').toUpperCase())}!<small>${esc(e.marble.team.name)}</small>`, 'hot', 1800);
        break;
      case 'penaltyOut':
        say(`🔓 ${nm(e.marble)} si odpykala trest a jede dál.`);
        break;
      case 'lead':
        if (race.time - lastLeadMsg > 2.5) {
          lastLeadMsg = race.time;
          say(`🔥 ${nm(e.marble)} se dostává do vedení${e.prev ? ` před ${e.prev.team.name}` : ''}!`, 'hot');
          if (race.time - lastBanner > 6) banner(`🔥 ${esc(e.marble.team.name)} VEDE!`, 'hot', 1600);
        }
        break;
      case 'queueFirst':
        say(`⏸ ${nm(e.marble)} je první ve frontě ${e.pen} – ${ruleText(e.rule).toLowerCase()}.`);
        break;
      case 'queueGo': {
        const w = Math.ceil(e.wait);
        if (w >= 3) say(`⏳ Fronta ${e.pen}: start za ${w} s – kdo nestihne, jede pozadu!`, 'big');
        else say(`⏳ Fronta ${e.pen}: ${e.missing ? `${e.missing} ${e.missing === 1 ? 'kulička chybí' : e.missing < 5 ? 'kuličky chybí' : 'kuliček chybí'}, nečeká se` : 'všechny jsou tu'} – start ${w > 0 ? `za ${w} s` : 'hned'}!`, 'big');
        if (w > 0) banner(`START ZA ${w} s<small>Fronta ${e.pen}${e.missing ? ` · ${e.missing} chybí` : ''}</small>`, '', 1800);
        break;
      }
      case 'release':
        if (e.launch === 'stream') {
          say(`🎱 Fronta ${e.pen} pouští kuličky po jedné – první ${nm(e.leader)}.`, 'big');
          banner(`🎱 PO JEDNÉ!<small>první ${esc(e.leader.team.name)}</small>`, '', 1800);
        } else if (e.launch === 'cannon') {
          say(`💥 Dělo! Fronta ${e.pen} střílí kuličky ven – první ${nm(e.leader)}.`, 'big');
          banner(`💥 DĚLO STŘÍLÍ!<small>první ${esc(e.leader.team.name)}</small>`, '', 2000);
        } else {
          say(`🚪 Brána ${e.pen} se zvedá! Ven se kutálí ${nm(e.leader)}${e.n > 1 ? `, poslední ve frontě ${nm(e.last)}` : ''}.`, 'big');
          banner(`🚪 BRÁNA SE OTEVÍRÁ!<small>první ${esc(e.leader.team.name)}</small>`, '', 1800);
        }
        break;
      case 'handoff':
        say(`🏃 Předávka ${e.leg}/${e.of}: ${nm(e.marble)} – ${esc(e.from.name)} → <b>${esc(e.to.name)}</b>`, e.leg === e.of ? 'big' : '');
        break;
      case 'secret':
        say(`🕳 ${nm(e.marble)} propadla TAJNOU CHODBOU – tunel ji pustí o kus níž!`, 'hot');
        banner(`🕳 TAJNÁ CHODBA!<small>${esc(e.marble.team.name)} zkracuje trať</small>`, 'gold', 2600);
        break;
      case 'trap':
        say(`🪤 ${nm(e.marble)} uvízla v pasti na ${Math.round(e.hold)} s!`, 'hot');
        banner(`🪤 PAST!<small>${esc(e.marble.team.name)} stojí ${Math.round(e.hold)} s</small>`, 'hot', 2400);
        break;
      case 'launch':
        say(`🚀 ${nm(e.marble)} spadla do PINBALLOVÉ PASTI – pružina ji vystřelí zpátky nahoru!`, 'hot');
        banner(`🚀 VÝSTŘEL ZPÁTKY!<small>${esc(e.marble.team.name)} letí o pár pater výš</small>`, 'hot', 2400);
        break;
      case 'trapOut':
        say(`🔓 ${nm(e.marble)} se dostala z pasti.`);
        break;
      case 'finish':
        if (e.rank === 1) {
          if (e.from >= 5) {
            say(`🤯 ZÁZRAK! ${nm(e.marble)} vyhrává z ${e.from}. místa na roštu!`, 'big');
            banner(`🤯 ZÁZRAK!<small>${esc(e.marble.team.name)} vyhrává z ${e.from}. místa!</small>`, 'gold', 4000);
          } else {
            say(`🏆 ${nm(e.marble)} vyhrává závod!`, 'big');
            banner(`🏆 ${esc(e.marble.team.name).toUpperCase()} VÍTĚZÍ!`, 'gold', 3500);
          }
        } else say(`🏁 ${nm(e.marble)} v cíli na ${e.rank}. místě${e.from - e.rank >= 3 ? ` (z ${e.from}. místa!)` : ''}.`);
        break;
      case 'photo':
        say(`📸 Fotofiniš! ${nm(e.a)} o ${e.gap.toFixed(2)} s před ${nm(e.b)}.`, 'hot');
        setTimeout(() => banner(`📸 FOTOFINIŠ!<small>rozdíl ${e.gap.toFixed(2)} s</small>`, 'hot', 2500), 900);
        break;
    }
  }
}

// ---------------------------------------------------------------- šampionát
function loadChamp() {
  try { return JSON.parse(localStorage.getItem(CHAMP_KEY)) || { races: 0, teams: {} }; } catch { return { races: 0, teams: {} }; }
}

function awardPoints() {
  const champ = loadChamp();
  champ.races++;
  race.standings().forEach((m, i) => {
    const t = (champ.teams[m.team.id] ||= { points: 0, wins: 0, podiums: 0 });
    if (m.finished) {
      t.points += POINTS[i] || 0;
      if (i === 0) t.wins++;
      if (i < 3) t.podiums++;
    }
  });
  localStorage.setItem(CHAMP_KEY, JSON.stringify(champ));
  renderChamp();
}

function renderChamp() {
  const champ = loadChamp();
  const rows = TEAMS.map((t) => ({ team: t, ...(champ.teams[t.id] || { points: 0, wins: 0, podiums: 0 }) }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins);
  $('champ').innerHTML = `<tr><th></th><th>Tým</th><th class="num">🥇</th><th class="num">Body</th></tr>` +
    rows.map((r, i) => `<tr><td>${i + 1}.</td><td><img class="flag" style="width:14px;height:14px;vertical-align:-2px" src="${flags[r.team.id]}"> ${r.team.name}</td><td class="num">${r.wins}</td><td class="num"><b>${r.points}</b></td></tr>`).join('') +
    `<tr><td colspan="4" class="muted" style="text-align:left">Odjeto závodů: ${champ.races}</td></tr>`;
}

function showResults() {
  if (live) return showLiveResults();
  awardPoints();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const medals = ['🥇', '🥈', '🥉'];
  const rows = list.map((m, i) => `<tr class="${isFav(m.team.id) ? 'fav' : ''}"><td>${medals[i] || i + 1 + '.'}</td><td>${favMark(m)}<img class="flag" src="${flags[m.team.id]}"> ${esc(m.team.name)}</td>
    <td class="muted">z ${m.slot + 1}.${startTag(m)}</td><td class="muted" title="Pinballové body za styl – do šampionátu se nepočítají">🎯 ${m.score.toLocaleString('cs')}</td>
    <td class="num">${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td>
    <td class="num">${m.finished ? '+' + (POINTS[i] || 0) : '0'} b.</td></tr>`).join('');
  const star = list.slice().sort((a, b) => b.score - a.score)[0];
  showBox(`<h2>🏁 Vítěz: ${esc(list[0].team.name)}</h2>
    <div class="podium">${esc(race.map.name)} · seed ${esc(race.seed)} · <span class="muted">do šampionátu ${POINTS.join('-')}</span>${star && star.score ? `<br>🎯 Cena za styl: <b>${esc(star.team.name)}</b> – ${star.score.toLocaleString('cs')} 🎯` : ''}${favSummary(list)}</div>
    <div class="tbl"><table>${rows}</table></div>`,
    `<button class="primary" id="nextRace">▶ Další závod</button><button id="replayRace">↻ Stejný seed znovu</button><button id="closeResults">Zavřít</button>`);
  $('nextRace').focus();
  $('nextRace').onclick = () => { $('seedInput').value = ''; startRace(); };
  $('replayRace').onclick = () => startRace({ seed: Q.seed });
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// výsledek živého závodu → zpět do světa
function showLiveResults() {
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  localStorage.setItem(LIVE_RESULT_KEY, JSON.stringify({
    raceId: live.raceId, day: live.day, order: list.map((m) => m.team.wid), times: list.map((m) => (m.finished ? +m.finishTime.toFixed(2) : null)),
  }));
  const medals = ['🥇', '🥈', '🥉'];
  const sc = live.scoring || { kind: 'pts', pts: POINTS };
  // svět zapisuje pořadí včetně DNF (dojeté seřazené časem, pak ostatní) – body tedy patří i neodjetým pozicím
  const award = (i) => sc.kind === 'pts' ? `+${sc.pts[i] ?? 0} b.`
    : sc.kind === 'advance' ? (i < sc.n ? '<span class="adv">✅ postup</span>' : '<span class="out">vypadává</span>')
      : (medals[i] || '–');
  const rows = list.map((m, i) => `<tr class="${isFav(m.team.id) ? 'fav' : ''}"><td>${medals[i] || i + 1 + '.'}</td><td>${favMark(m)}<img class="flag" src="${flags[m.team.id]}"> ${esc(m.team.name)}</td>
    <td class="muted">z ${m.slot + 1}.${startTag(m)}</td>
    <td class="num">${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td><td class="num">${award(i)}</td></tr>`).join('');
  showBox(`<h2>🏁 ${list[0].team.legs ? 'Štafetu vyhrává' : 'Vítězí'}: ${esc(list[0].team.name)}</h2>
    <div class="podium">${esc(live.title)} · 📍 ${esc(live.venue)}${sc.label ? ` · <span class="muted">${esc(sc.label)}</span>` : ''}${favSummary(list)}</div>
    <div class="tbl"><table>${rows}</table></div>`,
    `<button class="primary" id="backWorld">🌍 Zapsat výsledek a zpět do světa</button><button id="closeResults">Zavřít</button>`);
  $('backWorld').focus();
  $('backWorld').onclick = () => { location.href = 'world.html'; };
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// po konci závodu už se komentují jen nové události v cíli (žádné další)
function processFeedDrop() { race.feed = race.feed.filter((e) => e.type === 'finish' || e.type === 'end'); }

const favMark = (m) => (isFav(m.team.id) ? '<span class="favstar">★</span>' : '');
const favSummary = (list) => {
  const f = list.map((m, i) => [m, i]).filter(([m]) => isFav(m.team.id));
  return f.length ? `<div class="favsum">★ Tvoji oblíbení: ${f.map(([m, i]) => `<b>${i + 1}. ${esc(m.team.name)}</b>`).join(' · ')}</div>` : '';
};
const startTag = (m) => (m.jumped ? ' 🚨' : m.leapFailed ? ' 💥' : m.leaped ? ' 🦘' : '');

// ---------------------------------------------------------------- smyčka
const slowTag = document.createElement('div');
slowTag.id = 'slowmoTag'; slowTag.className = 'hidden'; slowTag.textContent = '◉ ZPOMALENÍ';
$('stage').appendChild(slowTag);
let last = performance.now();
function frame(now) {
  const realDt = Math.max(0, Math.min((now - last) / 1000, 0.1));
  last = now;

  if (race && phase === 'qual' && Q.skipping) {
    // přeskočená kvalifikace: dojet zbylé jízdy bez vykreslování (po kouscích, ať se UI nezasekne)
    const t0 = performance.now();
    while (phase === 'qual' && performance.now() - t0 < 28) {
      if (race.state === 'finished') {
        if (Q.ghost) {
          for (const m of race.marbles) Q.times.set(m.team.id, m.finished ? m.finishTime : null);
          Q.idx = Q.order.length;
          finishQual();
        } else qualDone();
      } else for (let i = 0; i < 180 && race.state !== 'finished'; i++) race.step();
    }
    if (Q.ghost && race) race.feed.length = 0;
    updateQualBar();
  } else if (race) {
    if (phase === 'qual' && Q.next && now >= Q.next) { Q.next = null; startQualRun(); }
    // po skončení fyzika ještě chvíli běží – poslední kulička normálně dopadne do cílové jámy
    const settling = race.state === 'finished' && race.time - (race.endT ?? race.time) < 8;
    if (race.state === 'running' || settling) {
      const slow = $('slowmo').checked && !race.qual && race.state === 'running' && race.isDramatic();
      slowTag.classList.toggle('hidden', !slow);
      acc += realDt * 1000 * speed * SIM_RATE * (slow ? SLOWMO_RATE : 1);
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
      if (settling) processFeedDrop();
    }
    if (race.state === 'finished') slowTag.classList.add('hidden');
    if (race.state === 'finished' && !resultsShown) {
      resultsShown = true;
      if (phase === 'qual') qualDone();
      else if (phase === 'race') setTimeout(showResults, 3500);
    }
    $('timer').textContent = fmtTime(race.time);
    processFeed();
  }
  if (race) renderStandings(now);
  updateLights();
  updateMusic();
  renderer.draw(realDt);
  requestAnimationFrame(frame);
}

if (live) {
  document.body.classList.add('live');
  $('intro').querySelector('h1').textContent = live.title;
  $('intro').querySelector('p').innerHTML = `📍 ${esc(live.venue)} · živý přenos ze Světa kuliček<br>Výsledek se zapíše do světa místo simulace.`;
  $('champ').innerHTML = `<tr><td style="text-align:left">${RACERS.map((r) => `<div style="padding:3px 0"><img class="flag" style="width:16px;height:16px;vertical-align:-3px" src="${flags[r.id]}"> ${esc(r.name)} ${r.legs ? `<div class="muted" style="font-size:11px;padding-left:20px">${r.legs.map((l) => esc(l.name)).join(' → ')}</div>` : `<span class="muted">⌀${(r.radius * 2).toFixed(0)} · ${(r.weight * 20).toFixed(1)} g</span>`}</div>`).join('')}<p><a href="world.html" style="color:#ffb627">← zpět do světa bez závodu</a></p></td></tr>`;
  [...document.querySelectorAll('aside.right h3')].find((h) => h.textContent.includes('Šampionát')).firstChild.textContent = 'Startovka ';
  startRace();
} else renderChamp();
renderFavBar();
requestAnimationFrame(frame);
if (!live && (params.get('seed') || params.get('autostart') || sharedId)) startRace();

// pro ladění v konzoli
window.marble = { get race() { return race; }, get phase() { return phase; }, get Q() { return Q; }, startRace, startMain, skipQual, renderer, showResults, music, tick: (ms) => frame(last + ms) };
