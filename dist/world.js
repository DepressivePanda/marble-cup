// VYGENEROVÁNO skriptem build.py ze složky src/ – neupravuj ručně.
(function () {
'use strict';
const __m = {};
__m['rng'] = (function () {
// Deterministický generátor náhody – stejný seed = stejný závod.
function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

function makeRng(seed) {
  let a = hashString(String(seed));
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    sign: () => (next() < 0.5 ? -1 : 1),
    shuffle(arr) {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    },
  };
}

function randomSeed() {
  const words = ['puk', 'led', 'gol', 'hokej', 'tyc', 'branka', 'kulicka', 'drak', 'blesk', 'raketa', 'vlk', 'orel'];
  return words[Math.floor(Math.random() * words.length)] + '-' + Math.floor(Math.random() * 9000 + 1000);
}

return { makeRng, randomSeed };
})();

__m['people'] = (function () {
// Kuličky jako lidé: jména, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 3 sezóny po 100 dnech.

const SEASON_DAYS = 100;
const YEAR_DAYS = 300;

const NATIONS = {
  CAN: { name: 'Kanada', first: ['Connor', 'Sidney', 'Nathan', 'Mitch', 'Brayden', 'Cale', 'Ryan', 'Logan', 'Owen', 'Wyatt', 'Jordan', 'Tyler', 'Mason', 'Evan', 'Cole', 'Dylan', 'Shea', 'Brody'], last: ['McDavid', 'Crosby', 'Marner', 'Bedard', 'Point', 'Stone', 'Tavares', 'Bergeron', 'Giroux', 'Doughty', 'Pelletier', 'Tremblay', 'Gagnon', 'Roy', 'Fleury', 'Lafleur', 'Lemieux', 'Morin', 'Hall', 'Seguin'] },
  USA: { name: 'USA', first: ['Auston', 'Jack', 'Patrick', 'Brady', 'Cole', 'Matthew', 'Quinn', 'Jake', 'Adam', 'Kyle', 'Clayton', 'Chris', 'Zach', 'Trevor', 'Seth', 'Johnny', 'Luke', 'Noah'], last: ['Matthews', 'Eichel', 'Kane', 'Tkachuk', 'Caufield', 'Hughes', 'Guentzel', 'Fox', 'Keller', 'Larkin', 'Miller', 'Parise', 'Suter', 'Oshie', 'Werenski', 'Thompson', 'Connor', 'Hellebuyck', 'Gaudreau', 'Boldy'] },
  RUS: { name: 'Rusko', first: ['Alexandr', 'Nikita', 'Jevgenij', 'Artěmij', 'Kirill', 'Andrej', 'Vladimir', 'Igor', 'Pavel', 'Dmitrij', 'Ivan', 'Sergej', 'Michail', 'Valerij', 'Ilja', 'Jegor', 'Maxim', 'Vadim'], last: ['Ovečkin', 'Kučerov', 'Malkin', 'Panarin', 'Kaprizov', 'Vasilevskij', 'Šesťorkin', 'Tarasenko', 'Barabanov', 'Dacjuk', 'Fjodorov', 'Bure', 'Larionov', 'Makarov', 'Kovalčuk', 'Tretjak', 'Gusev', 'Michejev', 'Buchnevič', 'Orlov'] },
  CZE: { name: 'Česko', first: ['Jaromír', 'David', 'Tomáš', 'Jakub', 'Ondřej', 'Martin', 'Dominik', 'Lukáš', 'Filip', 'Radko', 'Roman', 'Patrik', 'Jiří', 'Matěj', 'Vojtěch', 'Petr', 'Adam', 'Michal'], last: ['Jágr', 'Pastrňák', 'Hertl', 'Voráček', 'Krejčí', 'Nečas', 'Hašek', 'Gudas', 'Zacha', 'Kubalík', 'Palát', 'Červenka', 'Sedlák', 'Kempný', 'Vrána', 'Novák', 'Dvořák', 'Svoboda', 'Procházka', 'Kulička'] },
  SWE: { name: 'Švédsko', first: ['Henrik', 'Erik', 'William', 'Elias', 'Mika', 'Victor', 'Gabriel', 'Rasmus', 'Filip', 'Adrian', 'Lucas', 'Oskar', 'Mattias', 'Nils', 'Jesper', 'Linus', 'Anton', 'Hugo'], last: ['Lundqvist', 'Karlsson', 'Nylander', 'Pettersson', 'Zibanejad', 'Hedman', 'Forsberg', 'Backström', 'Sedin', 'Andersson', 'Ekholm', 'Larsson', 'Lindholm', 'Bratt', 'Raymond', 'Johansson', 'Nilsson', 'Eriksson', 'Holm', 'Berg'] },
  FIN: { name: 'Finsko', first: ['Teemu', 'Saku', 'Mikko', 'Aleksander', 'Patrik', 'Sebastian', 'Kaapo', 'Juuso', 'Miro', 'Esa', 'Roope', 'Eetu', 'Valtteri', 'Joel', 'Kasperi', 'Lauri', 'Ville', 'Jani'], last: ['Selänne', 'Koivu', 'Rantanen', 'Barkov', 'Laine', 'Aho', 'Kakko', 'Heiskanen', 'Granlund', 'Saros', 'Rask', 'Tolvanen', 'Lehkonen', 'Kapanen', 'Hintz', 'Virtanen', 'Mäkinen', 'Nieminen', 'Korhonen', 'Lindell'] },
  SVK: { name: 'Slovensko', first: ['Marián', 'Zdeno', 'Peter', 'Miroslav', 'Juraj', 'Šimon', 'Martin', 'Tomáš', 'Richard', 'Pavol', 'Matej', 'Adam', 'Andrej', 'Ladislav', 'Ľubomír', 'Michal', 'Róbert', 'Dávid'], last: ['Hossa', 'Gáborík', 'Chára', 'Šatan', 'Slafkovský', 'Nemec', 'Tatar', 'Halák', 'Pálffy', 'Bondra', 'Šťastný', 'Višňovský', 'Demitra', 'Handzuš', 'Cehlárik', 'Jurčo', 'Kováč', 'Horváth', 'Varga', 'Tóth'] },
  SUI: { name: 'Švýcarsko', first: ['Roman', 'Nico', 'Kevin', 'Timo', 'Nino', 'Janis', 'Philipp', 'Denis', 'Gaëtan', 'Andres', 'Jonas', 'Luca', 'Dean', 'Yannick', 'Mark', 'Reto', 'Sven', 'Fabrice'], last: ['Josi', 'Hischier', 'Fiala', 'Meier', 'Niederreiter', 'Moser', 'Kurashev', 'Malgin', 'Haas', 'Ambühl', 'Genoni', 'Siegenthaler', 'Bärtschi', 'Andrighetto', 'Suter', 'Weber', 'Streit', 'Berra', 'Brunner', 'Müller'] },
};
const NATION_IDS = Object.keys(NATIONS);

const NICKS = ['Blesk', 'Raketa', 'Kometa', 'Drak', 'Tank', 'Myška', 'Šíp', 'Hurikán', 'Kámen', 'Pírko', 'Duch', 'Kladivo', 'Rarášek', 'Profesor', 'Vlk', 'Orel', 'Želva', 'Bouře', 'Jiskra', 'Turbo'];

const TRAITS = [
  { id: 'fighter', name: 'Bojovnice', desc: 'V soubojích se nevzdává.' },
  { id: 'calm', name: 'Ledový klid', desc: 'Velké závody ji nerozhodí.' },
  { id: 'showman', name: 'Hvězda show', desc: 'Miluje publikum, ve finále roste.' },
  { id: 'nervous', name: 'Nervózní', desc: 'Pod tlakem chybuje.' },
  { id: 'worker', name: 'Dříčka', desc: 'Pomalu, ale jistě se zlepšuje.' },
  { id: 'lazy', name: 'Talentovaná lenoška', desc: 'Má na víc, než předvádí.' },
  { id: 'lucky', name: 'Šťastlivkyně', desc: 'Pasti se jí nějak vyhýbají.' },
  { id: 'unlucky', name: 'Smolařka', desc: 'Kde je past, tam spadne.' },
  { id: 'veteran', name: 'Dlouhověká', desc: 'Pozdě stárne.' },
  { id: 'rocket', name: 'Startovní raketa', desc: 'Skvělé starty z fronty.' },
];

const ATTRS = [
  { id: 'speed', name: 'Rychlost', short: 'RYC' },
  { id: 'accel', name: 'Zrychlení', short: 'ZRY' },
  { id: 'stamina', name: 'Výdrž', short: 'VÝD' },
  { id: 'technique', name: 'Technika', short: 'TEC' },
  { id: 'racecraft', name: 'Souboje', short: 'SOU' },
  { id: 'nerves', name: 'Psychika', short: 'PSY' },
];

// oblíbené překážky – kulička na nich jezdí o kus lépe
const FAV_OBSTACLES = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function gauss(rng) { // Box–Muller
  const u = Math.max(1e-9, rng.next()), v = rng.next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Vygeneruje novou kuličku. parents = [a, b] (volitelně) – dědí se geny.
function makeMarble(rng, { id, born, nat, parents = null }) {
  const nation = NATIONS[nat];
  const pa = parents?.[0], pb = parents?.[1];
  const first = rng.pick(nation.first);
  const last = pa && rng.chance(0.85) ? pa.last : rng.pick(nation.last);

  // celkový talent: úzké rozpětí (dospělí jsou si blízko), vzácně zázračné dítě
  let budget = 66 + gauss(rng) * 5.5;
  if (pa && pb) budget = 0.45 * ((pa.genes.budget + pb.genes.budget) / 2) + 0.55 * budget;
  const prodigy = rng.chance(0.025);
  if (prodigy) budget += rng.range(8, 13);
  budget = clamp(budget, 48, 92);

  // rozdělení talentu mezi vlastnosti – co přidá jinde, to vezme
  const raw = ATTRS.map(() => Math.max(0.35, 1 + gauss(rng) * 0.3));
  const sum = raw.reduce((a, b) => a + b, 0);
  const pot = {};
  ATTRS.forEach((a, i) => { pot[a.id] = clamp(Math.round(budget * (raw[i] * ATTRS.length) / sum), 25, 99); });

  // fyzické vlastnosti (dospělé hodnoty)
  const inh = (k, mean, sd) => (pa && pb ? 0.5 * ((pa.phys[k] + pb.phys[k]) / 2) + 0.5 * (mean + gauss(rng) * sd) : mean + gauss(rng) * sd);
  const phys = {
    r: +clamp(inh('r', 20, 1.9), 16, 24).toFixed(1),        // poloměr v px (≈ mm)
    w: +clamp(inh('w', 1, 0.14), 0.7, 1.35).toFixed(2),     // hmotnost (1 = 20 g)
    b: +clamp(inh('b', 0.4, 0.08), 0.22, 0.62).toFixed(2),  // pružnost
  };
  // vyrovnání: velká a těžká kulička má méně zrychlení a techniky, malá a lehká naopak
  pot.accel = clamp(Math.round(pot.accel - (phys.w - 1) * 22 - (phys.r - 20) * 1.2), 20, 99);
  pot.technique = clamp(Math.round(pot.technique - (phys.r - 20) * 1.3 - (phys.b - 0.4) * 25), 20, 99);
  pot.speed = clamp(Math.round(pot.speed + (phys.w - 1) * 10 + (phys.r - 20) * 0.8), 20, 99);
  pot.racecraft = clamp(Math.round(pot.racecraft + (phys.w - 1) * 18 + (phys.r - 20) * 1.0), 20, 99);

  const trait = rng.pick(TRAITS).id;
  const life = clamp(8 + gauss(rng) * 1.1 + (trait === 'veteran' ? 0.8 : 0), 4.5, 11.5);
  const genes = {
    budget: +budget.toFixed(1),
    bloom: +clamp(1.25 + gauss(rng) * 0.25, 0.75, 1.9).toFixed(2),   // věk dozrání (roky)
    peakEnd: +clamp(3.2 + gauss(rng) * 0.25 + (trait === 'veteran' ? 0.4 : 0), 2.6, 4.2).toFixed(2),
    decline: +clamp(0.16 + gauss(rng) * 0.04, 0.06, 0.3).toFixed(3),
    consistency: Math.round(clamp(55 + gauss(rng) * 15, 15, 95)),
    life: +life.toFixed(2),
    prodigy,
  };

  const look = makeLook(rng, pa);
  return {
    id, first, last, nick: rng.chance(0.12) ? rng.pick(NICKS) : null, nat,
    born, died: null, status: 'kid', stable: null,
    parents: pa && pb ? [pa.id, pb.id] : null, children: [],
    phys, pot, genes, trait, fav: rng.pick(FAV_OBSTACLES), look,
    form: 0, ovrHist: [], seasons: [], titles: [], events: [],
    career: { races: 0, wins: 0, podiums: 0, points: 0 },
    junior: { races: 0, wins: 0, podiums: 0 },
    draft: null, retiredAt: null, peak: 0, lastRace: -99,
  };
}

const PATTERNS = ['solid', 'stripe', 'swirl', 'dots', 'half', 'ring', 'galaxy', 'cat', 'star', 'split4'];
function makeLook(rng, parent) {
  const h = parent && rng.chance(0.6) ? (parent.look.h + rng.range(-25, 25) + 360) % 360 : rng.range(0, 360);
  return {
    p: parent && rng.chance(0.4) ? parent.look.p : rng.pick(PATTERNS),
    h: Math.round(h), s: Math.round(rng.range(45, 90)), l: Math.round(rng.range(38, 60)),
    h2: Math.round((h + rng.pick([30, 60, 120, 180, 200, 240])) % 360), l2: Math.round(rng.range(55, 85)),
    seed: rng.int(1, 1e9),
  };
}

// ---------------------------------------------------------------- vývoj s věkem
const ageOf = (m, day) => ((m.died ?? day) - m.born) / YEAR_DAYS;

// 0..1 – jak moc je kulička „vyzrálá“ (děti se hodně liší, dospělí se srovnají)
function maturity(m, age) {
  const g = m.genes;
  const grow = 1 / (1 + Math.exp(-(age - g.bloom) / 0.28));
  let d = 0.33 + 0.67 * grow;
  if (age > g.peakEnd) d *= Math.max(0.35, 1 - g.decline * (age - g.peakEnd) - 0.05 * (age - g.peakEnd) ** 2);
  return d;
}

// aktuální vlastnosti (s věkem a formou)
function current(m, day) {
  const age = ageOf(m, day);
  const mat = maturity(m, age);
  const out = {};
  for (const a of ATTRS) out[a.id] = m.pot[a.id] * mat;
  // psychika s věkem roste i po vrcholu
  out.nerves = m.pot.nerves * Math.min(1, 0.45 + age * 0.22);
  if (m.trait === 'lazy') for (const a of ATTRS) out[a.id] *= 0.94;
  const grow = 1 / (1 + Math.exp(-(age - m.genes.bloom) / 0.28));
  const phys = {
    r: +(m.phys.r * (0.74 + 0.26 * grow)).toFixed(1),
    w: +(m.phys.w * (0.62 + 0.38 * grow)).toFixed(2),
    b: m.phys.b,
  };
  return { attrs: out, phys, age, mat };
}

// celkové hodnocení (jako ve sportovních hrách)
function ovr(m, day) {
  const c = current(m, day).attrs;
  return Math.round((c.speed * 1.2 + c.accel * 1.1 + c.stamina * 0.9 + c.technique * 1.1 + c.racecraft * 0.9 + c.nerves * 0.8) / 6);
}

const fullName = (m) => `${m.first}${m.nick ? ` „${m.nick}“` : ''} ${m.last}`;
const shortName = (m) => `${m.first[0]}. ${m.last}`;
const tag = (m) => m.last.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 3).toUpperCase();

function humanAge(age) { return Math.round(age * 10); }

// ---------------------------------------------------------------- vzhled (textura)
function drawLook(ctx, look, size) {
  let a = look.seed >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const c1 = `hsl(${look.h},${look.s}%,${look.l}%)`;
  const c2 = `hsl(${look.h2},${Math.min(95, look.s + 10)}%,${look.l2}%)`;
  const s = size, c = s / 2;
  ctx.fillStyle = c1; ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = c2; ctx.strokeStyle = c2;
  switch (look.p) {
    case 'stripe': { const n = 3 + Math.floor(rnd() * 3), h = s / (n * 2); for (let i = 0; i < n; i++) ctx.fillRect(0, h * (2 * i + 0.5), s, h); break; }
    case 'swirl': {
      ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
      for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let t = 0; t < 1; t += 0.02) { const ang = t * 9 + k * Math.PI; ctx.lineTo(c + Math.cos(ang) * t * c, c + Math.sin(ang) * t * c); } ctx.stroke(); }
      break;
    }
    case 'dots': for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(rnd() * s, rnd() * s, s * (0.04 + rnd() * 0.07), 0, 7); ctx.fill(); } break;
    case 'half': ctx.fillRect(0, c, s, c); break;
    case 'ring': ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.arc(c, c, s * 0.3, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(c, c, s * 0.08, 0, 7); ctx.fill(); break;
    case 'galaxy': {
      ctx.fillStyle = `hsl(${look.h},60%,12%)`; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i++) { ctx.fillStyle = rnd() < 0.5 ? c2 : '#fff'; ctx.globalAlpha = 0.4 + rnd() * 0.6; ctx.fillRect(rnd() * s, rnd() * s, s * 0.02, s * 0.02); }
      ctx.globalAlpha = 0.6; ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(c, c, s * 0.45, s * 0.13, 0.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      break;
    }
    case 'cat': { // kočičí oko
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(c, s * 0.05); ctx.quadraticCurveTo(c + s * 0.18, c, c, s * 0.95); ctx.quadraticCurveTo(c - s * 0.18, c, c, s * 0.05); ctx.fill();
      break;
    }
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? s * 0.16 : s * 0.38; ctx.lineTo(c + Math.cos(ang) * r, c + Math.sin(ang) * r); }
      ctx.closePath(); ctx.fill(); break;
    }
    case 'split4': ctx.fillRect(0, 0, c, c); ctx.fillRect(c, c, c, c); break;
    default: { const g = ctx.createRadialGradient(c * 0.7, c * 0.7, 0, c, c, c); g.addColorStop(0, c2); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, s, s); }
  }
}

return { SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, TRAITS, ATTRS, FAV_OBSTACLES, clamp, gauss, makeMarble, makeLook, ageOf, maturity, current, ovr, fullName, shortName, tag, humanAge, drawLook };
})();

__m['maps'] = (function () {
// MAPY – tady si můžeš tvořit vlastní tratě (nebo v editoru map).
//
// Mapa je buď pevná sekvence (`sequence`), nebo náhodný výběr z `pool`.
//   unique: true  – každá překážka nejvýš jednou
//   stage: 3      – po každých 3 překážkách se vloží Fronta (čekání + hromadný start)
// Rozměry, úhly, rychlosti a pozice překážek se VŽDY losují podle seedu.
//
// Překážky (17 unikátních):
//   zigzag      – Klikatice: klikaté rampy
//   pegs        – Plinko: pole kolíků s „jackpot" odrážečem
//   spinners    – Vrtule: rotující lopatky
//   funnel      – Trychtýř: úzké hrdlo + rozrážeč
//   bumpers     – Pinball: odrážeče a praky
//   pistons     – Písty: posuvné plošiny
//   paddleWheel – Mlýnek: lopatkové kolo
//   seesaw      – Houpačky
//   split       – Rozdvojka: oklika vs. loterie
//   pendulums   – Kyvadla: kladiva shazují kuličky zpět
//   drum        – Buben: rotující buben, kdo vleze dovnitř, točí se
//   shelves     – Děravá patra: díry = zkratky
//   switcher    – Výhybka: houpačka posílá na krátkou nebo dlouhou cestu
//   threeWay    – Tři cesty: zkratka / past s padacími dvířky / oklika
//   gates       – Semafory: dvířka se otevírají v intervalech
//   sieve       – Síto: malé kuličky propadnou (zkratka), velké jedou oklikou
//   scale       – Váha: plošina se propadne jen pod těžkou kuličkou
// Speciální:
//   queue       – Fronta: kuličky se seřadí v pořadí příjezdu a vyrazí hromadně
//   random      – náhodná překážka
//   { type: 'custom', height, items: [...] } – ručně nakreslená sekce z editoru

const ALL = [
  'zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw',
  'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale',
];

const MAPS = [
  {
    id: 'cup', name: '🏆 Velká cena', desc: '17 různých překážek v 6 etapách. Mezi etapami fronta a hromadný start.',
    pool: ALL, length: [17, 17], unique: true, stage: 3,
  },
  {
    id: 'sprint', name: '⚡ Sprint', desc: '6 náhodných překážek, jedna fronta. Rychlý závod.',
    pool: ALL, length: [6, 6], unique: true, stage: 3,
  },
  {
    id: 'random', name: '🎲 Náhodná trať', desc: 'Náhodné překážky (můžou se opakovat), fronta po každých třech.',
    pool: ALL, length: [9, 12], stage: 3,
  },
  {
    id: 'zkratky', name: '🔀 Zkratky a pasti', desc: 'Rozdvojky, výhybky, pasti a díry – kdo zvolí lepší cestu?',
    sequence: ['split', 'shelves', 'threeWay', 'queue', 'switcher', 'drum', 'pendulums', 'queue', 'threeWay', 'gates', 'split'],
  },
  {
    id: 'tovarna', name: '🏭 Továrna', desc: 'Vrtule, písty, mlýnky, kyvadla a houpačky.',
    sequence: ['spinners', 'pistons', 'paddleWheel', 'queue', 'pendulums', 'seesaw', 'drum', 'queue', 'gates', 'spinners', 'paddleWheel'],
  },
  {
    id: 'chaos', name: '🔥 Chaos', desc: 'Extra dlouhá náhodná trať, 6 etap.',
    pool: ALL, length: [18, 18], stage: 3,
  },
];

function resolveSequence(map, rng) {
  let seq;
  if (map.sequence) seq = map.sequence.map((it) => (it === 'random' ? rng.pick(ALL) : it));
  else {
    const n = rng.int(map.length[0], map.length[1]);
    seq = [];
    if (map.unique) {
      let bag = [];
      for (let i = 0; i < n; i++) {
        if (!bag.length) bag = rng.shuffle(map.pool);
        seq.push(bag.pop());
      }
    } else {
      for (let i = 0; i < n; i++) {
        let s;
        do { s = rng.pick(map.pool); } while (seq.length && s === seq[seq.length - 1]);
        seq.push(s);
      }
    }
  }
  if (map.stage) {
    const out = [];
    seq.forEach((s, i) => {
      out.push(s);
      if ((i + 1) % map.stage === 0 && i < seq.length - 1) out.push('queue');
    });
    return out;
  }
  return seq;
}

return { ALL, MAPS, resolveSequence };
})();

__m['world'] = (function () {
// Svět kuliček – simulace na pozadí: život, vývoj, ligy, poháry, draft, statistiky.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
const { makeRng } = __m['rng'];
const { SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, makeMarble, current, ovr, ageOf, gauss, clamp, fullName, shortName, tag } = __m['people'];
const { ALL } = __m['maps'];
const WORLD_KEY = 'marble-world-v1';
const LIVE_KEY = 'marble-live-race';
const LIVE_RESULT_KEY = 'marble-live-result';
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const LEAGUES = ['Extraliga', '1. liga', '2. liga'];
const LG_GEN = ['Extraligy', '1. ligy', '2. ligy'], LG_ACC = ['Extraligu', '1. ligu', '2. ligu'];
const ROSTER = 6;
const AGE = { kid: 0.6, dorost: 1.2, draft: 1.7 };
const TARGET_ALIVE = 1000;

const CAL = {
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
function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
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
const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
const stableOf = (w, id) => w.stables.find((s) => s.id === id);
function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  return w.dead.find((m) => m.id === id) || null;
}
const roster = (w, sid) => alive(w).filter((m) => m.stable === sid && m.status === 'pro');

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
function makeTrack(rng, n = 6, venue = '') {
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
const seqKey = (it) => (typeof it === 'string' ? it : it.type);

// ---------------------------------------------------------------- plán dne
function planDay(w) {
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
function simulateRace(w, race, rng) {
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
function runDay(w, live = {}) {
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
function saveWorld(w) {
  try { localStorage.setItem(WORLD_KEY, JSON.stringify(w)); return true; } catch (e) { console.warn('save failed', e); return false; }
}
function loadWorld() {
  try { const w = JSON.parse(localStorage.getItem(WORLD_KEY)); return w && w.v === 1 ? w : null; } catch { return null; }
}

// kulička → účastník fyzikálního závodu
function toRacer(w, m) {
  const c = current(m, w.day);
  return {
    id: 'M' + m.id, wid: m.id, name: shortName(m), short: tag(m), color: `hsl(${m.look.h},${m.look.s}%,${m.look.l}%)`, look: m.look,
    radius: c.phys.r, weight: c.phys.w, bounce: c.phys.b,
    perf: { speed: c.attrs.speed / 100, accel: c.attrs.accel / 100, stamina: c.attrs.stamina / 100 },
  };
}


return { WORLD_KEY, LIVE_KEY, LIVE_RESULT_KEY, POINTS, LEAGUES, CAL, createWorld, alive, seasonOf, dayInSeason, stableOf, getMarble, roster, makeTrack, seqKey, planDay, simulateRace, runDay, saveWorld, loadWorld, toRacer };
})();

__m['teams'] = (function () {
const { drawLook } = __m['people'];
// Týmy – nejlepší hokejové národy. Přidat další tým = přidat řádek + případně vlajku.
const TEAMS = [
  { id: 'CAN', name: 'Kanada', color: '#d52b1e' },
  { id: 'USA', name: 'USA', color: '#3c3b6e' },
  { id: 'RUS', name: 'Rusko', color: '#0039a6' },
  { id: 'CZE', name: 'Česko', color: '#d7141a' },
  { id: 'SWE', name: 'Švédsko', color: '#fecc02' },
  { id: 'FIN', name: 'Finsko', color: '#1d4fa0' },
  { id: 'SVK', name: 'Slovensko', color: '#2b5ea8' },
  { id: 'SUI', name: 'Švýcarsko', color: '#e30613' },
];

function hStripes(ctx, s, colors) {
  const h = s / colors.length;
  colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * h, s, h + 1); });
}

function nordic(ctx, s, bg, cross, inner) {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, s, s);
  const w = s * 0.22, cx = s * 0.4;
  ctx.fillStyle = cross;
  ctx.fillRect(cx - w / 2, 0, w, s);
  ctx.fillRect(0, s / 2 - w / 2, s, w);
  if (inner) {
    const w2 = w * 0.5; ctx.fillStyle = inner;
    ctx.fillRect(cx - w2 / 2, 0, w2, s);
    ctx.fillRect(0, s / 2 - w2 / 2, s, w2);
  }
}

const FLAGS = {
  CAN(ctx, s) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#d52b1e';
    ctx.fillRect(0, 0, s * 0.25, s); ctx.fillRect(s * 0.75, 0, s * 0.25, s);
    // zjednodušený javorový list
    const c = s / 2, r = s * 0.2;
    ctx.beginPath();
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i / 11) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.5;
      ctx.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillRect(c - s * 0.02, c, s * 0.04, r * 1.3);
  },
  USA(ctx, s) {
    const n = 13, h = s / n;
    for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#b22234'; ctx.fillRect(0, i * h, s, h + 1); }
    ctx.fillStyle = '#3c3b6e'; ctx.fillRect(0, 0, s * 0.5, h * 7);
    ctx.fillStyle = '#fff';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) {
      ctx.beginPath(); ctx.arc(s * 0.05 + x * s * 0.1, h * 0.9 + y * h * 1.6, s * 0.018, 0, Math.PI * 2); ctx.fill();
    }
  },
  RUS(ctx, s) { hStripes(ctx, s, ['#fff', '#0039a6', '#d52b1e']); },
  CZE(ctx, s) {
    hStripes(ctx, s, ['#fff', '#d7141a']);
    ctx.fillStyle = '#11457e';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.5, s / 2); ctx.lineTo(0, s); ctx.closePath(); ctx.fill();
  },
  SWE(ctx, s) { nordic(ctx, s, '#006aa7', '#fecc02'); },
  FIN(ctx, s) { nordic(ctx, s, '#fff', '#1d4fa0'); },
  SVK(ctx, s) {
    hStripes(ctx, s, ['#fff', '#0b4ea2', '#ee1c25']);
    const x = s * 0.22, y = s * 0.25, w = s * 0.3, h = s * 0.42;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x + w + 2, y - 2); ctx.lineTo(x + w + 2, y + h * 0.6); ctx.quadraticCurveTo(x + w / 2, y + h + 6, x - 2, y + h * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ee1c25';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h * 0.6); ctx.quadraticCurveTo(x + w / 2, y + h + 3, x, y + h * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * 0.44, y + h * 0.1, w * 0.12, h * 0.6);
    ctx.fillRect(x + w * 0.25, y + h * 0.22, w * 0.5, h * 0.08);
    ctx.fillRect(x + w * 0.18, y + h * 0.38, w * 0.64, h * 0.08);
    ctx.fillStyle = '#0b4ea2';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.82, w * 0.22, Math.PI, 0); ctx.fill();
  },
  SUI(ctx, s) {
    ctx.fillStyle = '#e30613'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#fff';
    const a = s * 0.18, b = s * 0.6;
    ctx.fillRect(s / 2 - a / 2, s / 2 - b / 2, a, b);
    ctx.fillRect(s / 2 - b / 2, s / 2 - a / 2, b, a);
  },
};

function drawFlag(ctx, team, s) {
  const fn = FLAGS[team.id];
  if (fn) fn(ctx, s);
  else { ctx.fillStyle = team.color; ctx.fillRect(0, 0, s, s); }
}

// Kruhová textura kuličky s vlajkou
function makeMarbleTexture(team, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.beginPath(); ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); ctx.clip();
  if (team.look) drawLook(ctx, team.look, size);
  else drawFlag(ctx, team, size);
  ctx.restore();
  return c;
}

function flagDataUrl(team) {
  return makeMarbleTexture(team, 44).toDataURL();
}

return { TEAMS, drawFlag, makeMarbleTexture, flagDataUrl };
})();

__m['track'] = (function () {
// Procedurální generátor tratě. Každá překážka je funkce (builder, rng, params) → nové y.
// Trať vede shora dolů, kuličky padají gravitací. Mezi etapami jsou fronty s hromadným startem.
const { Bodies, Body, Constraint } = Matter;

const WORLD_W = 900;
const WALL = 20;           // vnitřní hrana levé stěny
const MARBLE_R = 20;
const D = MARBLE_R * 2;
const L = WALL, R = WORLD_W - WALL, INNER = R - L;

class Builder {
  constructor(rng) {
    this.rng = rng;
    this.y = 0;
    this.bodies = [];       // statická tělesa
    this.dynamic = [];      // dynamická (houpačky)
    this.constraints = [];
    this.kinematic = [];    // { body, update(t) }
    this.sections = [];
    this.labels = [];
    this.decor = [];        // malé popisky (ZKRATKA, PAST…)
    this.pens = [];         // čekací fronty
    this.scales = [];       // váhy (otevírají se podle hmotnosti kuličky)
  }

  add(body, kind) {
    body.kind = kind;
    this.bodies.push(body);
    return body;
  }

  // Úsečka se zaoblenými konci (rampa, stěna)
  line(x1, y1, x2, y2, t = 18, kind = 'ramp', opts = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const body = Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len + t, t, {
      isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1),
      chamfer: { radius: t / 2 - 0.5 }, friction: 0.05, restitution: 0.2, ...opts,
    });
    return this.add(body, kind);
  }

  circle(x, y, r, kind = 'peg', opts = {}) {
    const body = Bodies.circle(x, y, r, { isStatic: true, friction: 0.02, restitution: 0.5, ...opts });
    return this.add(body, kind);
  }

  compound(parts, kind) {
    const body = parts.length > 1 ? Body.create({ parts }) : parts[0];
    Body.setStatic(body, true);
    body.friction = 0.05; body.restitution = 0.3;
    return this.add(body, kind);
  }

  // Kinematické těleso otáčené kolem pevného bodu (px, py); angleFn(t) → úhel
  pivot(body, px, py, angleFn) {
    const ox = body.position.x - px, oy = body.position.y - py;
    const k = {
      body,
      update: (t) => {
        const a = angleFn(t), c = Math.cos(a), s = Math.sin(a);
        Body.setAngle(body, a, true);
        Body.setPosition(body, { x: px + ox * c - oy * s, y: py + ox * s + oy * c }, true);
      },
    };
    k.update(0);
    this.kinematic.push(k);
  }

  slide(body, fn) {
    const x0 = body.position.x, y0 = body.position.y;
    const k = { body, update: (t) => { const d = fn(t); Body.setPosition(body, { x: x0 + d.x, y: y0 + d.y }, true); } };
    k.update(0);
    this.kinematic.push(k);
  }

  text(text, x, y, color) { this.decor.push({ text, x, y, color }); }
}

// Pomocník: časovaná "brána" 0 = zavřeno, 1 = otevřeno, s plynulými přechody
function timedOpen(t, period, openDur, offset, ramp = 0.25) {
  const ph = (t + offset) % period;
  const start = period - openDur - 2 * ramp;
  if (ph < start) return 0;
  if (ph < start + ramp) return (ph - start) / ramp;
  if (ph < start + ramp + openDur) return 1;
  return 1 - (ph - start - ramp - openDur) / ramp;
}

// ---------------------------------------------------------------- základní prvky

function addSpinner(b, rng, cx, y, radius, cross, w) {
  const t = 16;
  const parts = [Bodies.rectangle(cx, y, radius * 2, t, { chamfer: { radius: 7 } })];
  if (cross) parts.push(Bodies.rectangle(cx, y, t, radius * 2, { chamfer: { radius: 7 } }));
  const body = b.compound(parts, 'spinner');
  b.circle(cx, y, 15, 'hub');
  const a0 = rng.range(0, Math.PI);
  b.kinematic.push({ body, update: (tt) => Body.setAngle(body, a0 + w * tt, true) });
  return body;
}

function addSeesaw(b, rng, cx, cy, len) {
  const plank = Bodies.rectangle(cx, cy, len, 16, {
    chamfer: { radius: 7 }, density: 0.006, frictionAir: 0.03, friction: 0.08, angle: rng.range(-0.2, 0.2),
  });
  plank.kind = 'seesaw';
  b.dynamic.push(plank);
  b.constraints.push(Constraint.create({ pointA: { x: cx, y: cy }, bodyB: plank, pointB: { x: 0, y: 0 }, stiffness: 1, length: 0 }));
  b.circle(cx, cy, 9, 'hub', { collisionFilter: { mask: 0 } });
  const stop = (len / 2) * 0.85;
  b.circle(cx - stop, cy + stop * 0.42 + 14, 8, 'peg');
  b.circle(cx + stop, cy + stop * 0.42 + 14, 8, 'peg');
}

// trychtýř ze stěn do hrdla (cx, y) o šířce gap
function funnelTo(b, y0, cx, y, gap, t = 18, jitter = 0) {
  b.line(L, y0 + jitter, cx - gap / 2 - t / 2, y, t, 'ramp');
  b.line(R, y0 - jitter, cx + gap / 2 + t / 2, y, t, 'ramp');
}

// ---------------------------------------------------------------- 1. Klikatice
function zigzag(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.count ?? rng.int(3, 5);
  let side = p.side ?? rng.int(0, 1);
  let y = b.y + 50;
  let prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const len = w * rng.range(0.6, 0.74);
    const slope = rng.range(0.2, 0.32);
    const xWall = side === 0 ? left : right;
    const xEnd = side === 0 ? left + len : right - len;
    let yStart = y;
    if (prevEndX !== null) yStart = prevEndY + rng.range(120, 160) - Math.abs(xWall - prevEndX) * slope;
    const yEnd = yStart + len * slope;
    b.line(xWall, yStart, xEnd, yEnd, 18, 'ramp');
    if (rng.chance(0.3)) {
      const t = rng.range(0.35, 0.75);
      b.circle(xWall + (xEnd - xWall) * t, yStart + (yEnd - yStart) * t - 7, 10, 'peg');
    }
    prevEndX = xEnd; prevEndY = yEnd;
    side = 1 - side;
  }
  return prevEndY + 110;
}

// ---------------------------------------------------------------- 2. Plinko
function pegs(b, rng, p = {}) {
  const left = p.left ?? L, right = p.right ?? R, w = right - left;
  const n = p.cols ?? Math.max(2, Math.floor(w / rng.range(118, 130)));
  const sp = w / n;
  const r = 7;
  const rows = p.rows ?? rng.int(6, 9);
  const dy = sp * rng.range(0.75, 0.9);
  const jitter = rng.range(0, 5);
  const jackpot = p.left === undefined ? rng.int(2, rows - 1) : -1;
  let y = b.y + 60;
  for (let row = 0; row < rows; row++) {
    const odd = row % 2 === 1;
    const count = odd ? n : n + 1;
    for (let k = 0; k < count; k++) {
      let x = left + (odd ? (k + 0.5) * sp : k * sp);
      const edge = !odd && (k === 0 || k === n);
      if (!edge) x += rng.range(-jitter, jitter);
      if (row === jackpot && k === Math.floor(count / 2)) { b.circle(x, y, 17, 'bumper', { restitution: 0.9 }); continue; }
      b.circle(x, y + (edge ? 0 : rng.range(-jitter, jitter)), edge ? 12 : r, 'peg', { restitution: 0.55 });
    }
    y += dy;
  }
  return y + 50;
}

// ---------------------------------------------------------------- 3. Vrtule
function spinners(b, rng) {
  const rows = rng.int(2, 3);
  let y = b.y + 60;
  for (let i = 0; i < rows; i++) {
    const double = rng.chance(0.55);
    const radius = double ? rng.range(105, 140) : rng.range(160, 230);
    const centers = double
      ? [L + INNER * 0.26 + rng.range(-15, 15), R - INNER * 0.26 + rng.range(-15, 15)]
      : [rng.range(L + radius + 70, R - radius - 70)];
    b.line(L, y - 10, L + 60, y + 30, 14, 'ramp');
    b.line(R, y - 10, R - 60, y + 30, 14, 'ramp');
    y += radius + 60;
    const dir = rng.sign();
    centers.forEach((cx, j) => addSpinner(b, rng, cx, y, radius, rng.chance(0.5), dir * rng.range(1.2, 2.2) * (j ? -1 : 1)));
    y += radius + 50;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 4. Trychtýř
function funnel(b, rng) {
  const gap = rng.range(120, 160);
  const cx = rng.range(L + 220, R - 220);
  const depth = rng.range(220, 320);
  const y0 = b.y + 40;
  const bottom = y0 + depth;
  funnelTo(b, y0, cx, bottom, gap, 18, rng.range(-40, 40));
  let y = bottom + 70;
  const roll = rng.next();
  if (roll < 0.45) {
    y += 50;
    b.circle(cx + rng.range(-15, 15), y, rng.range(24, 30), 'bumper', { restitution: 0.9 });
    y += 100;
  } else {
    const radius = rng.range(100, 130);
    y += radius + 30;
    addSpinner(b, rng, cx, y, radius, false, rng.sign() * rng.range(1.6, 2.6));
    y += radius + 50;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 5. Pinball
function bumpers(b, rng) {
  const h = rng.range(500, 680);
  const count = rng.int(6, 9);
  const placed = [];
  let tries = 0;
  while (placed.length < count && tries++ < 500) {
    const r = rng.range(22, 34);
    const x = rng.range(L + r + 70, R - r - 70);
    const y = b.y + 90 + rng.range(0, h);
    if (placed.every((q) => Math.hypot(q.x - x, q.y - y) > q.r + r + 80)) placed.push({ x, y, r });
  }
  for (const q of placed) b.circle(q.x, q.y, q.r, 'bumper', { restitution: 0.9 });
  // pinballové "praky" u stěn
  const yk = b.y + h + 170;
  b.line(L, yk, L + 170, yk + 100, 16, 'kicker');
  b.line(R, yk, R - 170, yk + 100, 16, 'kicker');
  return yk + 200;
}

// ---------------------------------------------------------------- 6. Písty
function pistons(b, rng) {
  const count = rng.int(2, 4);
  let y = b.y + 90;
  for (let i = 0; i < count; i++) {
    const len = rng.range(240, 360);
    const tilt = rng.range(0.08, 0.16) * rng.sign();
    const minX = L + len / 2 + 75, maxX = R - len / 2 - 75;
    const cx = (minX + maxX) / 2, amp = (maxX - minX) / 2;
    const body = Bodies.rectangle(cx, y, len, 18, { isStatic: true, angle: tilt, chamfer: { radius: 8 }, friction: 0.08 });
    b.add(body, 'piston');
    const w = rng.range(0.7, 1.5), ph = rng.range(0, Math.PI * 2);
    b.slide(body, (t) => ({ x: amp * Math.sin(w * t + ph), y: 0 }));
    y += rng.range(180, 220);
  }
  return y + 60;
}

// ---------------------------------------------------------------- 7. Mlýnek
function paddleWheel(b, rng) {
  const rw = rng.range(130, 155);
  const cx = rng.range(L + rw + 150, R - rw - 150);
  const y0 = b.y + 40;
  const cy = y0 + rw + 170;
  const t = 18;
  b.line(L, y0, cx - rw - 16 - t / 2, cy, t, 'ramp');
  b.line(R, y0 + rng.range(-30, 30), cx + rw + 16 + t / 2, cy, t, 'ramp');
  const n = 4;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    parts.push(Bodies.rectangle(cx + (Math.cos(a) * rw) / 2, cy + (Math.sin(a) * rw) / 2, rw, 14, { angle: a, chamfer: { radius: 6 } }));
  }
  parts.push(Bodies.circle(cx, cy, 26));
  const wheel = b.compound(parts, 'spinner');
  const w = rng.sign() * rng.range(0.8, 1.4);
  b.kinematic.push({ body: wheel, update: (tt) => Body.setAngle(wheel, w * tt, true) });
  return cy + rw + 130;
}

// ---------------------------------------------------------------- 8. Houpačky
function seesaw(b, rng) {
  const count = rng.int(1, 2);
  const y = b.y + 90;
  const positions = count === 2 ? [L + INNER * 0.3, R - INNER * 0.3] : [rng.range(L + 280, R - 280)];
  for (const cx0 of positions) {
    const cx = cx0 + rng.range(-25, 25);
    const len = count === 2 ? rng.range(240, 290) : rng.range(330, 420);
    addSeesaw(b, rng, cx, y + rng.range(0, 60), len);
  }
  return y + 300;
}

// ---------------------------------------------------------------- 9. Rozdvojka (oklika vs. loterie)
function split(b, rng) {
  const cx = rng.range(L + INNER * 0.42, R - INNER * 0.42);
  const y0 = b.y + 50;
  const t = 20;
  b.circle(cx, y0, 20, 'bumper', { restitution: 0.9 });
  const zigLeft = rng.chance(0.5);
  b.y = y0 + 30;
  const endL = zigLeft ? zigzag(b, rng, { left: L, right: cx - t / 2, count: rng.int(3, 4) }) : pegs(b, rng, { left: L, right: cx - t / 2, rows: rng.int(5, 7) });
  b.y = y0 + 30;
  const endR = zigLeft ? pegs(b, rng, { left: cx + t / 2, right: R, rows: rng.int(5, 7) }) : zigzag(b, rng, { left: cx + t / 2, right: R, count: rng.int(3, 4) });
  b.text(zigLeft ? 'OKLIKA' : 'LOTERIE', (L + cx) / 2, y0 + 10);
  b.text(zigLeft ? 'LOTERIE' : 'OKLIKA', (cx + R) / 2, y0 + 10);
  const y1 = Math.max(endL, endR);
  b.line(cx, y0, cx, y1 - 50, t, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 10. Kyvadla
function pendulums(b, rng) {
  const n = rng.int(3, 4);
  let side = rng.int(0, 1);
  let prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const len = INNER * rng.range(0.66, 0.74);
    const slope = rng.range(0.2, 0.26);
    const Lp = rng.range(110, 140);
    const xWall = side === 0 ? L : R;
    const xEnd = side === 0 ? L + len : R - len;
    const yStart = prevEndX === null ? b.y + Lp + 80 : prevEndY + Lp + 100 - Math.abs(xWall - prevEndX) * slope;
    const yEnd = yStart + len * slope;
    b.line(xWall, yStart, xEnd, yEnd, 18, 'ramp');
    // kyvadlo nad rampou
    const px = xWall + (xEnd - xWall) * rng.range(0.5, 0.68);
    const surface = yStart + Math.abs(px - xWall) * slope - 9;
    const headR = 24;
    const headY = surface - 8 - headR;
    const py = headY - Lp;
    const body = b.compound([
      Bodies.rectangle(px, py + Lp / 2, 10, Lp),
      Bodies.circle(px, headY, headR),
    ], 'pendulum');
    body.restitution = 0.6;
    // amplituda > 1 rad: v krajních polohách se kladivo zvedne nad kuličky a pustí je dál
    const A = rng.range(1.05, 1.3), w = rng.range(1.5, 2.1), ph = rng.range(0, Math.PI * 2);
    b.pivot(body, px, py, (t) => A * Math.sin(w * t + ph));
    b.circle(px, py, 9, 'hub');
    prevEndX = xEnd; prevEndY = yEnd;
    side = 1 - side;
  }
  return prevEndY + 110;
}

// ---------------------------------------------------------------- 11. Buben
function drum(b, rng) {
  const Rr = rng.range(170, 200);
  const cx = rng.range(L + Rr + 115, R - Rr - 115);
  const y0 = b.y + 40;
  const fy = y0 + 200;
  funnelTo(b, y0, cx, fy, 130);
  const cy = fy + 70 + Rr;
  const N = 30, seg = (2 * Math.PI * Rr) / N;
  const openings = new Set([0, 1, 2, 15, 16, 17]);
  const parts = [];
  for (let i = 0; i < N; i++) {
    if (openings.has(i)) continue;
    const a = ((i + 0.5) / N) * Math.PI * 2;
    parts.push(Bodies.rectangle(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, seg + 4, 14, { angle: a + Math.PI / 2 }));
  }
  const body = b.compound(parts, 'drum');
  const w = rng.sign() * rng.range(0.55, 0.9), a0 = rng.range(0, Math.PI * 2);
  b.pivot(body, cx, cy, (t) => a0 + w * t);
  b.text('BUBEN', cx, cy + 6);
  const by = cy + Rr + 70;
  funnelTo(b, by, cx, by + 150, 140);
  return by + 230;
}

// ---------------------------------------------------------------- 12. Děravá patra
function shelves(b, rng) {
  const n = rng.int(4, 6);
  let y = b.y + 60;
  let dir = rng.sign();
  const t = 18;
  let lowY = y;
  for (let i = 0; i < n; i++) {
    const tilt = rng.range(0.06, 0.1);
    const gapEnd = 90;
    const xHigh = dir > 0 ? L : R;
    const span = INNER - gapEnd;
    const yAt = (d) => y + d * tilt; // d = vzdálenost od vysokého konce
    // díry (zkratky)
    const holes = [];
    const hn = rng.int(1, 2);
    for (let k = 0; k < hn; k++) {
      const w = rng.range(62, 72);
      const c = span * rng.range(0.22, 0.78);
      if (holes.every((h) => Math.abs(h.c - c) > 160)) holes.push({ c, w });
    }
    holes.sort((a, b2) => a.c - b2.c);
    let d0 = 0;
    for (const h of holes) {
      const d1 = h.c - h.w / 2 - t / 2;
      b.line(xHigh + dir * d0, yAt(d0), xHigh + dir * d1, yAt(d1), t, 'ramp');
      d0 = h.c + h.w / 2 + t / 2;
    }
    b.line(xHigh + dir * d0, yAt(d0), xHigh + dir * span, yAt(span), t, 'ramp');
    lowY = yAt(span);
    y = lowY + rng.range(125, 150);
    dir = -dir;
  }
  return lowY + 130;
}

// ---------------------------------------------------------------- 13. Výhybka (krátká vs. dlouhá)
function switcher(b, rng) {
  const cx = WORLD_W / 2 + rng.range(-50, 50);
  const y0 = b.y + 40;
  const fy = y0 + 210;
  funnelTo(b, y0, cx, fy, 100);
  const ry = fy + 75;
  addSeesaw(b, rng, cx, ry, 180);
  const top = ry + 85;
  const t = 20;
  const longLeft = rng.chance(0.5);
  let endL, endR;
  b.y = top;
  if (longLeft) endL = zigzag(b, rng, { left: L, right: cx - t / 2, count: rng.int(4, 5), side: 1 });
  else { b.circle((L + cx) / 2 - 40, top + 160, 9, 'peg'); b.circle((L + cx) / 2 + 40, top + 300, 9, 'peg'); endL = top + 380; }
  b.y = top;
  if (!longLeft) endR = zigzag(b, rng, { left: cx + t / 2, right: R, count: rng.int(4, 5), side: 0 });
  else { b.circle((cx + R) / 2 + 40, top + 160, 9, 'peg'); b.circle((cx + R) / 2 - 40, top + 300, 9, 'peg'); endR = top + 380; }
  b.text(longLeft ? 'DLOUHÁ' : 'KRÁTKÁ', (L + cx) / 2, top + 20);
  b.text(longLeft ? 'KRÁTKÁ' : 'DLOUHÁ', (cx + R) / 2, top + 20);
  const y1 = Math.max(endL, endR);
  b.line(cx, top - 20, cx, y1 - 50, t, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 14. Tři cesty (zkratka / past / oklika)
function threeWay(b, rng) {
  const cx = WORLD_W / 2;
  const y0 = b.y + 40;
  const fy = y0 + 200;
  funnelTo(b, y0, cx, fy, 120);
  const sy = fy + 150;
  addSpinner(b, rng, cx, sy, 100, false, rng.sign() * rng.range(1.8, 2.6));
  const top = sy + 150;
  const cw = INNER / 3;
  const roles = rng.shuffle(['short', 'trap', 'long']);
  const ends = [];
  const t = 20;
  roles.forEach((role, k) => {
    const a = L + k * cw + (k ? t / 2 : 0), z = L + (k + 1) * cw - (k < 2 ? t / 2 : 0);
    const mid = (a + z) / 2;
    if (role === 'short') {
      b.circle(mid - 35, top + 170, 9, 'peg');
      b.circle(mid + 35, top + 320, 9, 'peg');
      b.text('ZKRATKA', mid, top + 25, '#5fe08a');
      ends.push(top + 420);
    } else if (role === 'long') {
      b.y = top + 30;
      ends.push(zigzag(b, rng, { left: a, right: z, count: 4 }));
      b.text('OKLIKA', mid, top + 25, '#7db4ff');
    } else {
      // padací dvířka – otevírají se v intervalech
      const ty = top + 190;
      const len = z - a - 6;
      const door = Bodies.rectangle(a + 3 + len / 2, ty, len, 16, { isStatic: true, chamfer: { radius: 7 } });
      b.add(door, 'door');
      const P = rng.range(3.5, 5), off = rng.range(0, P);
      b.pivot(door, a + 3, ty, (tt) => 1.35 * timedOpen(tt, P, 1.1, off));
      b.circle(a + 3, ty, 8, 'hub');
      b.text('PAST', mid, top + 25, '#ff6b6b');
      ends.push(ty + len + 60);
    }
  });
  const y1 = Math.max(...ends);
  b.line(L + cw, top - 10, L + cw, y1 - 40, t, 'wall');
  b.line(L + 2 * cw, top - 10, L + 2 * cw, y1 - 40, t, 'wall');
  return y1 + 50;
}

// ---------------------------------------------------------------- 15. Semafory
function gates(b, rng) {
  const n = rng.int(3, 4);
  let y = b.y + 90;
  const tilt = 0.2, retract = 80, closedGap = 40;
  for (let i = 0; i < n; i++) {
    const gx = rng.range(L + 220, R - 220);
    const P = rng.range(2.8, 4), off = rng.range(0, P), open = 1.0;
    for (const s of [-1, 1]) {
      const xWall = s < 0 ? L - 40 : R + 40;
      const xEnd = gx + (s * closedGap) / 2;
      const len = Math.abs(xEnd - xWall);
      const yMid = y - (len / 2) * tilt;
      const body = Bodies.rectangle((xWall + xEnd) / 2, yMid, len, 16, { isStatic: true, angle: s < 0 ? Math.atan(tilt) : -Math.atan(tilt), chamfer: { radius: 7 } });
      b.add(body, 'door');
      b.slide(body, (tt) => ({ x: s * retract * timedOpen(tt, P, open, off), y: 0 }));
    }
    y += rng.range(200, 240);
  }
  return y + 40;
}

// ---------------------------------------------------------------- 16. Síto (projdou jen malé kuličky)
// Nízký tunel: kulička menší než světlost tunelu projede rovnou (zkratka).
// Velká se zarazí o strop a čeká na padací dvířka, která ji pustí do dlouhé okliky.
function sieve(b, rng, p = {}) {
  const thr = p.thr ?? rng.range(18.5, 21.5);   // poloměr – menší projedou
  const c = thr * 2;                            // světlost tunelu
  const s = p.side ?? rng.sign();               // +1 = tunel vede doprava
  const t = 18, slope = 0.12;
  const X = (d) => (s > 0 ? L + d : R - d);     // vzdálenost od výchozí stěny → x
  const y0 = b.y + 40;
  b.line(X(INNER), y0, X(80), y0 + 100, t, 'ramp');           // přívod k výchozí stěně
  const fy = y0 + 200;
  const Y = (d) => fy + d * slope;
  const dm = INNER * 0.36, dd = 130, dl = dm + dd - 24, dt = dm + dd + 150;
  b.line(X(0), Y(0), X(dm - 3), Y(dm - 3), t, 'ramp');         // podlaha před tunelem
  const door = Bodies.rectangle(X(dm) + (s * dd) / 2, Y(dm), dd, 16, { isStatic: true, chamfer: { radius: 7 } });
  b.add(door, 'door');
  const P = p.period ?? rng.range(2.0, 2.6), off = rng.range(0, P);
  b.pivot(door, X(dm), Y(dm), (tt) => Math.atan(slope) * s + s * 1.3 * timedOpen(tt, P, 0.6, off, 0.15));
  b.circle(X(dm), Y(dm), 8, 'hub');
  b.line(X(dm + dd + 3), Y(dm + dd + 3), X(dt), Y(dt), t, 'ramp');   // podlaha tunelu
  const cy = (d) => Y(d) - t / 2 - c - t / 2;                       // strop tunelu
  b.line(X(dl), cy(dl), X(dt - 30), cy(dt - 30), t, 'grate');
  b.line(X(dl), cy(dl), X(dl), y0 + (100 * (INNER - dl)) / (INNER - 80) + 22, t, 'wall');
  b.text(`SÍTO  ⌀ < ${c.toFixed(0)}`, X(dl + 80), cy(dl) - 26, '#e6eeff');
  const top = Y(dt) + 60;
  // velké: dlouhá klikatice pod podlahou
  const dv = dm + dd + 70;                                          // dělicí stěna
  b.y = Y(dm) + 140;
  const la = s > 0 ? L : X(dv) + 10, lz = s > 0 ? X(dv) - 10 : R;
  const endLong = zigzag(b, rng, { left: la, right: lz, count: 5, side: s > 0 ? 1 : 0 });
  b.text('VELKÉ ↓ OKLIKA', X(dm * 0.5), Y(dm * 0.5) + 50, '#7db4ff');
  // malé: rovnou dolů
  const mid = X((dv + INNER) / 2);
  b.circle(mid - 50, top + 120, 9, 'peg');
  b.circle(mid + 50, top + 260, 9, 'peg');
  b.text('MALÉ → ZKRATKA', mid, top + 30, '#5fe08a');
  const y1 = Math.max(endLong, top + 360);
  b.line(X(dv), Y(dv) + 20, X(dv), y1 - 50, 20, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- 17. Váha (rozhoduje hmotnost)
// Plošina se propadne jen pod dost těžkou kuličkou. Lehké se po ní odkutálí jinam.
function scale(b, rng, p = {}) {
  const thr = p.thr ?? rng.range(0.92, 1.1);    // hmotnost (1 = 20 g)
  const trap = p.trap ?? rng.chance(0.4);       // true = těžké padají do pasti
  const s = p.side ?? rng.sign();
  const t = 18, slope = 0.1, OPEN = 1.25;
  const y0 = b.y + 40;
  const xa = s > 0 ? L : R;
  const cx = xa + s * INNER * 0.5;
  b.line(s > 0 ? R : L, y0, xa + s * 80, y0 + 120, t, 'ramp');
  const py = y0 + 240;
  const len = Math.abs(cx - xa) + 70;
  const ang = Math.atan(slope) * s;
  // vytvořeno vodorovně – pivot() ho natočí
  const plat = Bodies.rectangle(xa + (s * len) / 2, py, len, 18, { isStatic: true, chamfer: { radius: 8 } });
  b.add(plat, 'scale');
  const st = { amt: 0, openUntil: -1 };
  b.pivot(plat, xa, py, () => ang + s * OPEN * st.amt);
  b.scales.push({ x0: Math.min(xa, xa + s * len), x1: Math.max(xa, xa + s * len), xa, py, slope, thr, state: st, body: plat });
  b.circle(xa, py, 9, 'hub');
  b.text(`VÁHA  ≥ ${Math.round(thr * 20)} g`, (xa + cx) / 2, py - 40, '#ffe0a3');
  const nearTop = py + len * Math.sin(Math.atan(slope) + OPEN) + 50;   // pod otevřenou plošinou
  const near = { a: s > 0 ? L : cx + 10, z: s > 0 ? cx - 10 : R };      // těžké
  const far = { a: s > 0 ? cx + 10 : L, z: s > 0 ? R : cx - 10 };       // lehké
  const nm = (near.a + near.z) / 2, fm = (far.a + far.z) / 2;
  const ends = [];
  if (trap) {
    const ty = nearTop + 40, dl = near.z - near.a - 6;
    const dx = s > 0 ? near.a + 3 : near.z - 3;
    const door = Bodies.rectangle(dx + (s * dl) / 2, ty, dl, 16, { isStatic: true, chamfer: { radius: 7 } });
    b.add(door, 'door');
    const P = rng.range(4, 5.5), off = rng.range(0, P);
    b.pivot(door, dx, ty, (tt) => s * 1.35 * timedOpen(tt, P, 1.1, off));
    b.circle(dx, ty, 8, 'hub');
    ends.push(ty + dl + 60);
    b.text('TĚŽKÉ ↓ PAST', nm, nearTop - 10, '#ff6b6b');
    b.circle(fm - 40, py + 360, 9, 'peg'); b.circle(fm + 40, py + 480, 9, 'peg');
    ends.push(py + 560);
    b.text('LEHKÉ → ZKRATKA', fm, py + 200, '#5fe08a');
  } else {
    b.circle(nm - 40, nearTop + 60, 9, 'peg'); b.circle(nm + 40, nearTop + 160, 9, 'peg');
    ends.push(nearTop + 240);
    b.text('TĚŽKÉ ↓ ZKRATKA', nm, nearTop - 10, '#5fe08a');
    b.y = py + 220;
    ends.push(zigzag(b, rng, { left: far.a, right: far.z, count: 5 }));
    b.text('LEHKÉ → OKLIKA', fm, py + 200, '#7db4ff');
  }
  const y1 = Math.max(...ends);
  b.line(cx, py + Math.sqrt(len * len - (len - 70) ** 2) + 30, cx, y1 - 50, 20, 'wall');
  return y1 + 40;
}

// ---------------------------------------------------------------- Fronta (čekání + hromadný start)
function queue(b, rng) {
  const s = rng.sign();                 // +1 = fronta vede doprava
  const y0 = b.y + 30;
  const laneLen = 560, slope = 0.09, t = 18;
  const xa = s > 0 ? L : R;             // vysoký konec (vstup) u stěny
  const xb = xa + s * laneLen;          // nízký konec u brány
  const ya = y0 + 320, yb = ya + laneLen * slope;
  const ceil = t + D + 14;              // výška stropu → jen jedna řada kuliček
  const entry = 160;
  const floor = b.line(xa, ya, xb, yb, t, 'floor');
  const cx0 = xa + s * entry, cy0 = ya + entry * slope - ceil;
  b.line(cx0, cy0, xb, yb - ceil, t, 'wall');
  // trychtýř ze vzdálené stěny ke vstupu
  b.line(s > 0 ? R : L, y0, cx0, cy0, t, 'ramp');
  b.line(xa, y0 + 60, xa + s * 30, y0 + 90, 12, 'ramp');
  const gate = Bodies.rectangle(xb + s * 2, yb - ceil / 2, 18, ceil + 18, { isStatic: true, chamfer: { radius: 6 } });
  b.add(gate, 'gate');
  b.pens.push({
    x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: cy0 - 30, y1: yb + 20, gate, floor,
    labelX: (xa + xb) / 2, labelY: Math.min(ya, yb) - ceil - 60,
    entryX0: Math.min(xa, xa + s * entry), entryX1: Math.max(xa, xa + s * entry),
    released: false, arrivals: [], releaseAt: null, firstT: null, lastCountT: null, lastCount: 0,
  });
  b.text('FRONTA', xa + s * 60, ya - ceil - 10, '#ffb627');
  return yb + 130;
}

// ---------------------------------------------------------------- vlastní sekce z editoru
function custom(b, rng, p = {}) {
  const y0 = b.y;
  for (const it of p.items || []) {
    switch (it.t) {
      case 'ramp': b.line(it.x1, y0 + it.y1, it.x2, y0 + it.y2, 18, 'ramp'); break;
      case 'peg': b.circle(it.x, y0 + it.y, it.r || 8, 'peg', { restitution: 0.55 }); break;
      case 'bumper': b.circle(it.x, y0 + it.y, it.r || 26, 'bumper', { restitution: 0.9 }); break;
      case 'spinner': addSpinner(b, rng, it.x, y0 + it.y, it.r || 120, !!it.cross, rng.sign() * rng.range(1.3, 2.6)); break;
      case 'seesaw': addSeesaw(b, rng, it.x, y0 + it.y, it.len || 300); break;
    }
  }
  return y0 + (p.height || 600);
}

const SEGMENTS = {
  zigzag: { name: 'Klikatice', fn: zigzag },
  pegs: { name: 'Plinko', fn: pegs },
  spinners: { name: 'Vrtule', fn: spinners },
  funnel: { name: 'Trychtýř', fn: funnel },
  bumpers: { name: 'Pinball', fn: bumpers },
  pistons: { name: 'Písty', fn: pistons },
  paddleWheel: { name: 'Mlýnek', fn: paddleWheel },
  seesaw: { name: 'Houpačky', fn: seesaw },
  split: { name: 'Rozdvojka', fn: split },
  pendulums: { name: 'Kyvadla', fn: pendulums },
  drum: { name: 'Buben', fn: drum },
  shelves: { name: 'Děravá patra', fn: shelves },
  switcher: { name: 'Výhybka', fn: switcher },
  threeWay: { name: 'Tři cesty', fn: threeWay },
  gates: { name: 'Semafory', fn: gates },
  sieve: { name: 'Síto', fn: sieve },
  scale: { name: 'Váha', fn: scale },
  queue: { name: 'Fronta', fn: queue },
  custom: { name: 'Vlastní sekce', fn: custom },
};

// ---------------------------------------------------------------- celá trať

function buildTrack(sequence, rng) {
  const b = new Builder(rng);
  const top = -300;

  // startovní box
  const gateY = -70;
  const gate = Bodies.rectangle(WORLD_W / 2, gateY, INNER, 14, { isStatic: true });
  gate.kind = 'gate';
  b.line(L, top, R, top, 30, 'wall'); // strop
  b.y = gateY + 40;
  b.line(L, b.y, L + 150, b.y + 70, 16, 'ramp');
  b.line(R, b.y, R - 150, b.y + 70, 16, 'ramp');
  b.y += 170;

  let stage = 1;
  sequence.forEach((item, index) => {
    const key = typeof item === 'string' ? item : item.type;
    const seg = SEGMENTS[key];
    if (!seg) return;
    const y0 = b.y;
    b.y = seg.fn(b, rng, typeof item === 'object' ? item : undefined);
    let name = (typeof item === 'object' && item.name) || seg.name;
    if (key === 'queue') name = `Fronta ${stage++}`;
    b.sections.push({ index, key, name, y0, y1: b.y });
    b.labels.push({ text: name, y: y0 + 30 });
  });

  // cílový trychtýř
  const y0 = b.y;
  b.line(L, y0, L + INNER * 0.3, y0 + 120, 18, 'ramp');
  b.line(R, y0, R - INNER * 0.3, y0 + 120, 18, 'ramp');
  const finishY = y0 + 230;
  const basin = finishY + 260;
  b.line(L, basin - 60, WORLD_W / 2, basin, 24, 'wall');
  b.line(WORLD_W / 2, basin, R, basin - 60, 24, 'wall');
  const bottom = basin + 60;

  // boční stěny
  const h = bottom - top;
  for (const x of [L - 30, R + 30]) {
    b.add(Bodies.rectangle(x, top + h / 2, 60, h + 60, { isStatic: true, friction: 0.02, restitution: 0.2 }), 'side');
  }

  // startovní pozice
  const starts = [];
  for (let i = 0; i < 8; i++) {
    starts.push({ x: L + 60 + (i * (INNER - 120)) / 7 + rng.range(-10, 10), y: gateY - 50 - rng.range(0, 50) });
  }

  return {
    bodies: b.bodies, dynamic: b.dynamic, constraints: b.constraints, kinematic: b.kinematic,
    sections: b.sections, labels: b.labels, decor: b.decor, pens: b.pens, scales: b.scales, gate, finishY, top, bottom, starts,
  };
}

return { WORLD_W, WALL, MARBLE_R, SEGMENTS, buildTrack };
})();

__m['world-ui'] = (function () {
// Svět kuliček – uživatelské rozhraní.
const { createWorld, loadWorld, saveWorld, runDay, planDay, alive, getMarble, roster, stableOf, seasonOf, dayInSeason, LEAGUES, CAL, toRacer, LIVE_KEY, LIVE_RESULT_KEY, WORLD_KEY } = __m['world'];
const { NATIONS, NATION_IDS, ATTRS, TRAITS, current, ovr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS } = __m['people'];
const { makeMarbleTexture, flagDataUrl } = __m['teams'];
const { SEGMENTS } = __m['track'];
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

return {  };
})();
})();
