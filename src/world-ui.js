// Svět kuliček – uživatelské rozhraní.
import {
  createWorld, loadWorld, saveWorld, deleteWorld, runDay, planDay, alive, getMarble, seasonOf, dayInSeason, weekOf, titleCount, evById,
  toRacer, toRelayRacer, LIVE_KEY, LIVE_RESULT_KEY, SEXES, TIERS, WEEK_DAYS, isOlyS, RELAY_DAY, LEAGUES, LG_SIZE, QUAL, MOVE, LG_PTS, LG, lgName,
  standings, tabRow, isLeagueDay, roundOfDay, ROUNDS, CUP_DAY, OLY_DAY, CUP_QUAL,
} from './world.js';
import { ATTRS, TRAITS, current, ovr, potOvr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS, g, traitName } from './people.js';
import { NATIONS, NATION_IDS, NAT_SHARE } from './nations.js';
import { makeMarbleTexture, flagDataUrl } from './teams.js';
import { SEGMENTS } from './track.js';
import { THEMES } from './themes.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let w = null;
let tab = 'home';
let auto = null;
let dirty = false;
const pic = new Map();
const flagPic = Object.fromEntries(NATION_IDS.map((n) => [n, flagDataUrl({ id: n })]));
const STATUS_M = { baby: 'mimino', kid: 'žák', dorost: 'dorostenec', pro: 'profík', retired: 'v důchodu', dead: 'zesnulý' };
const STATUS_F = { baby: 'mimino', kid: 'žákyně', dorost: 'dorostenka', pro: 'profesionálka', retired: 'v důchodu', dead: 'zesnulá' };
const STATUS = { baby: 'mimina', kid: 'žáci', dorost: 'dorost', pro: 'profíci', retired: 'v důchodu', dead: 'zesnulí' };
const stat = (m, k) => (m.sex === 'm' ? STATUS_M : STATUS_F)[k ?? (m.died != null ? 'dead' : m.status)] || k;
const sexIcon = (m) => (m.sex === 'm' ? '<span class="sx m">♂</span>' : '<span class="sx f">♀</span>');
const SXN = { m: '♂ Muži', f: '♀ Ženy' };
const lgShort = (k) => (k === QUAL ? 'Kval.' : `${k}. liga`);
const lgTag = (k) => `<span class="lgt l${k}">${lgShort(k)}</span>`;
const tierTag = (t) => `<span class="tier ${t}">${TIERS[t].icon} ${t === 'CUP' ? 'Pohár' : 'OH'}</span>`;
const TW = [['L1', '🏆 Mistr 1. ligy'], ['CUP', '🏆 Světový pohár'], ['OG', '🥇 Olympiáda'], ['L2', '2. liga'], ['L3', '3. liga'], ['L4', '4. liga'], ['L5', '5. liga'], ['Q', 'Kvalifikace']];
// pozice v lize z celkového pořadí
const posOf = (m) => {
  if (!m.rank || !m.lg) return null;
  let pre = 0;
  for (let k = 1; k < m.lg; k++) pre += w.lg[m.sex][k - 1]?.length ?? LG_SIZE;
  return m.rank - pre;
};
const where = (m) => (m.lg ? `${lgShort(m.lg)} · ${posOf(m)}.` : '');
const bestStr = (r) => (!r ? '' : r <= LEAGUES * LG_SIZE ? `${Math.ceil(r / LG_SIZE)}. liga · ${((r - 1) % LG_SIZE) + 1}.` : `kval. ${r - LEAGUES * LG_SIZE}.`);

function marblePic(m, size = 44) {
  const key = m.id + ':' + size;
  if (!pic.has(key)) pic.set(key, makeMarbleTexture({ id: 'M' + m.id, look: m.look }, size).toDataURL());
  return pic.get(key);
}
const mlink = (m, txt) => (m ? `<a class="ml${m.egg ? ' egg' : ''}" data-m="${m.id}"><img class="mp" src="${marblePic(m)}">${esc(txt ?? shortName(m))}</a>` : '<span class="muted">?</span>');
const mid = (id) => mlink(id != null ? getMarble(w, id) : null);
const flag = (nat) => `<img class="fl" src="${flagPic[nat]}" title="${esc(NATIONS[nat]?.name || nat)}">`;
const natLink = (nat) => `<a class="nl" data-n="${nat}">${flag(nat)} ${esc(NATIONS[nat].name)}</a>`;
const dateStr = (day) => `S${seasonOf(day)} · den ${dayInSeason(day)}`;
const ageStr = (m) => { const a = ageOf(m, w.day); return `${a.toFixed(1)} r. <span class="muted">(≈${humanAge(a)})</span>`; };
const richText = (t) => esc(t).replace(/\[\[(\d+)\|([^\]]+)\]\]/g, (_, id, name) => { const m = getMarble(w, +id); return m ? mlink(m, name) : name; });
const move = (m) => {
  if (!m.rank || !m.prevRank) return '<span class="mv">–</span>';
  const d = m.prevRank - m.rank;
  return d > 0 ? `<span class="mv up">▲${d}</span>` : d < 0 ? `<span class="mv dn">▼${-d}</span>` : '<span class="mv">–</span>';
};
const form = (row) => (row?.f || []).map((p) => `<i class="fm ${p === 1 ? 'w' : p <= 3 ? 'p' : p <= 8 ? 'm' : 'l'}">${p}</i>`).join('');
const nextLeagueDay = () => { const d = dayInSeason(w.day); for (let x = d; x <= SEASON_DAYS; x++) if (isLeagueDay(x)) return x; return null; };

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
    <p>Kuličky se tu rodí, vyrůstají, závodí od žáků přes dorost až mezi profesionály, stárnou a umírají.
    Kulička žije zhruba desetinu lidského života (~8 let), jeden její rok má 3 sezóny po 100 dnech.</p>
    <p>Profesionálové jezdí <b>ligy jako jednotlivci</b>: <b>1. až 5. liga</b> po 16 kuličkách, pod nimi otevřená <b>kvalifikace</b>.
    Sezóna má 20 kol, na konci <b>3 nejlepší postupují a 3 nejhorší sestupují</b>. Uprostřed sezóny se jede <b>Světový pohár</b> pro všechny ligy.
    Ženy mají vlastní ligy. Za zemi se jezdí jen <b>olympiáda</b> a <b>smíšená štafeta národů</b>.
    Ve světě je ${NATION_IDS.length} zemí – kolik mají kuliček a jak dobře je trénují, záleží na počtu obyvatel a sportovní kultuře.</p>
    <p>Kterýkoli závod si můžeš pustit <b>naživo ve fyzice</b> – třeba jen kola 1. ligy.</p>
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
// přeskočit na příští ligové kolo (to se ještě neodjelo)
function toNextRound() {
  const d = dayInSeason(w.day);
  let n = 1;
  for (; n <= SEASON_DAYS + 5; n++) if (isLeagueDay(dayInSeason(w.day + n))) break;
  if (isLeagueDay(d)) step(n); else step(n);
}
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
  const d = dayInSeason(w.day);
  const rnd = isLeagueDay(d) ? `<b class="hot">${roundOfDay(d) + 1}. kolo lig</b>` : `další kolo za ${nextLeagueDay() ? nextLeagueDay() - d : '–'} d.`;
  $('date').innerHTML = `Sezóna <b>${seasonOf(w.day)}</b> · den <b>${d}</b>/${SEASON_DAYS} <span class="muted">· ${rnd} · rok ${Math.floor(w.day / YEAR_DAYS) + 1}</span>`;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const fn = { home, today, leagues, season, nations, marbles, history, records }[tab] || home;
  const sc = $('content').scrollTop;
  $('content').innerHTML = fn();
  if (tab === 'marbles') bindMarbleFilters();
  $('content').scrollTop = sc;
}

// ligová tabulka
function leagueTable(sx, k, opts = {}) {
  const list = standings(w, sx, k);
  const n = list.length;
  const rows = (opts.limit ? list.slice(0, opts.limit) : list).map((m, i) => {
    const r = tabRow(w, sx, k, m.id) || { p: 0, r: 0, w: 0, pod: 0 };
    const zone = k === QUAL ? (i < MOVE ? 'up' : '') : (k > 1 && i < MOVE ? 'up' : '') || (i >= n - MOVE && n > MOVE ? 'dn' : '') || (k === 1 && i === 0 ? 'ch' : '');
    const val = k === QUAL ? (r.r ? (r.p / r.r).toFixed(1) : '–') : r.p;
    return `<tr class="${zone}"><td class="n"><b>${i + 1}.</b></td>${opts.full ? `<td>${move(m)}</td>` : ''}<td>${flag(m.nat)} ${mlink(m)}${opts.full && m.academy ? ` <span class="muted" title="akademie">✈</span>` : ''}</td>
      ${opts.full ? `<td>${ageStr(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="n">${r.r}</td><td class="n">${r.w || ''}</td><td class="n">${r.pod || ''}</td><td class="frm">${form(r)}</td>` : `<td class="n muted">${r.w ? r.w + '×🥇' : ''}</td>`}
      <td class="n"><b>${val}</b></td></tr>`;
  }).join('');
  return `<table class="t lgtab"><tr><th class="n">#</th>${opts.full ? '<th></th>' : ''}<th>Kulička</th>${opts.full ? '<th>Věk</th><th class="n">OVR</th><th class="n">Z</th><th class="n">V</th><th class="n">Pód.</th><th>Forma</th>' : '<th></th>'}<th class="n">${k === QUAL ? 'Ø b.' : 'Body'}</th></tr>${rows}</table>`;
}

// ---------------------------------------------------------------- přehled
function home() {
  const youth = alive(w).filter((m) => m.status === 'kid' || m.status === 'dorost')
    .map((m) => ({ m, J: w.cur.junior[m.status][m.id] })).filter((x) => x.J)
    .sort((a, b) => b.J.w - a.J.w || b.J.pts - a.J.pts).slice(0, 8);
  const counts = {};
  for (const m of alive(w)) counts[m.status] = (counts[m.status] || 0) + 1;
  const d = dayInSeason(w.day);
  const evs = w.cur.events;
  return `<div class="grid2">
    <section><h2>📰 Zprávy</h2><ul class="news">${w.news.slice(0, 70).map((n) => `<li class="${n.k}"><span class="d">${dateStr(n.d)}</span>${richText(n.t)}</li>`).join('')}</ul></section>
    <section>
      <p class="muted">${isLeagueDay(d) ? `Dnes se jede <b>${roundOfDay(d) + 1}. kolo</b> lig.` : nextLeagueDay() ? `Příští kolo lig: den ${nextLeagueDay()}.` : 'Sezóna končí.'}
      ${evs.length ? evs.filter((e) => e.sx === 'm').map((e) => ` ${TIERS[e.tier].icon} ${esc(e.name)}: ${e.done ? 'odjeto' : 'probíhá'}.`).join('') : ` Světový pohár začíná ${CUP_DAY}. den.`}</p>
      <div class="grid2 tight"><div><h2>🏆 1. liga mužů</h2>${leagueTable('m', 1)}</div><div><h2>🏆 1. liga žen</h2>${leagueTable('f', 1)}</div></div>
      <h2>🌟 Mládež – kdo vyhrává</h2>${youth.length ? `<table class="t">${youth.map((x) => `<tr><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${stat(x.m)}</td><td>${ageStr(x.m)}</td><td class="n">${x.J.w}× 🥇 / ${x.J.races}</td></tr>`).join('')}</table>` : '<p class="muted">Zatím nikdo.</p>'}
      <p class="muted">Ve světě žije ${alive(w).length} kuliček z ${new Set(alive(w).map((m) => m.nat)).size} zemí: ${counts.pro || 0} profíků, ${(counts.kid || 0) + (counts.dorost || 0)} v mládeži, ${counts.baby || 0} miminek, ${counts.retired || 0} v důchodu.</p>
    </section></div>`;
}

// ---------------------------------------------------------------- dnešní závody
let tdSel = localStorage.getItem('marble-world-td') || '1', tdSex = localStorage.getItem('marble-world-tdsx') || '';
const raceGroup = (r) => (r.comp === 'league' ? String(r.lg) : r.comp === 'cup' || r.comp === 'relay' ? 'cup' : 'youth');
function today() {
  const plan = planDay(w);
  const live = w.live || {};
  const card = (r) => {
    const ents = r.entrants.map((id) => w.marbles[id]).filter(Boolean);
    const done = live[r.id];
    const k = r.lg;
    const head = r.comp === 'league' ? lgTag(k) + ' ' : r.tier ? tierTag(r.tier) + ' ' : '';
    return `<div class="race ${r.comp} ${r.tier || ''} ${k ? 'l' + k : ''}${r.final ? ' final' : ''}"><div class="rh"><b>${head}${esc(r.title)}</b><span class="muted">📍 ${esc(r.track.venue)}${r.home ? ' ' + flag(r.home) : ''}</span>${done ? '' : `<button class="primary live" data-live="${r.id}">👁 Sledovat naživo</button>`}</div>
      <div class="obs">${THEMES[r.track.theme] ? `<span class="ob">${THEMES[r.track.theme].icon} ${THEMES[r.track.theme].name}</span>` : ''}${r.track.seq.map((it) => { const k2 = typeof it === 'string' ? it : it.type; const extra = k2 === 'sieve' ? ` ⌀<${(it.thr * 2).toFixed(0)}` : k2 === 'scale' ? ` ≥${Math.round(it.thr * 20)} g${it.trap ? ' past' : ''}` : ''; return `<span class="ob ${k2}">${SEGMENTS[k2]?.name || k2}${extra}</span>`; }).join('')}</div>
      ${done ? `<div class="done">✅ Odjeto naživo – vítěz: ${r.comp === 'relay' ? flag(done.order[0]) + ' ' + NATIONS[done.order[0]].name : mlink(w.marbles[done.order[0]] || ents[0])}</div>` : ''}
      ${r.comp === 'relay' ? `<table class="t small">${r.teams.map((t) => `<tr><td>${flag(t.nat)} <b>${t.nat}</b></td><td>${t.legs.map((id) => w.marbles[id]).filter(Boolean).map((m) => `${sexIcon(m)} ${mlink(m)}`).join(' → ')}</td></tr>`).join('')}</table>`
        : `<table class="t small">${ents.map((m) => {
          const c = current(m, w.day);
          const tr = r.comp === 'league' ? tabRow(w, r.sx, k, m.id) : null;
          return `<tr><td class="n muted">${r.comp === 'league' && k !== QUAL ? posOf(m) + '.' : m.lg ? lgShort(m.lg) : ''}</td><td>${flag(m.nat)} ${mlink(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="muted">⌀${(c.phys.r * 2).toFixed(0)} · ${(c.phys.w * 20).toFixed(1)} g</td>${r.comp === 'league' ? `<td class="n"><b>${tr?.p || 0}</b> <span class="muted">b.</span></td>` : ''}</tr>`;
        }).join('')}</table>`}
    </div>`;
  };
  const races = plan.races.filter((r) => !tdSex || r.comp === 'relay' || (r.sx || '') === tdSex || (!r.sx && r.comp === 'kid'));
  const groups = [['1', '1. liga'], ['2', '2. liga'], ['3', '3. liga'], ['4', '4. liga'], ['5', '5. liga'], [String(QUAL), 'Kvalifikace'], ['cup', 'Poháry'], ['youth', 'Mládež'], ['all', 'Vše']];
  const cnt = (gk) => races.filter((r) => gk === 'all' || raceGroup(r) === gk).length;
  const bar = groups.map(([k, t]) => `<button data-td="${k}" class="${tdSel === k ? 'active' : ''}">${t}${cnt(k) ? ` <span class="cnt">${cnt(k)}</span>` : ''}</button>`).join('') + '<span class="sep"></span>' +
    [['', 'Oba'], ['m', '♂'], ['f', '♀']].map(([k, t]) => `<button data-tdsx="${k}" class="sxb ${tdSex === k ? 'active' : ''}">${t}</button>`).join('');
  const shown = races.filter((r) => tdSel === 'all' || raceGroup(r) === tdSel).sort((a, b) => (a.lg || 9) - (b.lg || 9) || (a.sx === 'f') - (b.sx === 'f') || (b.final ? 1 : 0) - (a.final ? 1 : 0));
  const other = races.filter((r) => !shown.includes(r) && (r.comp === 'cup' || r.comp === 'relay'));
  const nd = nextLeagueDay();
  const empty = !shown.length ? `<p class="muted">Dnes tu nic není.${nd && nd !== dayInSeason(w.day) ? ` Příští kolo lig je ${nd}. den.` : ''} <button data-skip="1">⏭ Přeskočit na další kolo</button></p>` : '';
  const lgSel = +tdSel;
  const recent = w.races.filter((r) => (lgSel ? r.comp === 'league' && r.lg === lgSel : tdSel === 'cup' ? r.comp === 'cup' || r.comp === 'relay' : r.comp === 'league' && r.lg === 1) && (!tdSex || !r.sx || r.sx === tdSex)).slice(0, 30);
  return `<h2>🏁 Dnes – ${dateStr(w.day)}</h2><div class="subtabs">${bar}</div>
    ${empty}
    ${other.length ? `<p class="hotline">Dnes se jede i ${[...new Set(other.map((r) => r.comp === 'relay' ? '🏃 štafeta národů' : TIERS[r.tier].icon + ' ' + TIERS[r.tier].name))].join(', ')} – <a data-td="cup">ukázat</a>.</p>` : ''}
    <div class="races">${shown.map(card).join('')}</div>
    ${lgSel && lgSel <= LEAGUES ? `<div class="grid2 tight">${SEXES.filter((sx) => !tdSex || sx === tdSex).map((sx) => `<div><h2>${lgName(lgSel)} – ${SXN[sx]}</h2>${leagueTable(sx, lgSel)}</div>`).join('')}</div>` : ''}
    <h2>🗒 Poslední výsledky</h2>
    <table class="t">${recent.map((r) => {
      if (r.comp === 'relay') return `<tr><td class="muted">${dateStr(r.d)}</td><td>🏃 ${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${flag(r.res[0])} ${NATIONS[r.res[0]].name}</td><td class="muted">${r.res.slice(1, 3).map((n) => NATIONS[n].name).join(', ')}</td></tr>`;
      return `<tr><td class="muted">${dateStr(r.d)}</td><td>${r.tier ? tierTag(r.tier) + ' ' : ''}${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${mid(r.res[0])}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`;
    }).join('') || '<tr><td class="muted">Zatím nic.</td></tr>'}</table>`;
}

async function goLive(raceId) {
  const r = planDay(w).races.find((q) => q.id === raceId);
  if (!r) return;
  await saveWorld(w);
  localStorage.setItem(LIVE_KEY, JSON.stringify({
    raceId: r.id, day: w.day, title: r.title, venue: r.track.venue, seq: r.track.seq, seed: r.track.seed, theme: r.track.theme,
    // bodování přesně podle toho, jak výsledek zapíše svět (liga 25-20-16…, žáci/dorost 10-8-6…, pohár postup/medaile)
    scoring: r.comp === 'league' ? { kind: 'pts', pts: LG_PTS, label: 'body do ligy' }
      : r.comp === 'relay' ? { kind: 'medals', label: 'štafeta – medaile' }
        : r.comp === 'cup' ? (r.final ? { kind: 'medals', label: 'finále – medaile' } : { kind: 'advance', n: 4, label: 'první 4 postupují' })
          : { kind: 'pts', pts: [10, 8, 6, 5, 4, 3, 2, 1], label: 'body do juniorské tabulky' },
    racers: r.comp === 'relay' ? r.teams.map((t) => toRelayRacer(w, t)) : r.entrants.map((id) => toRacer(w, w.marbles[id])),
  }));
  location.href = 'index.html?live=1';
}

// ---------------------------------------------------------------- ligy
let lgSex = 'm', lgView = '1';
function leagues() {
  const tabs = SEXES.map((sx) => `<button data-lsex="${sx}" class="sxb ${lgSex === sx ? 'active' : ''}">${SXN[sx]}</button>`).join('') + '<span class="sep"></span>' +
    [['1', '1. liga'], ['2', '2. liga'], ['3', '3. liga'], ['4', '4. liga'], ['5', '5. liga'], [String(QUAL), 'Kvalifikace'], ['all', 'Všechny ligy'], ['kid', 'Žáci'], ['dorost', 'Dorost']]
      .map(([k, t]) => `<button data-lv="${k}" class="${lgView === k ? 'active' : ''}">${t}</button>`).join('');
  const d = dayInSeason(w.day);
  const played = Math.min(ROUNDS, Math.floor((d - 3) / WEEK_DAYS) + (isLeagueDay(d) ? 0 : 1));
  let body = '';
  const k = +lgView;
  if (k) {
    const note = k === 1 ? `Elita. Vítěz po ${ROUNDS} kolech je <b>mistr 1. ligy</b>, ${MOVE} poslední sestupují.`
      : k === QUAL ? `Všichni ostatní profíci. Jezdí se v rozjížďkách po 16, počítá se <b>průměr bodů na závod</b> (min. 5 závodů). ${MOVE} nejlepší postupují do 5. ligy.`
        : `${MOVE} nejlepší postupují do ${lgName(k - 1)}, ${MOVE} poslední sestupují ${k === LEAGUES ? 'do kvalifikace' : `do ${lgName(k + 1)}`}.`;
    body = `<p class="muted">${note} Odjeto ${Math.max(0, played)}/${ROUNDS} kol. Body za umístění: ${LG_PTS.slice(0, 10).join(', ')}…</p>${leagueTable(lgSex, k, { full: true })}`;
  } else if (lgView === 'all') {
    body = `<div class="grid2 tight">${[1, 2, 3, 4, 5].map((q) => `<div><h3>${lgName(q)}</h3>${leagueTable(lgSex, q)}</div>`).join('')}<div><h3>Kvalifikace (top 16)</h3>${leagueTable(lgSex, QUAL, { limit: 16 })}</div></div>`;
  } else {
    const J = w.cur.junior[lgView];
    const rows = Object.entries(J).map(([id, x]) => ({ m: w.marbles[id], ...x })).filter((x) => x.m && (lgView === 'kid' || x.m.sex === lgSex)).sort((a, b) => b.pts - a.pts).slice(0, 50);
    const title = lgView === 'kid' ? 'Žáci (společně)' : lgSex === 'f' ? 'Dorostenky' : 'Dorostenci';
    body = `<h2>${title} – průběžné pořadí sezóny</h2><table class="t"><tr><th></th><th>Kulička</th><th>Věk</th><th class="n">OVR</th><th class="n">Potenciál</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${rows.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}${x.m.academy ? ` <span class="muted" title="akademie">✈${x.m.academy}</span>` : ''}</td><td>${ageStr(x.m)}</td><td class="n">${ovr(x.m, w.day)}</td><td class="n muted">${potOvr(x.m)}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table>`;
  }
  return `<div class="subtabs">${tabs}</div>${body}`;
}

// ---------------------------------------------------------------- sezóna: kola a poháry
function season() {
  const s = seasonOf(w.day), d = dayInSeason(w.day);
  const winners = {};
  for (const r of w.races) {
    if (seasonOf(r.d) !== s) break;
    if (r.comp === 'league' && r.lg === 1) winners[`${dayInSeason(r.d)}:${r.sx}`] = r;
  }
  const rows = Array.from({ length: ROUNDS }, (_, i) => {
    const day = 3 + i * WEEK_DAYS;
    const v = w.cur.venues[`${i}:1`];
    const cell = (sx) => { const r = winners[`${day}:${sx}`]; return r ? `${mid(r.res[0])}${r.live ? ' <span class="tag">živě</span>' : ''}` : ''; };
    return `<tr class="${day === d ? 'cur' : ''}"><td class="n">${i + 1}.</td><td class="muted">den ${day}</td><td>${v ? `${flag(v.nat)} ${esc(v.city)}` : '<span class="muted">–</span>'}</td><td>${cell('m')}</td><td>${cell('f')}</td></tr>`;
  }).join('');
  const evRow = (tier, day, label) => {
    const evs = w.cur.events.filter((e) => e.tier === tier);
    const fin = (sx) => w.cur.done.find((e) => e.tier === tier && e.sx === sx);
    const st = (sx) => { const f = fin(sx); if (f) return `🥇 ${mid(f.win)}${f.ru != null ? ` <span class="muted">· 🥈 ${shortName(getMarble(w, f.ru))}</span>` : ''}`; const e = evs.find((q) => q.sx === sx); return e ? `<span class="muted">ve hře ${e.alive.length} z ${e.field.length}</span>` : ''; };
    const e0 = evs[0];
    return `<tr><td>${tierTag(tier)} <b>${e0 ? esc(e0.name) : label}</b>${e0 ? ` ${flag(e0.nat)}` : ''}<br><span class="muted small">od ${day}. dne${e0?.sig ? ' · ' + e0.sig.map((q) => SEGMENTS[q]?.name || q).join(' · ') : ''}</span></td><td>♂ ${st('m')}</td><td>♀ ${st('f')}</td></tr>`;
  };
  return `<h2>🗓 Sezóna ${s}</h2>
    <div class="grid2"><section><h3>Kola 1. ligy – vítězové</h3><p class="muted">Ligy jedou každý 5. den (3., 8., 13. … 98. den), všech 5 lig a kvalifikace najednou.</p>
    <table class="t cal"><tr><th class="n">Kolo</th><th></th><th>Místo</th><th>♂ Vítěz</th><th>♀ Vítězka</th></tr>${rows}</table></section>
    <section><h3>Poháry a reprezentace</h3><table class="t">
      ${evRow('CUP', CUP_DAY, 'Světový pohár')}
      ${isOlyS(s) ? evRow('OG', OLY_DAY, 'Olympijské hry') : `<tr><td colspan="3" class="muted">🏅 Olympiáda je jednou za rok kuliček – příště v sezóně ${[1, 2, 3].map((q) => s + q).find(isOlyS)}.</td></tr>`}
      <tr><td>🏃 <b>Smíšená štafeta národů</b><br><span class="muted small">${RELAY_DAY}. den · 8 nejlepších zemí, 2 muži + 2 ženy</span></td><td colspan="2">${w.cur.relay ? `🥇 ${flag(w.cur.relay)} ${NATIONS[w.cur.relay].name}` : ''}</td></tr></table>
      <p class="muted">Světový pohár: všech 80 kuliček z lig + ${CUP_QUAL} nejlepších z kvalifikace, vyřazovací rozjížďky po 8, postupují první čtyři. Tady se rodí senzace – kulička z nižší ligy může vyřadit mistra.
      Olympiáda: nejlepší podle lig, nejvýš 2 kuličky za zemi.</p>
      <h3>Body v lize</h3><table class="t small"><tr>${LG_PTS.map((_, i) => `<th class="n">${i + 1}.</th>`).join('')}</tr><tr>${LG_PTS.map((p) => `<td class="n">${p}</td>`).join('')}</tr></table>
    </section></div>`;
}

// ---------------------------------------------------------------- země
let natSort = 'top';
function nations() {
  const all = alive(w);
  const rows = NATION_IDS.map((n) => {
    const ms = all.filter((m) => m.nat === n);
    const pros = ms.filter((m) => m.status === 'pro');
    const best = (sx) => pros.filter((m) => m.sex === sx && m.rank).sort((a, b) => a.rank - b.rank)[0];
    const S = w.nat[n];
    return { n, N: NATIONS[n], alive: ms.length, pm: pros.filter((m) => m.sex === 'm').length, pf: pros.filter((m) => m.sex === 'f').length, l1: pros.filter((m) => m.lg === 1).length, lgs: pros.filter((m) => m.lg && m.lg <= LEAGUES).length, bm: best('m'), bf: best('f'), S };
  });
  const key = { top: (r) => r.l1 * 100 + r.lgs, champ: (r) => r.S.champ * 1000 + r.S.wins, cups: (r) => r.S.cups, wins: (r) => r.S.wins, og: (r) => r.S.og[0] * 1e6 + r.S.og[1] * 1e3 + r.S.og[2], pop: (r) => r.N.pop, sport: (r) => r.N.sport, alive: (r) => r.alive, l1s: (r) => r.S.l1 }[natSort];
  rows.sort((a, b) => key(b) - key(a));
  const th = (k, t) => `<th class="n"><a class="srt ${natSort === k ? 'on' : ''}" data-ns="${k}">${t}</a></th>`;
  return `<h2>🌐 Země</h2><p class="muted">Kolik kuliček v zemi závodí, závisí na obyvatelstvu a sportovní kultuře; kultura navíc zlepšuje trénink. Velké sportovní země proto vychovávají nejvíc hvězd – ale talent se může narodit kdekoli
    a největší talenty ze slabých zemí občas odcházejí do zahraničních akademií (✈). Klikni na zemi pro detail.</p>
    <table class="t nat"><tr><th>Země</th>${th('pop', 'Obyvatel')}${th('sport', 'Sport. kultura')}${th('alive', 'Kuliček')}<th class="n">Profíci ♂/♀</th>${th('top', 'V 1. lize')}<th>Nejlepší ♂</th><th>Nejlepší ♀</th>${th('champ', '🏆 Mistři 1. ligy')}${th('wins', 'Výhry v 1. lize')}${th('cups', '🏆 Poháry')}${th('og', '🏅 OH')}<th class="n">🏃</th>${th('l1s', 'Sezón v 1. lize')}</tr>
    ${rows.map((r) => `<tr><td>${natLink(r.n)}</td><td class="n">${r.N.pop >= 10 ? Math.round(r.N.pop) : r.N.pop} mil.</td><td class="n"><span class="sbar"><i style="width:${Math.round(r.N.sport * 100)}%"></i></span></td><td class="n">${r.alive}</td><td class="n">${r.pm}/${r.pf}</td><td class="n"><b>${r.l1 || ''}</b>${r.lgs ? ` <span class="muted">(${r.lgs} v ligách)</span>` : ''}</td>
      <td>${r.bm ? `${mlink(r.bm)} <span class="muted">${where(r.bm)}</span>` : ''}</td><td>${r.bf ? `${mlink(r.bf)} <span class="muted">${where(r.bf)}</span>` : ''}</td>
      <td class="n">${r.S.champ || ''}</td><td class="n">${r.S.wins || ''}</td><td class="n">${r.S.cups || ''}</td><td class="n">${r.S.og.some(Boolean) ? r.S.og.join('/') : ''}</td><td class="n">${r.S.relay || ''}</td><td class="n">${r.S.l1 || ''}</td></tr>`).join('')}</table>`;
}
function nationDetail(n) {
  const N = NATIONS[n], S = w.nat[n];
  const everyone = alive(w).concat(w.dead).filter((m) => m.nat === n);
  const pros = alive(w).filter((m) => m.nat === n && m.status === 'pro').sort((a, b) => (a.lg || 9) - (b.lg || 9) || (a.rank || 9999) - (b.rank || 9999));
  const legends = everyone.filter((m) => titleCount(m) || m.titles.length).sort((a, b) => b.titles.length - a.titles.length || titleCount(b) - titleCount(a)).slice(0, 15);
  const youth = alive(w).filter((m) => m.nat === n && (m.status === 'kid' || m.status === 'dorost')).sort((a, b) => potOvr(b) - potOvr(a)).slice(0, 8);
  return `<div class="prof"><h2>${flag(n)} ${esc(N.name)}</h2>
    <p class="muted">${N.pop} mil. obyvatel · sportovní kultura ${Math.round(N.sport * 100)} % · podíl na světě kuliček ${(NAT_SHARE[n] * 100).toFixed(1)} % · města: ${N.cities.join(', ')}</p>
    <p>🏆 ${S.champ}× mistr 1. ligy · ${S.wins} výher v 1. lize · 🏆 ${S.cups}× Světový pohár · 🏅 ${S.og[0]}/${S.og[1]}/${S.og[2]} · 🏃 ${S.relay}× štafeta · ${S.l1} sezón v 1. lize</p>
    <div class="grid2"><section><h3>Profesionálové</h3>${marbleTable(pros.slice(0, 30), ['lg', 'age', 'ovr', 'titles'])}</section>
    <section><h3>Legendy</h3>${marbleTable(legends, ['status', 'best', 'champ', 'titles'])}<h3>Největší talenty v mládeži</h3>${marbleTable(youth, ['status', 'age', 'ovr', 'pot'])}</section></div></div>`;
}

function marbleTable(list, cols) {
  const H = { ovr: 'OVR', age: 'Věk', wins: 'Výhry', status: 'Status', titles: 'Tituly', champ: '🏆 1. liga', races: 'Závody', lg: 'Liga', best: 'Nejlépe', pot: 'Potenciál' };
  return `<table class="t"><tr><th>Kulička</th>${cols.map((c) => `<th class="${c === 'age' || c === 'status' || c === 'lg' || c === 'best' ? '' : 'n'}">${H[c]}</th>`).join('')}</tr>${list.map((m) => `<tr><td>${flag(m.nat)} ${sexIcon(m)} ${mlink(m)}</td>${cols.map((c) => {
    switch (c) {
      case 'ovr': return `<td class="n"><b>${m.died === null ? ovr(m, w.day) : m.peak || '–'}</b></td>`;
      case 'age': return `<td>${ageStr(m)}</td>`;
      case 'wins': return `<td class="n">${m.career.wins}</td>`;
      case 'races': return `<td class="n">${m.career.races}</td>`;
      case 'titles': return `<td class="n">${titleCount(m) || ''}</td>`;
      case 'champ': return `<td class="n">${m.tw?.L1 || ''}</td>`;
      case 'lg': return `<td>${m.lg && m.died === null ? `${lgTag(m.lg)} ${posOf(m)}.` : '<span class="muted">–</span>'}</td>`;
      case 'best': return `<td class="muted">${bestStr(m.bestRank)}</td>`;
      case 'pot': return `<td class="n muted">${m.pot ? potOvr(m) : ''}</td>`;
      case 'status': return `<td>${stat(m)}</td>`;
      default: return '<td></td>';
    }
  }).join('')}</tr>`).join('')}</table>`;
}

// ---------------------------------------------------------------- kuličky
let mf = { q: '', status: 'pro', nat: '', sex: '', sort: 'rank', page: 0 };
function marbles() {
  let list = mf.status === 'dead' ? w.dead.slice() : alive(w);
  if (mf.status && mf.status !== 'dead' && mf.status !== 'all') list = list.filter((m) => m.status === mf.status);
  if (mf.nat) list = list.filter((m) => m.nat === mf.nat);
  if (mf.sex) list = list.filter((m) => m.sex === mf.sex);
  if (mf.q) { const q = mf.q.toLowerCase(); list = list.filter((m) => fullName(m).toLowerCase().includes(q)); }
  const key = {
    rank: (m) => -(m.died === null && m.rank ? m.rank : 9999), ovr: (m) => (m.died === null ? ovr(m, w.day) : m.peak || 0), titles: (m) => titleCount(m) + m.titles.length / 100,
    champ: (m) => (m.tw?.L1 || 0) + titleCount(m) / 1000, age: (m) => -m.born, young: (m) => m.born, races: (m) => m.career.races, pot: (m) => (m.pot ? potOvr(m) : 0),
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
    <select id="fn">${opt('', 'všechny země', mf.nat)}${NATION_IDS.slice().sort((a, b) => NATIONS[a].name.localeCompare(NATIONS[b].name, 'cs')).map((n) => opt(n, NATIONS[n].name, mf.nat)).join('')}</select>
    <select id="fo">${opt('rank', 'řadit: liga', mf.sort)}${opt('ovr', 'řadit: hodnocení', mf.sort)}${opt('titles', 'řadit: tituly', mf.sort)}${opt('champ', 'řadit: mistr 1. ligy', mf.sort)}${opt('races', 'řadit: závody', mf.sort)}${opt('pot', 'řadit: potenciál', mf.sort)}${opt('young', 'řadit: nejmladší', mf.sort)}${opt('age', 'řadit: nejstarší', mf.sort)}</select>
    <span class="muted">${list.length} kuliček</span>
    ${pages > 1 ? `<span class="pager"><button data-pg="-1">‹</button> ${mf.page + 1}/${pages} <button data-pg="1">›</button></span>` : ''}
  </div>${marbleTable(slice, ['status', 'age', 'lg', 'ovr', 'best', 'champ', 'titles'])}`;
}
function bindMarbleFilters() {
  const upd = () => { mf = { ...mf, q: $('fq').value, status: $('fs').value, nat: $('fn').value, sex: $('fx').value, sort: $('fo').value, page: 0 }; render(); $('fq').focus(); $('fq').setSelectionRange(9e9, 9e9); };
  $('fq').oninput = upd; $('fs').onchange = upd; $('fx').onchange = upd; $('fn').onchange = upd; $('fo').onchange = upd;
}

// ---------------------------------------------------------------- historie a rekordy
function history() {
  if (!w.history.length) return '<p class="muted">Zatím neskončila žádná sezóna.</p>';
  const nat = (n) => (n ? flag(n) + ' ' + n : '–');
  const ev = (h, sx, t) => h.big.filter((e) => e.sx === sx && e.tier === t).map((e) => mid(e.win)).join(' ') || '<span class="muted">–</span>';
  const row = (h, sx) => {
    const L = h.lg?.[sx] || { top: [], champs: {}, up: {} };
    return `<td>${mid(L.champs[1])}${L.top[0] ? ` <span class="muted">${L.top[0][1]} b.</span>` : ''}</td><td class="muted">${L.top.slice(1, 3).map((t) => shortName(getMarble(w, t[0]) || { first: '?', last: '' })).join(', ')}</td>
      <td>${ev(h, sx, 'CUP')}</td><td>${ev(h, sx, 'OG')}</td><td class="small">${(L.up[1] || []).map((id) => mid(id)).join(' ')}</td>`;
  };
  return `<h2>📜 Síň historie</h2><table class="t hist"><tr><th>Sezóna</th><th></th><th>🏆 Mistr 1. ligy</th><th>2.–3.</th><th>🏆 Světový pohár</th><th>🏅 Olympiáda</th><th>⬆ Postup do 1. ligy</th><th>🏃 Štafeta</th><th>⭐ Nováček</th></tr>${w.history.slice().reverse().map((h) => `
    <tr><td rowspan="2"><b>S${h.s}</b></td><td>♂</td>${row(h, 'm')}<td rowspan="2">${nat(h.relay)}</td><td>${mid(h.awards.rookie)}</td></tr>
    <tr class="f"><td>♀</td>${row(h, 'f')}<td>${mid(h.awards.rookieF)}</td></tr>`).join('')}</table>`;
}
// rodiny: příjmení po otci (lastBase + země)
function dynasties(all) {
  const fam = new Map();
  for (const m of all) {
    if (!m.lastBase) continue;
    const k = m.nat + ':' + m.lastBase;
    const f = fam.get(k) || { key: k, base: m.lastBase, nat: m.nat, n: 0, titles: 0, big: 0, best: null };
    f.n++; f.titles += titleCount(m); f.big += m.titles.length;
    if (!f.best || m.titles.length > f.best.titles.length || (m.titles.length === f.best.titles.length && titleCount(m) > titleCount(f.best))) f.best = m;
    fam.set(k, f);
  }
  const list = [...fam.values()].filter((f) => f.n >= 2 && f.titles).sort((a, b) => b.big - a.big || b.titles - a.titles).slice(0, 15);
  return `<h2>👑 Nejslavnější rodiny</h2><table class="t"><tr><th></th><th>Rod</th><th class="n">Členů</th><th class="n">Velkých titulů</th><th class="n">Titulů celkem</th><th>Největší hvězda</th></tr>${list.map((f, i) => `<tr><td>${i + 1}.</td><td>${flag(f.nat)} <b>${esc(f.base)}</b></td><td class="n">${f.n}</td><td class="n">${f.big}</td><td class="n">${f.titles}</td><td>${mlink(f.best)} <span class="muted">${titleCount(f.best)} titulů</span></td></tr>`).join('')}</table>`;
}

let recSex = '';
function records() {
  const all = alive(w).concat(w.dead).filter((m) => !recSex || m.sex === recSex);
  const pros = all.filter((m) => m.career.races > 0);
  const top = (list, f, n = 10) => list.filter((m) => f(m) > 0).sort((a, b) => f(b) - f(a)).slice(0, n);
  const box = (title, list, f, fmt = (v) => v) => `<section class="rec"><h3>${title}</h3><ol>${list.map((m) => `<li>${flag(m.nat)} ${mlink(m)} <b>${fmt(f(m))}</b>${m.died !== null ? ' <span class="muted">✝</span>' : ''}</li>`).join('')}</ol></section>`;
  const winners = all.filter((m) => m.firstWin != null);
  const lived = w.dead.filter((m) => m.died != null);
  const tabs = [['', 'Všichni'], ['m', '♂ Muži'], ['f', '♀ Ženy']].map(([k, t]) => `<button data-rsx="${k}" class="${recSex === k ? 'active' : ''}">${t}</button>`).join('');
  return `<h2>📊 Rekordy</h2><div class="subtabs">${tabs}</div><div class="recs">
    ${box('🏆 Nejvíc titulů mistra 1. ligy', top(all, (m) => m.tw?.L1 || 0), (m) => m.tw.L1)}
    ${box('🏁 Nejvíc výher v 1. lize', top(all, (m) => m.l1w || 0), (m) => m.l1w)}
    ${box('🔝 Nejvíc kol v čele 1. ligy', top(all, (m) => m.no1w || 0), (m) => m.no1w)}
    ${box('🏆 Nejvíc Světových pohárů', top(all, (m) => m.tw?.CUP || 0), (m) => m.tw.CUP)}
    ${box('🏅 Olympijské medaile', top(all, (m) => (m.og ? m.og[0] * 100 + m.og[1] * 10 + m.og[2] : 0)), (m) => m.og.join('/'))}
    ${box('Nejvíc titulů celkem', top(all, titleCount), titleCount)}
    ${box('Nejvíc vyhraných závodů', top(pros, (m) => m.career.wins), (m) => m.career.wins)}
    ${box('Nejvíc závodů', top(pros, (m) => m.career.races), (m) => m.career.races)}
    ${box('Nejvyšší hodnocení', top(all, (m) => m.peak || 0), (m) => m.peak || 0)}
    ${box('Nejmladší vítěz(ka) v 1. lize', top(winners, (m) => 1e6 - (m.firstWin - m.born)), (m) => (m.firstWin - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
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
  const tw = m.tw || {};
  const twRow = TW.filter(([k]) => tw[k]).map(([k, t]) => `<span class="tier ${k}">${t} ×${tw[k]}</span>`).join(' ');
  const row = !deadRec && m.lg ? tabRow(w, m.sex, m.lg, m.id) : null;
  return `<div class="prof">
    <div class="ph"><div class="bigpic"><img src="${marblePic(m, 160)}"><div class="gloss"></div></div>
      <div><h2>${flag(m.nat)} ${esc(fullName(m))}</h2>
      <p>${sexIcon(m)} ${stat(m)} · ${ageStr(m)} · ${natLink(m.nat)}${m.academy ? ` · ✈ akademie: ${natLink(m.academy)}` : ''}</p>
      <p class="muted">${g(m, 'Narozen', 'Narozena')} ${dateStr(m.born < 0 ? 0 : m.born)}${m.born < 0 ? ' (před založením světa)' : ''}${deadRec ? ` · ${g(m, 'zemřel', 'zemřela')} ${dateStr(m.died)}` : ''}${m.proSince != null ? ` · profi od S${Math.max(1, m.proSince)}` : ''}</p>
      ${(!deadRec && m.lg) || m.bestRank ? `<p class="rk">${!deadRec && m.lg ? `${lgTag(m.lg)} <b class="ovr">${posOf(m)}.</b> místo${row ? ` (${row.p} b., ${row.w} výher)` : ''} ${move(m)} · ` : ''}nejlépe <b>${bestStr(m.bestRank)}</b>${m.no1w ? ` · 🔝 ${m.no1w} kol v čele 1. ligy` : ''}${m.l1w ? ` · 🏁 ${m.l1w} výher v 1. lize` : ''}</p>` : ''}
      ${c ? `<p class="phys">⌀ <b>${(c.phys.r * 2).toFixed(1)} mm</b> · váha <b>${(c.phys.w * 20).toFixed(1)} g</b> · pružnost <b>${Math.round(c.phys.b * 100)}</b> · hodnocení <b class="ovr">${ovr(m, w.day)}</b></p>` : ''}
      ${m.egg ? `<p class="eggnote">${m.egg === 'legend' ? '⭐ Slavné sportovní příjmení' : m.egg === 'legendFirst' ? '⭐ Rodiče ' + g(m, 'ho', 'ji') + ' pojmenovali po legendě' : '😄 Jazykový vtípek'} – takové jméno dostávají hlavně velké talenty.</p>` : ''}
      ${trait ? `<p>🧠 <b>${tName}</b> – ${trait.desc}${fav ? ` · ❤ oblíbená překážka: <b>${fav}</b>` : ''}</p>` : ''}
      ${twRow ? `<p class="twrow">Tituly: ${twRow}</p>` : ''}
      ${m.titles.length ? `<div class="titles">${m.titles.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      </div></div>
    <div class="grid2"><section>
      ${m.genes?.budget ? `<p class="muted">🧬 Genetický talent: <b>${Math.round(m.genes.budget)}</b> (průměr 66)${m.genes.prodigy ? ' · zázračné dítě' : ''}</p>` : ''}
      ${bars ? `<h3>Vlastnosti <span class="muted">(světlý pruh = odhad skautů, kam to může dotáhnout)</span></h3>${bars}` : ''}
      ${spark}
      <h3>Kariéra</h3><table class="t small"><tr><th></th><th class="n">Závody</th><th class="n">Výhry</th><th class="n">Pódia</th><th class="n">Tituly</th></tr>
        <tr><td>Profi</td><td class="n">${m.career.races}</td><td class="n">${m.career.wins}</td><td class="n">${m.career.podiums}</td><td class="n">${titleCount(m)}</td></tr>
        <tr><td>Mládež</td><td class="n">${m.junior.races}</td><td class="n">${m.junior.wins}</td><td class="n">${m.junior.podiums}</td><td class="n">–</td></tr></table>
      ${fam.length ? `<h3>Rodina</h3><p>${fam.join('<br>')}</p>` : ''}
    </section><section>
      ${seasons.length ? `<h3>Po sezónách</h3><table class="t small"><tr><th>S</th><th>Kategorie</th><th>Liga</th><th class="n">Závody</th><th class="n">Výhry</th><th class="n">Tituly</th><th class="n">Body</th></tr>${seasons.map((r) => `<tr><td>S${r.s}</td><td>${stat(m, r.cat)}</td><td>${r.lg ? `${lgTag(r.lg)} ${r.pos}.` : ''}</td><td class="n">${r.races}</td><td class="n">${r.w}</td><td class="n">${r.tt || ''}</td><td class="n">${r.pts}</td></tr>`).join('')}</table>` : ''}
      ${m.events?.length ? `<h3>Životní příběh</h3><ul class="life">${m.events.slice().reverse().map(([d, t]) => `<li><span class="d">${dateStr(Math.max(0, d))}</span>${richText(t)}</li>`).join('')}</ul>` : ''}
    </section></div></div>`;
}

function openModal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hidden'); $('modalBody').scrollTop = 0; }

// ---------------------------------------------------------------- události
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-m]');
  if (a) { e.preventDefault(); openModal(profile(+a.dataset.m)); return; }
  const nl = e.target.closest('[data-n]');
  if (nl) { e.preventDefault(); openModal(nationDetail(nl.dataset.n)); return; }
  const t = e.target.closest('#tabs button');
  if (t) { tab = t.dataset.tab; $('modal').classList.add('hidden'); render(); return; }
  const ls = e.target.closest('[data-lsex]');
  if (ls) { lgSex = ls.dataset.lsex; render(); return; }
  const lv = e.target.closest('[data-lv]');
  if (lv) { lgView = lv.dataset.lv; render(); return; }
  const td = e.target.closest('[data-td]');
  if (td) { tdSel = td.dataset.td; localStorage.setItem('marble-world-td', tdSel); render(); return; }
  const tsx = e.target.closest('[data-tdsx]');
  if (tsx) { tdSex = tsx.dataset.tdsx; localStorage.setItem('marble-world-tdsx', tdSex); render(); return; }
  if (e.target.closest('[data-skip]')) { toNextRound(); return; }
  const ns = e.target.closest('[data-ns]');
  if (ns) { natSort = ns.dataset.ns; render(); return; }
  const rsx = e.target.closest('[data-rsx]');
  if (rsx) { recSex = rsx.dataset.rsx; render(); return; }
  const lvb = e.target.closest('[data-live]');
  if (lvb) { goLive(+lvb.dataset.live); return; }
  const pg = e.target.closest('[data-pg]');
  if (pg) { mf.page = Math.max(0, mf.page + +pg.dataset.pg); render(); return; }
  if (e.target.id === 'modal' || e.target.id === 'modalClose') $('modal').classList.add('hidden');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('modal').classList.add('hidden'); });
$('dayBtn').onclick = () => step(1);
$('weekBtn').onclick = () => toNextRound();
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
window.world = { get w() { return w; }, set w(v) { w = v; }, step, render, createWorld, runDay, planDay, standings, evById: (id) => evById(w, id) };
