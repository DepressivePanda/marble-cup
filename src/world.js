// Svět kuliček – simulace na pozadí: život, vývoj, ligy, poháry, draft, statistiky.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
import { makeRng } from './rng.js';
import {
  SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, makeMarble, current, ovr, ageOf, gauss, clamp, fullName, shortName, tag,
} from './people.js';
import { ALL } from './maps.js';

export const WORLD_KEY = 'marble-world-v1';
export const LIVE_KEY = 'marble-live-race';
export const LIVE_RESULT_KEY = 'marble-live-result';
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
export const LEAGUES = ['Extraliga', '1. liga', '2. liga'];
const LG_GEN = ['Extraligy', '1. ligy', '2. ligy'], LG_ACC = ['Extraligu', '1. ligu', '2. ligu'];
const ROSTER = 6;
const AGE = { kid: 0.6, dorost: 1.2, draft: 1.7 };
const TARGET_ALIVE = 1000;

export const CAL = {
  league: (d) => d >= 4 && d <= 94 && (d - 4) % 5 === 0,
  junior: (d) => d >= 2 && d <= 97 && (d - 2) % 5 === 0,
  cup: { 30: 'Kvalifikace', 45: 'Osmifinále', 60: 'Semifinále', 70: 'Finále' },
  ms: { 80: 'Skupina 1', 84: 'Skupina 2', 88: 'Skupina 3', 92: 'Finále' },
};

const CITIES = {
  CAN: ['Toronto', 'Montreal', 'Calgary'], USA: ['Boston', 'Chicago', 'Detroit'], RUS: ['Moskva', 'Petrohrad', 'Kazaň'],
  CZE: ['Praha', 'Brno', 'Ostrava'], SWE: ['Stockholm', 'Göteborg', 'Malmö'], FIN: ['Helsinky', 'Tampere', 'Turku'],
  SVK: ['Bratislava', 'Košice', 'Žilina'], SUI: ['Curych', 'Bern', 'Davos'],
};
const NICKS = ['Blesky', 'Draci', 'Rakety', 'Vlci', 'Medvědi', 'Sokoli', 'Komety', 'Býci', 'Lvi', 'Tygři', 'Jestřábi', 'Kladiva',
  'Valouni', 'Kamzíci', 'Rysi', 'Žraloci', 'Piráti', 'Orli', 'Bizoni', 'Vosy', 'Hurikány', 'Lišky', 'Mamuti', 'Sršni'];

// váhy vlastností podle překážek (statistický model)
const OBST_W = {
  zigzag: { speed: 1, technique: 0.5 }, pegs: { technique: 0.4, luck: 1 }, spinners: { racecraft: 0.6, accel: 0.5 },
  funnel: { racecraft: 1 }, bumpers: { technique: 0.8, luck: 0.4 }, pistons: { accel: 0.8 }, paddleWheel: { accel: 0.6, technique: 0.4 },
  seesaw: { technique: 0.6, luck: 0.4 }, split: { speed: 0.5, luck: 0.8 }, pendulums: { accel: 0.7, technique: 0.5 },
  drum: { stamina: 0.6, luck: 0.6 }, shelves: { technique: 0.5, speed: 0.4, luck: 0.3 }, switcher: { speed: 0.4, luck: 0.8 },
  threeWay: { racecraft: 0.3, luck: 1 }, gates: { accel: 1 }, sieve: { speed: 0.3 }, scale: { speed: 0.3 }, queue: { accel: 0.8 },
};

// ---------------------------------------------------------------- založení světa
export function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
  const rng = makeRng(seed + ':genesis');
  const w = {
    v: 1, seed, day: 0, nextId: 1, marbles: {}, dead: [], stables: [], news: [], history: [], races: [], nextRaceId: 1, today: null, cur: null,
  };
  let k = 0;
  const nicks = rng.shuffle(NICKS);
  for (const nat of NATION_IDS) {
    CITIES[nat].forEach((city) => {
      const hue = Math.round(rng.range(0, 360));
      w.stables.push({ id: 'S' + (k + 1), name: `${city} ${nicks[k]}`, city, nat, hue, league: 0, titles: [], hist: [] });
      k++;
    });
  }
  // ligy náhodně
  rng.shuffle(w.stables).forEach((s, i) => { s.league = Math.floor(i / 8); });

  // počáteční populace všech věků
  let guard = 0;
  while (Object.keys(w.marbles).length < TARGET_ALIVE && guard++ < 5000) {
    const age = rng.range(0, 9);
    const m = makeMarble(rng, { id: w.nextId++, born: -Math.round(age * YEAR_DAYS), nat: rng.pick(NATION_IDS) });
    if (age >= m.genes.life) continue;
    w.marbles[m.id] = m;
  }
  // rozdělení do stájí podle síly (silnější do vyšších lig, s náhodou)
  const adults = alive(w).filter((m) => { const a = ageOf(m, 0); return a >= AGE.draft && a < 3.4; });
  adults.sort((a, b) => ovr(b, 0) + gauss(rng) * 5 - (ovr(a, 0) + gauss(rng) * 5));
  const byLeague = [0, 1, 2].map((l) => w.stables.filter((s) => s.league === l));
  let idx = 0;
  for (let l = 0; l < 3; l++) {
    for (let round = 0; round < ROSTER; round++) {
      for (const s of rng.shuffle(byLeague[l])) {
        const m = adults[idx++];
        if (!m) break;
        m.stable = s.id; m.status = 'pro';
        m.draft = { s: 0, pick: null, stable: s.id };
      }
    }
  }
  for (const m of alive(w)) {
    const a = ageOf(m, 0);
    if (m.status === 'pro') continue;
    m.status = a < AGE.kid ? 'baby' : a < AGE.dorost ? 'kid' : a < AGE.draft ? 'dorost' : a < 3.4 ? 'amateur' : 'retired';
    m.ovrHist.push([0, ovr(m, 0)]);
  }
  for (const m of alive(w)) if (m.status === 'pro') m.ovrHist.push([0, ovr(m, 0)]);
  newSeasonState(w);
  news(w, `🌍 Vznikl nový svět kuliček. ${Object.keys(w.marbles).length} kuliček, ${w.stables.length} stájí, 3 ligy.`, 'big');
  return w;
}

// ---------------------------------------------------------------- pomocníci
export const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
export const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
export const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
export const stableOf = (w, id) => w.stables.find((s) => s.id === id);
export function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  return w.dead.find((m) => m.id === id) || null;
}
export const roster = (w, sid) => alive(w).filter((m) => m.stable === sid && m.status === 'pro');

function news(w, text, kind = '', ids = []) {
  w.news.unshift({ d: w.day, t: text, k: kind, ids });
  if (w.news.length > 400) w.news.length = 400;
}
function event(m, w, text) {
  m.events.push([w.day, text]);
  if (m.events.length > 30) m.events.splice(3, 1); // první události (narození…) zůstávají
}
const link = (m) => `[[${m.id}|${shortName(m)}]]`;

function newSeasonState(w) {
  const s = seasonOf(w.day);
  w.cur = {
    s, league: {}, drivers: {}, junior: { kid: {}, dorost: {}, amateur: {} },
    cup: { alive: null, round: null, winner: null }, ms: { pts: {}, final: null, champion: null },
  };
  for (const st of w.stables) w.cur.league[st.id] = { pts: 0, w: 0, races: 0 };
  for (const n of NATION_IDS) w.cur.ms.pts[n] = 0;
}

function seasonRec(m, s, extra = {}) {
  let r = m.seasons.find((q) => q.s === s);
  if (!r) { r = { s, st: m.stable, lg: m.stable ? null : null, cat: m.status, races: 0, w: 0, pod: 0, pts: 0 }; m.seasons.push(r); }
  Object.assign(r, extra);
  return r;
}

// ---------------------------------------------------------------- trať pro závod
export function makeTrack(rng, n = 6, venue = '') {
  const pool = rng.shuffle(ALL).slice(0, n);
  const seq = [];
  pool.forEach((key, i) => {
    if (key === 'sieve') seq.push({ type: 'sieve', thr: +rng.range(18.5, 21.5).toFixed(1) });
    else if (key === 'scale') seq.push({ type: 'scale', thr: +rng.range(0.92, 1.1).toFixed(2), trap: rng.chance(0.4) });
    else seq.push(key);
    if (i === 2 && n > 4) seq.push('queue');
  });
  return { venue, seq, seed: 'w' + rng.int(1, 1e9) };
}
export const seqKey = (it) => (typeof it === 'string' ? it : it.type);

// ---------------------------------------------------------------- plán dne
export function planDay(w) {
  if (w.today && w.today.day === w.day) return w.today;
  const d = dayInSeason(w.day), s = seasonOf(w.day);
  const rng = makeRng(`${w.seed}:plan:${w.day}`);
  const races = [];
  const add = (r) => { r.id = w.nextRaceId++; races.push(r); };
  const day = w.day;
  const fresh = (m) => (day - m.lastRace < 4 ? 7 : 0);
  const pick = (list, used) => list.filter((m) => !used.has(m.id)).sort((a, b) => (ovr(b, day) + b.form - fresh(b)) - (ovr(a, day) + a.form - fresh(a)))[0];

  if (CAL.league(d)) {
    const round = (d - 4) / 5 + 1;
    for (let l = 0; l < 3; l++) {
      const stables = w.stables.filter((st) => st.league === l);
      const host = stables[(round + l) % stables.length];
      const used = new Set();
      for (const part of ['A', 'B']) {
        const entrants = [], teamOf = {};
        for (const st of stables) {
          const m = pick(roster(w, st.id), used);
          if (!m) continue;
          used.add(m.id); entrants.push(m.id); teamOf[m.id] = st.id;
        }
        add({ comp: 'league', lg: l, title: `${LEAGUES[l]} · ${round}. kolo · závod ${part}`, entrants, teamOf, importance: 1, track: makeTrack(rng, 6, `${host.city}`) });
      }
    }
  }
  if (CAL.junior(d)) {
    for (const [cat, label] of [['kid', 'Žáci'], ['dorost', 'Dorost'], ['amateur', 'Amatéři']]) {
      const list = rng.shuffle(alive(w).filter((m) => m.status === cat).map((m) => m.id));
      const nh = Math.ceil(list.length / 8);
      const heats = Array.from({ length: nh }, () => []);
      list.forEach((id, i) => heats[i % nh].push(id));
      heats.forEach((h, i) => { if (h.length >= 3) add({ comp: cat, title: `${label} · rozjížďka ${i + 1}`, entrants: h, importance: 0.6, track: makeTrack(rng, 4, cat === 'kid' ? 'Dětské hřiště' : cat === 'dorost' ? 'Akademie' : 'Okresní dráha') }); });
    }
  }
  if (CAL.cup[d]) {
    const stage = CAL.cup[d];
    const cup = w.cur.cup;
    let entrants;
    if (d === 30) {
      const pros = alive(w).filter((m) => m.status === 'pro').sort((a, b) => ovr(b, day) - ovr(a, day)).slice(0, 56);
      const jr = alive(w).filter((m) => m.status === 'dorost').sort((a, b) => (w.cur.junior.dorost[b.id]?.pts || 0) - (w.cur.junior.dorost[a.id]?.pts || 0)).slice(0, 8);
      entrants = pros.concat(jr).map((m) => m.id);
      cup.alive = entrants.slice();
    } else entrants = (cup.alive || []).filter((id) => w.marbles[id] && w.marbles[id].died === null);
    const nh = Math.max(1, Math.round(entrants.length / 8));
    const ordered = entrants.map((id) => w.marbles[id]).sort((a, b) => ovr(b, day) - ovr(a, day));
    const heats = Array.from({ length: nh }, () => []);
    ordered.forEach((m, i) => { const r = Math.floor(i / nh); heats[r % 2 ? nh - 1 - (i % nh) : i % nh].push(m.id); });
    heats.forEach((h, i) => add({ comp: 'cup', stage: d, title: `Zlatý pohár · ${stage}${nh > 1 ? ` · rozjížďka ${i + 1}` : ''}`, entrants: h, importance: d === 70 ? 1.8 : 1.2, track: makeTrack(rng, d === 70 ? 9 : 6, 'Zlatý pohár') }));
  }
  if (CAL.ms[d]) {
    const entrants = [], teamOf = {};
    for (const nat of NATION_IDS) {
      const pros = alive(w).filter((m) => m.status === 'pro' && m.nat === nat).sort((a, b) => ovr(b, day) - ovr(a, day)).slice(0, 4);
      const m = d === 92 ? pros[0] : pros.sort((a, b) => (ovr(b, day) - fresh(b) * 2 + b.form) - (ovr(a, day) - fresh(a) * 2 + a.form))[0];
      if (m) { entrants.push(m.id); teamOf[m.id] = nat; }
    }
    add({ comp: 'ms', stage: d, title: `Mistrovství světa národů · ${CAL.ms[d]}`, entrants, teamOf, importance: d === 92 ? 2 : 1.4, track: makeTrack(rng, d === 92 ? 9 : 6, 'MS národů') });
  }
  w.today = { day: w.day, races };
  return w.today;
}

// ---------------------------------------------------------------- statistický model závodu
export function simulateRace(w, race, rng) {
  const day = w.day;
  const seq = race.track.seq;
  const keys = seq.map(seqKey);
  const wsum = { speed: 0.5, accel: 0.3, stamina: 0.35 + 0.05 * keys.length, technique: 0.3, racecraft: 0.3, luck: 0 };
  for (const k of keys) for (const [a, v] of Object.entries(OBST_W[k] || {})) wsum[a] += v;
  const tot = wsum.speed + wsum.accel + wsum.stamina + wsum.technique + wsum.racecraft;
  const scored = race.entrants.map((id) => {
    const m = w.marbles[id];
    const c = current(m, day), A = c.attrs, P = c.phys;
    let sc = (wsum.speed * A.speed + wsum.accel * A.accel + wsum.stamina * A.stamina + wsum.technique * A.technique + wsum.racecraft * A.racecraft) / tot;
    const imp = race.importance;
    let nerve = (A.nerves - 50) * 0.12 * imp;
    if (m.trait === 'calm') nerve = Math.max(nerve, 0.5);
    if (m.trait === 'nervous' && imp > 1) nerve -= 3;
    if (m.trait === 'showman' && imp > 1.3) nerve += 2.5;
    if (m.trait === 'fighter') sc += 1;
    if (m.trait === 'rocket' && keys.includes('queue')) sc += 1.5;
    sc += nerve + m.form;
    if (keys.includes(m.fav)) sc += 2.5;
    for (const it of seq) {
      if (typeof it !== 'object') continue;
      if (it.type === 'sieve') sc += P.r * 2 < it.thr * 2 ? 5 : -2;
      if (it.type === 'scale') { const heavy = P.w >= it.thr; sc += it.trap ? (heavy ? -6 : 3) : (heavy ? 5 : -1); }
    }
    const sd = 7 * (1.25 - m.genes.consistency / 200) * (1 + 0.06 * wsum.luck);
    sc += gauss(rng) * sd;
    let inc = 0.06; if (m.trait === 'lucky') inc /= 2; if (m.trait === 'unlucky') inc *= 2;
    let note = null;
    if (rng.chance(inc)) { sc -= rng.range(8, 20); note = 'past'; } else if (rng.chance(0.03)) { sc += rng.range(8, 15); note = 'zázrak'; }
    return { id, sc, note };
  });
  scored.sort((a, b) => b.sc - a.sc);
  const base = 30 + keys.length * 8 + rng.range(-3, 3);
  return { order: scored.map((s) => s.id), times: scored.map((s) => +(base + (scored[0].sc - s.sc) * 0.32).toFixed(2)), notes: Object.fromEntries(scored.filter((s) => s.note).map((s) => [s.id, s.note])) };
}

// ---------------------------------------------------------------- odsimulování dne
export function runDay(w, live = {}) {
  const today = planDay(w);
  const d = dayInSeason(w.day), s = seasonOf(w.day);
  const rng = makeRng(`${w.seed}:day:${w.day}`);

  if (d === 1 && s > 1) draft(w, rng);
  life(w, rng);

  for (const race of today.races) {
    race.entrants = race.entrants.filter((id) => w.marbles[id] && w.marbles[id].died === null);
    if (race.entrants.length < 2) continue;
    const res = live[race.id] || simulateRace(w, race, rng);
    applyResult(w, race, res, !!live[race.id]);
  }
  if (d === 100) endSeason(w, rng);

  w.day++;
  w.today = null;
  if (dayInSeason(w.day) === 1) newSeasonState(w);
}

function life(w, rng) {
  const day = w.day;
  const all = alive(w);
  // úmrtí
  for (const m of all) {
    const age = ageOf(m, day);
    if (age >= m.genes.life || rng.chance(0.000012)) {
      m.died = day;
      const notable = m.titles.length || m.career.wins >= 5;
      event(m, w, `✝ Zemřela ve věku ${age.toFixed(1)} let.`);
      if (notable || m.career.races > 0) news(w, `✝ Zemřela ${m.titles.length ? 'legenda ' : ''}${link(m)} (${age.toFixed(1)} let)${m.career.wins ? ` – ${m.career.wins} vítězství` : ''}${m.titles.length ? `, ${m.titles.length} titulů` : ''}.`, notable ? 'dead big' : 'dead', [m.id]);
      bury(w, m);
    }
  }
  // narození
  const n = alive(w).length;
  const lam = 0.42 * clamp(TARGET_ALIVE / Math.max(1, n), 0.4, 2.2);
  let births = 0; { let L = Math.exp(-lam), p = 1; while ((p *= rng.next()) > L) births++; }
  for (let i = 0; i < births; i++) {
    const nat = rng.pick(NATION_IDS);
    const adults = alive(w).filter((m) => m.nat === nat && m.died === null && (() => { const a = ageOf(m, day); return a >= 2.2 && a <= 6; })());
    let parents = null;
    if (adults.length >= 2 && rng.chance(0.85)) {
      const a = rng.pick(adults); let b; do { b = rng.pick(adults); } while (b === a);
      parents = [a, b];
    }
    const m = makeMarble(rng, { id: w.nextId++, born: day, nat, parents });
    m.status = 'baby';
    w.marbles[m.id] = m;
    event(m, w, `👶 Narodila se${parents ? ` – rodiče ${link(parents[0])} a ${link(parents[1])}` : ''}.`);
    if (parents) {
      for (const p of parents) p.children.push(m.id);
      const leg = parents.filter((p) => p.titles.length);
      if (leg.length) news(w, `👶 ${leg.length > 1 ? 'Legendám' : 'Legendě'} ${leg.map(link).join(' a ')} se narodil potomek ${link(m)}.`, 'birth', [m.id]);
    }
    if (m.genes.prodigy && rng.chance(0.3)) news(w, `👀 Šuškanda: v ${NATIONS[nat].name} se narodila kulička ${link(m)}, prý zázračné dítě.`, 'birth', [m.id]);
  }
  // stárnutí, kategorie, forma
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    if (m.status === 'baby' && age >= AGE.kid) { m.status = 'kid'; event(m, w, '🏁 Začala závodit v kategorii Žáci.'); }
    else if (m.status === 'kid' && age >= AGE.dorost) { m.status = 'dorost'; event(m, w, '⬆ Postoupila do dorostu.'); }
    m.form = clamp(m.form * 0.9 + gauss(rng) * 1.1, -6, 6);
  }
}

function bury(w, m) {
  delete w.marbles[m.id];
  const keep = m.titles.length || m.career.wins >= 10 || m.career.races >= 100;
  const rec = {
    id: m.id, first: m.first, last: m.last, nick: m.nick, nat: m.nat, born: m.born, died: m.died, status: 'dead', last_status: m.status,
    stable: m.stable, look: m.look, phys: m.phys, trait: m.trait, career: m.career, junior: m.junior, titles: m.titles, draft: m.draft,
    parents: m.parents, children: m.children, peak: m.peak, retiredAt: m.retiredAt, genes: { life: m.genes.life },
  };
  if (keep) { rec.seasons = m.seasons; rec.events = m.events; rec.ovrHist = m.ovrHist; rec.pot = m.pot; rec.keep = 1; }
  else { delete rec.phys; delete rec.draft; delete rec.parents; delete rec.children; delete rec.genes; }
  w.dead.push(rec);
  // úložiště prohlížeče má limit – nejstarší bezvýznamné záznamy se zapomínají
  if (w.dead.length > 3000) { const i = w.dead.findIndex((q) => !q.keep); if (i >= 0) w.dead.splice(i, 1); }
}

// ---------------------------------------------------------------- výsledek závodu
function applyResult(w, race, res, liveRun) {
  const day = w.day, s = seasonOf(day);
  const pro = race.comp === 'league' || race.comp === 'cup' || race.comp === 'ms';
  const order = res.order.filter((id) => w.marbles[id]);
  order.forEach((id, i) => {
    const m = w.marbles[id];
    const pts = POINTS[i] || 0;
    m.lastRace = day;
    const C = pro ? m.career : m.junior;
    C.races++; if (i === 0) C.wins++; if (i < 3) C.podiums++;
    if (pro) C.points += pts;
    const rec = seasonRec(m, s, { cat: m.status, st: m.stable });
    rec.races++; rec.pts += pts; if (i === 0) rec.w++; if (i < 3) rec.pod++;
    m.streak = i === 0 ? (m.streak || 0) + 1 : 0;
    m.peak = Math.max(m.peak || 0, ovr(m, day));

    if (race.comp === 'league') {
      const sid = race.teamOf[id];
      const L = w.cur.league[sid]; L.pts += pts; L.races++; if (i === 0) L.w++;
      const D = (w.cur.drivers[id] ||= { pts: 0, w: 0, pod: 0, races: 0, lg: race.lg });
      D.pts += pts; D.races++; if (i === 0) D.w++; if (i < 3) D.pod++; D.lg = race.lg;
    } else if (race.comp === 'kid' || race.comp === 'dorost' || race.comp === 'amateur') {
      const J = (w.cur.junior[race.comp][id] ||= { pts: 0, w: 0, races: 0 });
      J.pts += pts; J.races++; if (i === 0) J.w++;
    } else if (race.comp === 'ms') {
      const nat = race.teamOf[id];
      w.cur.ms.pts[nat] += pts * (race.stage === 92 ? 2 : 1);
    }
    if (i === 0) {
      if (pro) {
        if (m.career.wins === 1) m.firstWin = day;
        event(m, w, `🏆 Vyhrála: ${race.title}${liveRun ? ' (živě)' : ''}`);
        const n = m.career.wins;
        if ([1, 10, 25, 50, 100, 200].includes(n)) news(w, n === 1 ? `🎉 ${link(m)} slaví první profi vítězství (${race.title}).` : `🏅 ${link(m)} má ${n}. profi vítězství!`, n >= 25 ? 'big' : '', [m.id]);
      } else if (m.streak === 6 && (m.status === 'kid' || m.status === 'dorost')) {
        news(w, `🌟 Talent! ${link(m)} (${ageOf(m, day).toFixed(1)} let) vyhrála 6 závodů v řadě v kategorii ${m.status === 'kid' ? 'Žáci' : 'Dorost'}.`, 'talent', [m.id]);
        event(m, w, '🌟 6 vítězství v řadě – mluví se o ní jako o talentu.');
      }
    }
    if (res.notes?.[id] === 'zázrak' && i === 0 && pro) news(w, `🤯 Zázrak! ${link(m)} vyhrála ${race.title} z posledního místa.`, 'hot', [m.id]);
  });

  if (race.comp === 'cup') {
    const cup = w.cur.cup;
    const adv = order.slice(0, race.stage === 70 ? 1 : 4);
    cup.alive = (cup.alive || []).filter((id) => !race.entrants.includes(id)).concat(adv);
    cup.round = race.stage;
    if (race.stage === 70) {
      const m = w.marbles[order[0]];
      cup.winner = m.id;
      title(w, m, `🥇 Zlatý pohár S${s}`);
      news(w, `🥇 ${link(m)} vyhrála Zlatý pohár!`, 'big', [m.id]);
    }
  }
  if (race.comp === 'ms' && race.stage === 92) {
    const m = w.marbles[order[0]];
    w.cur.ms.final = m.id;
    title(w, m, `🌍 Mistryně světa S${s}`);
    const best = Object.entries(w.cur.ms.pts).sort((a, b) => b[1] - a[1])[0][0];
    w.cur.ms.champion = best;
    news(w, `🌍 Mistrovství světa národů vyhrává ${NATIONS[best].name}! Finále ovládla ${link(m)}.`, 'big', [m.id]);
  }

  w.races.unshift({
    id: race.id, d: day, comp: race.comp, lg: race.lg, title: race.title, venue: race.track.venue, seq: race.track.seq.map(seqKey),
    res: order, t: res.times?.slice(0, order.length), live: liveRun || undefined, teamOf: race.teamOf,
  });
  if (w.races.length > 500) w.races.length = 500;
}

function title(w, m, t) {
  m.titles.push(t);
  event(m, w, t);
}

// ---------------------------------------------------------------- konec sezóny
function endSeason(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const hist = { s, leagues: [], awards: {}, cup: w.cur.cup.winner, ms: w.cur.ms.champion, msFinal: w.cur.ms.final, deaths: 0 };
  // tabulky lig
  const tables = [0, 1, 2].map((l) => w.stables.filter((st) => st.league === l)
    .sort((a, b) => w.cur.league[b.id].pts - w.cur.league[a.id].pts || w.cur.league[b.id].w - w.cur.league[a.id].w));
  tables.forEach((tab, l) => {
    hist.leagues.push(tab.map((st) => ({ id: st.id, pts: w.cur.league[st.id].pts, w: w.cur.league[st.id].w })));
    tab.forEach((st, pos) => st.hist.push({ s, lg: l, pos: pos + 1, pts: w.cur.league[st.id].pts }));
    const champ = tab[0];
    champ.titles.push(`${LEAGUES[l]} S${s}`);
    for (const m of roster(w, champ.id)) title(w, m, `🏆 Vítězka ${LG_GEN[l]} S${s} (${champ.name})`);
    news(w, `🏆 ${champ.name} ${l === 0 ? 'jsou mistři Extraligy' : `vyhráli ${LG_ACC[l]}`} (sezóna ${s}).`, l === 0 ? 'big' : '');
  });
  // postupy / sestupy (2 týmy)
  for (let l = 0; l < 2; l++) {
    const down = tables[l].slice(-2), up = tables[l + 1].slice(0, 2);
    down.forEach((st) => { st.league = l + 1; });
    up.forEach((st) => { st.league = l; });
    news(w, `⬆ Postup do ${LG_GEN[l]}: ${up.map((x) => x.name).join(', ')}. ⬇ Sestup: ${down.map((x) => x.name).join(', ')}.`);
  }
  // ocenění
  const drv = Object.entries(w.cur.drivers).map(([id, D]) => ({ m: w.marbles[id], ...D })).filter((x) => x.m);
  const top = (list) => list.sort((a, b) => b.pts - a.pts || b.w - a.w)[0];
  const award = (key, label, x) => { if (!x) return; hist.awards[key] = x.m.id; title(w, x.m, `${label} S${s}`); news(w, `${label}: ${link(x.m)} (${x.pts} b.)`, 'big', [x.m.id]); };
  award('mvp', '👑 Kulička roku', top(drv.filter((x) => x.lg === 0)));
  award('rookie', '⭐ Nováček roku', top(drv.filter((x) => x.m.draft && x.m.draft.s === s)));
  const jr = (cat) => Object.entries(w.cur.junior[cat]).map(([id, J]) => ({ m: w.marbles[id], ...J })).filter((x) => x.m);
  award('talent', '🌟 Talent roku', top(jr('kid')));
  award('dorost', '🎓 Dorostenka roku', top(jr('dorost')));
  hist.top = drv.filter((x) => x.lg === 0).sort((a, b) => b.pts - a.pts).slice(0, 10).map((x) => [x.m.id, x.pts, x.w]);

  // sezónní záznamy, hodnocení, konce kariér
  let quiet = 0;
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    const o = ovr(m, day);
    m.ovrHist.push([s, o]);
    if (m.ovrHist.length > 14) m.ovrHist.shift();
    if (m.status === 'pro') {
      const st = stableOf(w, m.stable);
      seasonRec(m, s, { st: m.stable, lg: st.league, cat: 'pro' });
      const D = w.cur.drivers[m.id];
      if (D) {
        const rank = drv.filter((x) => x.lg === D.lg).sort((a, b) => b.pts - a.pts).findIndex((x) => x.m === m) + 1;
        seasonRec(m, s, { rank, lg: D.lg });
      }
      const p = age < 3 ? 0 : 0.08 + (age - 3) * 0.3 + (o < 55 ? 0.15 : 0);
      if (age > m.genes.peakEnd + 1.1 || age > 4.7 || rng.chance(clamp(p, 0, 1))) { if (!retire(w, m, 'pro')) quiet++; }
    } else if (m.status === 'amateur') {
      if (age > 3.3 || (age > 2.4 && rng.chance(0.2))) retire(w, m, 'amateur');
    }
  }
  if (quiet) news(w, `👋 Kariéru ukončilo dalších ${quiet} kuliček.`);
  hist.deaths = w.dead.filter((q) => seasonOf(q.died) === s).length;
  w.history.push(hist);
}

function retire(w, m, from) {
  const age = ageOf(m, w.day);
  m.status = 'retired'; m.retiredAt = w.day;
  const st = m.stable ? stableOf(w, m.stable) : null;
  event(m, w, `👋 Ukončila kariéru ve věku ${age.toFixed(1)} let.`);
  if (from === 'pro' && (m.career.wins >= 12 || m.titles.length >= 2)) {
    news(w, `👋 Konec kariéry: ${link(m)} (${st ? st.name : ''}) – ${m.career.races} závodů, ${m.career.wins} vítězství${m.titles.length ? `, ${m.titles.length} titulů` : ''}.`, m.titles.length >= 4 ? 'big' : '', [m.id]);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- draft
function draft(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const pool = alive(w).filter((m) => (m.status === 'dorost' && ageOf(m, day) >= AGE.draft) || m.status === 'amateur');
  const scout = (st, m) => {
    const r = makeRng(`${w.seed}:scout:${st.id}:${m.id}`);
    const potOvr = (m.pot.speed * 1.2 + m.pot.accel * 1.1 + m.pot.stamina * 0.9 + m.pot.technique * 1.1 + m.pot.racecraft * 0.9 + m.pot.nerves * 0.8) / 6;
    const age = ageOf(m, day);
    return 0.5 * ovr(m, day) + 0.5 * (potOvr + gauss(r) * 6) - Math.max(0, age - 2.4) * 15;
  };
  // pořadí: nejhorší tým minulé sezóny vybírá první
  const last = w.history[w.history.length - 1];
  const rankOf = new Map();
  if (last) last.leagues.forEach((tab, l) => tab.forEach((row, pos) => rankOf.set(row.id, l * 8 + pos)));
  const order = w.stables.slice().sort((a, b) => (rankOf.get(b.id) ?? 0) - (rankOf.get(a.id) ?? 0));
  // uvolnění nejslabších, pokud je v draftu výrazně lepší kulička
  const best = Math.max(0, ...pool.map((m) => ovr(m, day)));
  for (const st of order) {
    const ro = roster(w, st.id);
    if (ro.length >= ROSTER) {
      const worst = ro.sort((a, b) => ovr(a, day) - ovr(b, day))[0];
      if (worst && best > ovr(worst, day) + 6) {
        worst.status = 'amateur'; worst.stable = null;
        event(worst, w, `📤 Propuštěna ze stáje ${st.name}.`);
      }
    }
  }
  let pick = 1;
  for (let round = 1; round <= 3; round++) {
    for (const st of order) {
      if (roster(w, st.id).length >= ROSTER) continue;
      const cands = pool.filter((m) => m.status !== 'pro');
      if (!cands.length) break;
      const m = cands.sort((a, b) => scout(st, b) - scout(st, a))[0];
      m.status = 'pro'; m.stable = st.id;
      m.draft = { s, pick, round, stable: st.id };
      event(m, w, `✍ Draft S${s}: ${pick}. volba, ${st.name}.`);
      if (pick === 1) news(w, `✍ Draft sezóny ${s}: jedničkou je ${link(m)} (${ageOf(m, day).toFixed(1)} let), bere ji ${st.name}.`, 'big', [m.id]);
      pick++;
    }
  }
  // nedraftovaný dorost → amatéři
  for (const m of pool) if (m.status === 'dorost') { m.status = 'amateur'; event(m, w, 'Nebyla draftována – závodí za amatéry.'); }
  news(w, `✍ Draft sezóny ${s}: vybráno ${pick - 1} kuliček.`);
}

// ---------------------------------------------------------------- uložení
export function saveWorld(w) {
  try { localStorage.setItem(WORLD_KEY, JSON.stringify(w)); return true; } catch (e) { console.warn('save failed', e); return false; }
}
export function loadWorld() {
  try { const w = JSON.parse(localStorage.getItem(WORLD_KEY)); return w && w.v === 1 ? w : null; } catch { return null; }
}

// kulička → účastník fyzikálního závodu
export function toRacer(w, m) {
  const c = current(m, w.day);
  return {
    id: 'M' + m.id, wid: m.id, name: shortName(m), short: tag(m), color: `hsl(${m.look.h},${m.look.s}%,${m.look.l}%)`, look: m.look,
    radius: c.phys.r, weight: c.phys.w, bounce: c.phys.b,
    perf: { speed: c.attrs.speed / 100, accel: c.attrs.accel / 100, stamina: c.attrs.stamina / 100 },
  };
}

