// Kuličky jako lidé: jména, pohlaví, geny, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 3 sezóny po 100 dnech.

export const SEASON_DAYS = 100;
export const YEAR_DAYS = 300;

export const NATIONS = {
  CAN: { name: 'Kanada' }, USA: { name: 'USA' }, RUS: { name: 'Rusko' }, CZE: { name: 'Česko' },
  SWE: { name: 'Švédsko' }, FIN: { name: 'Finsko' }, SVK: { name: 'Slovensko' }, SUI: { name: 'Švýcarsko' },
};
export const NATION_IDS = Object.keys(NATIONS);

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
export function genderLast(base, nat, sex) {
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
export const LEGENDS = ['Messi', 'Ronaldo', 'Bryant', 'Brady', 'Jordan', 'Gretzky', 'Jágr', 'Federer', 'Nadal', 'Bolt', 'Phelps', 'Senna',
  'Schumacher', 'Pelé', 'Maradona', 'Zidane', 'Woods', 'Navrátil', 'Hašek', 'Zátopek', 'Ovečkin', 'Crosby', 'Lemieux', 'Biles', 'Djoković',
  'Hamilton', 'Verstappen', 'LeBron', 'Curry', 'Mbappé', 'Beckham', 'Cruyff', 'Ibrahimović', 'Lewandowski', 'Nedvěd', 'Čech', 'Kobe',
  'Dončić', 'Shaq', 'Sagan', 'Bubka', 'Kipchoge', 'Agassi', 'Sampras', 'Borg', 'Lauda', 'Prost', 'Pastrňák', 'Hingis', 'Graf'];
export const PUNS = [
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
export const LEGEND_FIRST = {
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

export const TRAITS = [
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

export const ATTRS = [
  { id: 'speed', name: 'Rychlost' }, { id: 'accel', name: 'Zrychlení' }, { id: 'stamina', name: 'Výdrž' },
  { id: 'technique', name: 'Technika' }, { id: 'racecraft', name: 'Souboje' }, { id: 'nerves', name: 'Psychika' },
];

export const FAV_OBSTACLES = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale'];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function gauss(rng) { // Box–Muller
  const u = Math.max(1e-9, rng.next()), v = rng.next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
export const g = (m, male, female) => (m.sex === 'm' ? male : female);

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
export const SEX_PHYS = { m: { r: 1, w: 1 }, f: { r: 0.95, w: 0.88 } };
export const SEX_ATTR = { m: {}, f: { speed: 0.86, accel: 0.87, stamina: 0.9 } };
export function derivePot(genes, sex = 'm') {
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
export function makeMarble(rng, { id, born, nat, sex, father = null, mother = null, used = {} }) {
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
export function makeLook(rng, parent) {
  const h = parent && rng.chance(0.6) ? (parent.look.h + rng.range(-25, 25) + 360) % 360 : rng.range(0, 360);
  return {
    p: parent && rng.chance(0.45) ? parent.look.p : rng.pick(PATTERNS),
    h: Math.round(h), s: Math.round(rng.range(45, 90)), l: Math.round(rng.range(38, 60)),
    h2: Math.round((h + rng.pick([30, 60, 120, 180, 200, 240])) % 360), l2: Math.round(rng.range(55, 85)),
    seed: rng.int(1, 1e9),
  };
}

// ---------------------------------------------------------------- vývoj s věkem
export const ageOf = (m, day) => ((m.died ?? day) - m.born) / YEAR_DAYS;

// 0..1 – jak moc je kulička vyzrálá (děti se hodně liší, dospělí se srovnají)
export function maturity(m, age) {
  const ge = m.genes;
  const grow = 1 / (1 + Math.exp(-(age - ge.bloom) / 0.28));
  let d = 0.33 + 0.67 * grow;
  if (age > ge.peakEnd) d *= Math.max(0.35, 1 - ge.decline * (age - ge.peakEnd) - 0.05 * (age - ge.peakEnd) ** 2);
  return d;
}

export function current(m, day) {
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

export function ovr(m, day) {
  const c = current(m, day).attrs;
  return Math.round((c.speed * 1.2 + c.accel * 1.1 + c.stamina * 0.9 + c.technique * 1.1 + c.racecraft * 0.9 + c.nerves * 0.8) / 6);
}
export const potOvr = (m) => Math.round((m.pot.speed * 1.2 + m.pot.accel * 1.1 + m.pot.stamina * 0.9 + m.pot.technique * 1.1 + m.pot.racecraft * 0.9 + m.pot.nerves * 0.8) / 6);

export const fullName = (m) => `${m.first}${m.nick ? ` „${m.nick}“` : ''} ${m.last}`;
export const shortName = (m) => `${m.first[0]}. ${m.last}`;
export const tag = (m) => m.last.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 3).toUpperCase();
export const humanAge = (age) => Math.round(age * 10);
export const traitName = (m) => { const t = TRAITS.find((q) => q.id === m.trait); return t ? (m.sex === 'm' ? t.m : t.f) : ''; };

// ---------------------------------------------------------------- vzhled (textura)
export function drawLook(ctx, look, size) {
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
