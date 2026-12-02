// Svět kuliček – simulace na pozadí: život, vývoj, profesionální okruh jednotlivců (jako tenis),
// žebříček, turnaje, olympiáda a reprezentační štafeta.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
import { makeRng } from './rng.js';
import { SEASON_DAYS, YEAR_DAYS, makeMarble, current, ovr, potOvr, ageOf, gauss, clamp, shortName, tag, g, ATTRS } from './people.js';
import { NATIONS, NATION_IDS, NAT_SHARE, natDev, hostWeight } from './nations.js';
import { ALL } from './maps.js';

export const WORLD_KEY = 'marble-world-v1'; // starý formát (localStorage)
const DB_NAME = 'marble-world', DB_STORE = 'world';
export const LIVE_KEY = 'marble-live-race';
export const LIVE_RESULT_KEY = 'marble-live-result';
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
export const SEXES = ['m', 'f'];
const AGE = { kid: 0.6, dorost: 1.2, pro: 1.7 };
const TARGET_ALIVE = 1300;
export const WEEK_DAYS = 5, WEEKS = 20;
export const RANK_WINDOW = SEASON_DAYS; // body do žebříčku platí jednu sezónu (jako 52 týdnů v tenise)
export const RELAY_LEGS = 4, RELAY_DAY = 100, RELAY_TEAMS = 8;

// Turnaje. pts: vítěz, 2., 3.–4., 5.–8., vypadl v semifinále (9.–16.), ve čtvrtfinále (17.–32.), v 1. kole (33.–64.)
export const TIERS = {
  GS: { name: 'Grand Slam', icon: '💎', pts: [2000, 1200, 720, 360, 180, 90, 10], imp: 1.8, len: 7, fin: 9 },
  F: { name: 'Turnaj mistrů', icon: '👑', pts: [1500, 1000, 750, 600, 400, 300, 200, 150], imp: 1.9, len: 7, fin: 9 },
  OG: { name: 'Olympijské hry', icon: '🏅', pts: [750, 450, 300, 150, 60, 30], imp: 1.9, len: 6, fin: 9 },
  M: { name: 'Masters', icon: '🔷', pts: [1000, 600, 360, 180, 90, 45], imp: 1.4, len: 6, fin: 8 },
  T5: { name: 'Série 500', icon: '🔶', pts: [500, 300, 180, 90, 45], imp: 1.2, len: 6, fin: 7 },
  T2: { name: 'Série 250', icon: '🔸', pts: [250, 150, 90, 45, 20], imp: 1.1, len: 5, fin: 6 },
  CH: { name: 'Challenger', icon: '▫', pts: [125, 75, 45, 25, 10], imp: 0.9, len: 5, fin: 6 },
  FU: { name: 'Futures', icon: '·', pts: [30, 18, 10, 5, 2], imp: 0.7, len: 4, fin: 5 },
};
export const TIER_ORDER = ['GS', 'F', 'OG', 'M', 'T5', 'T2', 'CH', 'FU'];
const SIZE = { GS: 64, OG: 32, M: 32, T5: 16, T2: 16, CH: 16, FU: 16, F: 8 };
// kalendář sezóny: 20 týdnů po 5 dnech; v olympijské sezóně nahradí 11. týden olympiáda
export const WEEK_PLAN = [['T2', 'T2'], ['T5', 'T2'], ['GS'], ['M'], ['T2', 'T2'], ['T5', 'T2'], ['M'], ['GS'], ['T2', 'T2'], ['M'],
  ['T5', 'T2'], ['T2', 'T2'], ['GS'], ['M'], ['T5', 'T2'], ['T2', 'T2'], ['M'], ['GS'], ['T5', 'T2'], ['F']];
export const OLY_WEEK = 10;
export const isOlyS = (s) => s % 3 === 2; // jednou za rok kuliček
const FUT_MAX = 6;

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

// ---------------------------------------------------------------- pomocníci
export const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
export const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
export const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
export const weekOf = (day) => Math.floor((dayInSeason(day) - 1) / WEEK_DAYS);
let deadIdx = null, deadIdxLen = -1, deadIdxW = null;
export function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  if (deadIdxW !== w || deadIdxLen !== w.dead.length) { deadIdx = new Map(w.dead.map((m) => [m.id, m])); deadIdxLen = w.dead.length; deadIdxW = w; }
  return deadIdx.get(id) || null;
}
export const titleCount = (m) => Object.values(m.tw || {}).reduce((a, b) => a + b, 0);
const sxs = (sx) => (sx === 'f' ? ' žen' : '');

function news(w, text, kind = '', ids = []) {
  w.news.unshift({ d: w.day, t: text, k: kind, ids });
  if (w.news.length > 800) w.news.length = 800;
}
function event(m, w, text) {
  m.events.push([w.day, text]);
  if (m.events.length > 34) m.events.splice(3, 1); // první události (narození…) zůstávají
}
const link = (m) => `[[${m.id}|${shortName(m)}]]`;
const natName = (n) => NATIONS[n]?.name || n;

function pickWeighted(rng, ids, weight) {
  const ws = ids.map(weight), tot = ws.reduce((a, b) => a + b, 0);
  let r = rng.next() * tot;
  for (let i = 0; i < ids.length; i++) { r -= ws[i]; if (r <= 0) return ids[i]; }
  return ids[ids.length - 1];
}
const pickNat = (rng) => pickWeighted(rng, NATION_IDS, (n) => NAT_SHARE[n]);
function pickCity(rng, weight, avoid = new Set()) {
  const nat = pickWeighted(rng, NATION_IDS.filter((n) => !avoid.has(n)), weight);
  return { nat, city: rng.pick(NATIONS[nat].cities) };
}

function seasonRec(m, s, extra = {}) {
  let r = m.seasons.find((q) => q.s === s);
  if (!r) { r = { s, cat: m.status, races: 0, w: 0, pod: 0, pts: 0, tt: 0 }; m.seasons.push(r); }
  Object.assign(r, extra);
  return r;
}

// ---------------------------------------------------------------- kalendář
function makeCalendar(rng) {
  const sig = () => rng.shuffle(ALL.filter((k) => k !== 'sieve' && k !== 'scale')).slice(0, 3);
  const slamHosts = new Set(), mHosts = new Set();
  return WEEK_PLAN.map((tiers) => tiers.map((tier) => {
    let p;
    if (tier === 'GS') { p = pickCity(rng, hostWeight, slamHosts); slamHosts.add(p.nat); }
    else if (tier === 'M') { p = pickCity(rng, hostWeight, mHosts); mHosts.add(p.nat); }
    else if (tier === 'F') p = pickCity(rng, hostWeight);
    else p = pickCity(rng, (n) => hostWeight(n) ** 0.5);
    const name = tier === 'GS' ? `Grand Slam ${p.city}` : tier === 'M' ? `Masters ${p.city}` : tier === 'F' ? `Turnaj mistrů ${p.city}` : tier === 'T5' ? `${p.city} Open` : `${p.city} Trophy`;
    return { tier, name, city: p.city, nat: p.nat, sig: sig() };
  }));
}

// ---------------------------------------------------------------- založení světa
export function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
  const rng = makeRng(seed + ':genesis');
  const w = {
    v: 4, seed, day: 0, nextId: 1, nextEvId: 1, marbles: {}, dead: [], news: [], history: [], races: [], nextRaceId: 1, today: null, cur: null, used: {},
    cal: makeCalendar(rng), wk: null, rank: { m: [], f: [] }, no1: { m: null, f: null },
    nat: Object.fromEntries(NATION_IDS.map((n) => [n, { slams: 0, titles: 0, finals: 0, og: [0, 0, 0], relay: 0, no1w: 0, yearNo1: 0 }])),
  };
  // počáteční populace všech věků; počet kuliček v zemi podle obyvatel a sportovní kultury
  let guard = 0;
  while (Object.keys(w.marbles).length < TARGET_ALIVE && guard++ < 6000) {
    const age = rng.range(0, 9);
    const m = makeMarble(rng, { id: w.nextId++, born: -Math.round(age * YEAR_DAYS), nat: pickNat(rng), used: w.used });
    if (age >= m.genes.life) continue;
    w.marbles[m.id] = m;
  }
  for (const m of alive(w)) {
    const a = ageOf(m, 0);
    m.status = a < AGE.kid ? 'baby' : a < AGE.dorost ? 'kid' : a < AGE.pro ? 'dorost' : a < Math.min(4.4, m.genes.peakEnd + 0.9) ? 'pro' : 'retired';
    if (m.status === 'pro') {
      m.proSince = 0;
      const o = ovr(m, 0);
      m.rp = [[-1, Math.round(Math.max(0, o - 45) ** 2 * 2.2)]]; // počáteční body podle výkonnosti (vyprší po první sezóně)
    }
    m.ovrHist.push([0, ovr(m, 0)]);
  }
  // počáteční manželství dospělých
  const singles = rng.shuffle(alive(w).filter((m) => ageOf(m, 0) >= 2.2));
  for (const a of singles) {
    if (a.spouse || !rng.chance(0.65)) continue;
    const b = singles.find((q) => !q.spouse && q !== a && q.sex !== a.sex && q.nat === a.nat && Math.abs(ageOf(q, 0) - ageOf(a, 0)) < 0.8);
    if (b) { a.spouse = b.id; b.spouse = a.id; a.marriedAt = b.marriedAt = 0; }
  }
  newSeasonState(w);
  updateRanking(w, false);
  const nn = new Set(alive(w).map((m) => m.nat)).size;
  news(w, `🌍 Vznikl nový svět kuliček: ${Object.keys(w.marbles).length} kuliček z ${nn} zemí. Profesionálové jezdí jako jednotlivci – světový žebříček, Grand Slamy, Masters a Turnaj mistrů. Ženy mají vlastní okruh.`, 'big');
  return w;
}

function newSeasonState(w) {
  w.cur = { s: seasonOf(w.day), junior: { kid: {}, dorost: {} }, done: [], relay: null, relayOrder: null };
}

// ---------------------------------------------------------------- žebříček
export function rankOrder(w, sx) {
  // seřazení profíků: nejdřív podle bodů, neklasifikovaní (nováčci) až za nimi podle výkonnosti
  const pros = alive(w).filter((m) => m.status === 'pro' && m.sex === sx);
  const day = w.day;
  return pros.sort((a, b) => (b.pts || 0) - (a.pts || 0) || ovr(b, day) - ovr(a, day));
}
function updateRanking(w, countWeek = true) {
  const cut = w.day - RANK_WINDOW;
  for (const sx of SEXES) {
    const pros = alive(w).filter((m) => m.status === 'pro' && m.sex === sx);
    for (const m of pros) {
      m.rp = (m.rp || []).filter((e) => e[0] > cut);
      m.pts = m.rp.reduce((a, e) => a + e[1], 0);
    }
    const ranked = pros.filter((m) => m.pts > 0).sort((a, b) => b.pts - a.pts || b.rp.length - a.rp.length);
    for (const m of pros) { m.prevRank = m.rank; m.rank = null; }
    ranked.forEach((m, i) => { m.rank = i + 1; if (!m.bestRank || m.rank < m.bestRank) m.bestRank = m.rank; });
    w.rank[sx] = ranked.slice(0, 400).map((m) => m.id);
    const top = ranked[0];
    if (top && countWeek) {
      top.no1w = (top.no1w || 0) + 1;
      w.nat[top.nat].no1w++;
      if (w.no1[sx] !== top.id) {
        const first = top.no1w === 1;
        news(w, `🔝 ${link(top)} (${natName(top.nat)}) ${first ? g(top, 'je poprvé v kariéře', 'je poprvé v kariéře') : g(top, 'je znovu', 'je znovu')} světovou jedničkou${sxs(sx)}!`, 'big', [top.id]);
        event(top, w, `🔝 ${first ? 'Poprvé' : 'Znovu'} světová jednička.`);
      }
      w.no1[sx] = top.id;
    }
  }
}

// ---------------------------------------------------------------- trať pro závod
export function makeTrack(rng, n = 6, venue = '', legs = 0, sig = null) {
  const rest = rng.shuffle(ALL.filter((k) => !sig || !sig.includes(k)));
  const pool = rng.shuffle((sig || []).slice(0, Math.min(sig ? sig.length : 0, n - 1)).concat(rest)).slice(0, n);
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

// ---------------------------------------------------------------- týden: přihlášky na turnaje
function startWeek(w, s, wk, rng) {
  updateRanking(w, true);
  const oly = wk === OLY_WEEK && isOlyS(s);
  const plan = oly ? ['OG'] : WEEK_PLAN[wk];
  let olyHost = null;
  if (oly) {
    const p = pickCity(rng, hostWeight);
    olyHost = { tier: 'OG', name: `Olympijské hry ${p.city}`, city: p.city, nat: p.nat, sig: rng.shuffle(ALL.filter((k) => k !== 'sieve' && k !== 'scale')).slice(0, 3) };
  }
  const events = [];
  const mk = (base, sx, field, tier = base.tier) => {
    if (field.length < 4) return;
    const n = field.length;
    const rounds = tier === 'F' ? 4 : n <= 8 ? 1 : n <= 16 ? 2 : n <= 32 ? 3 : 4;
    const start = wk * WEEK_DAYS + 1 + (tier === 'F' ? 0 : 4 - rounds);
    events.push({
      id: w.nextEvId++, tier, sx, name: base.name, city: base.city, nat: base.nat, sig: base.sig, s, wk,
      field: field.map((m) => m.id), alive: field.map((m) => m.id), next: [], pend: 0, rounds, start, gp: {}, res: {}, done: false,
    });
  };
  for (const sx of SEXES) {
    const order = rankOrder(w, sx);
    const used = new Set();
    const free = () => order.filter((m) => !used.has(m.id));
    const take = (list, n) => { const f = list.slice(0, n); f.forEach((m) => used.add(m.id)); return f; };
    // hvězdy občas vynechají menší turnaj (odpočinek)
    for (const m of order) {
      const r = m.rank || 999;
      const tier = plan[0];
      const p = tier === 'T2' ? (r <= 10 ? 0.5 : r <= 30 ? 0.2 : 0.06) : tier === 'T5' ? (r <= 10 ? 0.3 : 0.08) : tier === 'M' ? (r <= 20 ? 0.1 : 0.03) : 0;
      if (p && rng.chance(p)) used.add(m.id);
    }
    plan.forEach((tier, k) => {
      const base = tier === 'OG' ? olyHost : w.cal[wk][k];
      if (tier === 'F') { mk(base, sx, take(free(), 8)); return; }
      if (tier === 'OG') {
        // olympiáda: nejvýš 2 kuličky za zemi
        const per = {}, field = [];
        for (const m of order) { if (field.length >= SIZE.OG) break; if ((per[m.nat] || 0) >= 2) continue; per[m.nat] = (per[m.nat] || 0) + 1; field.push(m); }
        field.forEach((m) => used.add(m.id));
        mk(base, sx, field);
        return;
      }
      mk(base, sx, take(free(), SIZE[tier]));
    });
    if (plan.includes('F')) continue; // týden Turnaje mistrů – ostatní mají volno
    // challengery a futures pro zbytek
    const lower = (tier, count) => {
      const pool = take(free(), SIZE[tier] * count);
      const groups = Array.from({ length: count }, () => []);
      pool.forEach((m, i) => { const r = Math.floor(i / count); groups[r % 2 ? count - 1 - (i % count) : i % count].push(m); });
      for (const gr of groups) {
        if (gr.length < 8) continue;
        const p = pickCity(rng, (n) => NAT_SHARE[n] + 0.004);
        mk({ name: `${tier === 'CH' ? 'Challenger' : 'Futures'} ${p.city}`, city: p.city, nat: p.nat, sig: null }, sx, gr, tier);
      }
    };
    lower('CH', 2);
    const rest = free().length;
    lower('FU', clamp(Math.floor(rest / SIZE.FU) + (rest % SIZE.FU >= 8 ? 1 : 0), 0, FUT_MAX));
  }
  w.wk = { key: `${s}:${wk}`, s, wk, events };
}

const roundLabel = (size) => (size <= 8 ? 'Finále' : size <= 16 ? 'Semifinále' : size <= 32 ? 'Čtvrtfinále' : '1. kolo');
export const evById = (w, id) => w.wk?.events.find((e) => e.id === id) || null;

// ---------------------------------------------------------------- plán dne
export function planDay(w) {
  if (w.today && w.today.day === w.day) return w.today;
  const d = dayInSeason(w.day), s = seasonOf(w.day);
  const wk = Math.floor((d - 1) / WEEK_DAYS);
  const rng = makeRng(`${w.seed}:plan:${w.day}`);
  if ((d - 1) % WEEK_DAYS === 0 && (!w.wk || w.wk.key !== `${s}:${wk}`)) startWeek(w, s, wk, rng);
  const races = [];
  const add = (r) => { r.id = w.nextRaceId++; races.push(r); };
  const day = w.day;
  const living = alive(w);

  for (const ev of (w.wk && w.wk.s === s ? w.wk.events : [])) {
    const r = d - ev.start;
    if (ev.done || r < 0 || r >= ev.rounds) continue;
    const T = TIERS[ev.tier];
    const lbl = `${ev.name}${sxs(ev.sx)}`;
    const base = { comp: 'tour', ev: ev.id, tier: ev.tier, sx: ev.sx, round: r, home: ev.nat };
    const seedIdx = new Map(ev.field.map((id, i) => [id, i]));
    const ents = ev.alive.filter((id) => w.marbles[id] && w.marbles[id].died === null).sort((a, b) => seedIdx.get(a) - seedIdx.get(b));
    if (ev.tier === 'F') {
      if (r < 3) add({ ...base, final: false, title: `${lbl} · skupina, ${r + 1}. závod`, entrants: ents, importance: T.imp * 0.8, track: makeTrack(rng, T.len, ev.city, 0, ev.sig) });
      else {
        const fin = ents.slice().sort((a, b) => (ev.gp[b] || 0) - (ev.gp[a] || 0)).slice(0, 4);
        add({ ...base, final: true, title: `${lbl} · Finále`, entrants: fin, importance: T.imp, track: makeTrack(rng, T.fin, ev.city, 0, ev.sig) });
      }
      continue;
    }
    const size = 8 * 2 ** (ev.rounds - 1 - r);
    const final = r === ev.rounds - 1;
    const nh = final ? 1 : Math.max(1, Math.ceil(ents.length / 8));
    const heats = Array.from({ length: nh }, () => []);
    ents.forEach((id, i) => { const row = Math.floor(i / nh); heats[row % 2 ? nh - 1 - (i % nh) : i % nh].push(id); });
    ev.pend = nh; ev.next = [];
    heats.forEach((h, i) => add({
      ...base, final, size, title: `${lbl} · ${roundLabel(size)}${nh > 1 ? ` · rozjížďka ${i + 1}` : ''}`, entrants: h,
      importance: final ? T.imp : T.imp * 0.85, track: makeTrack(rng, final ? T.fin : T.len, ev.city, 0, ev.sig),
    }));
  }
  if (d % WEEK_DAYS === 0) {
    // mládež: žáci společně, dorost zvlášť chlapci a dívky
    const cats = [['kid', null, 'Žáci'], ['dorost', 'm', 'Dorostenci'], ['dorost', 'f', 'Dorostenky']];
    for (const [cat, sx, label] of cats) {
      const list = rng.shuffle(living.filter((m) => m.status === cat && (!sx || m.sex === sx)).map((m) => m.id));
      const nh = Math.ceil(list.length / 8);
      const heats = Array.from({ length: nh }, () => []);
      list.forEach((id, i) => heats[i % nh].push(id));
      heats.forEach((h, i) => { if (h.length >= 3) add({ comp: cat, sx, title: `${label} · rozjížďka ${i + 1}`, entrants: h, importance: 0.6, track: makeTrack(rng, 4, cat === 'kid' ? 'Dětské hřiště' : 'Akademie') }); });
    }
  }
  if (d === RELAY_DAY) {
    // smíšená štafeta národů: 2 muži + 2 ženy z nejlepších zemí podle žebříčku
    const teams = [];
    for (const nat of NATION_IDS) {
      const best = (sx) => living.filter((m) => m.status === 'pro' && m.nat === nat && m.sex === sx).sort((a, b) => (b.pts || 0) - (a.pts || 0) || ovr(b, day) - ovr(a, day)).slice(0, 2);
      const M = best('m'), F = best('f');
      if (M.length < 2 || F.length < 2) continue;
      const pattern = rng.pick(['mfmf', 'fmfm', 'mffm', 'fmmf']);
      const pools = { m: M.slice(), f: F.slice() };
      const str = M.concat(F).reduce((a, m) => a + (m.pts || 0), 0);
      teams.push({ nat, str, legs: [...pattern].map((sx) => pools[sx].shift().id) });
    }
    teams.sort((a, b) => b.str - a.str);
    const field = teams.slice(0, RELAY_TEAMS).map(({ nat, legs }) => ({ nat, legs }));
    if (field.length >= 2) add({ comp: 'relay', title: 'MS národů · Smíšená štafeta', teams: field, entrants: field.flatMap((t) => t.legs), importance: 1.6, track: makeTrack(rng, 8, 'MS národů', RELAY_LEGS) });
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
    if (race.home && m.nat === race.home) sc += 1.2; // domácí publikum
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
  const d = dayInSeason(w.day);
  const rng = makeRng(`${w.seed}:day:${w.day}`);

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
    if (race.comp === 'tour') {
      const res = race.entrants.length >= 2 ? live[race.id] || simulateRace(w, race, rng) : { order: race.entrants.slice() };
      applyTour(w, race, res, !!live[race.id]);
      continue;
    }
    if (race.entrants.length < 2) continue;
    applyJunior(w, race, live[race.id] || simulateRace(w, race, rng), !!live[race.id]);
  }
  if (d === SEASON_DAYS) endSeason(w, rng);

  w.day++;
  w.today = null;
  if (dayInSeason(w.day) === 1) newSeasonState(w);
}

const fame = (m) => Math.log1p(titleCount(m) * 0.5 + 6 * m.titles.length + 0.1 * m.junior.wins);

function life(w, rng) {
  const day = w.day, s = seasonOf(day);
  // úmrtí
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    if (age >= m.genes.life || rng.chance(0.000012)) {
      m.died = day;
      const notable = m.titles.length || titleCount(m) >= 5;
      event(m, w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ve věku ${age.toFixed(1)} let.`);
      if (notable) news(w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ${m.titles.length >= 3 ? 'legenda ' : ''}${link(m)} (${natName(m.nat)}, ${age.toFixed(1)} let)${titleCount(m) ? ` – ${titleCount(m)} turnajových titulů` : ''}${m.tw?.GS ? `, ${m.tw.GS}× Grand Slam` : ''}.`, m.titles.length >= 3 ? 'dead big' : 'dead', [m.id]);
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
    for (let k = 0; k < 10; k++) {
      const b = rng.pick(women);
      if (b.spouse || (a.parents && b.parents && a.parents[0] === b.parents[0])) continue;
      const dAge = Math.abs(ageOf(a, day) - ageOf(b, day));
      if (dAge > 1) continue;
      const sc = -Math.abs(fame(a) - fame(b)) * 1.2 + (a.nat === b.nat ? 1.5 : 0) - dAge + gauss(rng) * 0.5;
      if (sc > bs) { bs = sc; best = b; }
    }
    if (!best || (a.nat !== best.nat && !rng.chance(0.3))) continue;
    a.spouse = best.id; best.spouse = a.id; a.marriedAt = best.marriedAt = day;
    event(a, w, `💍 Oženil se s ${link(best)}.`);
    event(best, w, `💍 Vdala se za ${link(a)}.`);
    const stars = [a, best].filter((m) => m.titles.length);
    if (stars.length === 2) news(w, `💍 Svatba roku! ${link(a)} a ${link(best)} – dohromady ${a.titles.length + best.titles.length} velkých titulů.`, 'big', [a.id, best.id]);
    else if (stars.length) news(w, `💍 ${link(stars[0])} ${g(stars[0], 'se oženil', 'se vdala')} – ${g(stars[0], 'nevěstou je', 'ženichem je')} ${link(stars[0] === a ? best : a)}.`, 'birth', [a.id, best.id]);
  }
  // obyvatelstvo zemí: porodnost tlačí každou zemi k jejímu podílu (obyvatelé × sportovní kultura)
  const cnt = {};
  for (const m of all) cnt[m.nat] = (cnt[m.nat] || 0) + 1;
  const target = (n) => TARGET_ALIVE * NAT_SHARE[n];
  const glob = clamp((TARGET_ALIVE / Math.max(1, all.length)) ** 1.6, 0.25, 3);
  for (const mother of all) {
    if (mother.sex !== 'f' || !mother.spouse) continue;
    const age = ageOf(mother, day);
    if (age < 2 || age > 4.4) continue;
    const father = w.marbles[mother.spouse];
    if (!father) continue;
    const loc = clamp((target(mother.nat) / Math.max(1, cnt[mother.nat] || 0)) ** 1.2, 0.3, 3);
    if (!rng.chance(0.0042 * glob * loc)) continue;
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
  // noví sportovci bez sportovních rodičů (hlavně země, kde jich je málo) – občas i exotické země
  for (const n of NATION_IDS) {
    const T = target(n), c = cnt[n] || 0;
    const p = c < T * 0.6 ? 0.004 * (T * 0.6 - c) : T < 3 ? 0.0006 : 0;
    if (p && rng.chance(Math.min(0.5, p))) {
      const kid = makeMarble(rng, { id: w.nextId++, born: day, nat: n, used: w.used });
      w.marbles[kid.id] = kid;
      event(kid, w, `👶 ${g(kid, 'Narodil se', 'Narodila se')} v zemi ${natName(n)}.`);
    }
  }
  // stárnutí, kategorie, forma
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    if (m.status === 'baby' && age >= AGE.kid) { m.status = 'kid'; event(m, w, `🏁 ${g(m, 'Začal', 'Začala')} závodit v kategorii Žáci.`); }
    else if (m.status === 'kid' && age >= AGE.dorost) {
      m.status = 'dorost';
      event(m, w, `⬆ ${g(m, 'Postoupil', 'Postoupila')} do dorostu.`);
      academy(w, m, rng);
    } else if (m.status === 'dorost' && age >= AGE.pro) turnPro(w, m, s);
    m.form = clamp(m.form * 0.9 + gauss(rng) * 1.1, -6, 6);
  }
}

// velký talent ze sportovně slabé země může odejít do zahraniční akademie
function academy(w, m, rng) {
  const home = NATIONS[m.nat];
  if (!home || home.sport >= 0.6 || potOvr(m) < 68 || !rng.chance(0.4)) return;
  const host = pickWeighted(rng, NATION_IDS.filter((n) => NATIONS[n].sport >= 0.8), hostWeight);
  const f = natDev(host) / natDev(m.nat);
  for (const a of ATTRS) m.pot[a.id] = clamp(Math.round(m.pot[a.id] * f), 18, 99);
  m.academy = host;
  event(m, w, `✈ ${g(m, 'Odešel', 'Odešla')} trénovat do akademie v zemi ${natName(host)}.`);
  if (potOvr(m) >= 74) news(w, `✈ Velký talent z exotické země: ${link(m)} (${natName(m.nat)}) ${g(m, 'odešel', 'odešla')} do akademie v zemi ${natName(host)}.`, 'talent', [m.id]);
}

function turnPro(w, m, s) {
  m.status = 'pro'; m.proSince = s; m.rp = []; m.pts = 0;
  const J = w.cur.junior.dorost[m.id];
  event(m, w, `✍ ${g(m, 'Stal se profesionálem', 'Stala se profesionálkou')} – začíná na okruhu Futures.`);
  if (m.junior.wins >= 18 || (J && J.w >= 4)) news(w, `✍ Mezi profesionály ${g(m, 'přichází', 'přichází')} talent ${link(m)} (${natName(m.nat)}) – ${m.junior.wins} výher v mládeži.`, 'talent', [m.id]);
}

function bury(w, m) {
  delete w.marbles[m.id];
  const keep = m.titles.length || titleCount(m) >= 3 || m.career.races >= 120 || m.junior.wins >= 30 || (m.bestRank && m.bestRank <= 20);
  const rec = {
    id: m.id, sex: m.sex, first: m.first, last: m.last, lastBase: m.lastBase, egg: m.egg, nick: m.nick, nat: m.nat, born: m.born, died: m.died,
    status: 'dead', look: m.look, phys: m.phys, trait: m.trait, career: m.career, junior: m.junior, titles: m.titles, tw: m.tw, academy: m.academy,
    bestRank: m.bestRank, no1w: m.no1w, proSince: m.proSince, parents: m.parents, children: m.children, spouse: m.spouse, exes: m.exes, peak: m.peak,
    retiredAt: m.retiredAt, firstWin: m.firstWin, seasons: m.seasons, genes: { life: m.genes.life, budget: m.genes.budget },
  };
  if (keep) { rec.events = m.events; rec.ovrHist = m.ovrHist; rec.pot = m.pot; rec.keep = 1; }
  w.dead.push(rec);
}

// ---------------------------------------------------------------- výsledky
function countRace(w, m, i, pro) {
  const s = seasonOf(w.day);
  m.lastRace = w.day;
  const C = pro ? m.career : m.junior;
  C.races++; if (i === 0) C.wins++; if (i < 3) C.podiums++;
  const rec = seasonRec(m, s, { cat: m.status });
  rec.races++; if (i === 0) rec.w++; if (i < 3) rec.pod++;
  m.streak = i === 0 ? (m.streak || 0) + 1 : 0;
  m.peak = Math.max(m.peak || 0, ovr(m, w.day));
}

function logRace(w, race, order, res, liveRun, extra = {}) {
  if (race.comp === 'tour' && race.tier === 'FU' && !race.final) return;
  w.races.unshift({
    id: race.id, d: w.day, comp: race.comp, tier: race.tier, sx: race.sx, final: race.final || undefined, title: race.title, venue: race.track.venue,
    seq: race.track.seq.map(seqKey), res: order, t: res.times?.slice(0, order.length), live: liveRun || undefined, ...extra,
  });
  if (w.races.length > 700) w.races.length = 700;
}

function place(w, ev, id, idx) {
  const m = w.marbles[id];
  if (!m || ev.res[id] !== undefined) return;
  ev.res[id] = idx;
  const pts = TIERS[ev.tier].pts[idx] ?? 0;
  if (pts) { m.rp.push([w.day, pts]); seasonRec(m, seasonOf(w.day)).pts += pts; }
}

function applyTour(w, race, res, liveRun) {
  const ev = evById(w, race.ev);
  const order = res.order.filter((id) => w.marbles[id]);
  if (order.length >= 2) {
    order.forEach((id, i) => countRace(w, w.marbles[id], i, true));
    logRace(w, race, order, res, liveRun);
  }
  if (!ev) return;
  if (ev.tier === 'F') {
    if (!race.final) { order.forEach((id, i) => { ev.gp[id] = (ev.gp[id] || 0) + (POINTS[i] || 0); }); return; }
    order.forEach((id, i) => place(w, ev, id, i));
    const rest = ev.alive.filter((id) => !order.includes(id)).sort((a, b) => (ev.gp[b] || 0) - (ev.gp[a] || 0));
    rest.forEach((id, i) => place(w, ev, id, order.length + i));
    finish(w, ev, order, res, liveRun);
    return;
  }
  if (race.final) {
    order.forEach((id, i) => place(w, ev, id, i === 0 ? 0 : i === 1 ? 1 : i < 4 ? 2 : 3));
    if (order.length) finish(w, ev, order, res, liveRun);
    else ev.done = true;
    return;
  }
  const lvl = 3 + Math.round(Math.log2(race.size / 8));
  ev.next.push(...order.slice(0, 4));
  order.slice(4).forEach((id) => place(w, ev, id, lvl));
  if (--ev.pend <= 0) { ev.alive = ev.next; ev.next = []; }
}

function finish(w, ev, order, res, liveRun) {
  const s = seasonOf(w.day);
  ev.done = true;
  const m = w.marbles[order[0]];
  ev.win = m.id; ev.ru = order[1] ?? null; ev.third = order[2] ?? null;
  const T = TIERS[ev.tier];
  m.tw[ev.tier] = (m.tw[ev.tier] || 0) + 1;
  seasonRec(m, s).tt++;
  const NS = w.nat[m.nat];
  NS.titles++;
  if (ev.tier === 'GS') NS.slams++;
  if (ev.tier === 'F') NS.finals++;
  const tot = titleCount(m);
  if (!m.firstWin) m.firstWin = w.day;
  const where = `${ev.name}${sxs(ev.sx)}`;
  const flagLive = liveRun ? ' (živě)' : '';
  if (ev.tier === 'OG') {
    order.slice(0, 3).forEach((id, i) => {
      const q = w.marbles[id];
      if (!q) return;
      w.nat[q.nat].og[i]++;
      const medal = ['🥇', '🥈', '🥉'][i];
      if (i === 0) title(w, q, `🥇 ${g(q, 'Olympijský vítěz', 'Olympijská vítězka')} – ${ev.city} S${s}`);
      else event(q, w, `${medal} ${i === 1 ? 'Stříbro' : 'Bronz'} na olympiádě – ${ev.city} S${s}`);
      (q.og ||= [0, 0, 0])[i]++;
    });
    news(w, `🏅 Olympijské hry ${ev.city}${sxs(ev.sx)}: 🥇 ${link(m)} (${natName(m.nat)})${ev.ru ? `, 🥈 ${link(w.marbles[ev.ru])}` : ''}${ev.third ? `, 🥉 ${link(w.marbles[ev.third])}` : ''}.${flagLive}`, 'big', order.slice(0, 3));
  } else if (ev.tier === 'GS' || ev.tier === 'F') {
    title(w, m, `${T.icon} ${where} S${s}`);
    const n = m.tw[ev.tier];
    news(w, `${T.icon} ${link(m)} (${natName(m.nat)}) ${g(m, 'vyhrál', 'vyhrála')} ${where}${n > 1 ? ` – už ${n}. ${ev.tier === 'GS' ? 'grandslam' : 'Turnaj mistrů'}` : ev.tier === 'GS' ? ' – první grandslam v kariéře!' : ''}${ev.ru ? `. Ve finále ${g(m, 'porazil', 'porazila')} ${link(w.marbles[ev.ru])}` : ''}.${flagLive}`, 'big', [m.id]);
    if (res.notes?.[m.id] === 'zázrak') news(w, `🤯 Zázrak ve finále! ${link(m)} ${g(m, 'vyhrál', 'vyhrála')} ${where} z posledního místa.`, 'hot', [m.id]);
  } else {
    event(m, w, `${T.icon} ${g(m, 'Vyhrál', 'Vyhrála')} turnaj ${where} (${T.name})${flagLive}`);
    if (ev.tier === 'M') news(w, `🔷 ${link(m)} (${natName(m.nat)}) ${g(m, 'ovládl', 'ovládla')} ${where}.${flagLive}`, m.tw.M === 1 ? 'hot' : '', [m.id]);
    else if (tot === 1 && (ev.tier === 'T5' || ev.tier === 'T2')) news(w, `🎉 ${link(m)} (${natName(m.nat)}) ${g(m, 'slaví', 'slaví')} první titul na hlavním okruhu – ${where}.`, '', [m.id]);
  }
  if ([25, 50, 100, 150].includes(tot)) news(w, `🏅 ${link(m)} má už ${tot} turnajových titulů!`, 'big', [m.id]);
  w.cur.done.push({ wk: ev.wk, tier: ev.tier, name: ev.name, city: ev.city, nat: ev.nat, sx: ev.sx, win: m.id, ru: ev.ru, third: ev.third, n: ev.field.length });
}

function applyJunior(w, race, res, liveRun) {
  const day = w.day;
  const order = res.order.filter((id) => w.marbles[id]);
  order.forEach((id, i) => {
    const m = w.marbles[id];
    countRace(w, m, i, false);
    const pts = POINTS[i] || 0;
    seasonRec(m, seasonOf(day)).pts += pts;
    const J = (w.cur.junior[race.comp][id] ||= { pts: 0, w: 0, races: 0 });
    J.pts += pts; J.races++; if (i === 0) J.w++;
    if (i === 0 && m.streak === 6) {
      news(w, `🌟 Talent! ${link(m)} (${natName(m.nat)}, ${ageOf(m, day).toFixed(1)} let) ${g(m, 'vyhrál', 'vyhrála')} 6 závodů v řadě v kategorii ${m.status === 'kid' ? 'Žáci' : 'Dorost'}.`, 'talent', [m.id]);
      event(m, w, `🌟 6 vítězství v řadě – ${g(m, 'mluví se o něm', 'mluví se o ní')} jako o talentu.`);
    }
  });
  logRace(w, race, order, res, liveRun);
}

// smíšená štafeta: výsledek po národech, medaile pro všechny čtyři úseky
function applyRelay(w, race, res, liveRun) {
  const s = seasonOf(w.day);
  const order = res.order.filter((nat) => race.teams.some((t) => t.nat === nat));
  order.forEach((nat, i) => {
    const team = race.teams.find((t) => t.nat === nat);
    for (const id of team.legs) {
      const m = w.marbles[id];
      countRace(w, m, i, true);
      if (i < 3) event(m, w, `${['🥇', '🥈', '🥉'][i]} Smíšená štafeta MS S${s} (${natName(nat)})${liveRun ? ' – živě' : ''}`);
      if (i === 0) title(w, m, `🏃 ${g(m, 'Mistr', 'Mistryně')} světa ve smíšené štafetě S${s}`);
    }
  });
  const win = race.teams.find((t) => t.nat === order[0]);
  w.nat[order[0]].relay++;
  w.cur.relay = order[0]; w.cur.relayOrder = order;
  news(w, `🏃 Smíšenou štafetu MS vyhrává ${natName(order[0])}: ${win.legs.map((id) => link(w.marbles[id])).join(' → ')}.`, 'big', win.legs);
  logRace(w, race, order, res, liveRun, { relay: race.teams.map((t) => ({ nat: t.nat, legs: t.legs })) });
}

function title(w, m, t) {
  m.titles.push(t);
  event(m, w, t);
}

// ---------------------------------------------------------------- konec sezóny
function endSeason(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const C = w.cur;
  updateRanking(w, false);
  const hist = { s, top: {}, no1: {}, big: C.done.filter((e) => ['GS', 'F', 'OG', 'M'].includes(e.tier)), relay: C.relay, awards: {}, deaths: 0 };
  for (const sx of SEXES) {
    const ranked = w.rank[sx].map((id) => w.marbles[id]).filter(Boolean);
    hist.top[sx] = ranked.slice(0, 10).map((m) => [m.id, m.pts, m.nat]);
    const no1 = ranked[0];
    if (no1) {
      hist.no1[sx] = no1.id;
      w.nat[no1.nat].yearNo1++;
      title(w, no1, `👑 Světová jednička${sxs(sx)} na konci sezóny S${s}`);
      news(w, `👑 Sezónu ${s} ${g(no1, 'zakončil', 'zakončila')} jako světová jednička${sxs(sx)} ${link(no1)} (${natName(no1.nat)}, ${no1.pts} bodů).`, 'big', [no1.id]);
    }
    const rookie = ranked.find((m) => m.proSince === s);
    if (rookie) {
      hist.awards[sx === 'f' ? 'rookieF' : 'rookie'] = rookie.id;
      title(w, rookie, `⭐ ${g(rookie, 'Nováček', 'Nováčka')} roku${sxs(sx)} S${s}`);
      news(w, `⭐ ${g(rookie, 'Nováčkem', 'Nováčkou')} roku${sxs(sx)} je ${link(rookie)} (${natName(rookie.nat)}) – ${rookie.rank}. místo žebříčku.`, 'big', [rookie.id]);
    }
  }
  const jr = (cat, sx) => Object.entries(C.junior[cat]).map(([id, J]) => ({ m: w.marbles[id], ...J })).filter((x) => x.m && (!sx || x.m.sex === sx)).sort((a, b) => b.pts - a.pts || b.w - a.w)[0];
  const award = (key, label, x) => { if (!x) return; hist.awards[key] = x.m.id; title(w, x.m, `${label} S${s}`); news(w, `${label}: ${link(x.m)} (${natName(x.m.nat)})`, 'talent', [x.m.id]); };
  award('talent', '🌟 Talent roku', jr('kid'));
  award('dorost', '🎓 Dorostenec roku', jr('dorost', 'm'));
  award('dorostF', '🎓 Dorostenka roku', jr('dorost', 'f'));

  // sezónní záznamy, konce kariér
  let quiet = 0;
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    const o = ovr(m, day);
    m.ovrHist.push([s, o]);
    if (m.ovrHist.length > 16) m.ovrHist.shift();
    if (m.status !== 'pro') continue;
    seasonRec(m, s, { cat: 'pro', rank: m.rank });
    (m.rankHist ||= []).push([s, m.rank]);
    if (m.rankHist.length > 16) m.rankHist.shift();
    const r = m.rank || 9999;
    let p = age < 2.6 ? (r > 250 && o < 52 ? 0.2 : 0) : 0.06 + (age - 3) * 0.28 + (r > 150 ? 0.18 : 0) - (r <= 20 ? 0.1 : 0);
    if (age > m.genes.peakEnd + 1.1 || age > 4.7 || rng.chance(clamp(p, 0, 1))) { if (!retire(w, m)) quiet++; }
  }
  if (quiet) news(w, `👋 Kariéru ukončilo dalších ${quiet} kuliček.`);
  hist.deaths = w.dead.filter((q) => seasonOf(q.died) === s).length;
  w.history.push(hist);
}

function retire(w, m) {
  const age = ageOf(m, w.day);
  m.status = 'retired'; m.retiredAt = w.day; m.rank = null; m.rp = [];
  event(m, w, `👋 ${g(m, 'Ukončil', 'Ukončila')} kariéru ve věku ${age.toFixed(1)} let.`);
  const tt = titleCount(m);
  if (tt >= 8 || m.titles.length >= 2 || (m.bestRank && m.bestRank <= 5)) {
    news(w, `👋 Konec kariéry: ${link(m)} (${natName(m.nat)}) – titulů: ${tt}${m.tw.GS ? `, ${m.tw.GS}× Grand Slam` : ''}, nejlépe ${m.bestRank}. ve světě${m.no1w ? `, ${m.no1w} týdnů jedničkou` : ''}.`, m.titles.length >= 4 ? 'big' : '', [m.id]);
    return true;
  }
  return false;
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
    return w && w.v === 4 ? w : null;
  } catch (e) { console.warn('load failed', e); return null; }
}
export async function deleteWorld() {
  try { const db = await openDb(); await new Promise((res) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete('main'); tx.oncomplete = res; }); db.close(); } catch { /* nic */ }
}

// štafetový tým → účastník fyzikálního závodu (úseky se střídají ve frontách)
export function toRelayRacer(w, team) {
  const legs = team.legs.map((id) => toRacer(w, w.marbles[id]));
  return { id: 'N' + team.nat, wid: team.nat, name: natName(team.nat), short: team.nat, color: legs[0].color, nat: team.nat, legs };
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
