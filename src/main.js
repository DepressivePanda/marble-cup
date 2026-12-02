// Hlavní smyčka a UI.
import { TEAMS, flagDataUrl } from './teams.js';
import { MAPS } from './maps.js';
import { Race, STEP_MS } from './race.js';
import { ruleText } from './track.js';
import { Renderer } from './render.js';
import { randomSeed } from './rng.js';
import { loadCustomMaps, importFromHash } from './custom-maps.js';

const $ = (id) => document.getElementById(id);
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const CHAMP_KEY = 'marble-cup-championship';
const SIM_RATE = 0.8;      // závod běží o něco pomaleji než realita
const SLOWMO_RATE = 0.35;  // dramatické zpomalení před cílem

const renderer = new Renderer($('game'), $('minimap'));
let race = null;
let speed = 1;
let countdown = 0;
let acc = 0;
let resultsShown = false;
// Živý závod ze Světa kuliček (world.html) – účastníci a trať přicházejí přes localStorage
const LIVE_KEY = 'marble-live-race', LIVE_RESULT_KEY = 'marble-live-result';
const live = new URLSearchParams(location.search).get('live') ? (() => { try { return JSON.parse(localStorage.getItem(LIVE_KEY)); } catch { return null; } })() : null;
const RACERS = live ? live.racers : TEAMS;
const flags = Object.fromEntries(RACERS.map((t) => [t.id, flagDataUrl(t)]));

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
  const map = live ? { id: 'live', name: live.title, desc: `📍 ${live.venue} · živý přenos ze Světa kuliček`, sequence: live.seq }
    : allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = live ? live.seed : opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  race = new Race({ map, seed, teams: RACERS });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  $('seedLabel').textContent = `${map.name} · seed: ${seed}`;
  $('mapInfo').innerHTML = `<b>${esc(map.name)}</b><br>${esc(map.desc || '')}<br><br>Překážek: ${race.sequence.filter((s) => s !== 'queue').length}<br>Etap: ${race.track.pens.length + 1}`;
  $('intro').classList.add('hidden');
  $('results').classList.add('hidden');
  $('banner').classList.add('hidden');
  $('feed').innerHTML = '';
  lastLeadMsg = -99; lastBanner = -99;
  buildStandings();
  resultsShown = false;
  countdown = 3;
  acc = 0;
  if (!live) {
    const url = new URL(location.href);
    url.searchParams.set('map', map.id); url.searchParams.set('seed', seed);
    history.replaceState(null, '', url);
  }
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

// ---------------------------------------------------------------- živé pořadí
const ROW_H = 50;
let rows = new Map();      // team.id -> { el, rank, flashUntil, deltaUntil, delta }

function buildStandings() {
  const box = $('standings');
  box.innerHTML = '';
  rows = new Map();
  race.marbles.forEach((m) => {
    const el = document.createElement('div');
    el.className = 'row';
    el.dataset.team = m.team.id;
    el.innerHTML = `<span class="pos"></span><img class="flag" src="${flags[m.team.id]}"><span class="name">${m.team.name}</span><span class="delta"></span><span class="info"></span>`;
    box.appendChild(el);
    rows.set(m.team.id, { el, rank: null, flashUntil: 0, deltaUntil: 0, delta: 0 });
  });
  box.style.height = race.marbles.length * ROW_H + 'px';
}

function renderStandings(now) {
  if (!race) return;
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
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

$('standings').addEventListener('click', (e) => {
  const row = e.target.closest('.row');
  if (!row) return;
  renderer.followTeam = row.dataset.team;
  setCamera('team');
});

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
    switch (e.type) {
      case 'start':
        say('🚦 Závod odstartoval!', 'big');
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
        if (e.launch === 'cannon') {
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
        say(`🕳 ${nm(e.marble)} propadla TAJNOU CHODBOU!`, 'hot');
        banner(`🕳 TAJNÁ CHODBA!<small>${esc(e.marble.team.name)} zkracuje trať</small>`, 'gold', 2600);
        break;
      case 'trap':
        say(`🪤 ${nm(e.marble)} uvízla v pasti na ${Math.round(e.hold)} s!`, 'hot');
        banner(`🪤 PAST!<small>${esc(e.marble.team.name)} stojí ${Math.round(e.hold)} s</small>`, 'hot', 2400);
        break;
      case 'trapOut':
        say(`🔓 ${nm(e.marble)} se dostala z pasti.`);
        break;
      case 'finish':
        if (e.rank === 1) {
          if (e.from >= 5) {
            say(`🤯 ZÁZRAK! ${nm(e.marble)} vyhrává z ${e.from}. místa!`, 'big');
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

// výsledek živého závodu → zpět do světa
function showLiveResults() {
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  localStorage.setItem(LIVE_RESULT_KEY, JSON.stringify({
    raceId: live.raceId, day: live.day, order: list.map((m) => m.team.wid), times: list.map((m) => (m.finished ? +m.finishTime.toFixed(2) : null)),
  }));
  const medals = ['🥇', '🥈', '🥉'];
  const rows = list.map((m, i) => `<tr><td>${medals[i] || i + 1 + '.'}</td><td><img class="flag" style="vertical-align:middle" src="${flags[m.team.id]}"> ${esc(m.team.name)}</td>
    <td>${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td><td>+${POINTS[i] || 0} b.</td></tr>`).join('');
  $('results').innerHTML = `<div class="box"><h2>🏁 ${list[0].team.legs ? 'Štafetu vyhrává' : 'Vítězí'}: ${esc(list[0].team.name)}</h2>
    <div class="podium">${esc(live.title)} · 📍 ${esc(live.venue)}</div>
    <table>${rows}</table>
    <div class="buttons"><button class="primary" id="backWorld">🌍 Zapsat výsledek a zpět do světa</button><button id="closeResults">Zavřít</button></div></div>`;
  $('results').classList.remove('hidden');
  $('backWorld').onclick = () => { location.href = 'world.html'; };
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// ---------------------------------------------------------------- smyčka
const slowTag = document.createElement('div');
slowTag.id = 'slowmoTag'; slowTag.className = 'hidden'; slowTag.textContent = '◉ ZPOMALENÍ';
$('stage').appendChild(slowTag);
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
      const slow = $('slowmo').checked && race.isDramatic();
      slowTag.classList.toggle('hidden', !slow);
      acc += realDt * 1000 * speed * SIM_RATE * (slow ? SLOWMO_RATE : 1);
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
    }
    if (race.state === 'finished') slowTag.classList.add('hidden');
    if (race.state === 'finished' && !resultsShown) {
      resultsShown = true;
      setTimeout(showResults, 3500);
    }
    $('timer').textContent = fmtTime(race.time);
    processFeed();
    renderStandings(now);
  }
  renderer.draw(realDt);
  requestAnimationFrame(frame);
}

if (live) {
  document.body.classList.add('live');
  $('intro').querySelector('h1').textContent = live.title;
  $('intro').querySelector('p').innerHTML = `📍 ${esc(live.venue)} · živý přenos ze Světa kuliček<br>Výsledek se zapíše do světa místo simulace.`;
  $('champ').innerHTML = `<tr><td style="text-align:left">${RACERS.map((r) => `<div style="padding:3px 0"><img class="flag" style="width:16px;height:16px;vertical-align:-3px" src="${flags[r.id]}"> ${esc(r.name)} ${r.legs ? `<div class="muted" style="font-size:11px;padding-left:20px">${r.legs.map((l) => esc(l.name)).join(' → ')}</div>` : `<span class="muted">⌀${(r.radius * 2).toFixed(0)} · ${(r.weight * 20).toFixed(1)} g</span>`}</div>`).join('')}<p><a href="world.html" style="color:#ffb627">← zpět do světa bez závodu</a></p></td></tr>`;
  document.querySelector('aside.right h3:nth-of-type(2)').firstChild.textContent = 'Startovka ';
  startRace();
} else renderChamp();
requestAnimationFrame(frame);
if (!live && (params.get('seed') || params.get('autostart') || sharedId)) startRace();

// pro ladění v konzoli
window.marble = { get race() { return race; }, startRace, renderer, showResults };
