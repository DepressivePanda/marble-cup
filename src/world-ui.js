// Svět kuliček – uživatelské rozhraní.
import {
  createWorld, loadWorld, saveWorld, runDay, planDay, alive, getMarble, roster, stableOf, seasonOf, dayInSeason,
  LEAGUES, CAL, toRacer, LIVE_KEY, LIVE_RESULT_KEY, WORLD_KEY,
} from './world.js';
import {
  NATIONS, NATION_IDS, ATTRS, TRAITS, current, ovr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS,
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
const STATUS = { baby: 'mimino', kid: 'žákyně', dorost: 'dorostenka', pro: 'profík', amateur: 'amatérka', retired: 'v důchodu', dead: 'zesnulá' };
const COMP = { league: 'Liga', kid: 'Žáci', dorost: 'Dorost', amateur: 'Amatéři', cup: 'Zlatý pohár', ms: 'MS národů' };

function marblePic(m, size = 44) {
  const key = m.id + ':' + size;
  if (!pic.has(key)) pic.set(key, makeMarbleTexture({ id: 'M' + m.id, look: m.look }, size).toDataURL());
  return pic.get(key);
}
const mlink = (m, txt) => `<a class="ml" data-m="${m.id}"><img class="mp" src="${marblePic(m)}">${esc(txt ?? shortName(m))}</a>`;
const flag = (nat) => `<img class="fl" src="${flagPic[nat]}" title="${NATIONS[nat].name}">`;
const stLink = (st) => (st ? `<a class="sl" data-s="${st.id}" style="--h:${st.hue}">${esc(st.name)}</a>` : '<span class="muted">—</span>');
const dateStr = (day) => `S${seasonOf(day)} · den ${dayInSeason(day)}`;
const ageStr = (m) => { const a = ageOf(m, w.day); return `${a.toFixed(1)} r. <span class="muted">(≈${humanAge(a)} let)</span>`; };
const richText = (t) => esc(t).replace(/\[\[(\d+)\|([^\]]+)\]\]/g, (_, id, name) => { const m = getMarble(w, +id); return m ? mlink(m, name) : name; });

// ---------------------------------------------------------------- start
function boot() {
  w = loadWorld();
  if (!w) { showWelcome(); return; }
  // výsledek závodu puštěného naživo
  try {
    const res = JSON.parse(localStorage.getItem(LIVE_RESULT_KEY) || 'null');
    if (res && w.today && res.day === w.day && w.today.races.some((r) => r.id === res.raceId)) {
      w.live = w.live || {};
      w.live[res.raceId] = { order: res.order.filter((id) => w.marbles[id]), times: res.times };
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
    <p>Na pozadí se simulují stovky závodů – <b>Extraliga, 1. a 2. liga</b> stájí, <b>Zlatý pohár</b>, <b>Mistrovství světa národů</b>,
    žákovské a dorostenecké okruhy. Každou sezónu je <b>draft</b>. Kterýkoli závod si můžeš pustit <b>naživo ve fyzice</b>.</p>
    <label>Seed světa <input id="worldSeed" placeholder="náhodný" size="16"></label>
    <label><input type="checkbox" id="preSim" checked> nechat proběhnout 6 sezón historie</label>
    <button class="primary big" id="createBtn">🌱 Stvořit svět</button>
    <div id="progress" class="muted"></div></div>`;
  $('createBtn').onclick = async () => {
    const seed = $('worldSeed').value.trim() || undefined;
    w = createWorld(seed);
    if ($('preSim').checked) {
      $('createBtn').disabled = true;
      const target = 6 * SEASON_DAYS;
      while (w.day < target) {
        for (let i = 0; i < 25 && w.day < target; i++) runDay(w);
        $('progress').textContent = `Probíhá historie… ${dateStr(w.day)} (${Math.round((w.day / target) * 100)} %)`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    saveWorld(w);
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
setInterval(() => { if (dirty && w) { saveWorld(w); dirty = false; } }, 2000);
window.addEventListener('beforeunload', () => { if (w && dirty) saveWorld(w); });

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
  const pros = alive(w).filter((m) => m.status === 'pro').sort((a, b) => ovr(b, w.day) - ovr(a, w.day)).slice(0, 10);
  const youth = alive(w).filter((m) => m.status === 'kid' || m.status === 'dorost')
    .map((m) => ({ m, J: w.cur.junior[m.status][m.id] })).filter((x) => x.J)
    .sort((a, b) => b.J.w - a.J.w || b.J.pts - a.J.pts).slice(0, 8);
  const lg0 = w.stables.filter((st) => st.league === 0).sort((a, b) => w.cur.league[b.id].pts - w.cur.league[a.id].pts);
  const next = [];
  for (let k = d; k <= SEASON_DAYS && next.length < 6; k++) {
    const items = [];
    if (CAL.league(k)) items.push('ligy');
    if (CAL.junior(k)) items.push('mládež');
    if (CAL.cup[k]) items.push(`🥇 Zlatý pohár – ${CAL.cup[k]}`);
    if (CAL.ms[k]) items.push(`🌍 MS – ${CAL.ms[k]}`);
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
      <h2>🏆 Extraliga</h2>${leagueTable(lg0, 0, 8)}
      <h2>⭐ Nejlepší profíci</h2>${marbleTable(pros, ['ovr', 'stable', 'age', 'wins'])}
      <h2>🌟 Mládež – kdo vyhrává</h2>${youth.length ? `<table class="t">${youth.map((x) => `<tr><td>${mlink(x.m)}</td><td>${STATUS[x.m.status]}</td><td>${ageStr(x.m)}</td><td class="n">${x.J.w}× 🥇 / ${x.J.races}</td></tr>`).join('')}</table>` : '<p class="muted">Zatím nikdo.</p>'}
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
  return `<table class="t"><tr><th>Kulička</th>${cols.map((c) => `<th class="${c === 'stable' || c === 'age' || c === 'status' ? '' : 'n'}">${H[c]}</th>`).join('')}</tr>${list.map((m) => `<tr><td>${flag(m.nat)} ${mlink(m)}</td>${cols.map((c) => {
    switch (c) {
      case 'ovr': return `<td class="n"><b>${m.died === null ? ovr(m, w.day) : m.peak || '–'}</b></td>`;
      case 'stable': return `<td>${stLink(stableOf(w, m.stable))}</td>`;
      case 'age': return `<td>${ageStr(m)}</td>`;
      case 'wins': return `<td class="n">${m.career.wins}</td>`;
      case 'races': return `<td class="n">${m.career.races}</td>`;
      case 'titles': return `<td class="n">${m.titles.length}</td>`;
      case 'status': return `<td>${STATUS[m.died !== null ? 'dead' : m.status]}</td>`;
      default: return '<td></td>';
    }
  }).join('')}</tr>`).join('')}</table>`;
}

// ---------------------------------------------------------------- dnešní závody
function today() {
  const plan = planDay(w);
  const order = { ms: 0, cup: 1, league: 2, dorost: 3, kid: 4, amateur: 5 };
  const races = plan.races.slice().sort((a, b) => order[a.comp] - order[b.comp] || (a.lg ?? 0) - (b.lg ?? 0));
  const live = w.live || {};
  const card = (r) => {
    const ents = r.entrants.map((id) => w.marbles[id]).filter(Boolean);
    const done = live[r.id];
    const team = (m) => (r.teamOf ? (r.comp === 'ms' ? flag(r.teamOf[m.id]) : stLink(stableOf(w, r.teamOf[m.id]))) : '');
    return `<div class="race ${r.comp}"><div class="rh"><b>${esc(r.title)}</b><span class="muted">📍 ${esc(r.track.venue)}</span></div>
      <div class="obs">${r.track.seq.map((it) => { const k = typeof it === 'string' ? it : it.type; const extra = k === 'sieve' ? ` ⌀<${(it.thr * 2).toFixed(0)}` : k === 'scale' ? ` ≥${Math.round(it.thr * 20)} g${it.trap ? ' past' : ''}` : ''; return `<span class="ob ${k}">${SEGMENTS[k]?.name || k}${extra}</span>`; }).join('')}</div>
      ${done ? `<div class="done">✅ Odjeto naživo – vítězka ${mlink(w.marbles[done.order[0]] || ents[0])}</div>` : ''}
      <table class="t small">${ents.map((m) => { const c = current(m, w.day); return `<tr><td>${flag(m.nat)} ${mlink(m)}</td><td>${team(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="muted">⌀${(c.phys.r * 2).toFixed(0)} · ${(c.phys.w * 20).toFixed(1)} g</td></tr>`; }).join('')}</table>
      ${done ? '' : `<button class="primary" data-live="${r.id}">👁 Sledovat naživo</button>`}</div>`;
  };
  const big = races.filter((r) => ['ms', 'cup', 'league'].includes(r.comp));
  const small = races.filter((r) => !['ms', 'cup', 'league'].includes(r.comp));
  const recent = w.races.slice(0, 40);
  return `<h2>🏁 Dnes – ${dateStr(w.day)}</h2>
    ${races.length ? '' : '<p class="muted">Dnes se nezávodí. Klikni na ▶ Další den.</p>'}
    <div class="races">${big.map(card).join('')}</div>
    ${small.length ? `<details><summary>Mládež a amatéři – ${small.length} rozjížděk</summary><div class="races">${small.map(card).join('')}</div></details>` : ''}
    <h2>🗒 Poslední výsledky</h2>
    <table class="t">${recent.map((r) => { const win = getMarble(w, r.res[0]); return `<tr><td class="muted">${dateStr(r.d)}</td><td>${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${win ? mlink(win) : '?'}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`; }).join('')}</table>`;
}

function goLive(raceId) {
  const r = planDay(w).races.find((q) => q.id === raceId);
  if (!r) return;
  saveWorld(w);
  localStorage.setItem(LIVE_KEY, JSON.stringify({
    raceId: r.id, day: w.day, title: r.title, venue: r.track.venue, seq: r.track.seq, seed: r.track.seed,
    racers: r.entrants.map((id) => toRacer(w, w.marbles[id])),
  }));
  location.href = 'index.html?live=1';
}

// ---------------------------------------------------------------- ligy
let lgView = 0;
function leagues() {
  const tabs = LEAGUES.map((n, l) => `<button data-lg="${l}" class="${lgView === l ? 'active' : ''}">${n}</button>`).join('') +
    ['kid', 'dorost', 'amateur'].map((c) => `<button data-lg="${c}" class="${lgView === c ? 'active' : ''}">${COMP[c]}</button>`).join('') +
    `<button data-lg="cup" class="${lgView === 'cup' ? 'active' : ''}">🥇 Pohár & MS</button>`;
  let body = '';
  if (typeof lgView === 'number') {
    const l = lgView;
    const list = w.stables.filter((st) => st.league === l).sort((a, b) => w.cur.league[b.id].pts - w.cur.league[a.id].pts || w.cur.league[b.id].w - w.cur.league[a.id].w);
    const drv = Object.entries(w.cur.drivers).filter(([, D]) => D.lg === l).map(([id, D]) => ({ m: w.marbles[id], ...D })).filter((x) => x.m).sort((a, b) => b.pts - a.pts).slice(0, 25);
    body = `<div class="grid2"><section><h2>Tabulka stájí</h2>${leagueTable(list, l)}<p class="muted">Zeleně postup, červeně sestup (2 stáje). Každé kolo pošle každá stáj 2 kuličky do 2 závodů.</p></section>
      <section><h2>Pořadí jezdkyň</h2><table class="t"><tr><th></th><th>Kulička</th><th>Stáj</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${drv.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${stLink(stableOf(w, x.m.stable))}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table></section></div>`;
  } else if (lgView === 'cup') {
    const cup = w.cur.cup, ms = w.cur.ms;
    const msRows = Object.entries(ms.pts).sort((a, b) => b[1] - a[1]);
    body = `<div class="grid2"><section><h2>🥇 Zlatý pohár</h2>
      ${cup.winner ? `<p>Vítězka: ${mlink(w.marbles[cup.winner] || getMarble(w, cup.winner))}</p>` : cup.alive ? `<p>Ve hře zůstává ${cup.alive.length} kuliček (po kole: ${CAL.cup[cup.round] || '–'}).</p><div class="chips">${cup.alive.map((id) => w.marbles[id]).filter(Boolean).map((m) => mlink(m)).join('')}</div>` : '<p class="muted">Kvalifikace je 30. den sezóny: 56 nejlepších profíků + 8 nejlepších dorostenek.</p>'}
      </section><section><h2>🌍 Mistrovství světa národů</h2><table class="t">${msRows.map(([n, p], i) => `<tr><td>${i + 1}.</td><td>${flag(n)} ${NATIONS[n].name}</td><td class="n"><b>${p}</b></td></tr>`).join('')}</table>
      ${ms.champion ? `<p>Mistr světa: ${flag(ms.champion)} <b>${NATIONS[ms.champion].name}</b>, finále vyhrála ${mlink(getMarble(w, ms.final))}</p>` : '<p class="muted">Dny 80, 84 a 88 skupiny, den 92 finále (dvojnásobné body).</p>'}</section></div>`;
  } else {
    const J = w.cur.junior[lgView];
    const rows = Object.entries(J).map(([id, x]) => ({ m: w.marbles[id], ...x })).filter((x) => x.m).sort((a, b) => b.pts - a.pts).slice(0, 40);
    body = `<h2>${COMP[lgView]} – průběžné pořadí</h2><table class="t"><tr><th></th><th>Kulička</th><th>Věk</th><th class="n">OVR</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${rows.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${ageStr(x.m)}</td><td class="n">${ovr(x.m, w.day)}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table>`;
  }
  return `<div class="subtabs">${tabs}</div>${body}`;
}

// ---------------------------------------------------------------- kuličky
let mf = { q: '', status: 'pro', nat: '', sort: 'ovr', page: 0 };
function marbles() {
  let list = mf.status === 'dead' ? w.dead.slice() : alive(w);
  if (mf.status && mf.status !== 'dead' && mf.status !== 'all') list = list.filter((m) => m.status === mf.status);
  if (mf.nat) list = list.filter((m) => m.nat === mf.nat);
  if (mf.q) { const q = mf.q.toLowerCase(); list = list.filter((m) => fullName(m).toLowerCase().includes(q)); }
  const key = {
    ovr: (m) => (m.died === null ? ovr(m, w.day) : m.peak || 0), wins: (m) => m.career.wins + m.junior.wins / 100, titles: (m) => m.titles.length,
    age: (m) => -m.born, young: (m) => m.born, races: (m) => m.career.races,
  }[mf.sort];
  list.sort((a, b) => key(b) - key(a));
  const per = 60, pages = Math.ceil(list.length / per);
  mf.page = Math.min(mf.page, Math.max(0, pages - 1));
  const slice = list.slice(mf.page * per, mf.page * per + per);
  const opt = (v, t, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`;
  return `<div class="filters">
    <input id="fq" placeholder="hledat jméno…" value="${esc(mf.q)}">
    <select id="fs">${opt('all', 'všechny žijící', mf.status)}${Object.entries(STATUS).filter(([k]) => k !== 'dead').map(([k, v]) => opt(k, v, mf.status)).join('')}${opt('dead', 'zesnulé', mf.status)}</select>
    <select id="fn">${opt('', 'všechny země', mf.nat)}${NATION_IDS.map((n) => opt(n, NATIONS[n].name, mf.nat)).join('')}</select>
    <select id="fo">${opt('ovr', 'řadit: hodnocení', mf.sort)}${opt('wins', 'řadit: výhry', mf.sort)}${opt('titles', 'řadit: tituly', mf.sort)}${opt('races', 'řadit: závody', mf.sort)}${opt('young', 'řadit: nejmladší', mf.sort)}${opt('age', 'řadit: nejstarší', mf.sort)}</select>
    <span class="muted">${list.length} kuliček</span>
    ${pages > 1 ? `<span class="pager"><button data-pg="-1">‹</button> ${mf.page + 1}/${pages} <button data-pg="1">›</button></span>` : ''}
  </div>${marbleTable(slice, ['status', 'age', 'stable', 'ovr', 'races', 'wins', 'titles'])}`;
}
function bindMarbleFilters() {
  const upd = () => { mf = { ...mf, q: $('fq').value, status: $('fs').value, nat: $('fn').value, sort: $('fo').value, page: 0 }; render(); $('fq').focus(); $('fq').setSelectionRange(9e9, 9e9); };
  $('fq').oninput = upd; $('fs').onchange = upd; $('fn').onchange = upd; $('fo').onchange = upd;
}

// ---------------------------------------------------------------- stáje
function stables() {
  return [0, 1, 2].map((l) => `<h2>${LEAGUES[l]}</h2><div class="cards">${w.stables.filter((st) => st.league === l).map((st) => {
    const ro = roster(w, st.id).sort((a, b) => ovr(b, w.day) - ovr(a, w.day));
    return `<div class="card stc" style="--h:${st.hue}"><div class="ch">${flag(st.nat)} ${stLink(st)} <span class="muted">${st.titles.length ? '🏆×' + st.titles.length : ''}</span></div>
      ${ro.map((m) => `<div class="rr">${mlink(m)} <span class="muted">${ovr(m, w.day)}</span></div>`).join('')}</div>`;
  }).join('')}</div>`).join('');
}
function stableDetail(id) {
  const st = stableOf(w, id);
  const ro = roster(w, id).sort((a, b) => ovr(b, w.day) - ovr(a, w.day));
  const alumni = alive(w).concat(w.dead).filter((m) => m.stable === id && m.status !== 'pro').sort((a, b) => b.career.wins - a.career.wins).slice(0, 12);
  return `<div class="prof"><h2>${flag(st.nat)} ${esc(st.name)}</h2><p class="muted">${LEAGUES[st.league]} · ${NATIONS[st.nat].name}</p>
    <h3>Soupiska</h3>${marbleTable(ro, ['age', 'ovr', 'races', 'wins', 'titles'])}
    <h3>Tituly</h3><p>${st.titles.length ? st.titles.map(esc).join(' · ') : '<span class="muted">zatím žádné</span>'}</p>
    <h3>Historie</h3><table class="t small"><tr><th>Sezóna</th><th>Liga</th><th class="n">Místo</th><th class="n">Body</th></tr>${st.hist.slice().reverse().map((h) => `<tr><td>S${h.s}</td><td>${LEAGUES[h.lg]}</td><td class="n">${h.pos}.</td><td class="n">${h.pts}</td></tr>`).join('')}</table>
    <h3>Bývalé hvězdy</h3>${marbleTable(alumni, ['status', 'races', 'wins', 'titles'])}</div>`;
}

// ---------------------------------------------------------------- historie a rekordy
function history() {
  if (!w.history.length) return '<p class="muted">Zatím neskončila žádná sezóna.</p>';
  const nm = (id) => { const m = id && getMarble(w, id); return m ? mlink(m) : '–'; };
  return `<h2>📜 Síň historie</h2><table class="t"><tr><th>Sezóna</th><th>Extraliga</th><th>👑 Kulička roku</th><th>🥇 Zlatý pohár</th><th>🌍 MS národů</th><th>⭐ Nováček</th><th>🌟 Talent</th></tr>${w.history.slice().reverse().map((h) => {
    const ch = stableOf(w, h.leagues[0][0].id);
    return `<tr><td><b>S${h.s}</b></td><td>${stLink(ch)}</td><td>${nm(h.awards.mvp)}</td><td>${nm(h.cup)}</td><td>${h.ms ? flag(h.ms) + ' ' + NATIONS[h.ms].name : '–'}${h.msFinal ? ' · ' + nm(h.msFinal) : ''}</td><td>${nm(h.awards.rookie)}</td><td>${nm(h.awards.talent)}</td></tr>`;
  }).join('')}</table>`;
}
function records() {
  const all = alive(w).concat(w.dead);
  const pros = all.filter((m) => m.career.races > 0);
  const top = (list, f, n = 10) => list.slice().sort((a, b) => f(b) - f(a)).slice(0, n);
  const box = (title, list, f, fmt = (v) => v) => `<section class="rec"><h3>${title}</h3><ol>${list.map((m) => `<li>${flag(m.nat)} ${mlink(m)} <b>${fmt(f(m))}</b>${m.died !== null ? ' <span class="muted">✝</span>' : ''}</li>`).join('')}</ol></section>`;
  const winners = all.filter((m) => m.firstWin != null);
  const lived = w.dead.filter((m) => m.died != null);
  return `<h2>📊 Rekordy</h2><div class="recs">
    ${box('Nejvíc profi vítězství', top(pros, (m) => m.career.wins), (m) => m.career.wins)}
    ${box('Nejvíc titulů', top(all, (m) => m.titles.length), (m) => m.titles.length)}
    ${box('Nejvíc bodů', top(pros, (m) => m.career.points), (m) => m.career.points)}
    ${box('Nejvíc závodů', top(pros, (m) => m.career.races), (m) => m.career.races)}
    ${box('Úspěšnost (min. 30 závodů)', top(pros.filter((m) => m.career.races >= 30), (m) => m.career.wins / m.career.races), (m) => m.career.wins / m.career.races, (v) => Math.round(v * 100) + ' %')}
    ${box('Nejvyšší hodnocení', top(all, (m) => m.peak || 0), (m) => m.peak || 0)}
    ${box('Nejmladší profi vítězka', top(winners, (m) => -(m.firstWin - m.born)), (m) => (m.firstWin - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
    ${box('Králové mládeže', top(all, (m) => m.junior.wins), (m) => m.junior.wins)}
    ${box('Nejdelší život', top(lived, (m) => m.died - m.born), (m) => (m.died - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
    ${box('Nejvíc potomků', top(all.filter((m) => m.children), (m) => m.children.length), (m) => m.children.length)}
  </div>`;
}

// ---------------------------------------------------------------- profil kuličky
function profile(id) {
  const m = getMarble(w, id);
  if (!m) return '<p>Kulička nenalezena.</p>';
  const deadRec = m.died !== null;
  const c = !deadRec ? current(m, w.day) : null;
  const st = stableOf(w, m.stable);
  const trait = TRAITS.find((t) => t.id === m.trait);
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
  if (m.parents) fam.push('Rodiče: ' + m.parents.map((pid) => { const p = getMarble(w, pid); return p ? mlink(p) : '?'; }).join(' + '));
  if (m.children?.length) fam.push('Potomci: ' + m.children.map((cid) => { const k = getMarble(w, cid); return k ? mlink(k) : ''; }).join(' '));
  const seasons = (m.seasons || []).slice().reverse();
  const fav = SEGMENTS[m.fav]?.name;
  return `<div class="prof">
    <div class="ph"><div class="bigpic"><img src="${marblePic(m, 160)}"><div class="gloss"></div></div>
      <div><h2>${flag(m.nat)} ${esc(fullName(m))}</h2>
      <p>${STATUS[deadRec ? 'dead' : m.status]} · ${ageStr(m)} · ${NATIONS[m.nat].name}${st ? ' · ' + stLink(st) : ''}</p>
      <p class="muted">Narozena ${dateStr(m.born < 0 ? 0 : m.born)}${m.born < 0 ? ' (před založením světa)' : ''}${deadRec ? ` · zemřela ${dateStr(m.died)}` : ''}${m.draft && m.draft.pick ? ` · draft S${m.draft.s}, ${m.draft.pick}. volba` : ''}</p>
      ${c ? `<p class="phys">⌀ <b>${(c.phys.r * 2).toFixed(1)} mm</b> · váha <b>${(c.phys.w * 20).toFixed(1)} g</b> · pružnost <b>${Math.round(c.phys.b * 100)}</b> · hodnocení <b class="ovr">${ovr(m, w.day)}</b></p>` : ''}
      ${trait ? `<p>🧠 <b>${trait.name}</b> – ${trait.desc}${fav ? ` · ❤ oblíbená překážka: <b>${fav}</b>` : ''}</p>` : ''}
      ${m.titles.length ? `<div class="titles">${m.titles.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      </div></div>
    <div class="grid2"><section>
      ${bars ? `<h3>Vlastnosti <span class="muted">(světlý pruh = odhad skautů, kam to může dotáhnout)</span></h3>${bars}` : ''}
      ${spark}
      <h3>Kariéra</h3><table class="t small"><tr><th></th><th class="n">Závody</th><th class="n">🥇</th><th class="n">Pódia</th><th class="n">Body</th></tr>
        <tr><td>Profi</td><td class="n">${m.career.races}</td><td class="n">${m.career.wins}</td><td class="n">${m.career.podiums}</td><td class="n">${m.career.points}</td></tr>
        <tr><td>Mládež/amatéři</td><td class="n">${m.junior.races}</td><td class="n">${m.junior.wins}</td><td class="n">${m.junior.podiums}</td><td class="n">–</td></tr></table>
      ${fam.length ? `<h3>Rodina</h3><p>${fam.join('<br>')}</p>` : ''}
    </section><section>
      ${seasons.length ? `<h3>Po sezónách</h3><table class="t small"><tr><th>S</th><th>Kategorie</th><th>Stáj</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th><th class="n">Pořadí</th></tr>${seasons.map((r) => `<tr><td>S${r.s}</td><td>${STATUS[r.cat] || r.cat}${r.lg != null && r.cat === 'pro' ? ' · ' + LEAGUES[r.lg] : ''}</td><td>${r.cat === 'pro' ? stLink(stableOf(w, r.st)) : ''}</td><td class="n">${r.races}</td><td class="n">${r.w}</td><td class="n">${r.pts}</td><td class="n">${r.rank ? r.rank + '.' : ''}</td></tr>`).join('')}</table>` : ''}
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
  localStorage.removeItem(WORLD_KEY);
  w = null; showWelcome();
};

boot();
window.world = { get w() { return w; }, step };
