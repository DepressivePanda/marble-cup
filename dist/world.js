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
// Kuličky jako lidé: jména, pohlaví, geny, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 3 sezóny po 100 dnech.

const SEASON_DAYS = 100;
const YEAR_DAYS = 300;

const NATIONS = {
  CAN: { name: 'Kanada' }, USA: { name: 'USA' }, RUS: { name: 'Rusko' }, CZE: { name: 'Česko' },
  SWE: { name: 'Švédsko' }, FIN: { name: 'Finsko' }, SVK: { name: 'Slovensko' }, SUI: { name: 'Švýcarsko' },
};
const NATION_IDS = Object.keys(NATIONS);

// ---------------------------------------------------------------- náhodná jména ze slabik podle země
// a = začátky, mid = prostředky, m/f = mužské/ženské konce, ra = kořeny příjmení, rs = přípony
const PH = {
  CZE: { a: ['Bo', 'Ja', 'Mi', 'Vo', 'Ra', 'Lu', 'Zde', 'Kře', 'Pe', 'To', 'Vla', 'Sva', 'Bře', 'Do', 'Ji', 'Ma', 'Sta', 'Hy', 'Ctí', 'Dob', 'Vě', 'Ku', 'Ro', 'Ze'], mid: ['', '', 'ro', 'li', 'mi', 'sla', 'bo', 'de', 'ru'], m: ['slav', 'mír', 'děk', 'an', 'oš', 'mil', 'el', 'ík', 'in', 'tan', 'bor', 'hoš', 'pek', 'ěj'], f: ['slava', 'na', 'ka', 'la', 'mila', 'ra', 'nka', 'ie', 'ena', 'ěna', 'uše', 'duna', 'bora'],
    ra: ['Hrud', 'Kut', 'Pros', 'Vrt', 'Klob', 'Dub', 'Skal', 'Bram', 'Lop', 'Hroch', 'Med', 'Kroup', 'Brab', 'Mrk', 'Valn', 'Ploch', 'Kul', 'Rych', 'Krt', 'Hrb', 'Pech', 'Čáp', 'Žab', 'Sýk', 'Nov', 'Lysk', 'Bur', 'Šim', 'Pták', 'Votr'], rs: ['ák', 'ek', 'íček', 'al', 'ec', 'oň', 'ský', 'ný', 'ička', 'ous', 'ýř', 'ál', 'ánek', 'ka', 'ič'] },
  SVK: { a: ['Ma', 'Ju', 'Šte', 'Ľu', 'Bra', 'Mi', 'Pa', 'Dro', 'Ra', 'Zo', 'Vla', 'Ti', 'Ja', 'Bo', 'Kve', 'Ro'], mid: ['', '', 'ro', 'li', 'do', 'bo'], m: ['ián', 'raj', 'fan', 'boš', 'slav', 'ko', 'mír', 'vol', 'tej', 'ro', 'án', 'do'], f: ['rika', 'ka', 'ena', 'na', 'lia', 'ta', 'nka', 'zia', 'ška', 'žena'],
    ra: ['Hor', 'Kov', 'Šim', 'Baj', 'Ďur', 'Lan', 'Mik', 'Gáb', 'Tót', 'Var', 'Kuk', 'Šul', 'Žil', 'Hrd', 'Pal', 'Ruž'], rs: ['ák', 'ík', 'ovič', 'an', 'ko', 'ský', 'ár', 'uš', 'ina', 'ec', 'čík'] },
  RUS: { a: ['Vla', 'Bo', 'Iv', 'Ser', 'Dmi', 'Pa', 'Mi', 'Ole', 'Ana', 'Ju', 'Gle', 'Ste', 'Ti', 'Ar', 'Kon', 'Ja', 'Ro', 'Fjo'], mid: ['', '', 'ro', 'sla', 'le', 'ka'], m: ['dimir', 'ris', 'an', 'gej', 'trij', 'vel', 'chail', 'g', 'tolij', 'rij', 'pan', 'mur', 'kadij', 'stantin', 'dor', 'slav'], f: ['ťána', 'talja', 'ina', 'dežda', 'lena', 'ga', 'rina', 'sja', 'jana', 'ksana', 'ša', 'via'],
    ra: ['Kuz', 'Pet', 'Smir', 'Vol', 'Sok', 'Lebe', 'Moro', 'Pop', 'Bel', 'Kozl', 'Zaj', 'Gus', 'Med', 'Grom', 'Cvet', 'Lomon', 'Bur', 'Šča', 'Žar', 'Kras'], rs: ['ov', 'ev', 'in', 'enko', 'ovič', 'skij', 'jakov', 'ušin', 'cev'] },
  FIN: { a: ['Ju', 'Ee', 'Ve', 'Ka', 'Mi', 'Aa', 'Pe', 'Oi', 'Ta', 'Ri', 'Ilk', 'Jou', 'Paa', 'Toi', 'Hul', 'Sa', 'Ku', 'Lau'], mid: ['', '', 'ri', 'ko', 'la', 'mi'], m: ['ho', 'kka', 'ro', 'ri', 'vo', 'sko', 'po', 'no', 'mo', 'kki', 'nu', 'ppo', 'mi'], f: ['ja', 'na', 'li', 'ri', 'tta', 'ella', 'nni', 'kka', 'iju', 'lla', 'ina'],
    ra: ['Mäk', 'Kor', 'Vir', 'Lai', 'Hei', 'Nie', 'Haa', 'Saa', 'Kos', 'Jär', 'Lehm', 'Rant', 'Huu', 'Pel', 'Kuu', 'Hul', 'Uko', 'Tuo', 'Pöl', 'Ryy'], rs: ['inen', 'onen', 'ola', 'ala', 'ikko', 'vaara', 'järvi', 'salo', 'mäki', 'lahti', 'len', 'nen'] },
  SWE: { a: ['Sve', 'Bjö', 'Ola', 'Lar', 'Gus', 'Nil', 'Er', 'Hå', 'Ax', 'Lin', 'Ru', 'Ing', 'Mag', 'Tor', 'Ul', 'Fre', 'As', 'Sig'], mid: ['', '', 'e', 'o'], m: ['n', 'rn', 'f', 's', 'tav', 'ik', 'kan', 'el', 'us', 'ne', 'var', 'nus', 'sten', 'björn', 'vid'], f: ['ga', 'rid', 'na', 'lin', 'da', 'ja', 'sa', 'ka', 'vi', 'hild', 'tilda'],
    ra: ['Lind', 'Berg', 'Ek', 'Sjö', 'Ström', 'Holm', 'Lund', 'Dahl', 'Fors', 'Ny', 'Ljung', 'Hag', 'Sand', 'Gran', 'Bäck', 'Karl', 'Nils', 'Pers'], rs: ['son', 'berg', 'ström', 'qvist', 'lund', 'gren', 'man', 'blad', 'dahl', 'holm', 'sson'] },
  SUI: { a: ['Ur', 'Re', 'Fri', 'Bea', 'Ma', 'Lu', 'Ste', 'Wer', 'Rü', 'Hei', 'Pas', 'Gian', 'Sil', 'Fa', 'Ue', 'Chri', 'Do', 'Va'], mid: ['', '', 'li', 'ra'], m: ['s', 'to', 'dolin', 't', 'rkus', 'ca', 'fan', 'stian', 'ner', 'edi', 'ri', 'cal', 'van', 'bio', 'li', 'min'], f: ['sula', 'gula', 'da', 'rta', 'cia', 'ffi', 'na', 'ja', 'rena', 'ela', 'nja', 'sina'],
    ra: ['Brun', 'Meier', 'Schmid', 'Zur', 'Eg', 'Hof', 'Stu', 'Bach', 'Wid', 'Gug', 'Kel', 'Am', 'Frei', 'Stein', 'Wyss', 'Gerb', 'Zing', 'Rüe'], rs: ['li', 'mann', 'er', 'egger', 'bühl', 'berger', 'acher', 'ig', 'en', 'ler', 'gg'] },
  USA: { a: ['Bra', 'Ja', 'Ty', 'Co', 'Ma', 'Da', 'Lo', 'Ry', 'Ke', 'Hu', 'Wa', 'Dex', 'Cha', 'Bro', 'Gar', 'Ka', 'Jo', 'Bre'], mid: ['', '', 'ri', 'ly', 'den'], m: ['ndon', 'son', 'ler', 'dy', 'ylor', 'gan', 'an', 'vin', 'nter', 'de', 'ter', 'se', 'rett', 'ck', 'ton'], f: ['ylee', 'nna', 'die', 'ley', 'sie', 'lyn', 'ra', 'na', 'ssa', 'ndra', 'tty', 'rah', 'leigh'],
    ra: ['Hol', 'Wat', 'Mil', 'Thom', 'Bak', 'Hard', 'Rob', 'Carl', 'Stan', 'Whit', 'Rus', 'Ever', 'Fos', 'Gold', 'Hamp', 'Brook', 'Cun', 'Dun'], rs: ['ton', 'son', 'er', 'ley', 'ford', 'man', 'wood', 'field', 'well', 'ington', 'stein', 'sby', 'ningham'] },
  CAN: { a: ['Ga', 'Jean', 'Lu', 'Ma', 'Fran', 'Ré', 'An', 'Pier', 'Ol', 'Sé', 'Cal', 'Bry', 'Ow', 'Lan', 'Tris', 'Mar', 'Noé'], mid: ['', '', 'i', 'li'], m: ['ston', 'çois', 'c', 'xime', 'mi', 'dré', 're', 'ivier', 'bastien', 'len', 'ce', 'en', 'don', 'tan', 'el'], f: ['line', 'rie', 'ie', 'lle', 'ette', 'anne', 'ya', 'ise', 'dine', 'lyn', 'éa'],
    ra: ['Trem', 'Gag', 'Bou', 'Lav', 'Fort', 'Pel', 'Des', 'Mor', 'Lec', 'Gir', 'Bea', 'Mac', 'Duf', 'Ros', 'Lap', 'Ouel', 'Ber'], rs: ['blay', 'non', 'chard', 'oie', 'ier', 'letier', 'jardins', 'in', 'lerc', 'ard', 'uchamp', 'resne', 'eau', 'ointe', 'lette', 'gé'] },
};

// ženské tvary příjmení (slovanské země)
function genderLast(base, nat, sex) {
  if (sex === 'm') return base;
  if (nat === 'CZE' || nat === 'SVK') {
    if (/ý$/.test(base)) return base.slice(0, -1) + 'á';
    if (/í$/.test(base)) return base;
    if (/ek$/.test(base)) return base.slice(0, -2) + 'ková';
    if (/ec$/.test(base)) return base.slice(0, -2) + 'cová';
    if (/[ae]$/.test(base)) return base.slice(0, -1) + 'ová';
    return base + 'ová';
  }
  if (nat === 'RUS') {
    if (/skij$/.test(base)) return base.slice(0, -4) + 'skaja';
    if (/(ov|ev|in)$/.test(base)) return base + 'a';
  }
  return base;
}

const V = 'aeiouyáéíóúůýěäöüå';
const OK_VV = ['ai', 'ei', 'ou', 'au', 'oi', 'ui', 'ia', 'io', 'ie', 'ea', 'aa', 'ee', 'uu'];
// spojí slabiky; nepěkné styky dvou samohlásek zkouší znovu
function glue(rng, parts) {
  for (let k = 0; k < 12; k++) {
    const pcs = parts.map((list) => rng.pick(list));
    let ok = true;
    for (let i = 0; i < pcs.length - 1 && ok; i++) {
      const a = pcs[i].slice(-1).toLowerCase(), b = pcs[i + 1].charAt(0).toLowerCase();
      if (!a || !b) continue;
      if (V.includes(a) && V.includes(b) && !OK_VV.includes(a + b)) ok = false;
      if ('ěů'.includes(b)) ok = false;
    }
    if (ok || k === 11) return pcs.join('');
  }
  return '';
}
const genFirst = (rng, nat, sex) => { const P = PH[nat]; return glue(rng, [P.a, P.mid, sex === 'm' ? P.m : P.f]); };
const genLastBase = (rng, nat) => { const P = PH[nat]; return glue(rng, [P.ra, P.rs]); };

// Easter eggy: slavná sportovní příjmení a jazykové vtípky – dostávají je hlavně velké talenty
const LEGENDS = ['Messi', 'Ronaldo', 'Bryant', 'Brady', 'Jordan', 'Gretzky', 'Jágr', 'Federer', 'Nadal', 'Bolt', 'Phelps', 'Senna',
  'Schumacher', 'Pelé', 'Maradona', 'Zidane', 'Woods', 'Navrátil', 'Hašek', 'Zátopek', 'Ovečkin', 'Crosby', 'Lemieux', 'Biles', 'Djoković',
  'Hamilton', 'Verstappen', 'LeBron', 'Curry', 'Mbappé', 'Beckham', 'Cruyff', 'Ibrahimović', 'Lewandowski', 'Nedvěd', 'Čech', 'Kobe',
  'Dončić', 'Shaq', 'Sagan', 'Bubka', 'Kipchoge', 'Agassi', 'Sampras', 'Borg', 'Lauda', 'Prost', 'Pastrňák', 'Hingis', 'Graf'];
const PUNS = [
  ['m', 'Hulmiho', 'Ukolen'], ['m', 'Kutálainen', 'Rychlonen'], ['m', 'Vypadlo', 'Hnedinen'], ['m', 'Juho', 'Pospíchalainen'], ['f', 'Pekka', 'Pádlinen'],
  ['m', 'Takeši', 'Kutálí'], ['m', 'Takaši', 'Fičí'], ['f', 'Jakami', 'Frčí'], ['m', 'Hošimoto', 'Valí'], ['m', 'Nakama', 'Šlape'], ['f', 'Mito', 'Kecá'],
  ['m', 'Ivan', 'Kutálov'], ['m', 'Boris', 'Nestíhalov'], ['m', 'Igor', 'Rozjetov'], ['m', 'Sergej', 'Předjelov'], ['f', 'Olga', 'Valivá'], ['f', 'Taťána', 'Svištěnková'],
  ['m', 'Lars', 'Kulisson'], ['m', 'Sven', 'Sviššon'], ['m', 'Olaf', 'Frčíson'], ['f', 'Ingrid', 'Valström'],
  ['m', 'Justin', 'Case'], ['f', 'Paige', 'Turner'], ['m', 'Bill', 'Board'], ['m', 'Al', 'Beback'], ['m', 'Ray', 'Gunn'], ['f', 'Ella', 'Vator'], ['m', 'Rocky', 'Rhodes'],
  ['f', 'Holly', 'Wood'], ['m', 'Will', 'Power'], ['f', 'Robyn', 'Banks'], ['m', 'Max', 'Speed'], ['f', 'Anita', 'Win'], ['m', 'Rolly', 'Fast'], ['f', 'Faye', 'Vorite'],
  ['m', 'Rudi', 'Rollmann'], ['m', 'Klaus', 'Schnellbach'], ['f', 'Heidi', 'Kugel'], ['m', 'Fritz', 'Flitzer'],
  ['m', 'Pablo', 'Kutález'], ['m', 'Juan', 'Rodando'], ['m', 'Rotolino', 'Velocini'], ['f', 'Bella', 'Velocità'],
  ['m', 'Čing', 'Valí'], ['m', 'Li', 'Fičí'], ['f', 'Mej', 'Jede'], ['m', 'Ťien', 'Frčí'],
  ['m', 'Rudolf', 'Fofr'], ['f', 'Běla', 'Frčková'], ['f', 'Šárka', 'Šipková'], ['m', 'Jan', 'Kutil'], ['f', 'Valentýna', 'Kutálková'], ['m', 'Jano', 'Šibe'],
];

// křestní jména po legendách – rodiče je dávají hlavně mimořádně talentovaným dětem
const LEGEND_FIRST = {
  m: ['Lionel', 'Cristiano', 'Kobe', 'Michael', 'Wayne', 'Jaromír', 'Roger', 'Rafael', 'Usain', 'Ayrton', 'Diego', 'Zinedine', 'Tiger', 'Emil',
    'Dominik', 'Sidney', 'Mario', 'Novak', 'Lewis', 'Kylian', 'Johan', 'Zlatan', 'Luka', 'LeBron', 'Shaquille', 'Pavel', 'Björn', 'Niki', 'Alain', 'Eliud', 'Sergej', 'David'],
  f: ['Serena', 'Simone', 'Martina', 'Steffi', 'Venus', 'Mia', 'Nadia', 'Florence', 'Marta', 'Maria', 'Lindsey', 'Mikaela', 'Ester', 'Petra', 'Barbora',
    'Katarina', 'Shelly', 'Allyson', 'Naomi', 'Iga', 'Eileen', 'Megan', 'Sanya', 'Marit', 'Ronda', 'Danica'],
};

// jméno: talent (budget) zvyšuje šanci na slavné jméno; dítě dědí příjmení po otci
function pickName(rng, nat, sex, budget, parentBase, used) {
  const first = genFirst(rng, nat, sex);
  const pEgg = budget > 80 ? 0.6 : budget > 77 ? 0.35 : budget > 73 ? 0.06 : 0.004;
  if (parentBase) {
    // rodiče pojmenují velký talent po legendě
    if (rng.chance(pEgg)) return { first: rng.pick(LEGEND_FIRST[sex]), lastBase: parentBase, egg: 'legendFirst' };
    return { first, lastBase: parentBase, egg: null };
  }
  if (rng.chance(pEgg)) {
    if (rng.chance(0.55)) {
      const free = LEGENDS.filter((l) => !used['L:' + l]);
      if (free.length) { const l = rng.pick(free); used['L:' + l] = 1; return { first, lastBase: l, egg: 'legend' }; }
    } else {
      const free = PUNS.filter((p) => p[0] === sex && !used['P:' + p[2]]);
      if (free.length) { const p = rng.pick(free); used['P:' + p[2]] = 1; return { first: p[1], lastBase: p[2], egg: 'pun', fixed: true }; }
    }
  }
  return { first, lastBase: genLastBase(rng, nat), egg: null };
}

const NICKS = ['Blesk', 'Raketa', 'Kometa', 'Drak', 'Tank', 'Myška', 'Šíp', 'Hurikán', 'Kámen', 'Pírko', 'Duch', 'Kladivo', 'Rarášek', 'Profesor', 'Vlk', 'Orel', 'Želva', 'Bouře', 'Jiskra', 'Turbo'];

const TRAITS = [
  { id: 'fighter', m: 'Bojovník', f: 'Bojovnice', desc: 'V soubojích se nevzdává.' },
  { id: 'calm', m: 'Ledový klid', f: 'Ledový klid', desc: 'Nervy ze železa, finále nefinále.' },
  { id: 'showman', m: 'Showman', f: 'Hvězda show', desc: 'Miluje publikum, ve finále roste.' },
  { id: 'nervous', m: 'Nervák', f: 'Nervózní', desc: 'Pod tlakem chybuje.' },
  { id: 'worker', m: 'Dříč', f: 'Dříčka', desc: 'Pomalu, ale jistě se zlepšuje.' },
  { id: 'lazy', m: 'Talentovaný lenoch', f: 'Talentovaná lenoška', desc: 'Má na víc, než předvádí.' },
  { id: 'lucky', m: 'Šťastlivec', f: 'Šťastlivkyně', desc: 'Pasti se nějak vyhýbá.' },
  { id: 'unlucky', m: 'Smolař', f: 'Smolařka', desc: 'Kde je past, tam spadne.' },
  { id: 'veteran', m: 'Dlouhověký', f: 'Dlouhověká', desc: 'Pozdě stárne.' },
  { id: 'rocket', m: 'Startovní raketa', f: 'Startovní raketa', desc: 'Skvělé starty z fronty.' },
];

const ATTRS = [
  { id: 'speed', name: 'Rychlost' }, { id: 'accel', name: 'Zrychlení' }, { id: 'stamina', name: 'Výdrž' },
  { id: 'technique', name: 'Technika' }, { id: 'racecraft', name: 'Souboje' }, { id: 'nerves', name: 'Psychika' },
];

const FAV_OBSTACLES = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale'];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function gauss(rng) { // Box–Muller
  const u = Math.max(1e-9, rng.next()), v = rng.next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const g = (m, male, female) => (m.sex === 'm' ? male : female);

// ---------------------------------------------------------------- geny
// Každý gen: průměr populace, rozptyl, dědivost. Dítě = mezi průměrem rodičů a průměrem populace + mutace.
const GENES = {
  budget: [66, 5.5, 0.6, 45, 95], r: [20, 1.9, 0.7, 16, 24], w: [1, 0.14, 0.65, 0.7, 1.35], b: [0.4, 0.08, 0.5, 0.22, 0.62],
  bloom: [1.25, 0.25, 0.5, 0.75, 1.9], peakEnd: [3.2, 0.25, 0.5, 2.6, 4.2], decline: [0.16, 0.04, 0.4, 0.06, 0.3],
  consistency: [55, 15, 0.5, 15, 95], life: [8, 1.1, 0.45, 4.5, 11.5],
};
function inherit(rng, key, pa, pb) {
  const [mean, sd, h, lo, hi] = GENES[key];
  if (!pa || !pb) return clamp(mean + gauss(rng) * sd, lo, hi);
  const mid = (pa.genes[key] + pb.genes[key]) / 2;
  return clamp(mean + h * (mid - mean) + gauss(rng) * sd * Math.sqrt(1 - h * h / 2), lo, hi);
}

// ženy: v průměru menší a lehčí, ve fyzických vlastnostech pomalejší (jako u lidí)
const SEX_PHYS = { m: { r: 1, w: 1 }, f: { r: 0.95, w: 0.88 } };
const SEX_ATTR = { m: {}, f: { speed: 0.86, accel: 0.87, stamina: 0.9 } };
function derivePot(genes, sex = 'm') {
  const sum = genes.raw.reduce((a, b) => a + b, 0);
  const pot = {};
  ATTRS.forEach((a, i) => { pot[a.id] = clamp(Math.round(genes.budget * (genes.raw[i] * ATTRS.length) / sum), 25, 99); });
  // vyrovnání: velká a těžká kulička má méně zrychlení a techniky, malá a lehká naopak
  pot.accel = clamp(Math.round(pot.accel - (genes.w - 1) * 22 - (genes.r - 20) * 1.2), 20, 99);
  pot.technique = clamp(Math.round(pot.technique - (genes.r - 20) * 1.3 - (genes.b - 0.4) * 25), 20, 99);
  pot.speed = clamp(Math.round(pot.speed + (genes.w - 1) * 10 + (genes.r - 20) * 0.8), 20, 99);
  pot.racecraft = clamp(Math.round(pot.racecraft + (genes.w - 1) * 18 + (genes.r - 20) * 1.0), 20, 99);
  for (const [k, f] of Object.entries(SEX_ATTR[sex] || {})) pot[k] = clamp(Math.round(pot[k] * f), 18, 99);
  return pot;
}

// Nová kulička. father/mother volitelně (dědí se geny, vzhled, příjmení).
function makeMarble(rng, { id, born, nat, sex, father = null, mother = null, used = {} }) {
  sex = sex || (rng.chance(0.5) ? 'm' : 'f');
  const pa = father, pb = mother;
  const genes = {};
  for (const k of Object.keys(GENES)) genes[k] = inherit(rng, k, pa, pb);
  genes.raw = Array.from({ length: ATTRS.length }, (_, i) => {
    const own = 1 + gauss(rng) * 0.3;
    return Math.max(0.35, pa && pb ? 0.5 * ((pa.genes.raw[i] + pb.genes.raw[i]) / 2) + 0.5 * own : own);
  });
  genes.prodigy = rng.chance(0.02);
  if (genes.prodigy) genes.budget = clamp(genes.budget + rng.range(8, 13), 45, 97);
  const traitPool = TRAITS.map((t) => t.id);
  const trait = pa && rng.chance(0.3) ? rng.pick([pa.trait, pb.trait]) : rng.pick(traitPool);
  if (trait === 'veteran') { genes.life += 0.6; genes.peakEnd += 0.3; }
  for (const k of ['budget', 'r', 'w', 'b', 'bloom', 'peakEnd', 'decline', 'life']) genes[k] = +genes[k].toFixed(3);
  genes.consistency = Math.round(genes.consistency);

  const nm = pickName(rng, nat, sex, genes.budget, pa ? pa.lastBase : null, used);
  const lastNat = pa ? pa.lastNat || pa.nat : nat;   // ženský tvar podle země, odkud rod pochází
  const fixed = nm.fixed || (pa && pa.lastFixed);
  const look = makeLook(rng, pa && pb ? rng.pick([pa, pb]) : null);
  const phys = { r: +(genes.r * SEX_PHYS[sex].r).toFixed(1), w: +(genes.w * SEX_PHYS[sex].w).toFixed(2), b: +genes.b.toFixed(2) };
  return {
    id, sex, first: nm.first, lastBase: nm.lastBase, lastNat, lastFixed: fixed || undefined, last: fixed ? nm.lastBase : genderLast(nm.lastBase, lastNat, sex), egg: nm.egg,
    nick: rng.chance(0.1) ? rng.pick(NICKS) : null, nat, born, died: null, status: 'baby', stable: null,
    parents: pa && pb ? [pa.id, pb.id] : null, children: [], spouse: null, exes: [],
    phys, pot: derivePot({ ...genes, r: phys.r, w: phys.w }, sex), genes, trait,
    fav: rng.pick(FAV_OBSTACLES), look,
    form: 0, ovrHist: [], seasons: [], titles: [], events: [],
    career: { races: 0, wins: 0, podiums: 0, points: 0 }, junior: { races: 0, wins: 0, podiums: 0 },
    draft: null, retiredAt: null, peak: 0, lastRace: -99,
  };
}

const PATTERNS = ['solid', 'stripe', 'swirl', 'dots', 'half', 'ring', 'galaxy', 'cat', 'star', 'split4'];
function makeLook(rng, parent) {
  const h = parent && rng.chance(0.6) ? (parent.look.h + rng.range(-25, 25) + 360) % 360 : rng.range(0, 360);
  return {
    p: parent && rng.chance(0.45) ? parent.look.p : rng.pick(PATTERNS),
    h: Math.round(h), s: Math.round(rng.range(45, 90)), l: Math.round(rng.range(38, 60)),
    h2: Math.round((h + rng.pick([30, 60, 120, 180, 200, 240])) % 360), l2: Math.round(rng.range(55, 85)),
    seed: rng.int(1, 1e9),
  };
}

// ---------------------------------------------------------------- vývoj s věkem
const ageOf = (m, day) => ((m.died ?? day) - m.born) / YEAR_DAYS;

// 0..1 – jak moc je kulička vyzrálá (děti se hodně liší, dospělí se srovnají)
function maturity(m, age) {
  const ge = m.genes;
  const grow = 1 / (1 + Math.exp(-(age - ge.bloom) / 0.28));
  let d = 0.33 + 0.67 * grow;
  if (age > ge.peakEnd) d *= Math.max(0.35, 1 - ge.decline * (age - ge.peakEnd) - 0.05 * (age - ge.peakEnd) ** 2);
  return d;
}

function current(m, day) {
  const age = ageOf(m, day);
  const mat = maturity(m, age);
  const out = {};
  for (const a of ATTRS) out[a.id] = m.pot[a.id] * mat;
  out.nerves = m.pot.nerves * Math.min(1, 0.45 + age * 0.22);   // psychika roste i po vrcholu
  if (m.trait === 'lazy') for (const a of ATTRS) out[a.id] *= 0.94;
  const grow = 1 / (1 + Math.exp(-(age - m.genes.bloom) / 0.28));
  const phys = { r: +(m.phys.r * (0.74 + 0.26 * grow)).toFixed(1), w: +(m.phys.w * (0.62 + 0.38 * grow)).toFixed(2), b: m.phys.b };
  return { attrs: out, phys, age, mat };
}

function ovr(m, day) {
  const c = current(m, day).attrs;
  return Math.round((c.speed * 1.2 + c.accel * 1.1 + c.stamina * 0.9 + c.technique * 1.1 + c.racecraft * 0.9 + c.nerves * 0.8) / 6);
}
const potOvr = (m) => Math.round((m.pot.speed * 1.2 + m.pot.accel * 1.1 + m.pot.stamina * 0.9 + m.pot.technique * 1.1 + m.pot.racecraft * 0.9 + m.pot.nerves * 0.8) / 6);

const fullName = (m) => `${m.first}${m.nick ? ` „${m.nick}“` : ''} ${m.last}`;
const shortName = (m) => `${m.first[0]}. ${m.last}`;
const tag = (m) => m.last.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 3).toUpperCase();
const humanAge = (age) => Math.round(age * 10);
const traitName = (m) => { const t = TRAITS.find((q) => q.id === m.trait); return t ? (m.sex === 'm' ? t.m : t.f) : ''; };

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
    case 'cat': {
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
    default: { const gr = ctx.createRadialGradient(c * 0.7, c * 0.7, 0, c, c, c); gr.addColorStop(0, c2); gr.addColorStop(1, c1); ctx.fillStyle = gr; ctx.fillRect(0, 0, s, s); }
  }
}

return { SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, genderLast, LEGENDS, PUNS, LEGEND_FIRST, TRAITS, ATTRS, FAV_OBSTACLES, clamp, gauss, g, SEX_PHYS, SEX_ATTR, derivePot, makeMarble, makeLook, ageOf, maturity, current, ovr, potOvr, fullName, shortName, tag, humanAge, traitName, drawLook };
})();

__m['maps'] = (function () {
// MAPY – tady si můžeš tvořit vlastní tratě (nebo v editoru map).
//
// Mapa je buď pevná sekvence (`sequence`), nebo náhodný výběr z `pool`.
//   unique: true  – každá překážka nejvýš jednou
//   stage: 3      – po každých 3 překážkách se vloží Fronta (čekání + hromadný start)
// Rozměry, úhly, rychlosti a pozice překážek se VŽDY losují podle seedu.
//
// Překážky (21 unikátních):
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
//   rollers     – Válce: poháněné válce, mezerami propadnou malé kuličky
//   flippers    – Plácačky: pinballové páky odpalují kuličky zpět
//   fans        – Větrníky: boční vítr, kapsy u stěn
//   magnet      – Magnet: elektromagnet v intervalech přitahuje kuličky
// Na každé trati se navíc náhodně schovají tajné chodby, pasti a zrychlovače.
// Speciální:
//   queue       – Fronta: kuličky se seřadí v pořadí příjezdu a vyrazí hromadně
//   random      – náhodná překážka
//   { type: 'custom', height, items: [...] } – ručně nakreslená sekce z editoru

const ALL = [
  'zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw',
  'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale',
  'rollers', 'flippers', 'fans', 'magnet',
];

const MAPS = [
  {
    id: 'cup', name: '🏆 Velká cena', desc: '18 různých překážek v 6 etapách. Mezi etapami fronty s různými pravidly startu.',
    pool: ALL, length: [18, 18], unique: true, stage: 3,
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
    sequence: ['spinners', 'pistons', 'rollers', 'queue', 'pendulums', 'flippers', 'drum', 'queue', 'magnet', 'fans', 'paddleWheel'],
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
const { SEASON_DAYS, YEAR_DAYS, NATIONS, NATION_IDS, makeMarble, current, ovr, potOvr, ageOf, gauss, clamp, fullName, shortName, tag, g } = __m['people'];
const { ALL } = __m['maps'];
const WORLD_KEY = 'marble-world-v1'; // starý formát (localStorage)
const DB_NAME = 'marble-world', DB_STORE = 'world';
const LIVE_KEY = 'marble-live-race';
const LIVE_RESULT_KEY = 'marble-live-result';
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const LEAGUES = ['Extraliga', '1. liga', '2. liga'];
const SEXES = ['m', 'f'];
const lgName = (l, sx) => LEAGUES[l] + (sx === 'f' ? ' žen' : '');
const LG_GEN = ['Extraligy', '1. ligy', '2. ligy'], LG_ACC = ['Extraligu', '1. ligu', '2. ligu'];
const sxGen = (sx) => (sx === 'f' ? ' žen' : '');
const ROSTER = 6;
const AGE = { kid: 0.6, dorost: 1.2, draft: 1.7 };
const TARGET_ALIVE = 1000;

const CAL = {
  league: (d) => d >= 4 && d <= 94 && (d - 4) % 5 === 0,
  junior: (d) => d >= 2 && d <= 97 && (d - 2) % 5 === 0,
  cup: { 30: 'Kvalifikace', 45: 'Osmifinále', 60: 'Semifinále', 70: 'Finále' },
  ms: { 80: 'Skupina 1', 84: 'Skupina 2', 88: 'Skupina 3', 92: 'Finále' },
  relay: 96,
};
const RELAY_LEGS = 4;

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
function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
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
const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
const stableOf = (w, id) => w.stables.find((s) => s.id === id);
let deadIdx = null, deadIdxLen = -1, deadIdxW = null;
function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  if (deadIdxW !== w || deadIdxLen !== w.dead.length) { deadIdx = new Map(w.dead.map((m) => [m.id, m])); deadIdxLen = w.dead.length; deadIdxW = w; }
  return deadIdx.get(id) || null;
}
const roster = (w, sid) => alive(w).filter((m) => m.stable === sid && m.status === 'pro');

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
function makeTrack(rng, n = 6, venue = '', legs = 0) {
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
function simulateRace(w, race, rng) {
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
function runDay(w, live = {}) {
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
async function saveWorld(w) {
  try {
    const db = await openDb();
    await new Promise((res, rej) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).put(w, 'main'); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
    return true;
  } catch (e) { console.warn('save failed', e); return false; }
}
async function loadWorld() {
  try { localStorage.removeItem(WORLD_KEY); } catch { /* starý formát pryč */ }
  try {
    const db = await openDb();
    const w = await new Promise((res, rej) => { const rq = db.transaction(DB_STORE).objectStore(DB_STORE).get('main'); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); });
    db.close();
    return w && w.v === 3 ? w : null;
  } catch (e) { console.warn('load failed', e); return null; }
}
async function deleteWorld() {
  try { const db = await openDb(); await new Promise((res) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete('main'); tx.oncomplete = res; }); db.close(); } catch { /* nic */ }
}

// štafetový tým → účastník fyzikálního závodu (úseky se střídají ve frontách)
function toRelayRacer(w, team) {
  const legs = team.legs.map((id) => toRacer(w, w.marbles[id]));
  return { id: 'N' + team.nat, wid: team.nat, name: NATIONS[team.nat].name, short: team.nat, color: legs[0].color, nat: team.nat, legs };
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


return { WORLD_KEY, LIVE_KEY, LIVE_RESULT_KEY, POINTS, LEAGUES, SEXES, lgName, CAL, RELAY_LEGS, createWorld, alive, seasonOf, dayInSeason, stableOf, getMarble, roster, makeTrack, seqKey, planDay, simulateRace, runDay, saveWorld, loadWorld, deleteWorld, toRelayRacer, toRacer };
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
  const fn = FLAGS[team.nat || team.id];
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
    this.rollers = [];      // poháněné válce
    this.winds = [];        // pásy větru
    this.magnets = [];      // elektromagnety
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
    body.len = len; body.th = t / 2;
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

// ---------------------------------------------------------------- 18. Válce (dopravník z rotujících válců)
// Válce kuličky popohánějí; mezerami mezi nimi propadnou jen malé kuličky (zkratka o patro níž).
function rollers(b, rng) {
  const n = rng.int(3, 4);
  let side = rng.int(0, 1);
  let y = b.y + 60, prevEndX = null, prevEndY = null;
  for (let i = 0; i < n; i++) {
    const rr = rng.range(17, 21);
    const wide = rng.chance(0.3);
    const gap = wide ? rng.range(36, 42) : rng.range(6, 10);
    const len = INNER * rng.range(0.66, 0.74);
    const slope = rng.range(0.1, 0.16);
    const xWall = side === 0 ? L : R, dir = side === 0 ? 1 : -1;
    const yStart = prevEndX === null ? y : prevEndY + rng.range(130, 160) - Math.abs(xWall - prevEndX) * slope;
    const step = rr * 2 + gap;
    const count = Math.floor(len / step);
    const base = rng.range(1.6, 2.4);
    b.line(xWall, yStart - 30, xWall + dir * 40, yStart + 4, 14, 'ramp');
    for (let k = 0; k < count; k++) {
      const d = 30 + rr + k * step;
      const x = xWall + dir * d, yy = yStart + d * slope;
      const kind = rng.chance(0.12) ? 'turbo' : rng.chance(0.1) ? 'slow' : 'normal';
      const v = kind === 'turbo' ? 4.2 : kind === 'slow' ? 0.6 : base;
      const body = b.circle(x, yy, rr, 'roller', { restitution: 0.15, friction: 0.05 });
      body.rollerKind = kind;
      const ul = Math.hypot(1, slope);
      b.rollers.push({ x, y: yy, r: rr, w: (dir * v) / rr, v, ux: dir / ul, uy: slope / ul, gap, body, a: rng.range(0, 6) });
    }
    if (wide) b.text('MEZERY', xWall + dir * len * 0.5, yStart + len * 0.5 * slope - 50, '#5fe08a');
    prevEndX = xWall + dir * (30 + count * step); prevEndY = yStart + (30 + count * step) * slope;
    side = 1 - side;
  }
  return prevEndY + 120;
}

// ---------------------------------------------------------------- 19. Plácačky (pinballové páky)
// Páky se v náhodných intervalech vymrští a odpálí kuličky zpátky nahoru. Cesta dál vede mezerou mezi nimi.
function flippers(b, rng) {
  const tiers = rng.int(2, 3);
  let y = b.y + 60;
  for (let i = 0; i < tiers; i++) {
    const cx = WORLD_W / 2 + rng.range(-120, 120);
    const len = rng.range(120, 145), drain = rng.range(84, 100), rest = 0.42, swing = 0.95;
    const py = y + 210;
    const pxL = cx - drain / 2 - len * Math.cos(rest), pxR = cx + drain / 2 + len * Math.cos(rest);
    b.line(L, py - 190, pxL - 12, py - 6, 18, 'ramp');
    b.line(R, py - 190, pxR + 12, py - 6, 18, 'ramp');
    if (rng.chance(0.7)) b.circle(cx + rng.range(-40, 40), py - 150, rng.range(20, 26), 'bumper', { restitution: 0.9 });
    for (const s of [-1, 1]) {
      const px = s < 0 ? pxL : pxR;
      const body = Bodies.rectangle(px - (s * len) / 2, py, len, 18, { isStatic: true, chamfer: { radius: 8 }, restitution: 0.35 });
      b.add(body, 'flipper');
      const P = rng.range(1.4, 2.8), off = rng.range(0, P);
      // levá páka: klid = špička dolů ke středu, úder = nahoru
      b.pivot(body, px, py, (tt) => -s * (rest - swing * timedOpen(tt, P, 0.22, off, 0.06)));
      b.circle(px, py, 10, 'hub');
    }
    y = py + len * Math.sin(rest) + 120;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 20. Větrníky (boční vítr)
// Vítr fouká v pásech a vypíná se. Lehké a velké kuličky odfoukne víc – můžou skončit v kapse u stěny.
function fans(b, rng) {
  const y0 = b.y + 40;
  const H = rng.range(620, 760);
  const bands = rng.int(2, 3);
  for (let k = 0; k < bands; k++) {
    const by = y0 + 60 + (k + 0.5) * (H / bands) - 70;
    const dir = rng.sign();
    b.winds.push({ x0: L, x1: R, y0: by, y1: by + 140, dir, str: rng.range(0.8, 1.25), P: rng.range(3, 5), on: rng.range(1.4, 2.4), off: rng.range(0, 5) });
  }
  // řídké kolíky
  for (let row = 0; row < 5; row++) {
    const yy = y0 + 80 + row * (H / 5);
    const n = rng.int(3, 5);
    for (let c = 0; c < n; c++) b.circle(L + 90 + ((c + 0.5) * (INNER - 180)) / n + rng.range(-30, 30), yy + rng.range(-20, 20), 9, 'peg');
  }
  // kapsy u stěn s padacími dvířky
  const py = y0 + H + 40;
  for (const s of [-1, 1]) {
    const xw = s < 0 ? L : R, pw = 150;
    const xin = xw - s * pw;
    b.line(xin, py - 70, xin, py + 10, 14, 'wall');
    const door = Bodies.rectangle(xw - (s * pw) / 2, py + 14, pw - 10, 14, { isStatic: true, chamfer: { radius: 6 } });
    b.add(door, 'door');
    const P = rng.range(4.5, 6.5), off = rng.range(0, P);
    b.pivot(door, xw - s * 5, py + 14, (tt) => -s * 1.3 * timedOpen(tt, P, 1, off));
    b.circle(xw - s * 5, py + 14, 8, 'hub');
    b.text('KAPSA', xw - (s * pw) / 2, py - 30, '#ff6b6b');
  }
  funnelTo(b, py + 120, WORLD_W / 2 + rng.range(-60, 60), py + 300, 130);
  return py + 360;
}

// ---------------------------------------------------------------- 21. Magnet
// Elektromagnet se v intervalech zapíná a přitáhne kuličky k sobě. Těžké kuličky drží slaběji.
function magnet(b, rng) {
  const y0 = b.y + 40;
  const cy = y0 + 280;
  const two = rng.chance(0.55);
  const xs = two ? [L + INNER * 0.28, R - INNER * 0.28] : [WORLD_W / 2 + rng.range(-80, 80)];
  b.line(L, y0, L + 90, y0 + 60, 14, 'ramp');
  b.line(R, y0, R - 90, y0 + 60, 14, 'ramp');
  for (const x of xs) {
    const mx = x + rng.range(-30, 30), my = cy + rng.range(-40, 40);
    b.circle(mx, my, 30, 'magnet', { restitution: 0.1 });
    const P = rng.range(4.5, 6.5);
    b.magnets.push({ x: mx, y: my, R: 250, P, on: rng.range(1.8, 2.6), off: rng.range(0, P), str: rng.range(0.9, 1.15) });
    // prstenec kolíků s mezerami
    const n = 10, rad = 118;
    for (let k = 0; k < n; k++) {
      if (k % 3 === 1) continue;
      const a = (k / n) * Math.PI * 2 + rng.range(-0.1, 0.1);
      b.circle(mx + Math.cos(a) * rad, my + Math.sin(a) * rad, 8, 'peg');
    }
  }
  const by = cy + 230;
  funnelTo(b, by, WORLD_W / 2 + rng.range(-60, 60), by + 170, 130);
  return by + 230;
}

// ---------------------------------------------------------------- Fronta (čekání + start)
// Pravidla startu se losují: čeká se pár sekund, na N-tou kuličku, nebo kombinace.
// Po startu se brána zvedne a kuličky se vykutálí v pořadí – nebo je vystřelí dělo.
function queueRule(rng) {
  const r = rng.next();
  if (r < 0.3) return { type: 'timer', t: Math.round(rng.range(3, 8)) };
  if (r < 0.6) return { type: 'count', n: rng.int(3, 6) };
  if (r < 0.85) return { type: 'countTimer', n: rng.int(2, 3), t: Math.round(rng.range(2, 4)) };
  return { type: 'final', minT: rng.int(3, 5), minN: rng.int(2, 4) };
}
function ruleText(rule) {
  switch (rule.type) {
    case 'timer': return `ČEKÁ SE ${rule.t} s`;
    case 'count': return `ČEKÁ SE NA ${rule.n}. KULIČKU`;
    case 'countTimer': return `${rule.n}. KULIČKA → ${rule.t} s`;
    case 'final': return `MIN. ${rule.minT} s A ${rule.minN} KULIČKY`;
  }
  return '';
}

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
  const pen = {
    x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: cy0 - 30, y1: yb + 20, gate, floor, s, gx: xb, gy: yb - ceil / 2,
    labelX: (xa + xb) / 2, labelY: Math.min(ya, yb) - ceil - 60,
    entryX0: Math.min(xa, xa + s * entry), entryX1: Math.max(xa, xa + s * entry),
    spawn: { x: xa + s * 70, y: ya - 70 },
    rule: queueRule(rng), launch: rng.chance(0.4) ? 'cannon' : 'roll', open: 0,
    released: false, arrivals: [], releaseAt: null, firstT: null, lastCountT: null, lastCount: 0,
  };
  const gy0 = gate.position.y;
  b.kinematic.push({ body: gate, update: () => Body.setPosition(gate, { x: gate.position.x, y: gy0 - pen.open * (ceil + 26) }, true) });
  b.pens.push(pen);
  if (pen.launch === 'cannon') b.text('💥 DĚLO', xb - s * 70, yb + 40, '#ff8a1f');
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
  rollers: { name: 'Válce', fn: rollers },
  flippers: { name: 'Plácačky', fn: flippers },
  fans: { name: 'Větrníky', fn: fans },
  magnet: { name: 'Magnet', fn: magnet },
  queue: { name: 'Fronta', fn: queue },
  custom: { name: 'Vlastní sekce', fn: custom },
};

// ---------------------------------------------------------------- tajné zóny
function placeZones(b, rng, finishY, finishTop) {
  const cands = [];
  for (const body of b.bodies) {
    if (body.kind !== 'ramp' || !body.len) continue;
    const a = body.angle;
    const slope = Math.abs(Math.tan(a));
    if (slope < 0.08 || slope > 0.45) continue;
    const len = body.len;
    if (len < 300 || body.position.y < 300 || body.position.y > finishTop - 200) continue;
    if (b.pens.some((p) => body.position.y > p.y0 - 60 && body.position.y < p.y1 + 40)) continue;
    cands.push({ body, len });
  }
  const zones = [];
  const pool = rng.shuffle(cands);
  const want = [];
  const nSecret = rng.chance(0.75) ? rng.int(1, 2) : 0, nTrap = rng.chance(0.75) ? rng.int(1, 2) : 0, nBoost = rng.int(2, 4);
  for (let i = 0; i < nSecret; i++) want.push('secret');
  for (let i = 0; i < nTrap; i++) want.push('trap');
  for (let i = 0; i < nBoost; i++) want.push('boost');
  for (const kind of want) {
    const c = pool.pop();
    if (!c) break;
    const { body, len } = c;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    const f = rng.range(-0.28, 0.28) * len;
    // horní povrch rampy (normála směřuje nahoru)
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    const th = body.th;
    const x = body.position.x + ca * f + nx * th, y = body.position.y + sa * f + ny * th;
    const down = sa >= 0 ? 1 : -1;                       // směr z kopce podél rampy
    const z = { kind, x, y, a, dx: ca * down, dy: sa * down, nx, ny, used: false, hits: 0 };
    if (kind === 'secret') {
      const pen = b.pens.find((p) => p.y0 > y + 300);
      z.dest = pen ? { x: pen.spawn.x, y: pen.spawn.y } : { x: WORLD_W / 2 + rng.range(-120, 120), y: finishTop - 60 };
      z.p = 0.08;
    } else if (kind === 'trap') { z.p = 0.07; z.hold = rng.range(8, 12); }
    else z.p = 1;
    zones.push(z);
  }
  return zones;
}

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

  // poslední fronta před cílem: přísnější pravidlo
  if (b.pens.length && rng.chance(0.6)) b.pens[b.pens.length - 1].rule = { type: 'final', minT: rng.int(4, 5), minN: 3 };

  // tajné prvky na rampách: tajná chodba (propadne na další frontu), past (zdržení), zrychlovač
  const zones = placeZones(b, rng, finishY, y0);

  // startovní pozice
  const starts = [];
  for (let i = 0; i < 8; i++) {
    starts.push({ x: L + 60 + (i * (INNER - 120)) / 7 + rng.range(-10, 10), y: gateY - 50 - rng.range(0, 50) });
  }

  return {
    bodies: b.bodies, dynamic: b.dynamic, constraints: b.constraints, kinematic: b.kinematic,
    sections: b.sections, labels: b.labels, decor: b.decor, pens: b.pens, scales: b.scales, rollers: b.rollers, winds: b.winds, magnets: b.magnets, zones, gate, finishY, top, bottom, starts,
  };
}

return { WORLD_W, WALL, MARBLE_R, ruleText, SEGMENTS, buildTrack };
})();

__m['world-ui'] = (function () {
// Svět kuliček – uživatelské rozhraní.
const { createWorld, loadWorld, saveWorld, deleteWorld, runDay, planDay, alive, getMarble, roster, stableOf, seasonOf, dayInSeason, LEAGUES, CAL, toRacer, toRelayRacer, LIVE_KEY, LIVE_RESULT_KEY, WORLD_KEY, lgName, SEXES } = __m['world'];
const { NATIONS, NATION_IDS, ATTRS, TRAITS, current, ovr, potOvr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS, g, traitName } = __m['people'];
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

return {  };
})();
})();
