// Hlavní smyčka a UI.
import { TEAMS, flagDataUrl } from './teams.js';
import { MAPS } from './maps.js';
import { Race, STEP_MS } from './race.js';
import { Renderer } from './render.js';
import { randomSeed } from './rng.js';
import { loadCustomMaps, importFromHash } from './custom-maps.js';

const $ = (id) => document.getElementById(id);
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const CHAMP_KEY = 'marble-cup-championship';

const renderer = new Renderer($('game'), $('minimap'));
let race = null;
let speed = 1;
let countdown = 0;
let acc = 0;
let resultsShown = false;
const flags = Object.fromEntries(TEAMS.map((t) => [t.id, flagDataUrl(t)]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- UI setup
const sharedId = importFromHash(); // mapa ze sdíleného odkazu
const customMaps = loadCustomMaps();
const allMaps = () => MAPS.concat(customMaps);

function fillMapSelect() {
  const sel = $('mapSelect');
  const add = (parent, m) => { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; parent.appendChild(o); };
  const g1 = document.createElement('optgroup'); g1.label = 'Předlohy';
  MAPS.forEach((m) => add(g1, m));
  sel.appendChild(g1);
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
  location.href = 'editor.html' + (m?.custom ? '?map=' + encodeURIComponent(m.id) : '');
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
}

$('startBtn').onclick = startRace;
$('introStart').onclick = startRace;
$('resetChamp').onclick = () => {
  if (confirm('Opravdu vynulovat šampionát?')) { localStorage.removeItem(CHAMP_KEY); renderChamp(); }
};

// ---------------------------------------------------------------- závod
function startRace(opts = {}) {
  const map = allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  race = new Race({ map, seed, teams: TEAMS });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  $('seedLabel').textContent = `${map.name} · seed: ${seed}`;
  $('mapInfo').innerHTML = `<b>${esc(map.name)}</b><br>${esc(map.desc || '')}<br><br>Sekcí: ${race.sequence.length}`;
  $('intro').classList.add('hidden');
  $('results').classList.add('hidden');
  resultsShown = false;
  countdown = 3;
  acc = 0;
  const url = new URL(location.href);
  url.searchParams.set('map', map.id); url.searchParams.set('seed', seed);
  history.replaceState(null, '', url);
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

function renderStandings() {
  if (!race) return;
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const leaderY = list.find((m) => !m.finished)?.body.position.y;
  const ol = $('standings');
  const html = list.map((m, i) => {
    let info;
    if (m.finished) info = i === 0 ? fmtTime(m.finishTime) : `+${(m.finishTime - winnerT).toFixed(2)} s`;
    else if (m.dnf) info = 'DNF';
    else info = `${Math.round(race.progress(m) * 100)} %`;
    const cls = [m.finished ? 'finished' : '', renderer.followTeam === m.team.id && renderer.mode === 'team' ? 'followed' : ''].join(' ');
    return `<li class="${cls}" data-team="${m.team.id}"><span class="pos">${i + 1}.</span><img class="flag" src="${flags[m.team.id]}"><span class="name">${m.team.name}</span><span class="info">${info}</span></li>`;
  }).join('');
  if (ol.innerHTML !== html) ol.innerHTML = html;
}

$('standings').addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  renderer.followTeam = li.dataset.team;
  setCamera('team');
});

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
  awardPoints();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const medals = ['🥇', '🥈', '🥉'];
  const rows = list.map((m, i) => `<tr><td>${medals[i] || i + 1 + '.'}</td><td><img class="flag" style="vertical-align:middle" src="${flags[m.team.id]}"> ${m.team.name}</td>
    <td>${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td>
    <td>${m.finished ? '+' + (POINTS[i] || 0) : '0'} b.</td></tr>`).join('');
  $('results').innerHTML = `<div class="box"><h2>🏁 Vítěz: ${list[0].team.name}</h2>
    <div class="podium">${esc(race.map.name)} · seed ${esc(race.seed)}</div>
    <table>${rows}</table>
    <div class="buttons"><button class="primary" id="nextRace">▶ Další závod</button><button id="replayRace">↻ Stejný seed znovu</button><button id="closeResults">Zavřít</button></div></div>`;
  $('results').classList.remove('hidden');
  $('nextRace').onclick = () => { $('seedInput').value = ''; startRace(); };
  $('replayRace').onclick = () => startRace({ seed: race.seed });
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// ---------------------------------------------------------------- smyčka
let last = performance.now();
function frame(now) {
  const realDt = Math.min((now - last) / 1000, 0.1);
  last = now;

  if (race) {
    if (countdown > 0) {
      countdown -= realDt;
      const n = Math.ceil(countdown);
      $('countdown').classList.remove('hidden');
      $('countdown').textContent = countdown > 0.0 ? (n > 0 ? n : 'START!') : 'START!';
      if (countdown <= 0) {
        race.start();
        setTimeout(() => $('countdown').classList.add('hidden'), 600);
      }
    } else if (race.state === 'running') {
      acc += realDt * 1000 * speed;
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
    }
    if (race.state === 'finished' && !resultsShown) {
      resultsShown = true;
      setTimeout(showResults, 1200);
    }
    $('timer').textContent = fmtTime(race.time);
    renderStandings();
  }
  renderer.draw(realDt);
  requestAnimationFrame(frame);
}

renderChamp();
requestAnimationFrame(frame);
if (params.get('seed') || params.get('autostart') || sharedId) startRace();

// pro ladění v konzoli
window.marble = { get race() { return race; }, startRace, renderer };
