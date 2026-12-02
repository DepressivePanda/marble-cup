// Svět kuliček – simulace na pozadí: život, vývoj, ligy, poháry, draft, statistiky.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
import { makeRng } from './rng.js';
import {
  SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, makeMarble, current, ovr, potOvr, ageOf, gauss, clamp, fullName, shortName, tag, g,
} from './people.js';
import { ALL } from './maps.js';

export const WORLD_KEY = 'marble-world-v1'; // starý formát (localStorage)
const DB_NAME = 'marble-world', DB_STORE = 'world';
export const LIVE_KEY = 'marble-live-race';
export const LIVE_RESULT_KEY = 'marble-live-result';
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
export const LEAGUES = ['Extraliga', '1. liga', '2. liga'];
export const SEXES = ['m', 'f'];
export const lgName = (l, sx) => LEAGUES[l] + (sx === 'f' ? ' žen' : '');
const LG_GEN = ['Extraligy', '1. ligy', '2. ligy'], LG_ACC = ['Extraligu', '1. ligu', '2. ligu'];
const sxGen = (sx) => (sx === 'f' ? ' žen' : '');
const ROSTER = 6;
const AGE = { kid: 0.6, dorost: 1.2, draft: 1.7 };
const TARGET_ALIVE = 1000;

export const CAL = {
  league: (d) => d >= 4 && d <= 94 && (d - 4) % 5 === 0,
  junior: (d) => d >= 2 && d <= 97 && (d - 2) % 5 === 0,
  cup: { 30: 'Kvalifikace', 45: 'Osmifinále', 60: 'Semifinále', 70: 'Finále' },
  ms: { 80: 'Skupina 1', 84: 'Skupina 2', 88: 'Skupina 3', 92: 'Finále' },
  relay: 96,
};
export const RELAY_LEGS = 4;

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
  relay: { stamina: 0.4, accel: 0.4 },
  rollers: { speed: 0.6, technique: 0.4 }, flippers: { luck: 1, racecraft: 0.3 }, fans: { technique: 0.5, luck: 0.5 }, magnet: { accel: 0.6, luck: 0.5 },
};

// ---------------------------------------------------------------- založení světa
export function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
  const rng = makeRng(seed + ':genesis');
  const w = {
    v: 3, seed, day: 0, nextId: 1, marbles: {}, dead: [], stables: [], news: [], history: [], races: [], nextRaceId: 1, today: null, cur: null, used: {},
  };
  let k = 0;
  const nicks = rng.shuffle(NICKS);
  for (const nat of NATION_IDS) {
    CITIES[nat].forEach((city) => {
      const hue = Math.round(rng.range(0, 360));
      // každý klub má mužský a ženský tým – ženy mají vlastní ligy a poháry
      w.stables.push({ id: 'S' + (k + 1), sex: 'm', name: `${city} ${nicks[k]}`, city, nat, hue, league: 0, titles: [], hist: [] });
      w.stables.push({ id: 'W' + (k + 1), sex: 'f', name: `${city} ${nicks[k]} ženy`, city, nat, hue: (hue + 25) % 360, league: 0, titles: [], hist: [] });
      k++;
    });
  }
  // ligy náhodně (zvlášť muži a ženy)
  for (const sx of SEXES) rng.shuffle(w.stables.filter((st) => st.sex === sx)).forEach((st, i) => { st.league = Math.floor(i / 8); });

  // počáteční populace všech věků
  let guard = 0;
  while (Object.keys(w.marbles).length < TARGET_ALIVE && guard++ < 5000) {
    const age = rng.range(0, 9);
    const m = makeMarble(rng, { id: w.nextId++, born: -Math.round(age * YEAR_DAYS), nat: rng.pick(NATION_IDS), used: w.used });
    if (age >= m.genes.life) continue;
    w.marbles[m.id] = m;
  }
  // rozdělení do stájí podle síly (silnější do vyšších lig, s náhodou)
  for (const sx of SEXES) {
    const adults = alive(w).filter((m) => { const a = ageOf(m, 0); return m.sex === sx && a >= AGE.draft && a < 3.4; });
    adults.sort((a, b) => ovr(b, 0) + gauss(rng) * 5 - (ovr(a, 0) + gauss(rng) * 5));
    const byLeague = [0, 1, 2].map((l) => w.stables.filter((st) => st.league === l && st.sex === sx));
    let idx = 0;
    for (let l = 0; l < 3; l++) {
      for (let round = 0; round < ROSTER; round++) {
        for (const st of rng.shuffle(byLeague[l])) {
          const m = adults[idx++];
          if (!m) break;
          m.stable = st.id; m.status = 'pro';
          m.draft = { s: 0, pick: null, stable: st.id };
        }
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
  // počáteční manželství dospělých
  const singles = rng.shuffle(alive(w).filter((m) => ageOf(m, 0) >= 2.2));
  for (const a of singles) {
    if (a.spouse || !rng.chance(0.65)) continue;
    const b = singles.find((q) => !q.spouse && q !== a && q.sex !== a.sex && q.nat === a.nat && Math.abs(ageOf(q, 0) - ageOf(a, 0)) < 0.8);
    if (b) { a.spouse = b.id; b.spouse = a.id; a.marriedAt = b.marriedAt = 0; }
  }
  newSeasonState(w);
  news(w, `🌍 Vznikl nový svět kuliček. ${Object.keys(w.marbles).length} kuliček, ${w.stables.length / 2} klubů s mužským i ženským týmem, 3 ligy mužů a 3 ligy žen.`, 'big');
  return w;
}

// ---------------------------------------------------------------- pomocníci
export const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
export const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
export const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
export const stableOf = (w, id) => w.stables.find((s) => s.id === id);
let deadIdx = null, deadIdxLen = -1, deadIdxW = null;
export function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  if (deadIdxW !== w || deadIdxLen !== w.dead.length) { deadIdx = new Map(w.dead.map((m) => [m.id, m])); deadIdxLen = w.dead.length; deadIdxW = w; }
  return deadIdx.get(id) || null;
}
export const roster = (w, sid) => alive(w).filter((m) => m.stable === sid && m.status === 'pro');

function news(w, text, kind = '', ids = []) {
  w.news.unshift({ d: w.day, t: text, k: kind, ids });
  if (w.news.length > 800) w.news.length = 800;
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
    cups: { m: { alive: null, round: null, winner: null }, f: { alive: null, round: null, winner: null } },
    ms: { m: { pts: {}, final: null, champion: null }, f: { pts: {}, final: null, champion: null }, relay: null, relayOrder: null },
  };
  for (const st of w.stables) w.cur.league[st.id] = { pts: 0, w: 0, races: 0 };
  for (const sx of SEXES) for (const n of NATION_IDS) w.cur.ms[sx].pts[n] = 0;
}

function seasonRec(m, s, extra = {}) {
  let r = m.seasons.find((q) => q.s === s);
  if (!r) { r = { s, st: m.stable, lg: m.stable ? null : null, cat: m.status, races: 0, w: 0, pod: 0, pts: 0 }; m.seasons.push(r); }
  Object.assign(r, extra);
  return r;
}

// ---------------------------------------------------------------- trať pro závod
export function makeTrack(rng, n = 6, venue = '', legs = 0) {
  const pool = rng.shuffle(ALL).slice(0, n);
  const seq = [];
  const per = legs ? Math.ceil(n / legs) : 0;
  let queues = 0;
  pool.forEach((key, i) => {
    if (key === 'sieve') seq.push({ type: 'sieve', thr: +rng.range(18.5, 21.5).toFixed(1) });
    else if (key === 'scale') seq.push({ type: 'scale', thr: +rng.range(0.92, 1.1).toFixed(2), trap: rng.chance(0.4) });
    else seq.push(key);
    // štafeta: fronta = předávka; jinak jedna fronta uprostřed
    if (legs ? (i + 1) % per === 0 && queues < legs - 1 && i < n - 1 : i === 2 && n > 4) { seq.push('queue'); queues++; }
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

  const living = alive(w);
  if (CAL.league(d)) {
    const round = (d - 4) / 5 + 1;
    for (const sx of SEXES) {
      for (let l = 0; l < 3; l++) {
        const stables = w.stables.filter((st) => st.league === l && st.sex === sx);
        const host = stables[(round + l) % stables.length];
        const used = new Set();
        for (const part of ['A', 'B']) {
          const entrants = [], teamOf = {};
          for (const st of stables) {
            const m = pick(roster(w, st.id), used);
            if (!m) continue;
            used.add(m.id); entrants.push(m.id); teamOf[m.id] = st.id;
          }
          add({ comp: 'league', lg: l, sx, title: `${lgName(l, sx)} · ${round}. kolo · závod ${part}`, entrants, teamOf, importance: 1, track: makeTrack(rng, 6, `${host.city}`) });
        }
      }
    }
  }
  if (CAL.junior(d)) {
    // žáci jezdí společně, od dorostu zvlášť chlapci a dívky
    const cats = [['kid', null, 'Žáci'], ['dorost', 'm', 'Dorostenci'], ['dorost', 'f', 'Dorostenky'], ['amateur', 'm', 'Amatéři'], ['amateur', 'f', 'Amatérky']];
    for (const [cat, sx, label] of cats) {
      const list = rng.shuffle(living.filter((m) => m.status === cat && (!sx || m.sex === sx)).map((m) => m.id));
      const nh = Math.ceil(list.length / 8);
      const heats = Array.from({ length: nh }, () => []);
      list.forEach((id, i) => heats[i % nh].push(id));
      heats.forEach((h, i) => { if (h.length >= 3) add({ comp: cat, sx, title: `${label} · rozjížďka ${i + 1}`, entrants: h, importance: 0.6, track: makeTrack(rng, 4, cat === 'kid' ? 'Dětské hřiště' : cat === 'dorost' ? 'Akademie' : 'Okresní dráha') }); });
    }
  }
  if (CAL.cup[d]) {
    const stage = CAL.cup[d];
    for (const sx of SEXES) {
      const cup = w.cur.cups[sx];
      let entrants;
      if (d === 30) {
        const pros = living.filter((m) => m.status === 'pro' && m.sex === sx).sort((a, b) => ovr(b, day) - ovr(a, day)).slice(0, 56);
        const jr = living.filter((m) => m.status === 'dorost' && m.sex === sx).sort((a, b) => (w.cur.junior.dorost[b.id]?.pts || 0) - (w.cur.junior.dorost[a.id]?.pts || 0)).slice(0, 8);
        entrants = pros.concat(jr).map((m) => m.id);
        cup.alive = entrants.slice();
      } else entrants = (cup.alive || []).filter((id) => w.marbles[id] && w.marbles[id].died === null);
      if (!entrants.length) continue;
      const nh = Math.max(1, Math.round(entrants.length / 8));
      const ordered = entrants.map((id) => w.marbles[id]).sort((a, b) => ovr(b, day) - ovr(a, day));
      const heats = Array.from({ length: nh }, () => []);
      ordered.forEach((m, i) => { const r = Math.floor(i / nh); heats[r % 2 ? nh - 1 - (i % nh) : i % nh].push(m.id); });
      const name = sx === 'f' ? 'Zlatý pohár žen' : 'Zlatý pohár';
      heats.forEach((h, i) => add({ comp: 'cup', sx, stage: d, title: `${name} · ${stage}${nh > 1 ? ` · rozjížďka ${i + 1}` : ''}`, entrants: h, importance: d === 70 ? 1.8 : 1.2, track: makeTrack(rng, d === 70 ? 9 : 6, name) }));
    }
  }
  if (CAL.ms[d]) {
    for (const sx of SEXES) {
      const entrants = [], teamOf = {};
      for (const nat of NATION_IDS) {
        const pros = living.filter((m) => m.status === 'pro' && m.nat === nat && m.sex === sx).sort((a, b) => ovr(b, day) - ovr(a, day)).slice(0, 4);
        const m = d === 92 ? pros[0] : pros.sort((a, b) => (ovr(b, day) - fresh(b) * 2 + b.form) - (ovr(a, day) - fresh(a) * 2 + a.form))[0];
        if (m) { entrants.push(m.id); teamOf[m.id] = nat; }
      }
      add({ comp: 'ms', sx, stage: d, title: `MS národů ${sx === 'f' ? 'žen' : 'mužů'} · ${CAL.ms[d]}`, entrants, teamOf, importance: d === 92 ? 2 : 1.4, track: makeTrack(rng, d === 92 ? 9 : 6, 'MS národů') });
    }
  }
  if (d === CAL.relay) {
    // smíšená štafeta národů: 2 muži + 2 ženy, předávka ve frontách
    const teams = [];
    for (const nat of NATION_IDS) {
      const best = (sx) => living.filter((m) => m.status === 'pro' && m.nat === nat && m.sex === sx).sort((a, b) => ovr(b, day) - ovr(a, day)).slice(0, 2);
      const M = best('m'), F = best('f');
      if (M.length < 2 || F.length < 2) continue;
      const pattern = rng.pick(['mfmf', 'fmfm', 'mffm', 'fmmf']);
      const pools = { m: M.slice(), f: F.slice() };
      teams.push({ nat, legs: [...pattern].map((sx) => pools[sx].shift().id) });
    }
    if (teams.length >= 2) {
      add({ comp: 'relay', title: 'MS národů · Smíšená štafeta', teams, entrants: teams.flatMap((t) => t.legs), importance: 1.6, track: makeTrack(rng, 8, 'MS národů', RELAY_LEGS) });
    }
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
  const scoreOf = (id) => {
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
  };
  if (race.comp === 'relay') {
    // štafeta: součet úseků (každý úsek je kratší → menší rozptyl)
    const teams = race.teams.map((t) => {
      const legs = t.legs.map(scoreOf);
      return { id: t.nat, sc: legs.reduce((a, l) => a + l.sc, 0) / legs.length + gauss(rng) * 2, legs };
    }).sort((a, b) => b.sc - a.sc);
    const base = 30 + keys.length * 8 + rng.range(-3, 3);
    return { order: teams.map((t) => t.id), times: teams.map((t) => +(base + (teams[0].sc - t.sc) * 0.32).toFixed(2)) };
  }
  const scored = race.entrants.map(scoreOf);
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
    const ok = (id) => w.marbles[id] && w.marbles[id].died === null;
    if (race.comp === 'relay') {
      race.teams = race.teams.filter((t) => t.legs.every(ok));
      if (race.teams.length < 2) continue;
      applyRelay(w, race, live[race.id] || simulateRace(w, race, rng), !!live[race.id]);
      continue;
    }
    race.entrants = race.entrants.filter(ok);
    if (race.entrants.length < 2) continue;
    const res = live[race.id] || simulateRace(w, race, rng);
    applyResult(w, race, res, !!live[race.id]);
  }
  if (d === 100) endSeason(w, rng);

  w.day++;
  w.today = null;
  if (dayInSeason(w.day) === 1) newSeasonState(w);
}

const fame = (m) => Math.log1p(m.career.wins + 6 * m.titles.length + 0.15 * m.junior.wins);

function life(w, rng) {
  const day = w.day;
  // úmrtí
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    if (age >= m.genes.life || rng.chance(0.000012)) {
      m.died = day;
      const notable = m.titles.length || m.career.wins >= 5;
      event(m, w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ve věku ${age.toFixed(1)} let.`);
      if (notable) news(w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ${m.titles.length >= 3 ? 'legenda ' : ''}${link(m)} (${age.toFixed(1)} let)${m.career.wins ? ` – ${m.career.wins} vítězství` : ''}${m.titles.length ? `, ${m.titles.length} titulů` : ''}.`, m.titles.length >= 3 ? 'dead big' : 'dead', [m.id]);
      const sp = m.spouse && w.marbles[m.spouse];
      if (sp) { sp.spouse = null; sp.exes = (sp.exes || []).concat(m.id); event(sp, w, `🖤 ${g(sp, 'Ovdověl', 'Ovdověla')} – ${g(m, 'zemřel manžel', 'zemřela manželka')} ${link(m)}.`); }
      bury(w, m);
    }
  }
  const all = alive(w);
  // svatby – úspěšní se častěji berou s úspěšnými
  const singles = all.filter((m) => !m.spouse && (() => { const a = ageOf(m, day); return a >= 1.9 && a <= 4.6; })());
  const men = singles.filter((m) => m.sex === 'm'), women = singles.filter((m) => m.sex === 'f');
  for (const a of men) {
    if (!rng.chance(1 / 140) || !women.length) continue;
    let best = null, bs = -1e9;
    for (let k = 0; k < 8; k++) {
      const b = rng.pick(women);
      if (b.spouse || (a.parents && b.parents && a.parents[0] === b.parents[0])) continue;
      const dAge = Math.abs(ageOf(a, day) - ageOf(b, day));
      if (dAge > 1) continue;
      const sc = -Math.abs(fame(a) - fame(b)) * 1.2 + (a.nat === b.nat ? 0.8 : 0) - dAge + gauss(rng) * 0.5;
      if (sc > bs) { bs = sc; best = b; }
    }
    if (!best || (a.nat !== best.nat && !rng.chance(0.3))) continue;
    a.spouse = best.id; best.spouse = a.id; a.marriedAt = best.marriedAt = day;
    event(a, w, `💍 Oženil se s ${link(best)}.`);
    event(best, w, `💍 Vdala se za ${link(a)}.`);
    const stars = [a, best].filter((m) => m.titles.length);
    if (stars.length === 2) news(w, `💍 Svatba roku! ${link(a)} a ${link(best)} – dohromady ${a.titles.length + best.titles.length} titulů.`, 'big', [a.id, best.id]);
    else if (stars.length) news(w, `💍 ${link(stars[0])} ${g(stars[0], 'se oženil', 'se vdala')} – ${g(stars[0], 'nevěstou je', 'ženichem je')} ${link(stars[0] === a ? best : a)}.`, 'birth', [a.id, best.id]);
  }
  // narození – jen v rodinách; porodnost se drží kolem cílové populace
  const n = all.length;
  const pBirth = 0.0042 * clamp((TARGET_ALIVE / Math.max(1, n)) ** 1.6, 0.25, 3);
  for (const mother of all) {
    if (mother.sex !== 'f' || !mother.spouse) continue;
    const age = ageOf(mother, day);
    if (age < 2 || age > 4.4) continue;
    const father = w.marbles[mother.spouse];
    if (!father || !rng.chance(pBirth)) continue;
    const twins = rng.chance(0.03) ? 2 : 1;
    for (let t = 0; t < twins; t++) {
      const nat = father.nat === mother.nat ? father.nat : rng.pick([father.nat, mother.nat]);
      const kid = makeMarble(rng, { id: w.nextId++, born: day, nat, father, mother, used: w.used });
      w.marbles[kid.id] = kid;
      father.children.push(kid.id); mother.children.push(kid.id);
      event(kid, w, `👶 ${g(kid, 'Narodil se', 'Narodila se')} – rodiče ${link(father)} a ${link(mother)}${twins > 1 ? ' (dvojče)' : ''}.`);
      event(mother, w, `👶 ${g(kid, 'Narodil se syn', 'Narodila se dcera')} ${link(kid)}.`);
      event(father, w, `👶 ${g(kid, 'Narodil se syn', 'Narodila se dcera')} ${link(kid)}.`);
      const leg = [father, mother].filter((p) => p.titles.length);
      if (leg.length) news(w, `👶 ${leg.length > 1 ? 'Legendám' : 'Legendě'} ${leg.map(link).join(' a ')} ${g(kid, 'se narodil syn', 'se narodila dcera')} ${link(kid)}${twins > 1 ? ' (dvojčata!)' : ''}.`, 'birth', [kid.id]);
    }
  }
  // stárnutí, kategorie, forma
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    if (m.status === 'baby' && age >= AGE.kid) { m.status = 'kid'; event(m, w, `🏁 ${g(m, 'Začal', 'Začala')} závodit v kategorii Žáci.`); }
    else if (m.status === 'kid' && age >= AGE.dorost) { m.status = 'dorost'; event(m, w, `⬆ ${g(m, 'Postoupil', 'Postoupila')} do dorostu.`); }
    m.form = clamp(m.form * 0.9 + gauss(rng) * 1.1, -6, 6);
  }
}

function bury(w, m) {
  delete w.marbles[m.id];
  const keep = m.titles.length || m.career.wins >= 5 || m.career.races >= 60 || m.junior.wins >= 30;
  const rec = {
    id: m.id, sex: m.sex, first: m.first, last: m.last, lastBase: m.lastBase, egg: m.egg, nick: m.nick, nat: m.nat, born: m.born, died: m.died,
    status: 'dead', stable: m.stable, look: m.look, phys: m.phys, trait: m.trait, career: m.career, junior: m.junior, titles: m.titles,
    draft: m.draft, parents: m.parents, children: m.children, spouse: m.spouse, exes: m.exes, peak: m.peak, retiredAt: m.retiredAt,
    firstWin: m.firstWin, seasons: m.seasons, genes: { life: m.genes.life, budget: m.genes.budget },
  };
  if (keep) { rec.events = m.events; rec.ovrHist = m.ovrHist; rec.pot = m.pot; rec.keep = 1; }
  w.dead.push(rec);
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
      const D = (w.cur.drivers[id] ||= { pts: 0, w: 0, pod: 0, races: 0, lg: race.lg, sx: m.sex });
      D.pts += pts; D.races++; if (i === 0) D.w++; if (i < 3) D.pod++; D.lg = race.lg; D.sx = m.sex;
    } else if (race.comp === 'kid' || race.comp === 'dorost' || race.comp === 'amateur') {
      const J = (w.cur.junior[race.comp][id] ||= { pts: 0, w: 0, races: 0 });
      J.pts += pts; J.races++; if (i === 0) J.w++;
    } else if (race.comp === 'ms') {
      const nat = race.teamOf[id];
      w.cur.ms[race.sx].pts[nat] += pts * (race.stage === 92 ? 2 : 1);
    }
    if (i === 0) {
      if (pro) {
        if (m.career.wins === 1) m.firstWin = day;
        event(m, w, `🏆 ${g(m, 'Vyhrál', 'Vyhrála')}: ${race.title}${liveRun ? ' (živě)' : ''}`);
        const n = m.career.wins;
        if ([1, 10, 25, 50, 100, 200].includes(n)) news(w, n === 1 ? `🎉 ${link(m)} slaví první profi vítězství (${race.title}).` : `🏅 ${link(m)} má ${n}. profi vítězství!`, n >= 25 ? 'big' : '', [m.id]);
      } else if (m.streak === 6 && (m.status === 'kid' || m.status === 'dorost')) {
        news(w, `🌟 Talent! ${link(m)} (${ageOf(m, day).toFixed(1)} let) ${g(m, 'vyhrál', 'vyhrála')} 6 závodů v řadě v kategorii ${m.status === 'kid' ? 'Žáci' : 'Dorost'}.`, 'talent', [m.id]);
        event(m, w, `🌟 6 vítězství v řadě – ${g(m, 'mluví se o něm', 'mluví se o ní')} jako o talentu.`);
      }
    }
    if (res.notes?.[id] === 'zázrak' && i === 0 && pro) news(w, `🤯 Zázrak! ${link(m)} ${g(m, 'vyhrál', 'vyhrála')} ${race.title} z posledního místa.`, 'hot', [m.id]);
  });

  if (race.comp === 'cup') {
    const cup = w.cur.cups[race.sx];
    const adv = order.slice(0, race.stage === 70 ? 1 : 4);
    cup.alive = (cup.alive || []).filter((id) => !race.entrants.includes(id)).concat(adv);
    cup.round = race.stage;
    if (race.stage === 70) {
      const m = w.marbles[order[0]];
      cup.winner = m.id;
      title(w, m, `🥇 Zlatý pohár${sxGen(race.sx)} S${s}`);
      news(w, `🥇 ${link(m)} ${g(m, 'vyhrál', 'vyhrála')} Zlatý pohár${sxGen(race.sx)}!`, 'big', [m.id]);
    }
  }
  if (race.comp === 'ms' && race.stage === 92) {
    const m = w.marbles[order[0]];
    const MS = w.cur.ms[race.sx];
    MS.final = m.id;
    title(w, m, `🌍 ${g(m, 'Mistr', 'Mistryně')} světa S${s}`);
    const best = Object.entries(MS.pts).sort((a, b) => b[1] - a[1])[0][0];
    MS.champion = best;
    news(w, `🌍 MS národů ${race.sx === 'f' ? 'žen' : 'mužů'} vyhrává ${NATIONS[best].name}! Finále ${g(m, 'ovládl', 'ovládla')} ${link(m)}.`, 'big', [m.id]);
  }

  w.races.unshift({
    id: race.id, d: day, comp: race.comp, lg: race.lg, sx: race.sx, title: race.title, venue: race.track.venue, seq: race.track.seq.map(seqKey),
    res: order, t: res.times?.slice(0, order.length), live: liveRun || undefined, teamOf: race.teamOf,
  });
  if (w.races.length > 600) w.races.length = 600;
}

// smíšená štafeta: výsledek po národech, body a medaile pro všechny čtyři úseky
function applyRelay(w, race, res, liveRun) {
  const day = w.day, s = seasonOf(day);
  const order = res.order.filter((nat) => race.teams.some((t) => t.nat === nat));
  order.forEach((nat, i) => {
    const team = race.teams.find((t) => t.nat === nat);
    for (const id of team.legs) {
      const m = w.marbles[id];
      m.lastRace = day;
      m.career.races++; if (i === 0) m.career.wins++; if (i < 3) m.career.podiums++;
      const rec = seasonRec(m, s, { cat: m.status, st: m.stable });
      rec.races++; if (i === 0) rec.w++; if (i < 3) rec.pod++;
      if (i < 3) event(m, w, `${['🥇', '🥈', '🥉'][i]} Smíšená štafeta MS S${s} (${NATIONS[nat].name})${liveRun ? ' – živě' : ''}`);
      if (i === 0) title(w, m, `🌍 ${g(m, 'Mistr', 'Mistryně')} světa ve smíšené štafetě S${s}`);
    }
  });
  const win = race.teams.find((t) => t.nat === order[0]);
  w.cur.ms.relay = order[0]; w.cur.ms.relayOrder = order;
  news(w, `🏃 Smíšenou štafetu MS vyhrává ${NATIONS[order[0]].name}: ${win.legs.map((id) => link(w.marbles[id])).join(' → ')}.`, 'big', win.legs);
  w.races.unshift({
    id: race.id, d: day, comp: 'relay', title: race.title, venue: race.track.venue, seq: race.track.seq.map(seqKey),
    res: order, relay: race.teams.map((t) => ({ nat: t.nat, legs: t.legs })), t: res.times?.slice(0, order.length), live: liveRun || undefined,
  });
  if (w.races.length > 600) w.races.length = 600;
}

function title(w, m, t) {
  m.titles.push(t);
  event(m, w, t);
}

// ---------------------------------------------------------------- konec sezóny
function endSeason(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const C = w.cur;
  const hist = {
    s, leagues: [], leaguesF: [], awards: {}, cup: C.cups.m.winner, cupF: C.cups.f.winner, ms: C.ms.m.champion, msFinal: C.ms.m.final,
    msF: C.ms.f.champion, msFinalF: C.ms.f.final, relay: C.ms.relay, deaths: 0,
  };
  for (const sx of SEXES) {
    // tabulky lig
    const tables = [0, 1, 2].map((l) => w.stables.filter((st) => st.league === l && st.sex === sx)
      .sort((a, b) => C.league[b.id].pts - C.league[a.id].pts || C.league[b.id].w - C.league[a.id].w));
    tables.forEach((tab, l) => {
      (sx === 'f' ? hist.leaguesF : hist.leagues).push(tab.map((st) => ({ id: st.id, pts: C.league[st.id].pts, w: C.league[st.id].w })));
      tab.forEach((st, pos) => st.hist.push({ s, lg: l, pos: pos + 1, pts: C.league[st.id].pts }));
      const champ = tab[0];
      if (!champ) return;
      champ.titles.push(`${lgName(l, sx)} S${s}`);
      for (const m of roster(w, champ.id)) title(w, m, `🏆 ${g(m, 'Vítěz', 'Vítězka')} ${LG_GEN[l]}${sxGen(sx)} S${s} (${champ.name})`);
      news(w, `🏆 ${champ.name} ${l === 0 ? (sx === 'f' ? 'jsou mistryně Extraligy žen' : 'jsou mistři Extraligy') : `${sx === 'f' ? 'vyhrály' : 'vyhráli'} ${LG_ACC[l]}${sxGen(sx)}`} (sezóna ${s}).`, l === 0 ? 'big' : '');
    });
    // postupy / sestupy (2 týmy)
    for (let l = 0; l < 2; l++) {
      const down = tables[l].slice(-2), up = tables[l + 1].slice(0, 2);
      down.forEach((st) => { st.league = l + 1; });
      up.forEach((st) => { st.league = l; });
      news(w, `⬆ Postup do ${LG_GEN[l]}${sxGen(sx)}: ${up.map((x) => x.name).join(', ')}. ⬇ Sestup: ${down.map((x) => x.name).join(', ')}.`);
    }
  }
  // ocenění – zvlášť muži a ženy
  const drv = Object.entries(C.drivers).map(([id, D]) => ({ m: w.marbles[id], ...D })).filter((x) => x.m);
  const top = (list) => list.sort((a, b) => b.pts - a.pts || b.w - a.w)[0];
  const award = (key, label, x) => { if (!x) return; hist.awards[key] = x.m.id; title(w, x.m, `${label} S${s}`); news(w, `${label}: ${link(x.m)} (${x.pts} b.)`, 'big', [x.m.id]); };
  award('mvp', '👑 Kulička roku', top(drv.filter((x) => x.lg === 0 && x.m.sex === 'm')));
  award('mvpF', '👑 Kulička roku – ženy', top(drv.filter((x) => x.lg === 0 && x.m.sex === 'f')));
  award('rookie', '⭐ Nováček roku', top(drv.filter((x) => x.m.sex === 'm' && x.m.draft && x.m.draft.s === s)));
  award('rookieF', '⭐ Nováčka roku', top(drv.filter((x) => x.m.sex === 'f' && x.m.draft && x.m.draft.s === s)));
  const jr = (cat, sx) => Object.entries(C.junior[cat]).map(([id, J]) => ({ m: w.marbles[id], ...J })).filter((x) => x.m && (!sx || x.m.sex === sx));
  award('talent', '🌟 Talent roku', top(jr('kid')));
  award('dorost', '🎓 Dorostenec roku', top(jr('dorost', 'm')));
  award('dorostF', '🎓 Dorostenka roku', top(jr('dorost', 'f')));
  hist.top = drv.filter((x) => x.lg === 0 && x.m.sex === 'm').sort((a, b) => b.pts - a.pts).slice(0, 10).map((x) => [x.m.id, x.pts, x.w]);
  hist.topF = drv.filter((x) => x.lg === 0 && x.m.sex === 'f').sort((a, b) => b.pts - a.pts).slice(0, 10).map((x) => [x.m.id, x.pts, x.w]);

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
        const rank = drv.filter((x) => x.lg === D.lg && x.m.sex === m.sex).sort((a, b) => b.pts - a.pts).findIndex((x) => x.m === m) + 1;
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
  event(m, w, `👋 ${g(m, 'Ukončil', 'Ukončila')} kariéru ve věku ${age.toFixed(1)} let.`);
  if (from === 'pro' && (m.career.wins >= 12 || m.titles.length >= 2)) {
    news(w, `👋 Konec kariéry: ${link(m)} (${st ? st.name : ''}) – ${m.career.races} závodů, ${m.career.wins} vítězství${m.titles.length ? `, ${m.titles.length} titulů` : ''}.`, m.titles.length >= 4 ? 'big' : '', [m.id]);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- draft
function draft(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const poolAll = alive(w).filter((m) => (m.status === 'dorost' && ageOf(m, day) >= AGE.draft) || m.status === 'amateur');
  const scout = (st, m) => {
    const r = makeRng(`${w.seed}:scout:${st.id}:${m.id}`);
    const pO = potOvr(m);
    const age = ageOf(m, day);
    return 0.5 * ovr(m, day) + 0.5 * (pO + gauss(r) * 6) - Math.max(0, age - 2.4) * 15;
  };
  // pořadí: nejhorší tým minulé sezóny vybírá první (zvlášť draft mužů a žen)
  const last = w.history[w.history.length - 1];
  const rankOf = new Map();
  if (last) for (const L of [last.leagues, last.leaguesF || []]) L.forEach((tab, l) => tab.forEach((row, pos) => rankOf.set(row.id, l * 8 + pos)));
  let total = 0;
  for (const sx of SEXES) {
  const pool = poolAll.filter((m) => m.sex === sx);
  const order = w.stables.filter((st) => st.sex === sx).sort((a, b) => (rankOf.get(b.id) ?? 0) - (rankOf.get(a.id) ?? 0));
  // uvolnění nejslabších, pokud je v draftu výrazně lepší kulička
  const best = Math.max(0, ...pool.map((m) => ovr(m, day)));
  for (const st of order) {
    const ro = roster(w, st.id);
    if (ro.length >= ROSTER) {
      const worst = ro.sort((a, b) => ovr(a, day) - ovr(b, day))[0];
      if (worst && best > ovr(worst, day) + 6) {
        worst.status = 'amateur'; worst.stable = null;
        event(worst, w, `📤 ${g(worst, 'Propuštěn', 'Propuštěna')} ze stáje ${st.name}.`);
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
      if (pick === 1) news(w, `✍ Draft ${sx === 'f' ? 'žen' : 'mužů'} S${s}: jedničkou je ${link(m)} (${ageOf(m, day).toFixed(1)} let), ${g(m, 'bere ho', 'bere ji')} ${st.name}.`, 'big', [m.id]);
      pick++;
    }
  }
  total += pick - 1;
  // nedraftovaný dorost → amatéři
  for (const m of pool) if (m.status === 'dorost') { m.status = 'amateur'; event(m, w, `${g(m, 'Nebyl draftován', 'Nebyla draftována')} – závodí za amatéry.`); }
  }
  news(w, `✍ Draft sezóny ${s}: vybráno ${total} kuliček.`);
}

// ---------------------------------------------------------------- uložení (IndexedDB – stovky MB)
function openDb() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(DB_NAME, 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore(DB_STORE);
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
export async function saveWorld(w) {
  try {
    const db = await openDb();
    await new Promise((res, rej) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).put(w, 'main'); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
    return true;
  } catch (e) { console.warn('save failed', e); return false; }
}
export async function loadWorld() {
  try { localStorage.removeItem(WORLD_KEY); } catch { /* starý formát pryč */ }
  try {
    const db = await openDb();
    const w = await new Promise((res, rej) => { const rq = db.transaction(DB_STORE).objectStore(DB_STORE).get('main'); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
    db.close();
    return w && w.v === 3 ? w : null;
  } catch (e) { console.warn('load failed', e); return null; }
}
export async function deleteWorld() {
  try { const db = await openDb(); await new Promise((res) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete('main'); tx.oncomplete = res; }); db.close(); } catch { /* nic */ }
}

// štafetový tým → účastník fyzikálního závodu (úseky se střídají ve frontách)
export function toRelayRacer(w, team) {
  const legs = team.legs.map((id) => toRacer(w, w.marbles[id]));
  return { id: 'N' + team.nat, wid: team.nat, name: NATIONS[team.nat].name, short: team.nat, color: legs[0].color, nat: team.nat, legs };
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

