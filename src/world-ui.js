// Svět kuliček – uživatelské rozhraní.
import {
  createWorld, loadWorld, saveWorld, deleteWorld, runDay, planDay, alive, getMarble, roster, stableOf, seasonOf, dayInSeason,
  LEAGUES, CAL, toRacer, toRelayRacer, LIVE_KEY, LIVE_RESULT_KEY, WORLD_KEY, lgName, SEXES,
} from './world.js';
import {
  NATIONS, NATION_IDS, ATTRS, TRAITS, current, ovr, potOvr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS, g, traitName,
} from './people.js';
import { makeMarbleTexture, flagDataUrl } from './teams.js';
import { SEGMENTS } from './track.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let w = null;
let tab = 'home';
let auto = null;
let dirty = false;
const pic = new Map();
const flagPic = Object.fromEntries(NATION_IDS.map((n) => [n, flagDataUrl({ id: n })]));
const STATUS_M = { baby: 'mimino', kid: 'žák', dorost: 'dorostenec', pro: 'profík', amateur: 'amatér', retired: 'v důchodu', dead: 'zesnulý' };
const STATUS_F = { baby: 'mimino', kid: 'žákyně', dorost: 'dorostenka', pro: 'profesionálka', amateur: 'amatérka', retired: 'v důchodu', dead: 'zesnulá' };
const STATUS = { baby: 'mimina', kid: 'žáci', dorost: 'dorost', pro: 'profíci', amateur: 'amatéři', retired: 'v důchodu', dead: 'zesnulí' };
const stat = (m, k) => (m.sex === 'm' ? STATUS_M : STATUS_F)[k ?? (m.died != null ? 'dead' : m.status)];
const sexIcon = (m) => (m.sex === 'm' ? '<span class="sx m">♂</span>' : '<span class="sx f">♀</span>');
const COMP = { league: 'Liga', kid: 'Žáci', dorost: 'Dorost', amateur: 'Amatéři', cup: 'Zlatý pohár', ms: 'MS národů', relay: 'Štafeta' };
const SXN = { m: '♂ Muži', f: '♀ Ženy' };

function marblePic(m, size = 44) {
  const key = m.id + ':' + size;
  if (!pic.has(key)) pic.set(key, makeMarbleTexture({ id: 'M' + m.id, look: m.look }, size).toDataURL());
  return pic.get(key);
}
const mlink = (m, txt) => `<a class="ml${m.egg ? ' egg' : ''}" data-m="${m.id}"><img class="mp" src="${marblePic(m)}">${esc(txt ?? shortName(m))}</a>`;
const flag = (nat) => `<img class="fl" src="${flagPic[nat]}" title="${NATIONS[nat].name}">`;
const stLink = (st) => (st ? `<a class="sl" data-s="${st.id}" style="--h:${st.hue}">${esc(st.name)}</a>` : '<span class="muted">—</span>');
const dateStr = (day) => `S${seasonOf(day)} · den ${dayInSeason(day)}`;
const ageStr = (m) => { const a = ageOf(m, w.day); return `${a.toFixed(1)} r. <span class="muted">(≈${humanAge(a)} let)</span>`; };
const richText = (t) => esc(t).replace(/\[\[(\d+)\|([^\]]+)\]\]/g, (_, id, name) => { const m = getMarble(w, +id); return m ? mlink(m, name) : name; });

// ---------------------------------------------------------------- start
async function boot() {
  $('content').innerHTML = '<p class="muted">Načítám databázi světa…</p>';
  w = await loadWorld();
  if (!w) { showWelcome(); return; }
  // výsledek závodu puštěného naživo
  try {
    const res = JSON.parse(localStorage.getItem(LIVE_RESULT_KEY) || 'null');
    if (res && w.today && res.day === w.day && w.today.races.some((r) => r.id === res.raceId)) {
      w.live = w.live || {};
      w.live[res.raceId] = { order: res.order.filter((id) => typeof id === 'string' || w.marbles[id]), times: res.times };
      saveWorld(w);
      tab = 'today';
    }
    localStorage.removeItem(LIVE_RESULT_KEY);
  } catch { /* nic */ }
  render();
}

function showWelcome() {
  $('content').innerHTML = `<div class="welcome">
    <h1>🌍 Svět kuliček</h1>
    <p>Kuličky se tu rodí, vyrůstají, závodí od žáků přes dorost až po profi ligy, stárnou a umírají.<br>
    Každá má jiný vzhled, velikost, váhu, povahu a vlastnosti. Kulička žije zhruba desetinu lidského života (~8 let),
    jeden její rok má 3 sezóny po 100 dnech.</p>
    <p>Na pozadí se simulují stovky závodů – <b>Extraliga, 1. a 2. liga</b> mužů i žen, <b>Zlatý pohár</b>, <b>Mistrovství světa národů</b>
    a <b>smíšená štafeta</b>, žákovské a dorostenecké okruhy. Ženy mají vlastní soutěže, společně se jezdí jen štafeta národů.
    Každou sezónu je <b>draft</b>. Kterýkoli závod si můžeš pustit <b>naživo ve fyzice</b>.</p>
    <label>Seed světa <input id="worldSeed" placeholder="náhodný" size="16"></label>
    <label>Historie před startem <select id="preYears"><option value="0">žádná</option><option value="5">5 let</option><option value="15">15 let</option><option value="30" selected>30 let</option><option value="50">50 let</option><option value="100">100 let</option></select></label>
    <button class="primary big" id="createBtn">🌱 Stvořit svět</button>
    <div id="progress" class="muted"></div></div>`;
  $('createBtn').onclick = async () => {
    const seed = $('worldSeed').value.trim() || undefined;
    w = createWorld(seed);
    const years = +$('preYears').value;
    if (years) {
      $('createBtn').disabled = true;
      const target = years * YEAR_DAYS, t0 = performance.now();
      while (w.day < target) {
        const until = performance.now() + 120;
        while (w.day < target && performance.now() < until) runDay(w);
        const done = w.day / target, el = (performance.now() - t0) / 1000;
        $('progress').innerHTML = `Plyne čas… rok <b>${Math.floor(w.day / YEAR_DAYS) + 1}</b> z ${years} · ${dateStr(w.day)} · ${Math.round(done * 100)} %<br>žije ${alive(w).length} kuliček, v archivu ${w.dead.length} · zbývá asi ${Math.round(el / done - el)} s`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    $('progress').textContent = 'Ukládám databázi…';
    await saveWorld(w);
    render();
  };
}

// ---------------------------------------------------------------- simulace
function step(n = 1) {
  for (let i = 0; i < n; i++) {
    const live = w.live || {};
    runDay(w, live);
    w.live = null;
  }
  dirty = true;
  render();
}
function untilSeasonEnd() { step(SEASON_DAYS - dayInSeason(w.day) + 1); }
function toggleAuto() {
  if (auto) { clearInterval(auto); auto = null; }
  else auto = setInterval(() => step(1), +$('autoSpeed').value);
  $('autoBtn').classList.toggle('active', !!auto);
}
setInterval(() => { if (dirty && w) { dirty = false; saveWorld(w); } }, 8000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && w && dirty) { dirty = false; saveWorld(w); } });

// ---------------------------------------------------------------- hlavní render
function render() {
  if (!w) return;
  $('date').innerHTML = `Sezóna <b>${seasonOf(w.day)}</b> · den <b>${dayInSeason(w.day)}</b>/${SEASON_DAYS} <span class="muted">· rok ${Math.floor(w.day / YEAR_DAYS) + 1}</span>`;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const fn = { home, today, leagues, marbles, stables, history, records }[tab] || home;
  const sc = $('content').scrollTop;
  $('content').innerHTML = fn();
  if (tab === 'marbles') bindMarbleFilters();
  $('content').scrollTop = sc;
}

// ---------------------------------------------------------------- přehled
function home() {
  const s = seasonOf(w.day), d = dayInSeason(w.day);
  const prosOf = (sx) => alive(w).filter((m) => m.status === 'pro' && m.sex === sx).sort((a, b) => ovr(b, w.day) - ovr(a, w.day)).slice(0, 6);
  const youth = alive(w).filter((m) => m.status === 'kid' || m.status === 'dorost')
    .map((m) => ({ m, J: w.cur.junior[m.status][m.id] })).filter((x) => x.J)
    .sort((a, b) => b.J.w - a.J.w || b.J.pts - a.J.pts).slice(0, 8);
  const lg0 = (sx) => w.stables.filter((st) => st.league === 0 && st.sex === sx).sort((a, b) => w.cur.league[b.id].pts - w.cur.league[a.id].pts);
  const next = [];
  for (let k = d; k <= SEASON_DAYS && next.length < 6; k++) {
    const items = [];
    if (CAL.league(k)) items.push('ligy');
    if (CAL.junior(k)) items.push('mládež');
    if (CAL.cup[k]) items.push(`🥇 Zlatý pohár – ${CAL.cup[k]}`);
    if (CAL.ms[k]) items.push(`🌍 MS – ${CAL.ms[k]}`);
    if (k === CAL.relay) items.push('🏃 smíšená štafeta národů');
    if (k === 1) items.push('✍ draft');
    if (k === SEASON_DAYS) items.push('🏁 konec sezóny');
    if (items.length) next.push(`<li><b>den ${k}</b> ${items.join(', ')}</li>`);
  }
  const counts = {};
  for (const m of alive(w)) counts[m.status] = (counts[m.status] || 0) + 1;
  return `<div class="grid2">
    <section><h2>📰 Zprávy</h2><ul class="news">${w.news.slice(0, 60).map((n) => `<li class="${n.k}"><span class="d">${dateStr(n.d)}</span>${richText(n.t)}</li>`).join('')}</ul></section>
    <section>
      <h2>📅 Program</h2><ul class="cal">${next.join('')}</ul>
      <div class="grid2 tight"><div><h2>🏆 Extraliga</h2>${leagueTable(lg0('m'), 0, 8)}</div><div><h2>🏆 Extraliga žen</h2>${leagueTable(lg0('f'), 0, 8)}</div></div>
      <h2>⭐ Nejlepší profíci</h2>${marbleTable(prosOf('m'), ['ovr', 'stable', 'age', 'wins'])}
      <h2>⭐ Nejlepší profesionálky</h2>${marbleTable(prosOf('f'), ['ovr', 'stable', 'age', 'wins'])}
      <h2>🌟 Mládež – kdo vyhrává</h2>${youth.length ? `<table class="t">${youth.map((x) => `<tr><td>${mlink(x.m)}</td><td>${stat(x.m)}</td><td>${ageStr(x.m)}</td><td class="n">${x.J.w}× 🥇 / ${x.J.races}</td></tr>`).join('')}</table>` : '<p class="muted">Zatím nikdo.</p>'}
      <p class="muted">Ve světě žije ${alive(w).length} kuliček: ${counts.pro || 0} profíků, ${(counts.kid || 0) + (counts.dorost || 0)} v mládeži, ${counts.amateur || 0} amatérek, ${counts.baby || 0} miminek, ${counts.retired || 0} v důchodu.</p>
    </section></div>`;
}

function leagueTable(list, l, limit = 99) {
  return `<table class="t"><tr><th></th><th>Stáj</th><th class="n">🥇</th><th class="n">Body</th></tr>${list.slice(0, limit).map((st, i) => {
    const L = w.cur.league[st.id];
    const cls = l < 2 && i >= list.length - 2 ? 'down' : l > 0 && i < 2 ? 'up' : '';
    return `<tr class="${cls}"><td>${i + 1}.</td><td>${flag(st.nat)} ${stLink(st)}</td><td class="n">${L.w}</td><td class="n"><b>${L.pts}</b></td></tr>`;
  }).join('')}</table>`;
}

function marbleTable(list, cols) {
  const H = { ovr: 'OVR', stable: 'Stáj', age: 'Věk', wins: 'Výhry', nat: '', status: 'Status', titles: 'Tituly', races: 'Závody', pts: 'Body' };
  return `<table class="t"><tr><th>Kulička</th>${cols.map((c) => `<th class="${c === 'stable' || c === 'age' || c === 'status' ? '' : 'n'}">${H[c]}</th>`).join('')}</tr>${list.map((m) => `<tr><td>${flag(m.nat)} ${sexIcon(m)} ${mlink(m)}</td>${cols.map((c) => {
    switch (c) {
      case 'ovr': return `<td class="n"><b>${m.died === null ? ovr(m, w.day) : m.peak || '–'}</b></td>`;
      case 'stable': return `<td>${stLink(stableOf(w, m.stable))}</td>`;
      case 'age': return `<td>${ageStr(m)}</td>`;
      case 'wins': return `<td class="n">${m.career.wins}</td>`;
      case 'races': return `<td class="n">${m.career.races}</td>`;
      case 'titles': return `<td class="n">${m.titles.length}</td>`;
      case 'status': return `<td>${stat(m)}</td>`;
      default: return '<td></td>';
    }
  }).join('')}</tr>`).join('')}</table>`;
}

// ---------------------------------------------------------------- dnešní závody
function today() {
  const plan = planDay(w);
  const order = { relay: 0, ms: 1, cup: 2, league: 3, dorost: 4, kid: 5, amateur: 6 };
  const races = plan.races.slice().sort((a, b) => order[a.comp] - order[b.comp] || (a.sx === 'f') - (b.sx === 'f') || (a.lg ?? 0) - (b.lg ?? 0));
  const live = w.live || {};
  const card = (r) => {
    const ents = r.entrants.map((id) => w.marbles[id]).filter(Boolean);
    const done = live[r.id];
    const team = (m) => (r.teamOf ? (r.comp === 'ms' ? flag(r.teamOf[m.id]) : stLink(stableOf(w, r.teamOf[m.id]))) : '');
    return `<div class="race ${r.comp}"><div class="rh"><b>${esc(r.title)}</b><span class="muted">📍 ${esc(r.track.venue)}</span></div>
      <div class="obs">${r.track.seq.map((it) => { const k = typeof it === 'string' ? it : it.type; const extra = k === 'sieve' ? ` ⌀<${(it.thr * 2).toFixed(0)}` : k === 'scale' ? ` ≥${Math.round(it.thr * 20)} g${it.trap ? ' past' : ''}` : ''; return `<span class="ob ${k}">${SEGMENTS[k]?.name || k}${extra}</span>`; }).join('')}</div>
      ${done ? `<div class="done">✅ Odjeto naživo – vítěz: ${r.comp === 'relay' ? flag(done.order[0]) + ' ' + NATIONS[done.order[0]].name : mlink(w.marbles[done.order[0]] || ents[0])}</div>` : ''}
      ${r.comp === 'relay' ? `<table class="t small">${r.teams.map((t) => `<tr><td>${flag(t.nat)} <b>${t.nat}</b></td><td>${t.legs.map((id) => w.marbles[id]).filter(Boolean).map((m) => `${sexIcon(m)} ${mlink(m)}`).join(' → ')}</td></tr>`).join('')}</table>`
        : `<table class="t small">${ents.map((m) => { const c = current(m, w.day); return `<tr><td>${flag(m.nat)} ${mlink(m)}</td><td>${team(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="muted">⌀${(c.phys.r * 2).toFixed(0)} · ${(c.phys.w * 20).toFixed(1)} g</td></tr>`; }).join('')}</table>`}
      ${done ? '' : `<button class="primary" data-live="${r.id}">👁 Sledovat naživo</button>`}</div>`;
  };
  const big = races.filter((r) => ['relay', 'ms', 'cup', 'league'].includes(r.comp));
  const small = races.filter((r) => !['relay', 'ms', 'cup', 'league'].includes(r.comp));
  const recent = w.races.slice(0, 40);
  return `<h2>🏁 Dnes – ${dateStr(w.day)}</h2>
    ${races.length ? '' : '<p class="muted">Dnes se nezávodí. Klikni na ▶ Další den.</p>'}
    <div class="races">${big.map(card).join('')}</div>
    ${small.length ? `<details><summary>Mládež a amatéři – ${small.length} rozjížděk</summary><div class="races">${small.map(card).join('')}</div></details>` : ''}
    <h2>🗒 Poslední výsledky</h2>
    <table class="t">${recent.map((r) => {
      if (r.comp === 'relay') return `<tr><td class="muted">${dateStr(r.d)}</td><td>${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${flag(r.res[0])} ${NATIONS[r.res[0]].name}</td><td class="muted">${r.res.slice(1, 3).map((n) => NATIONS[n].name).join(', ')}</td></tr>`;
      const win = getMarble(w, r.res[0]);
      return `<tr><td class="muted">${dateStr(r.d)}</td><td>${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${win ? mlink(win) : '?'}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`;
    }).join('')}</table>`;
}

async function goLive(raceId) {
  const r = planDay(w).races.find((q) => q.id === raceId);
  if (!r) return;
  await saveWorld(w);
  localStorage.setItem(LIVE_KEY, JSON.stringify({
    raceId: r.id, day: w.day, title: r.title, venue: r.track.venue, seq: r.track.seq, seed: r.track.seed,
    racers: r.comp === 'relay' ? r.teams.map((t) => toRelayRacer(w, t)) : r.entrants.map((id) => toRacer(w, w.marbles[id])),
  }));
  location.href = 'index.html?live=1';
}

// ---------------------------------------------------------------- ligy
let lgView = 0, lgSex = 'm';
function leagues() {
  const tabs = SEXES.map((sx) => `<button data-lsx="${sx}" class="sxb ${lgSex === sx ? 'active' : ''}">${SXN[sx]}</button>`).join('') + '<span class="sep"></span>' +
    LEAGUES.map((n, l) => `<button data-lg="${l}" class="${lgView === l ? 'active' : ''}">${n}</button>`).join('') +
    ['kid', 'dorost', 'amateur'].map((c) => `<button data-lg="${c}" class="${lgView === c ? 'active' : ''}">${COMP[c]}</button>`).join('') +
    `<button data-lg="cup" class="${lgView === 'cup' ? 'active' : ''}">🥇 Pohár & MS</button>`;
  let body = '';
  if (typeof lgView === 'number') {
    const l = lgView;
    const list = w.stables.filter((st) => st.league === l && st.sex === lgSex).sort((a, b) => w.cur.league[b.id].pts - w.cur.league[a.id].pts || w.cur.league[b.id].w - w.cur.league[a.id].w);
    const drv = Object.entries(w.cur.drivers).filter(([, D]) => D.lg === l && D.sx === lgSex).map(([id, D]) => ({ m: w.marbles[id], ...D })).filter((x) => x.m).sort((a, b) => b.pts - a.pts).slice(0, 25);
    body = `<div class="grid2"><section><h2>${lgName(l, lgSex)} – tabulka stájí</h2>${leagueTable(list, l)}<p class="muted">Zeleně postup, červeně sestup (2 stáje). Každé kolo pošle každá stáj 2 kuličky do 2 závodů.</p></section>
      <section><h2>${lgSex === 'f' ? 'Pořadí jezdkyň' : 'Pořadí jezdců'}</h2><table class="t"><tr><th></th><th>Kulička</th><th>Stáj</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${drv.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${stLink(stableOf(w, x.m.stable))}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table></section></div>`;
  } else if (lgView === 'cup') {
    const cup = w.cur.cups[lgSex], ms = w.cur.ms[lgSex], relay = w.cur.ms.relayOrder;
    const msRows = Object.entries(ms.pts).sort((a, b) => b[1] - a[1]);
    body = `<div class="grid2"><section><h2>🥇 Zlatý pohár${lgSex === 'f' ? ' žen' : ''}</h2>
      ${cup.winner ? `<p>${lgSex === 'f' ? 'Vítězka' : 'Vítěz'}: ${mlink(w.marbles[cup.winner] || getMarble(w, cup.winner))}</p>` : cup.alive ? `<p>Ve hře zůstává ${cup.alive.length} kuliček (po kole: ${CAL.cup[cup.round] || '–'}).</p><div class="chips">${cup.alive.map((id) => w.marbles[id]).filter(Boolean).map((m) => mlink(m)).join('')}</div>` : `<p class="muted">Kvalifikace je 30. den sezóny: 56 nejlepších ${lgSex === 'f' ? 'profesionálek' : 'profíků'} + 8 nejlepších z dorostu.</p>`}
      <h2>🏃 Smíšená štafeta národů</h2>${relay ? `<table class="t">${relay.map((n, i) => `<tr><td>${i + 1}.</td><td>${flag(n)} ${NATIONS[n].name}</td></tr>`).join('')}</table>` : `<p class="muted">Den ${CAL.relay}: za každý národ 2 muži a 2 ženy, předávka ve frontách.</p>`}
      </section><section><h2>🌍 MS národů ${lgSex === 'f' ? 'žen' : 'mužů'}</h2><table class="t">${msRows.map(([n, p], i) => `<tr><td>${i + 1}.</td><td>${flag(n)} ${NATIONS[n].name}</td><td class="n"><b>${p}</b></td></tr>`).join('')}</table>
      ${ms.champion ? `<p>Mistr světa: ${flag(ms.champion)} <b>${NATIONS[ms.champion].name}</b>, finále ${lgSex === 'f' ? 'vyhrála' : 'vyhrál'} ${mlink(getMarble(w, ms.final))}</p>` : '<p class="muted">Dny 80, 84 a 88 skupiny, den 92 finále (dvojnásobné body).</p>'}</section></div>`;
  } else {
    const J = w.cur.junior[lgView];
    const rows = Object.entries(J).map(([id, x]) => ({ m: w.marbles[id], ...x })).filter((x) => x.m && (lgView === 'kid' || x.m.sex === lgSex)).sort((a, b) => b.pts - a.pts).slice(0, 40);
    const title = lgView === 'kid' ? 'Žáci (společně)' : lgView === 'dorost' ? (lgSex === 'f' ? 'Dorostenky' : 'Dorostenci') : lgSex === 'f' ? 'Amatérky' : 'Amatéři';
    body = `<h2>${title} – průběžné pořadí</h2><table class="t"><tr><th></th><th>Kulička</th><th>Věk</th><th class="n">OVR</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${rows.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${ageStr(x.m)}</td><td class="n">${ovr(x.m, w.day)}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table>`;
  }
  return `<div class="subtabs">${tabs}</div>${body}`;
}

// ---------------------------------------------------------------- kuličky
let mf = { q: '', status: 'pro', nat: '', sex: '', sort: 'ovr', page: 0 };
function marbles() {
  let list = mf.status === 'dead' ? w.dead.slice() : alive(w);
  if (mf.status && mf.status !== 'dead' && mf.status !== 'all') list = list.filter((m) => m.status === mf.status);
  if (mf.nat) list = list.filter((m) => m.nat === mf.nat);
  if (mf.sex) list = list.filter((m) => m.sex === mf.sex);
  if (mf.q) { const q = mf.q.toLowerCase(); list = list.filter((m) => fullName(m).toLowerCase().includes(q)); }
  const key = {
    ovr: (m) => (m.died === null ? ovr(m, w.day) : m.peak || 0), wins: (m) => m.career.wins + m.junior.wins / 100, titles: (m) => m.titles.length,
    age: (m) => -m.born, young: (m) => m.born, races: (m) => m.career.races, pot: (m) => (m.pot ? potOvr(m) : 0),
  }[mf.sort];
  list.sort((a, b) => key(b) - key(a));
  const per = 60, pages = Math.ceil(list.length / per);
  mf.page = Math.min(mf.page, Math.max(0, pages - 1));
  const slice = list.slice(mf.page * per, mf.page * per + per);
  const opt = (v, t, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`;
  return `<div class="filters">
    <input id="fq" placeholder="hledat jméno…" value="${esc(mf.q)}">
    <select id="fs">${opt('all', 'všechny žijící', mf.status)}${Object.entries(STATUS).filter(([k]) => k !== 'dead').map(([k, v]) => opt(k, v, mf.status)).join('')}${opt('dead', 'zesnulé', mf.status)}</select>
    <select id="fx">${opt('', 'muži i ženy', mf.sex)}${opt('m', '♂ muži', mf.sex)}${opt('f', '♀ ženy', mf.sex)}</select>
    <select id="fn">${opt('', 'všechny země', mf.nat)}${NATION_IDS.map((n) => opt(n, NATIONS[n].name, mf.nat)).join('')}</select>
    <select id="fo">${opt('ovr', 'řadit: hodnocení', mf.sort)}${opt('wins', 'řadit: výhry', mf.sort)}${opt('titles', 'řadit: tituly', mf.sort)}${opt('races', 'řadit: závody', mf.sort)}${opt('pot', 'řadit: potenciál', mf.sort)}${opt('young', 'řadit: nejmladší', mf.sort)}${opt('age', 'řadit: nejstarší', mf.sort)}</select>
    <span class="muted">${list.length} kuliček</span>
    ${pages > 1 ? `<span class="pager"><button data-pg="-1">‹</button> ${mf.page + 1}/${pages} <button data-pg="1">›</button></span>` : ''}
  </div>${marbleTable(slice, ['status', 'age', 'stable', 'ovr', 'races', 'wins', 'titles'])}`;
}
function bindMarbleFilters() {
  const upd = () => { mf = { ...mf, q: $('fq').value, status: $('fs').value, nat: $('fn').value, sex: $('fx').value, sort: $('fo').value, page: 0 }; render(); $('fq').focus(); $('fq').setSelectionRange(9e9, 9e9); };
  $('fq').oninput = upd; $('fs').onchange = upd; $('fx').onchange = upd; $('fn').onchange = upd; $('fo').onchange = upd;
}

// ---------------------------------------------------------------- stáje
function stables() {
  return SEXES.flatMap((sx) => [0, 1, 2].map((l) => [sx, l])).map(([sx, l]) => `<h2>${lgName(l, sx)}</h2><div class="cards">${w.stables.filter((st) => st.league === l && st.sex === sx).map((st) => {
    const ro = roster(w, st.id).sort((a, b) => ovr(b, w.day) - ovr(a, w.day));
    return `<div class="card stc" style="--h:${st.hue}"><div class="ch">${flag(st.nat)} ${stLink(st)} <span class="muted">${st.titles.length ? '🏆×' + st.titles.length : ''}</span></div>
      ${ro.map((m) => `<div class="rr">${mlink(m)} <span class="muted">${ovr(m, w.day)}</span></div>`).join('')}</div>`;
  }).join('')}</div>`).join('');
}
function stableDetail(id) {
  const st = stableOf(w, id);
  const ro = roster(w, id).sort((a, b) => ovr(b, w.day) - ovr(a, w.day));
  const alumni = alive(w).concat(w.dead).filter((m) => m.stable === id && m.status !== 'pro').sort((a, b) => b.career.wins - a.career.wins).slice(0, 12);
  return `<div class="prof"><h2>${flag(st.nat)} ${esc(st.name)}</h2><p class="muted">${lgName(st.league, st.sex)} · ${NATIONS[st.nat].name}</p>
    <h3>Soupiska</h3>${marbleTable(ro, ['age', 'ovr', 'races', 'wins', 'titles'])}
    <h3>Tituly</h3><p>${st.titles.length ? st.titles.map(esc).join(' · ') : '<span class="muted">zatím žádné</span>'}</p>
    <h3>Historie</h3><table class="t small"><tr><th>Sezóna</th><th>Liga</th><th class="n">Místo</th><th class="n">Body</th></tr>${st.hist.slice().reverse().map((h) => `<tr><td>S${h.s}</td><td>${lgName(h.lg, st.sex)}</td><td class="n">${h.pos}.</td><td class="n">${h.pts}</td></tr>`).join('')}</table>
    <h3>Bývalé hvězdy</h3>${marbleTable(alumni, ['status', 'races', 'wins', 'titles'])}</div>`;
}

// ---------------------------------------------------------------- historie a rekordy
function history() {
  if (!w.history.length) return '<p class="muted">Zatím neskončila žádná sezóna.</p>';
  const nm = (id) => { const m = id && getMarble(w, id); return m ? mlink(m) : '–'; };
  const nat = (n) => (n ? flag(n) + ' ' + n : '–');
  return `<h2>📜 Síň historie</h2><table class="t hist"><tr><th>Sezóna</th><th></th><th>🏆 Extraliga</th><th>👑 Kulička roku</th><th>🥇 Zlatý pohár</th><th>🌍 MS národů</th><th>🏃 Štafeta</th><th>🌟 Talent</th></tr>${w.history.slice().reverse().map((h) => {
    const ch = stableOf(w, h.leagues[0][0].id), chF = h.leaguesF?.[0]?.[0] && stableOf(w, h.leaguesF[0][0].id);
    return `<tr><td rowspan="2"><b>S${h.s}</b></td><td>♂</td><td>${stLink(ch)}</td><td>${nm(h.awards.mvp)}</td><td>${nm(h.cup)}</td><td>${nat(h.ms)}${h.msFinal ? ' · ' + nm(h.msFinal) : ''}</td><td rowspan="2">${nat(h.relay)}</td><td rowspan="2">${nm(h.awards.talent)}</td></tr>
      <tr class="f"><td>♀</td><td>${stLink(chF)}</td><td>${nm(h.awards.mvpF)}</td><td>${nm(h.cupF)}</td><td>${nat(h.msF)}${h.msFinalF ? ' · ' + nm(h.msFinalF) : ''}</td></tr>`;
  }).join('')}</table>`;
}
// rodiny: příjmení po otci (lastBase + země)
function dynasties(all) {
  const fam = new Map();
  for (const m of all) {
    if (!m.lastBase) continue;
    const k = m.nat + ':' + m.lastBase;
    const f = fam.get(k) || { key: k, base: m.lastBase, nat: m.nat, n: 0, titles: 0, wins: 0, best: null };
    f.n++; f.titles += m.titles.length; f.wins += m.career.wins;
    if (!f.best || m.titles.length > f.best.titles.length || (m.titles.length === f.best.titles.length && m.career.wins > f.best.career.wins)) f.best = m;
    fam.set(k, f);
  }
  const list = [...fam.values()].filter((f) => f.n >= 2 && f.titles).sort((a, b) => b.titles - a.titles || b.wins - a.wins).slice(0, 15);
  return `<h2>👑 Nejslavnější rodiny</h2><table class="t"><tr><th></th><th>Rod</th><th class="n">Členů</th><th class="n">Titulů</th><th class="n">Vítězství</th><th>Největší hvězda</th></tr>${list.map((f, i) => `<tr><td>${i + 1}.</td><td>${flag(f.nat)} <b>${esc(f.base)}</b></td><td class="n">${f.n}</td><td class="n">${f.titles}</td><td class="n">${f.wins}</td><td>${mlink(f.best)} <span class="muted">${f.best.titles.length} titulů</span></td></tr>`).join('')}</table>`;
}

let recSex = '';
function records() {
  const all = alive(w).concat(w.dead).filter((m) => !recSex || m.sex === recSex);
  const pros = all.filter((m) => m.career.races > 0);
  const top = (list, f, n = 10) => list.slice().sort((a, b) => f(b) - f(a)).slice(0, n);
  const box = (title, list, f, fmt = (v) => v) => `<section class="rec"><h3>${title}</h3><ol>${list.map((m) => `<li>${flag(m.nat)} ${mlink(m)} <b>${fmt(f(m))}</b>${m.died !== null ? ' <span class="muted">✝</span>' : ''}</li>`).join('')}</ol></section>`;
  const winners = all.filter((m) => m.firstWin != null);
  const lived = w.dead.filter((m) => m.died != null);
  const tabs = [['', 'Všichni'], ['m', '♂ Muži'], ['f', '♀ Ženy']].map(([k, t]) => `<button data-rsx="${k}" class="${recSex === k ? 'active' : ''}">${t}</button>`).join('');
  return `<h2>📊 Rekordy</h2><div class="subtabs">${tabs}</div><div class="recs">
    ${box('Nejvíc profi vítězství', top(pros, (m) => m.career.wins), (m) => m.career.wins)}
    ${box('Nejvíc titulů', top(all, (m) => m.titles.length), (m) => m.titles.length)}
    ${box('Nejvíc bodů', top(pros, (m) => m.career.points), (m) => m.career.points)}
    ${box('Nejvíc závodů', top(pros, (m) => m.career.races), (m) => m.career.races)}
    ${box('Úspěšnost (min. 30 závodů)', top(pros.filter((m) => m.career.races >= 30), (m) => m.career.wins / m.career.races), (m) => m.career.wins / m.career.races, (v) => Math.round(v * 100) + ' %')}
    ${box('Nejvyšší hodnocení', top(all, (m) => m.peak || 0), (m) => m.peak || 0)}
    ${box('Nejmladší profi vítěz(ka)', top(winners, (m) => -(m.firstWin - m.born)), (m) => (m.firstWin - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
    ${box('Králové mládeže', top(all, (m) => m.junior.wins), (m) => m.junior.wins)}
    ${box('Nejdelší život', top(lived, (m) => m.died - m.born), (m) => (m.died - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
    ${box('Nejvíc potomků', top(all.filter((m) => m.children), (m) => m.children.length), (m) => m.children.length)}
  </div>${dynasties(all)}`;
}

// ---------------------------------------------------------------- profil kuličky
function profile(id) {
  const m = getMarble(w, id);
  if (!m) return '<p>Kulička nenalezena.</p>';
  const deadRec = m.died !== null;
  const c = !deadRec ? current(m, w.day) : null;
  const st = stableOf(w, m.stable);
  const trait = TRAITS.find((t) => t.id === m.trait);
  const tName = traitName(m);
  const bars = c ? ATTRS.map((a) => {
    const v = Math.round(c.attrs[a.id]), p = m.pot ? m.pot[a.id] : v;
    return `<div class="bar"><span>${a.name}</span><div class="bt"><div class="bp" style="width:${p}%"></div><div class="bv" style="width:${v}%"></div></div><b>${v}</b></div>`;
  }).join('') : '';
  const hist = m.ovrHist || [];
  const spark = hist.length > 1 ? (() => {
    const W = 260, H = 60, xs = hist.map((h, i) => (i / (hist.length - 1)) * W), ys = hist.map((h) => H - ((h[1] - 20) / 70) * H);
    return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polyline points="${xs.map((x, i) => `${x},${ys[i]}`).join(' ')}" /></svg><div class="muted">vývoj hodnocení po sezónách (S${hist[0][0]}–S${hist[hist.length - 1][0]})</div>`;
  })() : '';
  const fam = [];
  const L = (id) => { const q = getMarble(w, id); return q ? mlink(q) + (q.titles.length ? ` <span class="muted">(${q.titles.length}🏆)</span>` : '') : '<span class="muted">?</span>'; };
  const par = (m.parents || []).map((id) => getMarble(w, id)).filter(Boolean);
  const grand = par.flatMap((p) => p.parents || []);
  if (grand.length) fam.push('Prarodiče: ' + grand.map(L).join(', '));
  if (m.parents) fam.push('Rodiče: ' + m.parents.map(L).join(' + '));
  const sibs = [...new Set(par.flatMap((p) => p.children || []))].filter((id) => id !== m.id);
  if (sibs.length) fam.push('Sourozenci: ' + sibs.map(L).join(', '));
  if (m.spouse) fam.push(`${g(m, 'Manželka', 'Manžel')}: ` + L(m.spouse));
  if (m.exes?.length) fam.push(`${g(m, 'Zesnulá manželka', 'Zesnulý manžel')}: ` + m.exes.map(L).join(', '));
  if (m.children?.length) fam.push('Děti: ' + m.children.map(L).join(', '));
  const grandkids = (m.children || []).flatMap((id) => getMarble(w, id)?.children || []);
  if (grandkids.length) fam.push('Vnoučata: ' + grandkids.map(L).join(', '));
  const seasons = (m.seasons || []).slice().reverse();
  const fav = SEGMENTS[m.fav]?.name;
  return `<div class="prof">
    <div class="ph"><div class="bigpic"><img src="${marblePic(m, 160)}"><div class="gloss"></div></div>
      <div><h2>${flag(m.nat)} ${esc(fullName(m))}</h2>
      <p>${sexIcon(m)} ${stat(m)} · ${ageStr(m)} · ${NATIONS[m.nat].name}${st ? ' · ' + stLink(st) : ''}</p>
      <p class="muted">${g(m, 'Narozen', 'Narozena')} ${dateStr(m.born < 0 ? 0 : m.born)}${m.born < 0 ? ' (před založením světa)' : ''}${deadRec ? ` · ${g(m, 'zemřel', 'zemřela')} ${dateStr(m.died)}` : ''}${m.draft && m.draft.pick ? ` · draft S${m.draft.s}, ${m.draft.pick}. volba` : ''}</p>
      ${c ? `<p class="phys">⌀ <b>${(c.phys.r * 2).toFixed(1)} mm</b> · váha <b>${(c.phys.w * 20).toFixed(1)} g</b> · pružnost <b>${Math.round(c.phys.b * 100)}</b> · hodnocení <b class="ovr">${ovr(m, w.day)}</b></p>` : ''}
      ${m.egg ? `<p class="eggnote">${m.egg === 'legend' ? '⭐ Slavné sportovní příjmení' : m.egg === 'legendFirst' ? '⭐ Rodiče ' + g(m, 'ho', 'ji') + ' pojmenovali po legendě' : '😄 Jazykový vtípek'} – takové jméno dostávají hlavně velké talenty.</p>` : ''}
      ${trait ? `<p>🧠 <b>${tName}</b> – ${trait.desc}${fav ? ` · ❤ oblíbená překážka: <b>${fav}</b>` : ''}</p>` : ''}
      ${m.titles.length ? `<div class="titles">${m.titles.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      </div></div>
    <div class="grid2"><section>
      ${m.genes?.budget ? `<p class="muted">🧬 Genetický talent: <b>${Math.round(m.genes.budget)}</b> (průměr 66)${m.genes.prodigy ? ' · zázračné dítě' : ''}</p>` : ''}
      ${bars ? `<h3>Vlastnosti <span class="muted">(světlý pruh = odhad skautů, kam to může dotáhnout)</span></h3>${bars}` : ''}
      ${spark}
      <h3>Kariéra</h3><table class="t small"><tr><th></th><th class="n">Závody</th><th class="n">🥇</th><th class="n">Pódia</th><th class="n">Body</th></tr>
        <tr><td>Profi</td><td class="n">${m.career.races}</td><td class="n">${m.career.wins}</td><td class="n">${m.career.podiums}</td><td class="n">${m.career.points}</td></tr>
        <tr><td>Mládež/amatéři</td><td class="n">${m.junior.races}</td><td class="n">${m.junior.wins}</td><td class="n">${m.junior.podiums}</td><td class="n">–</td></tr></table>
      ${fam.length ? `<h3>Rodina</h3><p>${fam.join('<br>')}</p>` : ''}
    </section><section>
      ${seasons.length ? `<h3>Po sezónách</h3><table class="t small"><tr><th>S</th><th>Kategorie</th><th>Stáj</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th><th class="n">Pořadí</th></tr>${seasons.map((r) => `<tr><td>S${r.s}</td><td>${stat(m, r.cat) || r.cat}${r.lg != null && r.cat === 'pro' ? ' · ' + lgName(r.lg, m.sex) : ''}</td><td>${r.cat === 'pro' ? stLink(stableOf(w, r.st)) : ''}</td><td class="n">${r.races}</td><td class="n">${r.w}</td><td class="n">${r.pts}</td><td class="n">${r.rank ? r.rank + '.' : ''}</td></tr>`).join('')}</table>` : ''}
      ${m.events?.length ? `<h3>Životní příběh</h3><ul class="life">${m.events.slice().reverse().map(([d, t]) => `<li><span class="d">${dateStr(Math.max(0, d))}</span>${richText(t)}</li>`).join('')}</ul>` : ''}
    </section></div></div>`;
}

function openModal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hidden'); $('modalBody').scrollTop = 0; }

// ---------------------------------------------------------------- události
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-m]');
  if (a) { e.preventDefault(); openModal(profile(+a.dataset.m)); return; }
  const s = e.target.closest('[data-s]');
  if (s) { e.preventDefault(); openModal(stableDetail(s.dataset.s)); return; }
  const t = e.target.closest('#tabs button');
  if (t) { tab = t.dataset.tab; $('modal').classList.add('hidden'); render(); return; }
  const lsx = e.target.closest('[data-lsx]');
  if (lsx) { lgSex = lsx.dataset.lsx; render(); return; }
  const rsx = e.target.closest('[data-rsx]');
  if (rsx) { recSex = rsx.dataset.rsx; render(); return; }
  const lg = e.target.closest('[data-lg]');
  if (lg) { lgView = /^\d$/.test(lg.dataset.lg) ? +lg.dataset.lg : lg.dataset.lg; render(); return; }
  const lv = e.target.closest('[data-live]');
  if (lv) { goLive(+lv.dataset.live); return; }
  const pg = e.target.closest('[data-pg]');
  if (pg) { mf.page = Math.max(0, mf.page + +pg.dataset.pg); render(); return; }
  if (e.target.id === 'modal' || e.target.id === 'modalClose') $('modal').classList.add('hidden');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('modal').classList.add('hidden'); });
$('dayBtn').onclick = () => step(1);
$('weekBtn').onclick = () => step(7);
$('seasonBtn').onclick = () => untilSeasonEnd();
$('autoBtn').onclick = toggleAuto;
$('autoSpeed').onchange = () => { if (auto) { toggleAuto(); toggleAuto(); } };
$('resetBtn').onclick = () => {
  if (!confirm('Smazat celý svět a začít znovu? Tohle nejde vrátit.')) return;
  if (auto) toggleAuto();
  w = null; dirty = false;
  deleteWorld().then(showWelcome);
};

boot();
window.world = { get w() { return w; }, step };
