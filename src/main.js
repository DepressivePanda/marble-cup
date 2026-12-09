// Hlavní smyčka a UI.
import { TEAMS, flagDataUrl } from './teams.js';
import { MAPS, resolveSequence } from './maps.js';
import { Race, STEP_MS } from './race.js';
import { ruleText } from './track.js';
import { Renderer } from './render.js';
import { randomSeed, makeRng } from './rng.js';
import { pickTheme } from './themes.js';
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
// Každý závod začíná kvalifikací: kuličky jedou po jedné krátký okruh (první etapa trati).
// Podle časů se seřadí startovní rošt, pak hlavní závod se startovními světly.
function startRace(opts = {}) {
  const map = live ? { id: 'live', name: live.title, desc: `📍 ${live.venue} · živý přenos ze Světa kuliček`, sequence: live.seq, flow: false }
    : allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = live ? live.seed : opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  const seq = resolveSequence(map, makeRng(seed));
  const theme = pickTheme(live ? live.theme : $('themeSelect').value || map.theme, seed);
  const qi = seq.indexOf('queue');
  const qseq = (qi > 0 ? seq.slice(0, qi) : seq).slice(0, 4);
  Q = { map, seed, seq: qseq, trackSeed: seed + ':kval', order: makeRng(seed + ':poradi').shuffle(RACERS), idx: 0, times: new Map(), next: null, skipping: false, theme };
  $('seedLabel').textContent = `${theme.icon} ${map.name} · seed: ${seed}`;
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
  startQualRun();
}

function startQualRun() {
  const team = Q.order[Q.idx];
  race = new Race({ map: Q.map, seed: `${Q.seed}:q:${team.id}`, teams: [team], qual: true, sequence: Q.seq, trackSeed: Q.trackSeed, theme: Q.theme });
  race.start();
  resultsShown = false; acc = 0;
  if (!Q.skipping) {
    renderer.setRace(race);
    if (renderer.mode === 'free' || renderer.mode === 'team') setCamera('auto');
    if (Q.idx === 0) $('mapInfo').innerHTML = `<b>Kvalifikace</b><br>Každá kulička jede sama krátký okruh: ${Q.seq.map((k) => esc(typeof k === 'string' ? k : k.type)).length} úseky z první etapy. Podle času se seřadí startovní rošt.`;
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
  Q.skipping = true;
  // mezi jízdami: poslední jízda už je zapsaná → rovnou další
  if (Q.next) { Q.next = null; startQualRun(); }
  updateQualBar();
}

function gridOrder() {
  return Q.order.slice().sort((a, b) => {
    const ta = Q.times.get(a.id), tb = Q.times.get(b.id);
    return (ta ?? 1e9) - (tb ?? 1e9);
  });
}

function finishQual() {
  phase = 'grid';
  Q.skipping = false;
  qualBar.classList.add('hidden');
  const list = gridOrder();
  const best = Q.times.get(list[0].id);
  const rows = list.map((t, i) => {
    const v = Q.times.get(t.id);
    return `<tr><td>${i + 1}.</td><td><img class="flag" style="vertical-align:middle" src="${flags[t.id]}"> ${esc(t.name)}</td><td>${v === null ? 'bez času' : i === 0 ? fmtTime(v) : '+' + (v - best).toFixed(2) + ' s'}</td></tr>`;
  }).join('');
  $('results').innerHTML = `<div class="box"><h2>🚦 Startovní rošt</h2>
    <div class="podium">Kvalifikace · pole position: <b>${esc(list[0].name)}</b></div>
    <table>${rows}</table>
    <div class="buttons"><button class="primary" id="goRace">🏁 Na start!</button></div></div>`;
  $('results').classList.remove('hidden');
  $('goRace').onclick = startMain;
  say(`🅿 Pole position: ${'<b>' + esc(list[0].name) + '</b>'}.`, 'big');
}

function startMain() {
  $('results').classList.add('hidden');
  const grid = gridOrder().map((t) => t.id);
  race = new Race({ map: Q.map, seed: Q.seed, teams: RACERS, grid, theme: Q.theme });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  race.start();
  phase = 'race';
  $('mapInfo').innerHTML = `<b>${esc(Q.map.name)}</b><br>${Q.theme.icon} ${esc(Q.theme.name)}<br>${esc(Q.map.desc || '')}<br><br>Úseků: ${race.sequence.filter((s) => s !== 'queue').length}<br>Etap: ${race.track.pens.length + 1}`;
  buildStandings(race.marbles.map((m) => m.team));
  resultsShown = false;
  acc = 0;
}

// lišta kvalifikace nad tratí
const qualBar = document.createElement('div');
qualBar.id = 'qualBar'; qualBar.className = 'hidden';
$('stage').appendChild(qualBar);
function updateQualBar() {
  if (!Q) return;
  const t = Q.order[Q.idx];
  qualBar.innerHTML = Q.skipping
    ? `⏱ Kvalifikace se dojíždí… ${Q.idx}/${Q.order.length}`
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
    el.className = 'row';
    el.dataset.team = team.id;
    el.innerHTML = `<span class="pos"></span><img class="flag" src="${flags[team.id]}"><span class="name">${team.name}</span><span class="delta"></span><span class="info"></span>`;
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
    if (race.qual && !['secret', 'trap', 'trapOut'].includes(e.type)) continue;
    switch (e.type) {
      case 'lights':
        say('🚦 Kuličky na roštu, rozsvěcují se světla…');
        break;
      case 'start':
        say('🟢 Světla zhasla – závod odstartoval!', 'big');
        break;
      case 'jump':
        say(`🚨 Předčasný start! ${nm(e.marble)} vyrazila ${e.early.toFixed(2)} s před zhasnutím – trest 3 s.`, 'hot');
        banner(`🚨 PŘEDČASNÝ START!<small>${esc(e.marble.team.name)} · trest 3 s</small>`, 'hot', 2400);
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
  const rows = list.map((m, i) => `<tr><td>${medals[i] || i + 1 + '.'}</td><td><img class="flag" style="vertical-align:middle" src="${flags[m.team.id]}"> ${m.team.name}</td>
    <td class="muted">z ${m.slot + 1}.${m.jumped ? ' 🚨' : ''}</td><td class="muted">🎯 ${m.score.toLocaleString('cs')}</td>
    <td>${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td>
    <td>${m.finished ? '+' + (POINTS[i] || 0) : '0'} b.</td></tr>`).join('');
  const star = list.slice().sort((a, b) => b.score - a.score)[0];
  $('results').innerHTML = `<div class="box"><h2>🏁 Vítěz: ${list[0].team.name}</h2>
    <div class="podium">${esc(race.map.name)} · seed ${esc(race.seed)}${star && star.score ? `<br>🎯 Cena za styl (nejvíc pinballových bodů): <b>${esc(star.team.name)}</b> – ${star.score.toLocaleString('cs')} b.` : ''}</div>
    <table>${rows}</table>
    <div class="buttons"><button class="primary" id="nextRace">▶ Další závod</button><button id="replayRace">↻ Stejný seed znovu</button><button id="closeResults">Zavřít</button></div></div>`;
  $('results').classList.remove('hidden');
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
  const realDt = Math.max(0, Math.min((now - last) / 1000, 0.1));
  last = now;

  if (race && phase === 'qual' && Q.skipping) {
    // přeskočená kvalifikace: dojet zbylé jízdy bez vykreslování (po kouscích, ať se UI nezasekne)
    const t0 = performance.now();
    while (phase === 'qual' && performance.now() - t0 < 28) {
      if (race.state === 'finished') qualDone();
      else for (let i = 0; i < 180 && race.state !== 'finished'; i++) race.step();
    }
    updateQualBar();
  } else if (race) {
    if (phase === 'qual' && Q.next && now >= Q.next) { Q.next = null; startQualRun(); }
    if (race.state === 'running') {
      const slow = $('slowmo').checked && !race.qual && race.isDramatic();
      slowTag.classList.toggle('hidden', !slow);
      acc += realDt * 1000 * speed * SIM_RATE * (slow ? SLOWMO_RATE : 1);
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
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
window.marble = { get race() { return race; }, get phase() { return phase; }, get Q() { return Q; }, startRace, startMain, skipQual, renderer, showResults, tick: (ms) => frame(last + ms) };
