// Svět kuliček – uživatelské rozhraní.
import {
  createWorld, loadWorld, saveWorld, deleteWorld, runDay, planDay, alive, getMarble, seasonOf, dayInSeason, weekOf, titleCount, evById,
  toRacer, toRelayRacer, LIVE_KEY, LIVE_RESULT_KEY, SEXES, TIERS, TIER_ORDER, WEEK_PLAN, WEEK_DAYS, WEEKS, OLY_WEEK, isOlyS, RELAY_DAY,
} from './world.js';
import { ATTRS, TRAITS, current, ovr, potOvr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS, g, traitName } from './people.js';
import { NATIONS, NATION_IDS, NAT_SHARE } from './nations.js';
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
const STATUS_M = { baby: 'mimino', kid: 'žák', dorost: 'dorostenec', pro: 'profík', retired: 'v důchodu', dead: 'zesnulý' };
const STATUS_F = { baby: 'mimino', kid: 'žákyně', dorost: 'dorostenka', pro: 'profesionálka', retired: 'v důchodu', dead: 'zesnulá' };
const STATUS = { baby: 'mimina', kid: 'žáci', dorost: 'dorost', pro: 'profíci', retired: 'v důchodu', dead: 'zesnulí' };
const stat = (m, k) => (m.sex === 'm' ? STATUS_M : STATUS_F)[k ?? (m.died != null ? 'dead' : m.status)] || k;
const sexIcon = (m) => (m.sex === 'm' ? '<span class="sx m">♂</span>' : '<span class="sx f">♀</span>');
const SXN = { m: '♂ Muži', f: '♀ Ženy' };
const tierTag = (t) => `<span class="tier ${t}" title="${TIERS[t].name}">${TIERS[t].icon} ${t === 'T5' ? '500' : t === 'T2' ? '250' : t}</span>`;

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
  if (!m.rank) return '';
  if (!m.prevRank) return '<span class="mv new">nový</span>';
  const d = m.prevRank - m.rank;
  return d > 0 ? `<span class="mv up">▲${d}</span>` : d < 0 ? `<span class="mv dn">▼${-d}</span>` : '<span class="mv">–</span>';
};
const seasonTT = (m) => (m.seasons || []).find((r) => r.s === seasonOf(w.day))?.tt || 0;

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
    <p>Kuličky se tu rodí, vyrůstají, závodí od žáků přes dorost až na profesionální okruh, stárnou a umírají.
    Kulička žije zhruba desetinu lidského života (~8 let), jeden její rok má 3 sezóny po 100 dnech.</p>
    <p>Profesionálové jezdí <b>jako jednotlivci</b> – <b>světový žebříček</b>, <b>Grand Slamy</b>, Masters, série 500 a 250, Challengery,
    Futures a <b>Turnaj mistrů</b>. Ženy mají vlastní okruh. Za zemi se jezdí jen <b>olympiáda</b> a <b>smíšená štafeta národů</b>.
    Ve světě je ${NATION_IDS.length} zemí – kolik mají kuliček a jak dobře je trénují, záleží na počtu obyvatel a sportovní kultuře. Občas ale vyroste hvězda i v exotické zemi.</p>
    <p>Kterýkoli závod si můžeš pustit <b>naživo ve fyzice</b>.</p>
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
  const wk = weekOf(w.day);
  $('date').innerHTML = `Sezóna <b>${seasonOf(w.day)}</b> · den <b>${dayInSeason(w.day)}</b>/${SEASON_DAYS} <span class="muted">· ${wk + 1}. týden · rok ${Math.floor(w.day / YEAR_DAYS) + 1}</span>`;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const fn = { home, today, ranking, tours, nations, marbles, history, records }[tab] || home;
  const sc = $('content').scrollTop;
  $('content').innerHTML = fn();
  if (tab === 'marbles') bindMarbleFilters();
  $('content').scrollTop = sc;
}

// tabulka žebříčku
function rankTable(sx, from = 0, n = 10, opts = {}) {
  const list = w.rank[sx].slice(from, from + n).map((id) => w.marbles[id]).filter(Boolean);
  return `<table class="t"><tr><th class="n">#</th><th></th><th>Kulička</th>${opts.full ? '<th>Věk</th><th class="n">OVR</th><th class="n">Tituly</th><th class="n">💎</th>' : ''}<th class="n">Body</th></tr>${list.map((m) => `<tr><td class="n"><b>${m.rank}</b></td><td>${move(m)}</td><td>${flag(m.nat)} ${mlink(m)}${opts.full ? ` <span class="muted">${esc(NATIONS[m.nat].name)}</span>` : ''}</td>${opts.full ? `<td>${ageStr(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="n">${titleCount(m)}${seasonTT(m) ? ` <span class="muted">(+${seasonTT(m)})</span>` : ''}</td><td class="n">${m.tw.GS || ''}</td>` : ''}<td class="n"><b>${m.pts}</b></td></tr>`).join('')}</table>`;
}

// ---------------------------------------------------------------- přehled
function home() {
  const youth = alive(w).filter((m) => m.status === 'kid' || m.status === 'dorost')
    .map((m) => ({ m, J: w.cur.junior[m.status][m.id] })).filter((x) => x.J)
    .sort((a, b) => b.J.w - a.J.w || b.J.pts - a.J.pts).slice(0, 8);
  const counts = {};
  for (const m of alive(w)) counts[m.status] = (counts[m.status] || 0) + 1;
  const evs = (w.wk && w.wk.s === seasonOf(w.day) ? w.wk.events : []).filter((e) => !['CH', 'FU'].includes(e.tier));
  return `<div class="grid2">
    <section><h2>📰 Zprávy</h2><ul class="news">${w.news.slice(0, 70).map((n) => `<li class="${n.k}"><span class="d">${dateStr(n.d)}</span>${richText(n.t)}</li>`).join('')}</ul></section>
    <section>
      <h2>📅 Tento týden</h2>${weekBox(evs)}
      <div class="grid2 tight"><div><h2>🏆 Žebříček mužů</h2>${rankTable('m')}</div><div><h2>🏆 Žebříček žen</h2>${rankTable('f')}</div></div>
      <h2>🌟 Mládež – kdo vyhrává</h2>${youth.length ? `<table class="t">${youth.map((x) => `<tr><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td>${stat(x.m)}</td><td>${ageStr(x.m)}</td><td class="n">${x.J.w}× 🥇 / ${x.J.races}</td></tr>`).join('')}</table>` : '<p class="muted">Zatím nikdo.</p>'}
      <p class="muted">Ve světě žije ${alive(w).length} kuliček z ${new Set(alive(w).map((m) => m.nat)).size} zemí: ${counts.pro || 0} profíků, ${(counts.kid || 0) + (counts.dorost || 0)} v mládeži, ${counts.baby || 0} miminek, ${counts.retired || 0} v důchodu.</p>
    </section></div>`;
}
function weekBox(evs) {
  if (!evs.length) return '<p class="muted">Tento týden se hraje jen menší okruh.</p>';
  return `<table class="t">${evs.map((e) => `<tr><td>${tierTag(e.tier)}</td><td>${flag(e.nat)} <b>${esc(e.name)}</b>${e.sx === 'f' ? ' <span class="sx f">ženy</span>' : ''}</td><td class="muted">${e.field.length} hráčů</td><td>${e.done ? `🏆 ${mid(e.win)}` : `ve hře ${e.alive.length}`}</td></tr>`).join('')}</table>`;
}

// ---------------------------------------------------------------- dnešní závody
function today() {
  const plan = planDay(w);
  const rankOfTier = (r) => (r.comp === 'relay' ? -1 : r.comp === 'tour' ? TIER_ORDER.indexOf(r.tier) : 20);
  const races = plan.races.slice().sort((a, b) => rankOfTier(a) - rankOfTier(b) || (a.sx === 'f') - (b.sx === 'f') || (b.final ? 1 : 0) - (a.final ? 1 : 0));
  const live = w.live || {};
  const card = (r) => {
    const ents = r.entrants.map((id) => w.marbles[id]).filter(Boolean);
    const done = live[r.id];
    return `<div class="race ${r.comp} ${r.tier || ''}${r.final ? ' final' : ''}"><div class="rh"><b>${r.tier ? tierTag(r.tier) + ' ' : ''}${esc(r.title)}</b><span class="muted">📍 ${esc(r.track.venue)}</span></div>
      <div class="obs">${r.track.seq.map((it) => { const k = typeof it === 'string' ? it : it.type; const extra = k === 'sieve' ? ` ⌀<${(it.thr * 2).toFixed(0)}` : k === 'scale' ? ` ≥${Math.round(it.thr * 20)} g${it.trap ? ' past' : ''}` : ''; return `<span class="ob ${k}">${SEGMENTS[k]?.name || k}${extra}</span>`; }).join('')}</div>
      ${done ? `<div class="done">✅ Odjeto naživo – vítěz: ${r.comp === 'relay' ? flag(done.order[0]) + ' ' + NATIONS[done.order[0]].name : mlink(w.marbles[done.order[0]] || ents[0])}</div>` : ''}
      ${r.comp === 'relay' ? `<table class="t small">${r.teams.map((t) => `<tr><td>${flag(t.nat)} <b>${t.nat}</b></td><td>${t.legs.map((id) => w.marbles[id]).filter(Boolean).map((m) => `${sexIcon(m)} ${mlink(m)}`).join(' → ')}</td></tr>`).join('')}</table>`
        : `<table class="t small">${ents.map((m) => { const c = current(m, w.day); return `<tr><td class="n muted">${m.rank || '–'}</td><td>${flag(m.nat)} ${mlink(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="muted">⌀${(c.phys.r * 2).toFixed(0)} · ${(c.phys.w * 20).toFixed(1)} g</td></tr>`; }).join('')}</table>`}
      ${done ? '' : `<button class="primary" data-live="${r.id}">👁 Sledovat naživo</button>`}</div>`;
  };
  const isBig = (r) => r.comp === 'relay' || (r.comp === 'tour' && !['CH', 'FU'].includes(r.tier));
  const big = races.filter(isBig);
  const lower = races.filter((r) => r.comp === 'tour' && !isBig(r));
  const youth = races.filter((r) => r.comp !== 'tour' && r.comp !== 'relay');
  const recent = w.races.filter((r) => r.comp === 'relay' || (r.comp === 'tour' && (r.final || ['GS', 'M', 'F', 'OG'].includes(r.tier)))).slice(0, 40);
  return `<h2>🏁 Dnes – ${dateStr(w.day)}</h2>
    ${races.length ? '' : '<p class="muted">Dnes se nezávodí. Klikni na ▶ Další den.</p>'}
    <div class="races">${big.map(card).join('')}</div>
    ${lower.length ? `<details><summary>Challengery a Futures – ${lower.length} rozjížděk</summary><div class="races">${lower.map(card).join('')}</div></details>` : ''}
    ${youth.length ? `<details><summary>Mládež – ${youth.length} rozjížděk</summary><div class="races">${youth.map(card).join('')}</div></details>` : ''}
    <h2>🗒 Poslední výsledky</h2>
    <table class="t">${recent.map((r) => {
      if (r.comp === 'relay') return `<tr><td class="muted">${dateStr(r.d)}</td><td>🏃 ${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${flag(r.res[0])} ${NATIONS[r.res[0]].name}</td><td class="muted">${r.res.slice(1, 3).map((n) => NATIONS[n].name).join(', ')}</td></tr>`;
      return `<tr><td class="muted">${dateStr(r.d)}</td><td>${tierTag(r.tier)} ${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${mid(r.res[0])}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`;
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

// ---------------------------------------------------------------- žebříček
let rkSex = 'm', rkView = 'rank', rkPage = 0;
function ranking() {
  const tabs = SEXES.map((sx) => `<button data-rsex="${sx}" class="sxb ${rkSex === sx ? 'active' : ''}">${SXN[sx]}</button>`).join('') + '<span class="sep"></span>' +
    [['rank', '🏆 Světový žebříček'], ['race', '📈 Body v této sezóně'], ['kid', 'Žáci'], ['dorost', 'Dorost']].map(([k, t]) => `<button data-rk="${k}" class="${rkView === k ? 'active' : ''}">${t}</button>`).join('');
  let body = '';
  if (rkView === 'rank') {
    const per = 100, n = w.rank[rkSex].length, pages = Math.ceil(n / per);
    rkPage = Math.min(rkPage, Math.max(0, pages - 1));
    body = `<p class="muted">Body ze všech turnajů za posledních ${SEASON_DAYS} dní (jedna sezóna) – starší body vypadávají, jako v tenise. Žebříček se aktualizuje na začátku každého týdne.
      ${pages > 1 ? `<span class="pager"><button data-rpg="-1">‹</button> ${rkPage * per + 1}–${Math.min(n, rkPage * per + per)} z ${n} <button data-rpg="1">›</button></span>` : ''}</p>${rankTable(rkSex, rkPage * per, per, { full: true })}`;
  } else if (rkView === 'race') {
    const s = seasonOf(w.day);
    const list = alive(w).filter((m) => m.status === 'pro' && m.sex === rkSex).map((m) => ({ m, r: (m.seasons || []).find((q) => q.s === s) })).filter((x) => x.r && x.r.pts)
      .sort((a, b) => b.r.pts - a.r.pts).slice(0, 60);
    body = `<p class="muted">Kdo nasbíral nejvíc bodů od začátku sezóny ${s} – osm nejlepších podle žebříčku jede na Turnaj mistrů.</p><table class="t"><tr><th></th><th>Kulička</th><th class="n">Turnaje vyhrané</th><th class="n">Závody</th><th class="n">Body</th></tr>${list.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}</td><td class="n">${x.r.tt || ''}</td><td class="n">${x.r.races}</td><td class="n"><b>${x.r.pts}</b></td></tr>`).join('')}</table>`;
  } else {
    const J = w.cur.junior[rkView];
    const rows = Object.entries(J).map(([id, x]) => ({ m: w.marbles[id], ...x })).filter((x) => x.m && (rkView === 'kid' || x.m.sex === rkSex)).sort((a, b) => b.pts - a.pts).slice(0, 50);
    const title = rkView === 'kid' ? 'Žáci (společně)' : rkSex === 'f' ? 'Dorostenky' : 'Dorostenci';
    body = `<h2>${title} – průběžné pořadí sezóny</h2><table class="t"><tr><th></th><th>Kulička</th><th>Věk</th><th class="n">OVR</th><th class="n">Potenciál</th><th class="n">Z</th><th class="n">🥇</th><th class="n">Body</th></tr>${rows.map((x, i) => `<tr><td>${i + 1}.</td><td>${flag(x.m.nat)} ${mlink(x.m)}${x.m.academy ? ` <span class="muted" title="akademie">✈${x.m.academy}</span>` : ''}</td><td>${ageStr(x.m)}</td><td class="n">${ovr(x.m, w.day)}</td><td class="n muted">${potOvr(x.m)}</td><td class="n">${x.races}</td><td class="n">${x.w}</td><td class="n"><b>${x.pts}</b></td></tr>`).join('')}</table>`;
  }
  return `<div class="subtabs">${tabs}</div>${body}`;
}

// ---------------------------------------------------------------- turnaje (kalendář sezóny)
function tours() {
  const s = seasonOf(w.day), cw = weekOf(w.day);
  const done = w.cur.done;
  const rows = WEEK_PLAN.map((plan, wk) => {
    const oly = wk === OLY_WEEK && isOlyS(s);
    const tiers = oly ? ['OG'] : plan;
    const cells = tiers.map((tier, k) => {
      const base = oly ? null : w.cal[wk][k];
      const res = (sx) => done.find((e) => e.wk === wk && e.tier === tier && e.sx === sx && (!base || e.name === base.name));
      const live = (sx) => w.wk && w.wk.s === s && w.wk.wk === wk ? w.wk.events.find((e) => e.tier === tier && e.sx === sx && (!base || e.name === base.name)) : null;
      const cell = (sx) => { const r = res(sx); if (r) return `${sx === 'm' ? '♂' : '♀'} ${mid(r.win)}`; const l = live(sx); return l ? `<span class="muted">${sx === 'm' ? '♂' : '♀'} ve hře ${l.alive.length}</span>` : ''; };
      const nm = base ? base.name : (live('m') || live('f'))?.name || 'Olympijské hry';
      const nat = base ? base.nat : (live('m') || live('f'))?.nat;
      return `<div class="tv">${tierTag(tier)} ${nat ? flag(nat) : ''} <b>${esc(nm)}</b>${base?.sig ? ` <span class="muted small">${base.sig.map((k) => SEGMENTS[k]?.name || k).join(' · ')}</span>` : ''}<div class="tw">${cell('m')} ${cell('f')}</div></div>`;
    }).join('');
    const d0 = wk * WEEK_DAYS + 1;
    return `<tr class="${wk === cw ? 'cur' : ''}"><td class="muted">${wk + 1}. týden<br><span class="small">dny ${d0}–${d0 + 4}</span></td><td>${cells}${wk === WEEKS - 1 ? `<div class="tv">🏃 <b>Smíšená štafeta národů</b> <span class="muted">den ${RELAY_DAY}</span><div class="tw">${w.cur.relay ? `🥇 ${flag(w.cur.relay)} ${NATIONS[w.cur.relay].name}` : ''}</div></div>` : ''}</td></tr>`;
  }).join('');
  const pts = (t) => TIERS[t].pts;
  return `<h2>🗓 Kalendář sezóny ${s}</h2>
    <p class="muted">Každý týden se hraje hlavní turnaj (nebo dva) a pro níže postavené Challengery a Futures. Kdo kam smí, rozhoduje žebříček.
    Ve vyřazovacích kolech postupují z každé rozjížďky první čtyři. Každý velký turnaj má své tři typické překážky.
    ${isOlyS(s) ? 'Tuto sezónu jsou olympijské hry (11. týden, max. 2 kuličky za zemi).' : `Olympiáda je jednou za rok kuliček (příště v sezóně ${[1, 2, 3].map((k) => s + k).find(isOlyS)}).`}</p>
    <table class="t cal">${rows}</table>
    <h3>Body do žebříčku</h3><table class="t small"><tr><th>Turnaj</th><th class="n">Vítěz</th><th class="n">Finále 2.</th><th class="n">3.–4.</th><th class="n">5.–8.</th><th class="n">Semifinále</th><th class="n">Čtvrtfinále</th><th class="n">1. kolo</th></tr>
    ${['GS', 'M', 'OG', 'T5', 'T2', 'CH', 'FU'].map((t) => `<tr><td>${tierTag(t)} ${TIERS[t].name}</td>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<td class="n">${pts(t)[i] ?? ''}</td>`).join('')}</tr>`).join('')}
    <tr><td>${tierTag('F')} Turnaj mistrů (8 nejlepších)</td><td class="n" colspan="7">${pts('F').join(' / ')} podle konečného pořadí</td></tr></table>`;
}

// ---------------------------------------------------------------- země
let natSort = 'top';
function nations() {
  const all = alive(w);
  const rows = NATION_IDS.map((n) => {
    const ms = all.filter((m) => m.nat === n);
    const pros = ms.filter((m) => m.status === 'pro');
    const top = (sx, k) => pros.filter((m) => m.sex === sx && m.rank && m.rank <= k).length;
    const best = (sx) => pros.filter((m) => m.sex === sx && m.rank).sort((a, b) => a.rank - b.rank)[0];
    const S = w.nat[n];
    return { n, N: NATIONS[n], alive: ms.length, pm: pros.filter((m) => m.sex === 'm').length, pf: pros.filter((m) => m.sex === 'f').length, t100: top('m', 100) + top('f', 100), t10: top('m', 10) + top('f', 10), bm: best('m'), bf: best('f'), S };
  });
  const key = { top: (r) => r.t100 * 10 + r.t10, slams: (r) => r.S.slams * 1000 + r.S.titles, titles: (r) => r.S.titles, og: (r) => r.S.og[0] * 1e6 + r.S.og[1] * 1e3 + r.S.og[2], pop: (r) => r.N.pop, sport: (r) => r.N.sport, alive: (r) => r.alive, no1: (r) => r.S.no1w }[natSort];
  rows.sort((a, b) => key(b) - key(a));
  const th = (k, t) => `<th class="n"><a class="srt ${natSort === k ? 'on' : ''}" data-ns="${k}">${t}</a></th>`;
  return `<h2>🌐 Země</h2><p class="muted">Kolik kuliček v zemi závodí, závisí na obyvatelstvu a sportovní kultuře; kultura navíc zlepšuje trénink. Velké sportovní země proto vychovávají nejvíc hvězd – ale talent se může narodit kdekoli
    a největší talenty ze slabých zemí občas odcházejí do zahraničních akademií (✈). Klikni na zemi pro detail.</p>
    <table class="t nat"><tr><th>Země</th>${th('pop', 'Obyvatel')}${th('sport', 'Sport. kultura')}${th('alive', 'Kuliček')}<th class="n">Profíci ♂/♀</th>${th('top', 'Top 100')}<th>Nejlepší ♂</th><th>Nejlepší ♀</th>${th('slams', '💎 GS')}${th('titles', 'Titulů')}${th('og', '🏅 OH')}<th class="n">🏃</th>${th('no1', 'Týdnů č. 1')}</tr>
    ${rows.map((r) => `<tr><td>${natLink(r.n)}</td><td class="n">${r.N.pop >= 10 ? Math.round(r.N.pop) : r.N.pop} mil.</td><td class="n"><span class="sbar"><i style="width:${Math.round(r.N.sport * 100)}%"></i></span></td><td class="n">${r.alive}</td><td class="n">${r.pm}/${r.pf}</td><td class="n"><b>${r.t100 || ''}</b>${r.t10 ? ` <span class="muted">(${r.t10} v top 10)</span>` : ''}</td>
      <td>${r.bm ? `${mlink(r.bm)} <span class="muted">${r.bm.rank}.</span>` : ''}</td><td>${r.bf ? `${mlink(r.bf)} <span class="muted">${r.bf.rank}.</span>` : ''}</td>
      <td class="n">${r.S.slams || ''}</td><td class="n">${r.S.titles || ''}</td><td class="n">${r.S.og.some(Boolean) ? r.S.og.join('/') : ''}</td><td class="n">${r.S.relay || ''}</td><td class="n">${r.S.no1w || ''}</td></tr>`).join('')}</table>`;
}
function nationDetail(n) {
  const N = NATIONS[n], S = w.nat[n];
  const everyone = alive(w).concat(w.dead).filter((m) => m.nat === n);
  const pros = alive(w).filter((m) => m.nat === n && m.status === 'pro').sort((a, b) => (a.rank || 9999) - (b.rank || 9999));
  const legends = everyone.filter((m) => titleCount(m) || m.titles.length).sort((a, b) => b.titles.length - a.titles.length || titleCount(b) - titleCount(a)).slice(0, 15);
  const youth = alive(w).filter((m) => m.nat === n && (m.status === 'kid' || m.status === 'dorost')).sort((a, b) => potOvr(b) - potOvr(a)).slice(0, 8);
  return `<div class="prof"><h2>${flag(n)} ${esc(N.name)}</h2>
    <p class="muted">${N.pop} mil. obyvatel · sportovní kultura ${Math.round(N.sport * 100)} % · podíl na světě kuliček ${(NAT_SHARE[n] * 100).toFixed(1)} % · města: ${N.cities.join(', ')}</p>
    <p>💎 ${S.slams} grandslamů · ${S.titles} turnajových titulů · 👑 ${S.finals}× Turnaj mistrů · 🏅 ${S.og[0]}/${S.og[1]}/${S.og[2]} · 🏃 ${S.relay}× štafeta · ${S.no1w} týdnů světovou jedničkou · ${S.yearNo1}× jednička na konci sezóny</p>
    <div class="grid2"><section><h3>Profesionálové</h3>${marbleTable(pros.slice(0, 30), ['rank', 'age', 'ovr', 'titles'])}</section>
    <section><h3>Legendy</h3>${marbleTable(legends, ['status', 'best', 'titles', 'slams'])}<h3>Největší talenty v mládeži</h3>${marbleTable(youth, ['status', 'age', 'ovr', 'pot'])}</section></div></div>`;
}

function marbleTable(list, cols) {
  const H = { ovr: 'OVR', age: 'Věk', wins: 'Výhry', status: 'Status', titles: 'Tituly', slams: '💎', races: 'Závody', rank: 'Žebříček', best: 'Nejlépe', pot: 'Potenciál' };
  return `<table class="t"><tr><th>Kulička</th>${cols.map((c) => `<th class="${c === 'age' || c === 'status' ? '' : 'n'}">${H[c]}</th>`).join('')}</tr>${list.map((m) => `<tr><td>${flag(m.nat)} ${sexIcon(m)} ${mlink(m)}</td>${cols.map((c) => {
    switch (c) {
      case 'ovr': return `<td class="n"><b>${m.died === null ? ovr(m, w.day) : m.peak || '–'}</b></td>`;
      case 'age': return `<td>${ageStr(m)}</td>`;
      case 'wins': return `<td class="n">${m.career.wins}</td>`;
      case 'races': return `<td class="n">${m.career.races}</td>`;
      case 'titles': return `<td class="n">${titleCount(m) || ''}</td>`;
      case 'slams': return `<td class="n">${m.tw?.GS || ''}</td>`;
      case 'rank': return `<td class="n">${m.rank ? `<b>${m.rank}.</b>` : '<span class="muted">–</span>'}</td>`;
      case 'best': return `<td class="n">${m.bestRank ? m.bestRank + '.' : ''}</td>`;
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
    rank: (m) => -(m.rank || 9999), ovr: (m) => (m.died === null ? ovr(m, w.day) : m.peak || 0), titles: (m) => titleCount(m) + m.titles.length / 100,
    slams: (m) => (m.tw?.GS || 0) + titleCount(m) / 1000, age: (m) => -m.born, young: (m) => m.born, races: (m) => m.career.races, pot: (m) => (m.pot ? potOvr(m) : 0),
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
    <select id="fo">${opt('rank', 'řadit: žebříček', mf.sort)}${opt('ovr', 'řadit: hodnocení', mf.sort)}${opt('titles', 'řadit: tituly', mf.sort)}${opt('slams', 'řadit: grandslamy', mf.sort)}${opt('races', 'řadit: závody', mf.sort)}${opt('pot', 'řadit: potenciál', mf.sort)}${opt('young', 'řadit: nejmladší', mf.sort)}${opt('age', 'řadit: nejstarší', mf.sort)}</select>
    <span class="muted">${list.length} kuliček</span>
    ${pages > 1 ? `<span class="pager"><button data-pg="-1">‹</button> ${mf.page + 1}/${pages} <button data-pg="1">›</button></span>` : ''}
  </div>${marbleTable(slice, ['status', 'age', 'rank', 'ovr', 'best', 'titles', 'slams'])}`;
}
function bindMarbleFilters() {
  const upd = () => { mf = { ...mf, q: $('fq').value, status: $('fs').value, nat: $('fn').value, sex: $('fx').value, sort: $('fo').value, page: 0 }; render(); $('fq').focus(); $('fq').setSelectionRange(9e9, 9e9); };
  $('fq').oninput = upd; $('fs').onchange = upd; $('fx').onchange = upd; $('fn').onchange = upd; $('fo').onchange = upd;
}

// ---------------------------------------------------------------- historie a rekordy
function history() {
  if (!w.history.length) return '<p class="muted">Zatím neskončila žádná sezóna.</p>';
  const nat = (n) => (n ? flag(n) + ' ' + n : '–');
  const win = (h, sx, t) => h.big.filter((e) => e.sx === sx && e.tier === t).map((e) => `<span title="${esc(e.name)}">${mid(e.win)}</span>`).join(' ') || '–';
  return `<h2>📜 Síň historie</h2><table class="t hist"><tr><th>Sezóna</th><th></th><th>👑 Jednička</th><th>💎 Grand Slamy</th><th>👑 Turnaj mistrů</th><th>🏅 Olympiáda</th><th>🏃 Štafeta</th><th>⭐ Nováček</th></tr>${w.history.slice().reverse().map((h) => `
    <tr><td rowspan="2"><b>S${h.s}</b></td><td>♂</td><td>${mid(h.no1.m)}</td><td>${win(h, 'm', 'GS')}</td><td>${win(h, 'm', 'F')}</td><td>${win(h, 'm', 'OG')}</td><td rowspan="2">${nat(h.relay)}</td><td>${mid(h.awards.rookie)}</td></tr>
    <tr class="f"><td>♀</td><td>${mid(h.no1.f)}</td><td>${win(h, 'f', 'GS')}</td><td>${win(h, 'f', 'F')}</td><td>${win(h, 'f', 'OG')}</td><td>${mid(h.awards.rookieF)}</td></tr>`).join('')}</table>`;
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
  return `<h2>👑 Nejslavnější rodiny</h2><table class="t"><tr><th></th><th>Rod</th><th class="n">Členů</th><th class="n">Velkých titulů</th><th class="n">Turnajů</th><th>Největší hvězda</th></tr>${list.map((f, i) => `<tr><td>${i + 1}.</td><td>${flag(f.nat)} <b>${esc(f.base)}</b></td><td class="n">${f.n}</td><td class="n">${f.big}</td><td class="n">${f.titles}</td><td>${mlink(f.best)} <span class="muted">${titleCount(f.best)} titulů</span></td></tr>`).join('')}</table>`;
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
    ${box('💎 Nejvíc grandslamů', top(all, (m) => m.tw?.GS || 0), (m) => m.tw.GS)}
    ${box('🏆 Nejvíc turnajových titulů', top(all, titleCount), titleCount)}
    ${box('🔝 Nejvíc týdnů světovou jedničkou', top(all, (m) => m.no1w || 0), (m) => m.no1w)}
    ${box('👑 Nejvíc Turnajů mistrů', top(all, (m) => m.tw?.F || 0), (m) => m.tw.F)}
    ${box('🏅 Olympijské medaile', top(all, (m) => (m.og ? m.og[0] * 100 + m.og[1] * 10 + m.og[2] : 0)), (m) => m.og.join('/'))}
    ${box('🔷 Nejvíc Masters', top(all, (m) => m.tw?.M || 0), (m) => m.tw.M)}
    ${box('Nejvíc vyhraných rozjížděk', top(pros, (m) => m.career.wins), (m) => m.career.wins)}
    ${box('Nejvíc závodů', top(pros, (m) => m.career.races), (m) => m.career.races)}
    ${box('Nejvyšší hodnocení', top(all, (m) => m.peak || 0), (m) => m.peak || 0)}
    ${box('Nejmladší vítěz(ka) turnaje', top(winners, (m) => 1e6 - (m.firstWin - m.born)), (m) => (m.firstWin - m.born) / YEAR_DAYS, (v) => v.toFixed(2) + ' r.')}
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
  const twRow = TIER_ORDER.filter((t) => tw[t]).map((t) => `${tierTag(t)} ×${tw[t]}`).join(' ');
  return `<div class="prof">
    <div class="ph"><div class="bigpic"><img src="${marblePic(m, 160)}"><div class="gloss"></div></div>
      <div><h2>${flag(m.nat)} ${esc(fullName(m))}</h2>
      <p>${sexIcon(m)} ${stat(m)} · ${ageStr(m)} · ${natLink(m.nat)}${m.academy ? ` · ✈ akademie: ${natLink(m.academy)}` : ''}</p>
      <p class="muted">${g(m, 'Narozen', 'Narozena')} ${dateStr(m.born < 0 ? 0 : m.born)}${m.born < 0 ? ' (před založením světa)' : ''}${deadRec ? ` · ${g(m, 'zemřel', 'zemřela')} ${dateStr(m.died)}` : ''}${m.proSince != null ? ` · profi od S${Math.max(1, m.proSince)}` : ''}</p>
      ${m.rank || m.bestRank ? `<p class="rk">${m.rank ? `Žebříček <b class="ovr">${m.rank}.</b> (${m.pts} b.) ${move(m)} · ` : ''}nejlépe <b>${m.bestRank || '–'}.</b>${m.no1w ? ` · 🔝 ${m.no1w} týdnů jedničkou` : ''}</p>` : ''}
      ${c ? `<p class="phys">⌀ <b>${(c.phys.r * 2).toFixed(1)} mm</b> · váha <b>${(c.phys.w * 20).toFixed(1)} g</b> · pružnost <b>${Math.round(c.phys.b * 100)}</b> · hodnocení <b class="ovr">${ovr(m, w.day)}</b></p>` : ''}
      ${m.egg ? `<p class="eggnote">${m.egg === 'legend' ? '⭐ Slavné sportovní příjmení' : m.egg === 'legendFirst' ? '⭐ Rodiče ' + g(m, 'ho', 'ji') + ' pojmenovali po legendě' : '😄 Jazykový vtípek'} – takové jméno dostávají hlavně velké talenty.</p>` : ''}
      ${trait ? `<p>🧠 <b>${tName}</b> – ${trait.desc}${fav ? ` · ❤ oblíbená překážka: <b>${fav}</b>` : ''}</p>` : ''}
      ${twRow ? `<p class="twrow">Turnajové tituly: ${twRow}</p>` : ''}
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
      ${seasons.length ? `<h3>Po sezónách</h3><table class="t small"><tr><th>S</th><th>Kategorie</th><th class="n">Závody</th><th class="n">Výhry</th><th class="n">Tituly</th><th class="n">Body</th><th class="n">Žebříček</th></tr>${seasons.map((r) => `<tr><td>S${r.s}</td><td>${stat(m, r.cat)}</td><td class="n">${r.races}</td><td class="n">${r.w}</td><td class="n">${r.tt || ''}</td><td class="n">${r.pts}</td><td class="n">${r.rank ? r.rank + '.' : ''}</td></tr>`).join('')}</table>` : ''}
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
  const rs = e.target.closest('[data-rsex]');
  if (rs) { rkSex = rs.dataset.rsex; rkPage = 0; render(); return; }
  const rk = e.target.closest('[data-rk]');
  if (rk) { rkView = rk.dataset.rk; render(); return; }
  const rpg = e.target.closest('[data-rpg]');
  if (rpg) { rkPage = Math.max(0, rkPage + +rpg.dataset.rpg); render(); return; }
  const ns = e.target.closest('[data-ns]');
  if (ns) { natSort = ns.dataset.ns; render(); return; }
  const rsx = e.target.closest('[data-rsx]');
  if (rsx) { recSex = rsx.dataset.rsx; render(); return; }
  const lv = e.target.closest('[data-live]');
  if (lv) { goLive(+lv.dataset.live); return; }
  const pg = e.target.closest('[data-pg]');
  if (pg) { mf.page = Math.max(0, mf.page + +pg.dataset.pg); render(); return; }
  if (e.target.id === 'modal' || e.target.id === 'modalClose') $('modal').classList.add('hidden');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('modal').classList.add('hidden'); });
$('dayBtn').onclick = () => step(1);
$('weekBtn').onclick = () => step(WEEK_DAYS);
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
window.world = { get w() { return w; }, set w(v) { w = v; }, step, render, createWorld, runDay, planDay, evById: (id) => evById(w, id) };
