// Svět kuliček – simulace na pozadí: život, vývoj, profesionální ligy jednotlivců (1.–5. liga po 16 kuličkách
// + otevřená kvalifikace), postupy a sestupy, Světový pohár, olympiáda a reprezentační štafeta.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
import { makeRng } from './rng.js';
import { SEASON_DAYS, YEAR_DAYS, makeMarble, current, ovr, potOvr, ageOf, gauss, clamp, shortName, tag, g, ATTRS } from './people.js';
import { NATIONS, NATION_IDS, NAT_SHARE, natDev, hostWeight } from './nations.js';
import { ALL, addFlow, MAPS, WORLD_MAPS, mapById, mapSequence } from './maps.js';
import { THEMES, THEME_IDS } from './themes.js';
import { pieceMapForSlot, pieceSequence } from './pieces.js';
import { freeMapForSlot, freeSequence } from './free.js';

export const WORLD_KEY = 'marble-world-v1'; // starý formát (localStorage)
const DB_NAME = 'marble-world', DB_STORE = 'world';
export const LIVE_KEY = 'marble-live-race';
export const LIVE_RESULT_KEY = 'marble-live-result';
export const WORLD_V = 7;
const TS = 300 / YEAR_DAYS; // denní pravděpodobnosti byly laděné na rok o 300 dnech
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
export const SEXES = ['m', 'f'];
const AGE = { kid: 0.6, dorost: 1.2, pro: 1.7 };
const TARGET_ALIVE = 1300;
export const WEEK_DAYS = 5;
export const RELAY_LEGS = 4;
export const RELAY_DAY = 100;
export const RELAY_TEAMS = 8;

// ligy: 1.–5. liga po 16 kuličkách, pod nimi otevřená kvalifikace (6) pro všechny ostatní profíky
// historie od roku 1915: začíná se jednou ligou o 8 kuličkách a soutěže se postupně rozšiřují (jako skutečné ligy)
export const YEAR0 = 1914;                      // sezóna 1 = rok 1915
export const yr = (s) => YEAR0 + s;
export const ERAS = [
  { from: 1915, n: 1, size: 8 }, { from: 1921, n: 1, size: 10 }, { from: 1927, n: 1, size: 12 },
  { from: 1932, n: 2, size: 12 }, { from: 1940, n: 2, size: 14 }, { from: 1948, n: 3, size: 14 },
  { from: 1956, n: 3, size: 16 }, { from: 1964, n: 4, size: 16 }, { from: 1975, n: 5, size: 16 },
];
export const eraOf = (year) => ERAS.filter((e) => e.from <= year).pop();
// živé hodnoty podle aktuální éry (UI je čte přímo)
export let LEAGUES = 5;
export let LG_SIZE = 16;
export const QUAL = 6;
export let MOVE = 3;
export const LG_PTS = [25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
export const LG = {
  1: { name: '1. liga', imp: 1.5, len: 7 }, 2: { name: '2. liga', imp: 1.3, len: 6 }, 3: { name: '3. liga', imp: 1.15, len: 6 },
  4: { name: '4. liga', imp: 1.0, len: 5 }, 5: { name: '5. liga', imp: 0.95, len: 5 }, 6: { name: 'Kvalifikace', imp: 0.8, len: 4 },
};
export const lgName = (k) => LG[k]?.name || 'Kvalifikace';
// 5. liga: první 3 postupují, 4.–8. zůstává, 9.–16. padá do kvalifikace; místo nich přijde 8 nejlepších z republikového finále
export let L5_STAY = 8;   // kolik míst nejnižší ligy zůstává (zbytek padá do kvalifikace)
export let Q_UP = 8;      // kolik postupuje z republikového finále
export function applyEra(w, s = seasonOf(w.day)) {
  const e = eraOf(yr(s));
  LEAGUES = e.n; LG_SIZE = e.size; MOVE = e.size <= 10 ? 2 : 3;
  L5_STAY = e.n >= 3 ? Math.floor(e.size / 2) : e.size - MOVE;
  Q_UP = e.size - L5_STAY;
  w.era = e;
}
export const CUP_FROM = 1925;
export const OLY_FROM = 1928;
export const RELAY_FROM = 1950;
// kvalifikace (amatérská pyramida): okresní přebory → krajské přebory → republikové finále
export const QST = {
  1: { name: 'Okresní přebor', short: 'Okres', from: 0, to: 9, size: 64, imp: 0.75, len: 4 },
  2: { name: 'Krajský přebor', short: 'Kraj', from: 10, to: 15, size: 16, imp: 0.85, len: 4 },
  3: { name: 'Republikové finále', short: 'Finále', from: 16, to: 19, size: 0, imp: 0.95, len: 5 },
};
export const qTab = (st) => 5 + st; // klíč tabulky stupně kvalifikace (6, 7, 8)
const REGIONS = ['Sever', 'Jih', 'Východ', 'Západ', 'Střed', 'Hory', 'Pobřeží', 'Nížina'];
// kolo ligy každý 3. den pětidenního týdne → 20 kol za sezónu
export const ROUNDS = 20;
export const isLeagueDay = (d) => d >= 3 && (d - 3) % WEEK_DAYS === 0;
export const roundOfDay = (d) => (d - 3) / WEEK_DAYS;
// poháry
export const CUP_DAY = 41;
export const OLY_DAY = 66;
export const CUP_QUAL = 16;
export const isOlyS = (s) => yr(s) % 4 === 0 && yr(s) >= OLY_FROM; // olympiáda jednou za 4 roky (od 1928)
export const TIERS = {
  CUP: { name: 'Světový pohár', icon: '🏆', imp: 1.6, len: 6, fin: 8 },
  OG: { name: 'Olympijské hry', icon: '🏅', imp: 1.9, len: 6, fin: 9 },
};

// váhy vlastností podle překážek (statistický model)
const OBST_W = {
  zigzag: { speed: 1, technique: 0.5 }, pegs: { technique: 0.4, luck: 1 }, spinners: { racecraft: 0.6, accel: 0.5 },
  funnel: { racecraft: 1 }, bumpers: { technique: 0.8, luck: 0.4 }, pistons: { accel: 0.8 }, paddleWheel: { accel: 0.6, technique: 0.4 },
  seesaw: { technique: 0.6, luck: 0.4 }, split: { speed: 0.5, luck: 0.8 }, pendulums: { accel: 0.7, technique: 0.5 },
  drum: { stamina: 0.6, luck: 0.6 }, shelves: { technique: 0.5, speed: 0.4, luck: 0.3 }, switcher: { speed: 0.4, luck: 0.8 },
  threeWay: { racecraft: 0.3, luck: 1 }, gates: { accel: 1 }, sieve: { speed: 0.3 }, scale: { speed: 0.3 }, queue: { accel: 0.8 },
  relay: { stamina: 0.4, accel: 0.4 },
  blackhole: { luck: 1, stamina: 0.2 }, portals: { luck: 1, speed: 0.3 }, orbit: { technique: 0.5, luck: 0.6 }, crystals: { racecraft: 0.6, accel: 0.4 }, geysers: { technique: 0.4, luck: 0.7 },
  serpentine: { speed: 0.6, stamina: 0.3 }, tower: { speed: 0.4, technique: 0.3 }, tank: { stamina: 0.3 },
  wireRamp: { speed: 0.7, stamina: 0.3 }, saucers: { luck: 0.8, accel: 0.4 }, dropTargets: { racecraft: 0.6, accel: 0.5 },
  prologue: { accel: 0.6, racecraft: 0.4 }, slopes: { speed: 0.6, technique: 0.4 }, traverse: { speed: 0.5, stamina: 0.4, racecraft: 0.2 },
  canyon: { speed: 0.9, luck: 0.3 }, routes: { luck: 0.6, racecraft: 0.3 },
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
const sig3 = (rng) => rng.shuffle(ALL.filter((k) => k !== 'sieve' && k !== 'scale')).slice(0, 3);

function seasonRec(m, s, extra = {}) {
  let r = m.seasons.find((q) => q.s === s);
  if (!r) { r = { s, cat: m.status, races: 0, w: 0, pod: 0, pts: 0, tt: 0 }; m.seasons.push(r); }
  Object.assign(r, extra);
  return r;
}

// ---------------------------------------------------------------- založení světa
export function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
  const rng = makeRng(seed + ':genesis');
  const w = {
    v: WORLD_V, seed, day: 0, nextId: 1, nextEvId: 1, marbles: {}, dead: [], news: [], history: [], races: [], nextRaceId: 1, today: null, cur: null, used: {},
    lg: { m: [], f: [] }, rank: { m: [], f: [] },
    nat: Object.fromEntries(NATION_IDS.map((n) => [n, { champ: 0, cups: 0, wins: 0, og: [0, 0, 0], relay: 0, l1: 0 }])),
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
    if (m.status === 'pro') { m.proSince = 0; m.lg = QUAL; }
    m.ovrHist.push([0, ovr(m, 0)]);
  }
  // počáteční ligy podle výkonnosti (rok 1915: jediná liga o 8 kuličkách)
  applyEra(w, 1);
  for (const sx of SEXES) {
    const pros = alive(w).filter((m) => m.status === 'pro' && m.sex === sx).sort((a, b) => ovr(b, 0) - ovr(a, 0));
    for (let k = 0; k < LEAGUES; k++) {
      w.lg[sx][k] = pros.slice(k * LG_SIZE, (k + 1) * LG_SIZE).map((m) => m.id);
      for (const id of w.lg[sx][k]) w.marbles[id].lg = k + 1;
    }
    pros.forEach((m, i) => { m.rank = i + 1; });
  }
  // počáteční manželství dospělých
  const singles = rng.shuffle(alive(w).filter((m) => ageOf(m, 0) >= 2.2));
  for (const a of singles) {
    if (a.spouse || !rng.chance(0.65)) continue;
    const b = singles.find((q) => !q.spouse && q !== a && q.sex !== a.sex && q.nat === a.nat && Math.abs(ageOf(q, 0) - ageOf(a, 0)) < 0.8);
    if (b) { a.spouse = b.id; b.spouse = a.id; a.marriedAt = b.marriedAt = 0; }
  }
  newSeasonState(w);
  const nn = new Set(alive(w).map((m) => m.nat)).size;
  news(w, `🌍 Vznikl nový svět kuliček: ${Object.keys(w.marbles).length} kuliček z ${nn} zemí. Píše se rok 1915: profesionálové mají zatím jedinou ligu o 8 kuličkách, ostatní jezdí amatérskou kvalifikaci (okres → kraj → republikové finále). S rostoucí popularitou se ligy budou rozšiřovat. Ženy mají vlastní ligy.`, 'big');
  return w;
}

function newSeasonState(w) {
  const prev = w.era;
  applyEra(w);
  if (prev && (prev.n !== w.era.n || prev.size !== w.era.size)) {
    const y = yr(seasonOf(w.day));
    news(w, prev.n !== w.era.n
      ? `📈 Kuličkový sport roste! Od roku ${y} se jezdí ${w.era.n}. liga – ${w.era.n} ligy po ${w.era.size} kuličkách. Nová místa obsadí nejlepší z kvalifikace.`
      : `📈 Ligy se od roku ${y} rozšiřují na ${w.era.size} kuliček. Nová místa obsadí další v pořadí z ligy pod nimi a z kvalifikace.`, 'big');
  }
  w.cur = { s: seasonOf(w.day), junior: { kid: {}, dorost: {} }, done: [], events: [], relay: null, relayOrder: null, tab: { m: {}, f: {} }, venues: {} };
  earlyPros(w);
  for (const sx of SEXES) fillLeagues(w, sx);
  updateRanks(w, false);
}

// ---------------------------------------------------------------- ligy
const isPro = (w, id, sx) => { const m = w.marbles[id]; return m && m.died === null && m.status === 'pro' && m.sex === sx; };
const prevKey = (m, day) => [m.rank || 9999, -ovr(m, day)];
const byPrev = (day) => (a, b) => { const A = prevKey(a, day), B = prevKey(b, day); return A[0] - B[0] || A[1] - B[1]; };

// doplnění lig na 16: uvolněná místa (konec kariéry, úmrtí) dostane vždy jen nejlepší kulička z ligy těsně pod ní,
// která tam loni opravdu jezdila (ne ta, kdo právě sestoupil nebo postoupil) – žádné přeskakování lig.
// Do 5. ligy doplňují další z republikového finále kvalifikace.
function fillLeagues(w, sx) {
  const s = seasonOf(w.day), lastS = s - 1;
  while (w.lg[sx].length < LEAGUES) w.lg[sx].push([]); // nová liga (rozšíření soutěže)
  const L = w.lg[sx].map((l) => l.filter((id) => isPro(w, id, sx)).map((id) => w.marbles[id]));
  const inL = new Set(L.flat().map((m) => m.id));
  const qn = (w.qNext?.[sx] || []).filter((id) => isPro(w, id, sx) && !inL.has(id)).map((id) => w.marbles[id]);
  const qrest = alive(w).filter((m) => m.status === 'pro' && m.sex === sx && !inL.has(m.id) && !qn.includes(m)).sort(byPrev(w.day));
  const pool = qn.concat(qrest);
  for (let k = 0; k < LEAGUES; k++) {
    while (L[k].length > LG_SIZE) { const x = L[k].pop(); if (k + 1 < LEAGUES) L[k + 1].unshift(x); else pool.unshift(x); }
    while (L[k].length < LG_SIZE) {
      let m = null;
      if (k + 1 < LEAGUES) {
        const below = L[k + 1];
        const i = below.findIndex((q) => q.mv !== lastS);
        if (i >= 0) m = below.splice(i, 1)[0];
      } else m = pool.shift() || null;
      if (!m) break;
      m.mv = lastS;
      L[k].push(m);
      if (s > 1) event(m, w, `⬆ ${g(m, 'Postoupil', 'Postoupila')} do ${lgName(k + 1)} na uvolněné místo.`);
    }
  }
  w.lg[sx] = L.map((l) => l.map((m) => m.id));
  for (const m of alive(w)) if (m.status === 'pro' && m.sex === sx) m.lg = QUAL;
  w.lg[sx].forEach((l, k) => l.forEach((id) => { w.marbles[id].lg = k + 1; }));
  if (w.qNext) w.qNext[sx] = [];
  buildQual(w, sx);
}

// ---------------------------------------------------------------- kvalifikace: skupiny a postup mezi stupni
const qualIds = (w, sx) => alive(w).filter((m) => m.status === 'pro' && m.sex === sx && m.lg === QUAL).map((m) => m.id);
function buildQual(w, sx) {
  const rng = makeRng(`${w.seed}:qual:${w.cur.s}:${sx}`);
  // skupiny po nejvýš 16 podle zemí (okres = sousedé), uvnitř země podle loňského pořadí
  const list = qualIds(w, sx).map((id) => w.marbles[id]).sort((a, b) => (a.nat < b.nat ? -1 : a.nat > b.nat ? 1 : 0) || byPrev(w.day)(a, b));
  const ng = Math.max(1, Math.ceil(list.length / LG_SIZE));
  const groups = Array.from({ length: ng }, (_, i) => list.slice(Math.floor((i * list.length) / ng), Math.floor(((i + 1) * list.length) / ng)).map((m) => m.id));
  const used = new Set();
  const names = groups.map((gr) => {
    const cnt = {};
    for (const id of gr) cnt[w.marbles[id].nat] = (cnt[w.marbles[id].nat] || 0) + 1;
    const nat = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const cities = (NATIONS[nat]?.cities || ['Okres']).filter((c) => !used.has(c));
    const c = cities.length ? rng.pick(cities) : `Okres ${used.size + 1}`;
    used.add(c);
    return c;
  });
  w.cur.q ||= {};
  w.cur.q[sx] = { st: 1, g: groups, gn: names, r: Object.fromEntries(list.map((m) => [m.id, 1])) };
}
// pořadí ve skupině stupně
export function qualGroup(w, sx, gi) {
  const q = w.cur.q?.[sx];
  if (!q || !q.g[gi]) return [];
  const T = w.cur.tab[sx][qTab(q.st)] || {}, z = { p: 0, r: 0, w: 0, pod: 0 };
  return q.g[gi].filter((id) => isPro(w, id, sx) && w.marbles[id].lg === QUAL).map((id) => w.marbles[id]).sort((a, b) => {
    const A = T[a.id] || z, B = T[b.id] || z;
    return B.p - A.p || B.w - A.w || B.pod - A.pod || byPrev(w.day)(a, b);
  });
}
// kolik postupuje ze stupně: z okresů zhruba 40 % (32–64), z krajů 16 do finále
function qTarget(w, sx) {
  const q = w.cur.q[sx];
  if (q.st !== 1) return QST[q.st].size || Q_UP;
  const n = q.g.reduce((a, gr) => a + gr.length, 0);
  return Math.max(32, Math.min(QST[1].size, Math.round((n * 0.4) / LG_SIZE) * LG_SIZE));
}
// kolik z každé skupiny postupuje do dalšího stupně
export function qualAdv(w, sx) {
  const q = w.cur.q?.[sx];
  if (!q) return 0;
  if (q.st === 3) return Q_UP;
  return Math.ceil(qTarget(w, sx) / Math.max(1, q.g.length));
}
function advanceQual(w, sx) {
  const q = w.cur.q[sx];
  const st = q.st, target = qTarget(w, sx);
  const T = w.cur.tab[sx][qTab(st)] || {}, z = { p: 0, r: 0, w: 0 };
  const lists = q.g.map((_, gi) => qualGroup(w, sx, gi));
  // po řadách: vítězové skupin, pak druzí… v rámci řady rozhodují body
  const picked = [];
  for (let pos = 0; picked.length < target && lists.some((l) => l.length > pos); pos++) {
    const row = lists.map((l) => l[pos]).filter(Boolean).sort((a, b) => ((T[b.id] || z).p - (T[a.id] || z).p) || ((T[b.id] || z).w - (T[a.id] || z).w));
    picked.push(...row.slice(0, target - picked.length));
  }
  // nováčci bez skupiny (stali se profíky po rozlosování) čekají na příští sezónu
  const ng = Math.max(1, Math.ceil(picked.length / LG_SIZE));
  const groups = Array.from({ length: ng }, () => []);
  picked.forEach((m, i) => { const row = Math.floor(i / ng); groups[row % 2 ? ng - 1 - (i % ng) : i % ng].push(m.id); });
  q.st = st + 1; q.g = groups;
  q.gn = st + 1 === 3 ? ['Republikové finále'] : groups.map((_, i) => REGIONS[i] || `Kraj ${i + 1}`);
  for (const m of picked) { q.r[m.id] = st + 1; event(m, w, `⬆ ${g(m, 'Postoupil', 'Postoupila')} do: ${QST[st + 1].name}${st + 1 === 3 ? ` – o postup do ${lgName(LEAGUES)}!` : ''}`); }
}
function ensureQual(w, rnd) {
  for (const sx of SEXES) {
    if (!w.cur.q?.[sx]) buildQual(w, sx);
    const q = w.cur.q[sx];
    while (q.st < 3 && rnd > QST[q.st].to) advanceQual(w, sx);
  }
}

export const tabRow = (w, sx, k, id) => w.cur.tab[sx][k]?.[id];
// členové ligy k (1–5) nebo kvalifikace (6) seřazení podle tabulky
export function standings(w, sx, k) {
  const day = w.day;
  if (k > LEAGUES && k !== QUAL) return [];
  const ids = k <= LEAGUES ? w.lg[sx][k - 1].filter((id) => isPro(w, id, sx)) : alive(w).filter((m) => m.status === 'pro' && m.sex === sx && m.lg === QUAL).map((m) => m.id);
  const T = w.cur.tab[sx][k] || {};
  const z = { p: 0, r: 0, w: 0, pod: 0 };
  return ids.map((id) => w.marbles[id]).sort((a, b) => {
    const A = T[a.id] || z, B = T[b.id] || z;
    if (k === QUAL) {
      // kvalifikace: kdo došel dál (finále > kraj > okres), pak body v nejvyšším stupni
      const q = w.cur.q?.[sx];
      if (!q) { const av = (x) => (x.r ? x.p / x.r : -1); return av(B) - av(A) || B.w - A.w || byPrev(day)(a, b); }
      const ra = q.r[a.id] || 0, rb = q.r[b.id] || 0;
      if (ra !== rb) return rb - ra;
      const TT = w.cur.tab[sx][qTab(ra || 1)] || {}, A2 = TT[a.id] || z, B2 = TT[b.id] || z;
      return B2.p - A2.p || B2.w - A2.w || byPrev(day)(a, b);
    }
    return B.p - A.p || B.w - A.w || B.pod - A.pod || byPrev(day)(a, b);
  });
}
export function rankOrder(w, sx) {
  const out = [];
  for (let k = 1; k <= QUAL; k++) out.push(...standings(w, sx, k));
  return out;
}
// celkové pořadí: 1.–16. = 1. liga, 17.–32. = 2. liga … pak kvalifikace
function updateRanks(w, afterRound) {
  for (const sx of SEXES) {
    const order = rankOrder(w, sx);
    order.forEach((m, i) => {
      m.prevRank = m.rank; m.rank = i + 1;
      if (!m.bestRank || m.rank < m.bestRank) m.bestRank = m.rank;
    });
    w.rank[sx] = order.map((m) => m.id);
    if (afterRound && order[0] && order[0].lg === 1) order[0].no1w = (order[0].no1w || 0) + 1; // kola v čele 1. ligy
  }
}

// ---------------------------------------------------------------- trať pro závod
export function makeTrack(rng, n = 6, venue = '', legs = 0, sig = null) {
  // prostředí: každá trať je v jednom ze světů a bere hlavně jeho překážky
  const theme = rng.pick(THEME_IDS);
  const tpool = THEMES[theme].pool.filter((k) => ALL.includes(k));
  const rest = rng.shuffle(tpool.filter((k) => !sig || !sig.includes(k))).concat(rng.shuffle(ALL.filter((k) => !tpool.includes(k) && (!sig || !sig.includes(k)))));
  const pool = rng.shuffle((sig || []).slice(0, Math.min(sig ? sig.length : 0, n - 1)).concat(rest.slice(0, Math.max(n, 6)))).slice(0, n);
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
  return { venue, theme, seq: addFlow(seq, rng, 0.45), seed: 'w' + rng.int(1, 1e9) };
}
export const seqKey = (it) => (typeof it === 'string' ? it : it.type);

// ---------------------------------------------------------------- 50 tratí světa: kalendář a znalost tratí
// Trať pro závod: pevná podoba podle mapy (kuličky se ji učí). queues = počet front (štafeta: předávky).
export function mapTrack(id, venue = '', queues = null) {
  const m = mapById(id) || WORLD_MAPS[0];
  // trať postavená v editoru může nahradit trať světa (editor: „Trať světa")
  let cm = null, fm = null;
  try { fm = typeof localStorage !== 'undefined' ? freeMapForSlot(m.id) : null; } catch { fm = null; }
  try { cm = !fm && typeof localStorage !== 'undefined' ? pieceMapForSlot(m.id) : null; } catch { cm = null; }
  if (fm) cm = fm;
  const seq = fm ? freeSequence(fm) : cm ? pieceSequence(cm) : queues != null && m.theme ? mapSequence({ id: m.id, theme: m.theme, len: m.len }, queues) : MAPS.find((q) => q.id === m.id).sequence;
  return { venue: `${m.icon} ${m.name}${venue ? ' · ' + venue : ''}`, theme: (cm && cm.theme) || m.theme, seq, seed: 'mapa:' + m.id + (queues != null ? ':q' + queues : ''), map: m.id, t: m.t };
}
const mapsOf = (f) => WORLD_MAPS.filter(f).map((m) => m.id);
// kalendář sezóny ligy k: tratě „napevno" (každou sezónu ve stejných kolech) + střídající se tratě
function seasonCal(w, k) {
  const C = (w.cur.cal ||= {});
  if (C[k]) return C[k];
  const rng = makeRng(`${w.seed}:cal:${w.cur.s}:${k}`);
  const cal = new Array(ROUNDS).fill(null);
  if (k === QUAL) {
    // kvalifikace: kratší tratě (sprinty a střední), střídají se
    const pool = rng.shuffle(mapsOf((m) => m.len === 'S' || m.len === 'M'));
    for (let r = 0; r < ROUNDS; r++) cal[r] = pool[r % pool.length];
  } else {
    const fixed = mapsOf((m) => m.lg === k);
    const at = [0, 6, 12, 18];
    fixed.forEach((id, i) => { cal[at[i % at.length] + Math.floor(i / at.length)] = id; });
    const pool = rng.shuffle(mapsOf((m) => !m.lg));
    let pi = 0;
    for (let r = 0; r < ROUNDS; r++) if (!cal[r]) cal[r] = pool[pi++ % pool.length];
  }
  return (C[k] = cal);
}
// znalost trati: kolikrát ji kulička už jela (1× ≈ 0,25, 3× ≈ 0,5, 9× ≈ 0,75)
export const trackKnow = (m, id) => { const n = (id && m.tx?.[id]) || 0; return n / (n + 3); };
function learnTrack(w, race) {
  const id = race.track?.map;
  if (!id) return;
  for (const mid of race.entrants || []) {
    const m = w.marbles[mid];
    if (!m) continue;
    (m.tx ||= {})[id] = (m.tx[id] || 0) + 1;
  }
}

// ---------------------------------------------------------------- poháry (vyřazovací systém, z rozjížďky postupují 4)
function makeEvent(w, tier, sx, base, field, start) {
  const n = field.length;
  if (n < 4) return;
  const rounds = n <= 8 ? 1 : Math.ceil(Math.log2(n / 8)) + 1;
  w.cur.events.push({
    id: w.nextEvId++, tier, sx, name: base.name, city: base.city, nat: base.nat, sig: base.sig, s: w.cur.s,
    field: field.map((m) => m.id), alive: field.map((m) => m.id), next: [], pend: 0, rounds, start, res: {}, done: false,
  });
}
function createCup(w, rng, s) {
  const p = pickCity(rng, hostWeight);
  const base = { name: `Světový pohár ${p.city}`, city: p.city, nat: p.nat, sig: sig3(rng) };
  for (const sx of SEXES) {
    // všechny ligy + nejlepší z kvalifikace – šance na senzace „Davida proti Goliášovi"
    const order = rankOrder(w, sx);
    const field = order.filter((m) => m.lg <= LEAGUES).concat(order.filter((m) => m.lg === QUAL).slice(0, CUP_QUAL));
    makeEvent(w, 'CUP', sx, base, field, dayInSeason(w.day));
  }
}
function createOly(w, rng) {
  const p = pickCity(rng, hostWeight);
  const base = { name: `Olympijské hry ${p.city}`, city: p.city, nat: p.nat, sig: sig3(rng) };
  for (const sx of SEXES) {
    // nejvýš 2 kuličky za zemi
    const per = {}, field = [];
    for (const m of rankOrder(w, sx)) { if (field.length >= 32) break; if ((per[m.nat] || 0) >= 2) continue; per[m.nat] = (per[m.nat] || 0) + 1; field.push(m); }
    makeEvent(w, 'OG', sx, base, field, dayInSeason(w.day));
  }
}
// pohár: každé kolo jiná trať (dlouhé), finále na maratonské trati – podle podpisu poháru
function cupMap(w, ev, r, final, i) {
  const rng = makeRng(`${w.seed}:cupmap:${ev.id}:${r}:${final ? 'F' : i}`);
  return rng.pick(mapsOf((m) => (final ? m.len === 'XL' : m.len === 'L' || m.len === 'M')));
}
const roundLabel = (nh, r) => (nh <= 1 ? 'Finále' : nh === 2 ? 'Semifinále' : nh <= 4 ? 'Čtvrtfinále' : `${r + 1}. kolo`);
export const evById = (w, id) => w.cur?.events.find((e) => e.id === id) || null;

// ---------------------------------------------------------------- plán dne
export function planDay(w) {
  if (w.today && w.today.day === w.day) return w.today;
  const d = dayInSeason(w.day), s = seasonOf(w.day);
  const rng = makeRng(`${w.seed}:plan:${w.day}`);
  if (d === CUP_DAY && yr(s) >= CUP_FROM && !w.cur.events.some((e) => e.tier === 'CUP')) createCup(w, rng, s);
  if (d === OLY_DAY && isOlyS(s) && !w.cur.events.some((e) => e.tier === 'OG')) createOly(w, rng);
  const races = [];
  const add = (r) => { r.id = w.nextRaceId++; races.push(r); };
  const day = w.day;
  const living = alive(w);

  // ligové kolo
  if (isLeagueDay(d)) {
    const rnd = roundOfDay(d);
    for (const sx of SEXES) {
      for (let k = 1; k <= LEAGUES; k++) {
        const ents = standings(w, sx, k).map((m) => m.id);
        if (ents.length < 2) continue;
        const vk = `${rnd}:${k}`;
        const v = (w.cur.venues[vk] ||= pickCity(rng, (n) => hostWeight(n) ** (k === 1 ? 1 : 0.5)));
        add({ comp: 'league', lg: k, sx, rnd, home: v.nat, title: `${lgName(k)}${sxs(sx)} · ${rnd + 1}. kolo`, entrants: ents, importance: LG[k].imp, track: mapTrack(seasonCal(w, k)[rnd], v.city) });
      }
      // kvalifikace: skupiny aktuálního stupně (okres → kraj → republikové finále)
      ensureQual(w, rnd);
      const q = w.cur.q[sx], st = q.st, S = QST[st];
      q.g.forEach((_, gi) => {
        const h = qualGroup(w, sx, gi).map((m) => m.id);
        const nm = st === 3 ? `Republikové finále${sxs(sx)}` : `${S.name}${sxs(sx)} ${q.gn[gi]}`;
        if (h.length >= 2) add({ comp: 'league', lg: QUAL, qst: st, qg: gi, sx, rnd, title: `${nm} · ${rnd - S.from + 1}. kolo`, entrants: h, importance: S.imp, track: mapTrack(seasonCal(w, QUAL)[(rnd + gi) % ROUNDS], st === 3 ? 'Republikové finále' : q.gn[gi]) });
      });
    }
  }

  // poháry
  for (const ev of w.cur.events) {
    const r = d - ev.start;
    if (ev.done || r < 0 || r >= ev.rounds) continue;
    const T = TIERS[ev.tier];
    const lbl = `${ev.name}${sxs(ev.sx)}`;
    const seedIdx = new Map(ev.field.map((id, i) => [id, i]));
    const ents = ev.alive.filter((id) => w.marbles[id] && w.marbles[id].died === null).sort((a, b) => seedIdx.get(a) - seedIdx.get(b));
    const final = r === ev.rounds - 1 || ents.length <= 8;
    const nh = final ? 1 : Math.max(1, Math.ceil(ents.length / 8));
    const heats = Array.from({ length: nh }, () => []);
    ents.forEach((id, i) => { const row = Math.floor(i / nh); heats[row % 2 ? nh - 1 - (i % nh) : i % nh].push(id); });
    ev.pend = nh; ev.next = [];
    heats.forEach((h, i) => add({
      comp: 'cup', ev: ev.id, tier: ev.tier, sx: ev.sx, round: r, home: ev.nat, final,
      title: `${lbl} · ${roundLabel(nh, r)}${nh > 1 ? ` · rozjížďka ${i + 1}` : ''}`, entrants: h,
      importance: final ? T.imp : T.imp * 0.85, track: mapTrack(cupMap(w, ev, r, final, i), ev.city),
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
      heats.forEach((h, i) => { if (h.length >= 3) add({ comp: cat, sx, title: `${label} · rozjížďka ${i + 1}`, entrants: h, importance: 0.6, track: mapTrack(rng.pick(mapsOf((m) => m.len === 'S')), cat === 'kid' ? 'Dětské hřiště' : 'Akademie') }); });
    }
  }
  if (d === RELAY_DAY && yr(s) >= RELAY_FROM) {
    // smíšená štafeta národů: 2 muži + 2 ženy z nejlepších zemí podle lig
    const teams = [];
    for (const nat of NATION_IDS) {
      const best = (sx) => living.filter((m) => m.status === 'pro' && m.nat === nat && m.sex === sx).sort((a, b) => (a.rank || 9999) - (b.rank || 9999) || ovr(b, day) - ovr(a, day)).slice(0, 2);
      const M = best('m'), F = best('f');
      if (M.length < 2 || F.length < 2) continue;
      const pattern = rng.pick(['mfmf', 'fmfm', 'mffm', 'fmmf']);
      const pools = { m: M.slice(), f: F.slice() };
      const str = M.concat(F).reduce((a, m) => a + 1000 / (m.rank || 999), 0);
      teams.push({ nat, str, legs: [...pattern].map((sx) => pools[sx].shift().id) });
    }
    teams.sort((a, b) => b.str - a.str);
    const field = teams.slice(0, RELAY_TEAMS).map(({ nat, legs }) => ({ nat, legs }));
    if (field.length >= 2) add({ comp: 'relay', title: 'MS národů · Smíšená štafeta', teams: field, entrants: field.flatMap((t) => t.legs), importance: 1.6, track: mapTrack(rng.pick(mapsOf((m) => m.len === 'L' && m.theme)), 'MS národů', RELAY_LEGS - 1) });
  }
  w.today = { day: w.day, races };
  return w.today;
}


// ---------------------------------------------------------------- statistický model závodu
const SKILL_K = 0.25;
export function simulateRace(w, race, rng) {
  const day = w.day;
  const seq = race.track.seq;
  const keys = seq.map(seqKey);
  const wsum = { speed: 0.5, accel: 0.3, stamina: 0.35 + 0.05 * keys.length, technique: 0.3, racecraft: 0.3, luck: 0 };
  for (const k of keys) for (const [a, v] of Object.entries(OBST_W[k] || {})) wsum[a] += v;
  const tot = wsum.speed + wsum.accel + wsum.stamina + wsum.technique + wsum.racecraft;
  const skill = (id) => { const A = current(w.marbles[id], day).attrs; return (wsum.speed * A.speed + wsum.accel * A.accel + wsum.stamina * A.stamina + wsum.technique * A.technique + wsum.racecraft * A.racecraft) / tot; };
  // Rozdíly ve výkonnosti se na trati projeví jen zčásti (kalibrováno na fyzikální závod:
  // kulička o 30 bodů lepší než zbytek pole v průměru dojede ~5., vyhraje zhruba každý čtvrtý závod).
  const ids = race.comp === 'relay' ? race.teams.flatMap((t) => t.legs) : race.entrants;
  const mean = ids.reduce((a, id) => a + skill(id), 0) / Math.max(1, ids.length);
  const scoreOf = (id) => {
    const m = w.marbles[id];
    const c = current(m, day), A = c.attrs, P = c.phys;
    let sc = mean + (skill(id) - mean) * SKILL_K;
    const imp = race.importance;
    let nerve = (A.nerves - 50) * 0.05 * imp;
    if (m.trait === 'calm') nerve = Math.max(nerve, 0.5);
    if (m.trait === 'nervous' && imp > 1) nerve -= 3;
    if (m.trait === 'showman' && imp > 1.3) nerve += 2.5;
    if (m.trait === 'fighter') sc += 1;
    if (m.trait === 'rocket' && keys.includes('queue')) sc += 1.5;
    sc += nerve + m.form;
    if (keys.includes(m.fav)) sc += 2.5;
    if (race.home && m.nat === race.home) sc += 1.2; // domácí publikum
    sc += 4 * trackKnow(m, race.track.map); // zná trať – ví, kde brzdit a kde zrychlit
    for (const it of seq) {
      if (typeof it !== 'object') continue;
      if (it.type === 'sieve') sc += P.r * 2 < it.thr * 2 ? 3 : -1; // malé zkratkou, velké oklikou – ale s větší setrvačností
      if (it.type === 'scale') { const heavy = P.w >= it.thr; sc += it.trap ? (heavy ? -6 : 3) : (heavy ? 5 : -1); }
    }
    // akvárium: hustá (těžká a malá) kulička klesá vodou rychleji
    const tanks = keys.filter((k) => k === 'tank').length;
    if (tanks) sc += tanks * Math.max(-4, Math.min(4, (P.w / (P.r / 20) ** 3 - 1) * 8));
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
    const base = (race.track.t || 30 + keys.length * 8) + rng.range(-3, 3);
    return { order: teams.map((t) => t.id), times: teams.map((t) => +(base + (teams[0].sc - t.sc) * 0.32).toFixed(2)) };
  }
  const scored = race.entrants.map(scoreOf);
  scored.sort((a, b) => b.sc - a.sc);
  const base = (race.track.t || 30 + keys.length * 8) + rng.range(-3, 3);
  return { order: scored.map((s) => s.id), times: scored.map((s) => +(base + (scored[0].sc - s.sc) * 0.32).toFixed(2)), notes: Object.fromEntries(scored.filter((s) => s.note).map((s) => [s.id, s.note])) };
}

// ---------------------------------------------------------------- odsimulování dne
export function runDay(w, live = {}) {
  if (!w.era) applyEra(w);
  const today = planDay(w);
  const d = dayInSeason(w.day);
  const rng = makeRng(`${w.seed}:day:${w.day}`);

  life(w, rng);

  let lgRound = false;
  for (const race of today.races) {
    const ok = (id) => w.marbles[id] && w.marbles[id].died === null;
    if (race.comp === 'relay') {
      race.teams = race.teams.filter((t) => t.legs.every(ok));
      if (race.teams.length < 2) continue;
      applyRelay(w, race, live[race.id] || simulateRace(w, race, rng), !!live[race.id]);
      continue;
    }
    race.entrants = race.entrants.filter(ok);
    if (race.comp === 'cup') {
      const res = race.entrants.length >= 2 ? live[race.id] || simulateRace(w, race, rng) : { order: race.entrants.slice() };
      applyCup(w, race, res, !!live[race.id]);
      continue;
    }
    if (race.entrants.length < 2) continue;
    const res = live[race.id] || simulateRace(w, race, rng);
    if (race.comp === 'league') { applyLeague(w, race, res, !!live[race.id]); lgRound = true; continue; }
    applyJunior(w, race, res, !!live[race.id]);
  }
  for (const race of today.races) learnTrack(w, race);
  if (lgRound) updateRanks(w, true);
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
    if (age >= m.genes.life || rng.chance(0.000012 * TS)) {
      m.died = day;
      const notable = m.titles.length || titleCount(m) >= 5;
      event(m, w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ve věku ${age.toFixed(1)} let.`);
      if (notable) news(w, `✝ ${g(m, 'Zemřel', 'Zemřela')} ${m.titles.length >= 3 ? 'legenda ' : ''}${link(m)} (${natName(m.nat)}, ${age.toFixed(1)} let)${m.tw?.L1 ? ` – ${m.tw.L1}× mistr 1. ligy` : ''}${m.tw?.CUP ? `, ${m.tw.CUP}× Světový pohár` : ''}.`, m.titles.length >= 3 ? 'dead big' : 'dead', [m.id]);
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
    if (!rng.chance(TS / 140) || !women.length) continue;
    let best = null, bs = -1e9;
    // partnera si kulička hledá skoro vždy doma; jen občas v cizině (přestěhování, závody v zahraničí)
    const home = women.filter((q) => q.nat === a.nat), pool = home.length && !rng.chance(0.06) ? home : women;
    for (let k = 0; k < 10; k++) {
      const b = rng.pick(pool);
      if (b.spouse || (a.parents && b.parents && a.parents[0] === b.parents[0])) continue;
      const dAge = Math.abs(ageOf(a, day) - ageOf(b, day));
      if (dAge > 1) continue;
      const sc = -Math.abs(fame(a) - fame(b)) * 1.2 + (a.nat === b.nat ? 1.5 : 0) - dAge + gauss(rng) * 0.5;
      if (sc > bs) { bs = sc; best = b; }
    }
    if (!best || (a.nat !== best.nat && !rng.chance(0.25))) continue;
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
    if (!rng.chance(0.0042 * TS * glob * loc)) continue;
    const twins = rng.chance(0.03) ? 2 : 1;
    for (let t = 0; t < twins; t++) {
      // smíšený pár: dítě většinou patří k zemi otce (a nese jeho příjmení); když vyrůstá v zemi matky,
      // většinou dostane tamní příjmení – cizí jméno v zemi je výjimka (přistěhovalci), ne pravidlo
      const nat = father.nat === mother.nat ? father.nat : rng.chance(0.75) ? father.nat : mother.nat;
      const localName = nat !== (father.lastNat || father.nat) && rng.chance(0.7);
      const kid = makeMarble(rng, { id: w.nextId++, born: day, nat, father, mother, used: w.used, localName, school: czSchool(w, nat, rng) });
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
    const p = (c < T * 0.6 ? 0.004 * (T * 0.6 - c) : T < 3 ? 0.0006 : 0) * TS;
    if (p && rng.chance(Math.min(0.5, p))) {
      const kid = makeMarble(rng, { id: w.nextId++, born: day, nat: n, used: w.used, school: czSchool(w, n, rng) });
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
// Česko: málo kuliček, ale skvělá škola – zhruba každých 5 let se narodí talent, který bude patřit k nejlepším
function czSchool(w, nat, rng) {
  if (nat !== 'CZE') return false;
  if (w.czNext == null) w.czNext = w.day + Math.round(rng.range(0.5, 4) * SEASON_DAYS);
  if (w.day < w.czNext) return false;
  w.czNext = w.day + Math.round(rng.range(4, 6) * SEASON_DAYS);
  return true;
}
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

// talentovaný dorost může do kvalifikace už od 14 let (věk 1,4), když na to má výkonnost
function earlyPros(w) {
  const day = w.day, s = seasonOf(day);
  for (const sx of SEXES) {
    const q = alive(w).filter((m) => m.status === 'pro' && m.sex === sx && m.lg === QUAL).map((m) => ovr(m, day)).sort((a, b) => b - a);
    if (q.length < 8) continue;
    // ve 14 letech jen výrazný talent (nejlepší čtvrtina kvalifikace), ve 13 letech jen zázrak (nejlepší desetina)
    const thr14 = q[Math.floor(q.length * 0.25)], thr13 = q[Math.floor(q.length * 0.08)];
    for (const m of alive(w)) {
      if (m.status !== 'dorost' || m.sex !== sx) continue;
      const a = ageOf(m, day), o = ovr(m, day);
      if (!((a >= 1.4 && o >= thr14) || (a >= 1.3 && o >= thr13))) continue;
      turnPro(w, m, s);
      if (a < 1.5 && potOvr(m) >= 70) news(w, `🌠 Zázračné dítě: ${link(m)} (${natName(m.nat)}) jde mezi profesionály už ve ${humanYears(m, day)} letech.`, 'talent', [m.id]);
    }
  }
}
const humanYears = (m, day) => Math.round(ageOf(m, day) * 10);

function turnPro(w, m, s) {
  m.status = 'pro'; m.proSince = s; m.lg = QUAL;
  const J = w.cur.junior.dorost[m.id];
  const q = w.cur.q?.[m.sex];
  if (q && q.st === 1 && q.g.length) { const gi = q.g.reduce((b, gr, i) => (gr.length < q.g[b].length ? i : b), 0); q.g[gi].push(m.id); q.r[m.id] = 1; }
  event(m, w, `✍ ${g(m, 'Stal se profesionálem', 'Stala se profesionálkou')} – začíná v okresním přeboru kvalifikace.`);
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
  if (race.comp === 'cup' && !race.final && race.round === 0) return;
  w.races.unshift({
    id: race.id, d: w.day, comp: race.comp, lg: race.lg, qst: race.qst, tier: race.tier, sx: race.sx, final: race.final || undefined, title: race.title, venue: race.track.venue,
    seq: race.track.seq.map(seqKey), res: order, t: res.times?.slice(0, order.length), live: liveRun || undefined, ...extra,
  });
  if (w.races.length > 40000) w.races.length = 40000;
}

function applyLeague(w, race, res, liveRun) {
  const s = seasonOf(w.day), k = race.lg;
  const order = res.order.filter((id) => w.marbles[id]);
  const tk = k === QUAL && race.qst ? qTab(race.qst) : k;
  const T = (w.cur.tab[race.sx][tk] ||= {});
  order.forEach((id, i) => {
    const m = w.marbles[id];
    countRace(w, m, i, true);
    const pts = LG_PTS[i] ?? 0;
    const row = (T[id] ||= { p: 0, r: 0, w: 0, pod: 0, f: [] });
    row.p += pts; row.r++; if (i === 0) row.w++; if (i < 3) row.pod++;
    row.f.push(i + 1); if (row.f.length > 5) row.f.shift();
    seasonRec(m, s).pts += pts;
    if (i === 0 && k === 1) {
      w.nat[m.nat].wins++;
      if (!m.firstWin) m.firstWin = w.day;
    }
  });
  if (k === 1 && order.length) {
    const m = w.marbles[order[0]];
    const first = !m.l1w;
    m.l1w = (m.l1w || 0) + 1;
    news(w, `🏁 ${race.title}: ${g(m, 'vyhrál', 'vyhrála')} ${link(m)} (${natName(m.nat)})${res.notes?.[m.id] === 'zázrak' ? ' – zázrak z posledního místa!' : ''}${first ? ' – první výhra v 1. lize!' : ''}${liveRun ? ' (živě)' : ''}.`, '', [m.id]);
  }
  logRace(w, race, order, res, liveRun);
}

function applyCup(w, race, res, liveRun) {
  const ev = evById(w, race.ev);
  const order = res.order.filter((id) => w.marbles[id]);
  if (order.length >= 2) {
    order.forEach((id, i) => countRace(w, w.marbles[id], i, true));
    logRace(w, race, order, res, liveRun);
  }
  if (!ev) return;
  if (race.final) {
    order.forEach((id, i) => { ev.res[id] = i; });
    if (order.length) finish(w, ev, order, res, liveRun);
    else ev.done = true;
    return;
  }
  ev.next.push(...order.slice(0, 4));
  order.slice(4).forEach((id) => { ev.res[id] = 100 - race.round; });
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
  if (!m.firstWin) m.firstWin = w.day;
  const where = `${ev.name}${sxs(ev.sx)}`;
  const flagLive = liveRun ? ' (živě)' : '';
  if (ev.tier === 'OG') {
    order.slice(0, 3).forEach((id, i) => {
      const q = w.marbles[id];
      if (!q) return;
      w.nat[q.nat].og[i]++;
      const medal = ['🥇', '🥈', '🥉'][i];
      if (i === 0) title(w, q, `🥇 ${g(q, 'Olympijský vítěz', 'Olympijská vítězka')} – ${ev.city} ${yr(s)}`);
      else event(q, w, `${medal} ${i === 1 ? 'Stříbro' : 'Bronz'} na olympiádě – ${ev.city} ${yr(s)}`);
      (q.og ||= [0, 0, 0])[i]++;
    });
    news(w, `🏅 Olympijské hry ${ev.city}${sxs(ev.sx)}: 🥇 ${link(m)} (${natName(m.nat)})${ev.ru ? `, 🥈 ${link(w.marbles[ev.ru])}` : ''}${ev.third ? `, 🥉 ${link(w.marbles[ev.third])}` : ''}.${flagLive}`, 'big', order.slice(0, 3));
  } else {
    w.nat[m.nat].cups++;
    title(w, m, `${T.icon} ${g(m, 'Vítěz', 'Vítězka')} Světového poháru${sxs(ev.sx)} – ${ev.city} ${yr(s)}`);
    const n = m.tw.CUP;
    const shock = m.lg >= 3 ? ` Senzace – ${m.lg === QUAL ? 'z kvalifikace' : `z ${m.lg}. ligy`}!` : '';
    news(w, `${T.icon} ${link(m)} (${natName(m.nat)}) ${g(m, 'vyhrál', 'vyhrála')} ${where}${n > 1 ? ` – už ${n}. pohár` : ''}${ev.ru ? `. Ve finále ${g(m, 'porazil', 'porazila')} ${link(w.marbles[ev.ru])}` : ''}.${shock}${flagLive}`, 'big', [m.id]);
    if (res.notes?.[m.id] === 'zázrak') news(w, `🤯 Zázrak ve finále! ${link(m)} ${g(m, 'vyhrál', 'vyhrála')} ${where} z posledního místa.`, 'hot', [m.id]);
  }
  w.cur.done.push({ tier: ev.tier, name: ev.name, city: ev.city, nat: ev.nat, sx: ev.sx, win: m.id, ru: ev.ru, third: ev.third, n: ev.field.length });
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
      if (i < 3) event(m, w, `${['🥇', '🥈', '🥉'][i]} Smíšená štafeta MS ${yr(s)} (${natName(nat)})${liveRun ? ' – živě' : ''}`);
      if (i === 0) title(w, m, `🏃 ${g(m, 'Mistr', 'Mistryně')} světa ve smíšené štafetě ${yr(s)}`);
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

// ---------------------------------------------------------------- konec sezóny: mistři, postupy a sestupy
function endSeason(w, rng) {
  const s = seasonOf(w.day), day = w.day;
  const C = w.cur;
  updateRanks(w, false);
  const hist = { s, lg: {}, big: C.done.slice(), relay: C.relay, awards: {}, deaths: 0 };
  const SS = {};
  for (const sx of SEXES) {
    const S = (SS[sx] = []);
    for (let k = 1; k <= QUAL; k++) S[k] = standings(w, sx, k);
    const T = C.tab[sx];
    const H = (hist.lg[sx] = { top: S[1].slice(0, 16).map((m) => [m.id, T[1]?.[m.id]?.p || 0, m.nat]), champs: {}, up: {}, down: {} });
    // mistři lig (v kvalifikaci vítěz republikového finále)
    for (let k = 1; k <= QUAL; k++) {
      const m = S[k][0];
      if (!m || !(k === QUAL ? T[qTab(3)]?.[m.id] : T[k]?.[m.id])) continue;
      const key = k === QUAL ? 'Q' : 'L' + k;
      H.champs[k] = m.id;
      m.tw[key] = (m.tw[key] || 0) + 1;
      seasonRec(m, s).tt++;
      if (k === 1) {
        w.nat[m.nat].champ++;
        title(w, m, `🏆 ${g(m, 'Mistr', 'Mistryně')} 1. ligy${sxs(sx)} ${yr(s)}`);
        const n = m.tw.L1;
        news(w, `🏆 ${g(m, 'Mistrem', 'Mistryní')} 1. ligy${sxs(sx)} v sezóně ${s} je ${link(m)} (${natName(m.nat)}) – ${T[1][m.id].p} bodů, ${T[1][m.id].w} výher${n > 1 ? `, už ${n}. titul` : ''}!`, 'big', [m.id]);
      } else event(m, w, `🥇 ${g(m, 'Vyhrál', 'Vyhrála')} ${k === QUAL ? 'republikové finále kvalifikace' : lgName(k)}${sxs(sx)} ${yr(s)}`);
    }
    for (const m of S[1]) w.nat[m.nat].l1++;
    // sezónní záznam: liga a umístění
    for (let k = 1; k <= QUAL; k++) S[k].forEach((m, i) => seasonRec(m, s, { cat: 'pro', lg: k, pos: i + 1, rank: m.rank }));
  }

  // sezónní záznamy, konce kariér – ještě před postupy, aby se uvolněná místa obsadila poctivě
  let quiet = 0;
  const lgCand = {};
  for (const m of alive(w)) {
    const age = ageOf(m, day);
    const o = ovr(m, day);
    m.ovrHist.push([s, o]);
    if (m.ovrHist.length > 40) m.ovrHist.shift();
    if (m.status !== 'pro') continue;
    (m.rankHist ||= []).push([s, m.rank]);
    if (m.rankHist.length > 40) m.rankHist.shift();
    const over = age - m.genes.peakEnd;
    if (m.lg && m.lg <= LEAGUES) {
      // ligová kulička končí jen výjimečně – z jedné ligy za sezónu většinou nikdo nebo jedna, nanejvýš dvě
      const p = over > 1.1 || age > 4.6 ? 0.9 : age < 2.6 ? 0 : 0.01 + Math.max(0, over - 0.3) * 0.3; // mladá ligová kulička nekončí
      (lgCand[m.sex + m.lg] ||= []).push([m, p]);
      continue;
    }
    // kvalifikace: konec hlavně po vrcholu kariéry, slabší občas skončí i dřív
    const r = m.rank || 9999;
    const p = age < 2.6 ? (r > 160 && o < 52 ? 0.06 : o >= 65 ? 0 : 0.004) : 0.02 + Math.max(0, over + 0.2) * 0.12 + (r > 120 ? 0.05 : 0);
    if (over > 0.8 || age > 4.4 || rng.chance(clamp(p, 0, 1))) { if (!retire(w, m)) quiet++; }
  }
  for (const list of Object.values(lgCand)) {
    let n = 0;
    for (const [m, p] of list.sort((a, b) => b[1] - a[1])) {
      if (n >= 2) break;
      if (rng.chance(n === 0 ? p : p * 0.3)) { n++; if (!retire(w, m)) quiet++; }
    }
  }
  if (quiet) news(w, `👋 Kariéru ukončilo dalších ${quiet} kuliček.`);

  for (const sx of SEXES) {
    const T = C.tab[sx], H = hist.lg[sx];
    const P = SS[sx].map((l) => (l ? l.filter((m) => m.died === null && m.status === 'pro') : l));
    // postupy a sestupy: 1.–4. liga 3 dolů, 5. liga 9.–16. padá do kvalifikace. Nahoru postupuje tolik nejlepších
    // z ligy těsně pod, kolik je volných míst (běžně 3, víc když někdo skončil kariéru). Do 5. ligy přicházejí
    // nejlepší z republikového finále. Vždy jen o jednu úroveň – kdo spadne, jezdí příští sezónu opravdu níž.
    const ups = [[], []], downs = [];
    for (let k = 1; k <= LEAGUES; k++) downs[k] = k === LEAGUES ? P[k].slice(L5_STAY) : P[k].length > MOVE ? P[k].slice(-MOVE) : [];
    const qOrder = P[QUAL].filter((m) => T[qTab(3)]?.[m.id]).concat(P[QUAL].filter((m) => !T[qTab(3)]?.[m.id]));
    const next = [];
    for (let k = 1; k <= LEAGUES; k++) {
      const stay = P[k].filter((m) => !ups[k].includes(m) && !downs[k].includes(m));
      const fromAbove = k > 1 ? downs[k - 1] : [];
      const vac = Math.max(0, LG_SIZE - stay.length - fromAbove.length);
      let fromBelow;
      if (k < LEAGUES) {
        const cand = P[k + 1].filter((m) => !downs[k + 1].includes(m));
        fromBelow = cand.slice(0, vac);
        // málo kandidátů (hodně konců kariér): postoupí i kuličky ze sestupových míst ligy pod – pořád jen o jednu úroveň
        if (fromBelow.length < vac) { const extra = downs[k + 1].slice(0, vac - fromBelow.length); fromBelow = fromBelow.concat(extra); downs[k + 1] = downs[k + 1].filter((m) => !extra.includes(m)); }
      } else fromBelow = qOrder.slice(0, vac);
      ups[k + 1] = fromBelow;
      // krajní nouze: pod ligou nezbyl nikdo, kdo by místa zaplnil → nejlepší ze sestupových míst se zachrání
      const short = LG_SIZE - stay.length - fromAbove.length - fromBelow.length;
      if (short > 0 && downs[k].length) {
        const saved = downs[k].slice(0, short);
        downs[k] = downs[k].filter((m) => !saved.includes(m));
        stay.push(...saved);
        for (const m of saved) event(m, w, `🛟 ${g(m, 'Zachránil', 'Zachránila')} se v ${lgName(k)} – skončilo tolik kuliček, že nebylo koho poslat nahoru.`);
      }
      next[k - 1] = stay.concat(fromAbove, fromBelow).map((m) => m.id);
      H.up[k] = fromBelow.map((m) => m.id);
      for (const m of fromBelow) { m.mv = s; event(m, w, `⬆ ${g(m, 'Postoupil', 'Postoupila')} do ${lgName(k)}${k === 1 ? ' – mezi elitu!' : k === LEAGUES ? ' – mezi profesionální ligy!' : ''}`); }
    }
    for (let k = 1; k <= LEAGUES; k++) {
      H.down[k] = downs[k].map((m) => m.id);
      for (const m of downs[k]) { m.mv = s; event(m, w, `⬇ ${g(m, 'Sestoupil', 'Sestoupila')} ${k === LEAGUES ? 'do kvalifikace – čeká ho okresní přebor' : `do ${lgName(k + 1)}`}`); }
    }
    w.qNext ||= {};
    w.qNext[sx] = qOrder.filter((m) => !ups[LEAGUES + 1].includes(m)).map((m) => m.id);
    if (H.up[LEAGUES].length) news(w, `🎟 Z republikového finále${sxs(sx)} postupuje do ${lgName(LEAGUES)} ${H.up[LEAGUES].length} kuliček: ${H.up[LEAGUES].map((id) => link(w.marbles[id])).join(', ')}.`, '', H.up[LEAGUES]);
    if (H.up[1].length) news(w, `⬆ Do 1. ligy${sxs(sx)} postupují: ${H.up[1].map((id) => link(w.marbles[id])).join(', ')}. ⬇ Sestupují: ${H.down[1].map((id) => link(w.marbles[id])).join(', ')}.`, '', H.up[1].concat(H.down[1]));
    w.lg[sx] = next;
    const rookie = rankOrder(w, sx).find((m) => m.proSince === s);
    if (rookie) {
      hist.awards[sx === 'f' ? 'rookieF' : 'rookie'] = rookie.id;
      title(w, rookie, `⭐ ${g(rookie, 'Nováček', 'Nováčka')} roku${sxs(sx)} ${yr(s)}`);
      news(w, `⭐ ${g(rookie, 'Nováčkem', 'Nováčkou')} roku${sxs(sx)} je ${link(rookie)} (${natName(rookie.nat)}) – ${rookie.lg === QUAL ? 'v kvalifikaci' : lgName(rookie.lg)}, ${rookie.rank}. celkově.`, 'big', [rookie.id]);
    }
  }
  const jr = (cat, sx) => Object.entries(C.junior[cat]).map(([id, J]) => ({ m: w.marbles[id], ...J })).filter((x) => x.m && (!sx || x.m.sex === sx)).sort((a, b) => b.pts - a.pts || b.w - a.w)[0];
  const award = (key, label, x) => { if (!x) return; hist.awards[key] = x.m.id; title(w, x.m, `${label} ${yr(s)}`); news(w, `${label}: ${link(x.m)} (${natName(x.m.nat)})`, 'talent', [x.m.id]); };
  award('talent', '🌟 Talent roku', jr('kid'));
  award('dorost', '🎓 Dorostenec roku', jr('dorost', 'm'));
  award('dorostF', '🎓 Dorostenka roku', jr('dorost', 'f'));
  hist.deaths = w.dead.filter((q) => seasonOf(q.died) === s).length;
  w.history.push(hist);
  // archiv závodů: ligy, poháry a štafety zůstávají napořád (u starých bez časů a překážek),
  // kvalifikace a mládež jen letos a loni
  w.races = w.races.filter((r) => seasonOf(r.d) >= s || (r.comp === 'league' ? r.lg !== QUAL : r.comp === 'cup' || r.comp === 'relay'));
  for (const r of w.races) if (seasonOf(r.d) < s - 8 && r.t) { delete r.t; delete r.seq; }
}

function retire(w, m) {
  const age = ageOf(m, w.day);
  m.status = 'retired'; m.retiredAt = w.day; m.rank = null; m.lg = null;
  event(m, w, `👋 ${g(m, 'Ukončil', 'Ukončila')} kariéru ve věku ${age.toFixed(1)} let.`);
  if (m.tw.L1 || m.tw.CUP || m.titles.length >= 2 || (m.bestRank && m.bestRank <= 3)) {
    news(w, `👋 Konec kariéry: ${link(m)} (${natName(m.nat)})${m.tw.L1 ? ` – ${m.tw.L1}× mistr 1. ligy` : ''}${m.tw.CUP ? `, ${m.tw.CUP}× Světový pohár` : ''}, nejlépe ${m.bestRank}. celkově, ${m.career.wins} výher.`, m.titles.length >= 4 ? 'big' : '', [m.id]);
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
    if (w && w.v === WORLD_V) applyEra(w);
    return w && w.v === WORLD_V ? w : null;
  } catch (e) { console.warn('load failed', e); return null; }
}
// v5 → v6: rok kuličky má 10 sezón místo 3 – věky se zachovají, dny narození se přepočítají
function migrate5(w) {
  const k = YEAR_DAYS / 300, day = w.day;
  for (const m of Object.values(w.marbles)) {
    const nb = Math.round(day - (day - m.born) * k);
    if (m.firstWin != null) m.firstWin = Math.round(nb + (m.firstWin - m.born) * k);
    m.born = nb;
  }
  for (const m of w.dead) {
    const nb = Math.round(m.died - (m.died - m.born) * k);
    if (m.firstWin != null) m.firstWin = Math.round(nb + (m.firstWin - m.born) * k);
    m.born = nb;
  }
  w.v = 6;
}
export async function deleteWorld() {
  try { const db = await openDb(); await new Promise((res) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete('main'); tx.oncomplete = res; }); db.close(); } catch { /* nic */ }
}

// štafetový tým → účastník fyzikálního závodu (úseky se střídají ve frontách)
export function toRelayRacer(w, team, mapId = null) {
  const legs = team.legs.map((id) => toRacer(w, w.marbles[id], mapId));
  return { id: 'N' + team.nat, wid: team.nat, name: natName(team.nat), short: team.nat, color: legs[0].color, nat: team.nat, legs };
}

// kulička → účastník fyzikálního závodu
export function toRacer(w, m, mapId = null) {
  const c = current(m, w.day);
  return {
    id: 'M' + m.id, wid: m.id, name: shortName(m), short: tag(m), color: `hsl(${m.look.h},${m.look.s}%,${m.look.l}%)`, look: m.look,
    radius: c.phys.r, weight: c.phys.w, bounce: c.phys.b,
    perf: { speed: c.attrs.speed / 100, accel: c.attrs.accel / 100, stamina: c.attrs.stamina / 100 },
    // ochota riskovat start: raketa a showman víc, klidná méně
    risk: m.trait === 'rocket' || m.trait === 'showman' ? 0.45 : m.trait === 'calm' ? 0.05 : m.trait === 'nervous' ? 0.3 : 0.15,
    // zkušenost: odjeté závody (i žákovské) – zkušená kulička méně často ulije start nebo skok
    exp: Math.min(1, ((m.career?.races || 0) + 0.5 * (m.junior?.races || 0)) / 60 + (m.trait === 'rocket' ? 0.15 : 0)),
    tk: trackKnow(m, mapId), // znalost této trati
  };
}
