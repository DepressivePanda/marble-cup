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

__m['nations'] = (function () {
// Země světa kuliček: obyvatelstvo (mil.), sportovní kultura (0–1), jmenná skupina, města a vlajka.
// Kolik kuliček v zemi závodí, závisí na obyvatelstvu i sportovní kultuře; kultura navíc zvyšuje kvalitu tréninku.
// Vlajka: h = vodorovné pruhy, v = svislé, nordic = skandinávský kříž, + volitelné doplňky (disc, star, tri, sq).
const NATIONS = {
  USA: { name: 'USA', pop: 335, sport: 0.95, ph: 'en', cities: ['New York', 'Miami', 'Chicago', 'Los Angeles'] },
  CHN: { name: 'Čína', pop: 1410, sport: 0.62, ph: 'cn', cities: ['Peking', 'Šanghaj', 'Wu-chan'], flag: { h: ['#de2910'], star: ['#ffde00', 0.26, 0.3, 0.16] } },
  IND: { name: 'Indie', pop: 1430, sport: 0.3, ph: 'in', cities: ['Bombaj', 'Dillí', 'Bengalúru'], flag: { h: ['#ff9933', '#fff', '#138808'], disc: ['#000080', 0.5, 0.5, 0.09] } },
  RUS: { name: 'Rusko', pop: 144, sport: 0.78, ph: 'ru', cities: ['Moskva', 'Petrohrad', 'Kazaň'] },
  GER: { name: 'Německo', pop: 84, sport: 0.86, ph: 'de', cities: ['Mnichov', 'Hamburk', 'Berlín'], flag: { h: ['#000', '#dd0000', '#ffce00'] } },
  FRA: { name: 'Francie', pop: 68, sport: 0.87, ph: 'fr', cities: ['Paříž', 'Lyon', 'Marseille'], flag: { v: ['#0055a4', '#fff', '#ef4135'] } },
  ITA: { name: 'Itálie', pop: 59, sport: 0.85, ph: 'it', cities: ['Řím', 'Milán', 'Turín'], flag: { v: ['#009246', '#fff', '#ce2b37'] } },
  ESP: { name: 'Španělsko', pop: 48, sport: 0.9, ph: 'es', cities: ['Madrid', 'Barcelona', 'Valencie'], flag: { h: ['#aa151b', '#f1bf00', '#f1bf00', '#aa151b'] } },
  GBR: { name: 'Británie', pop: 67, sport: 0.84, ph: 'en', cities: ['Londýn', 'Manchester', 'Edinburgh'] },
  JPN: { name: 'Japonsko', pop: 124, sport: 0.75, ph: 'jp', cities: ['Tokio', 'Ósaka', 'Nagoja'], flag: { h: ['#fff'], disc: ['#bc002d', 0.5, 0.5, 0.24] } },
  KOR: { name: 'Korea', pop: 52, sport: 0.68, ph: 'kr', cities: ['Soul', 'Pusan'] },
  AUS: { name: 'Austrálie', pop: 26, sport: 0.9, ph: 'en', cities: ['Melbourne', 'Sydney', 'Brisbane'] },
  CAN: { name: 'Kanada', pop: 39, sport: 0.84, ph: 'fr', cities: ['Toronto', 'Montreal', 'Calgary'] },
  BRA: { name: 'Brazílie', pop: 216, sport: 0.58, ph: 'pt', cities: ['Rio de Janeiro', 'São Paulo'] },
  ARG: { name: 'Argentina', pop: 46, sport: 0.74, ph: 'es', cities: ['Buenos Aires', 'Córdoba'], flag: { h: ['#74acdf', '#fff', '#74acdf'], disc: ['#f6b40e', 0.5, 0.5, 0.1] } },
  MEX: { name: 'Mexiko', pop: 128, sport: 0.45, ph: 'es', cities: ['Ciudad de México', 'Guadalajara'], flag: { v: ['#006847', '#fff', '#ce1126'], disc: ['#8c5a2b', 0.5, 0.5, 0.1] } },
  POL: { name: 'Polsko', pop: 37, sport: 0.7, ph: 'pl', cities: ['Varšava', 'Krakov', 'Vratislav'], flag: { h: ['#fff', '#dc143c'] } },
  CZE: { name: 'Česko', pop: 10.5, sport: 0.9, ph: 'cz', cities: ['Praha', 'Brno', 'Ostrava'] },
  SVK: { name: 'Slovensko', pop: 5.4, sport: 0.66, ph: 'sk', cities: ['Bratislava', 'Košice'] },
  SRB: { name: 'Srbsko', pop: 6.7, sport: 0.8, ph: 'yu', cities: ['Bělehrad', 'Novi Sad'], flag: { h: ['#c6363c', '#0c4076', '#fff'] } },
  CRO: { name: 'Chorvatsko', pop: 3.9, sport: 0.8, ph: 'yu', cities: ['Záhřeb', 'Split'], flag: { h: ['#ff0000', '#fff', '#171796'], sq: ['#ff0000', 0.4, 0.3, 0.2, 0.32] } },
  SUI: { name: 'Švýcarsko', pop: 8.8, sport: 0.86, ph: 'de', cities: ['Curych', 'Basilej', 'Ženeva'] },
  AUT: { name: 'Rakousko', pop: 9.1, sport: 0.76, ph: 'de', cities: ['Vídeň', 'Kitzbühel'], flag: { h: ['#ed2939', '#fff', '#ed2939'] } },
  SWE: { name: 'Švédsko', pop: 10.5, sport: 0.82, ph: 'nord', cities: ['Stockholm', 'Göteborg', 'Båstad'] },
  NOR: { name: 'Norsko', pop: 5.5, sport: 0.84, ph: 'nord', cities: ['Oslo', 'Bergen'], flag: { nordic: ['#ba0c2f', '#fff', '#00205b'] } },
  DEN: { name: 'Dánsko', pop: 5.9, sport: 0.76, ph: 'nord', cities: ['Kodaň', 'Aarhus'], flag: { nordic: ['#c8102e', '#fff'] } },
  FIN: { name: 'Finsko', pop: 5.6, sport: 0.74, ph: 'fi', cities: ['Helsinky', 'Tampere'] },
  ISL: { name: 'Island', pop: 0.38, sport: 0.7, ph: 'nord', cities: ['Reykjavík'], flag: { nordic: ['#02529c', '#fff', '#dc1e35'] } },
  NED: { name: 'Nizozemsko', pop: 17.8, sport: 0.8, ph: 'nl', cities: ['Amsterdam', 'Rotterdam'], flag: { h: ['#ae1c28', '#fff', '#21468b'] } },
  BEL: { name: 'Belgie', pop: 11.7, sport: 0.74, ph: 'nl', cities: ['Antverpy', 'Brusel'], flag: { v: ['#000', '#fdda24', '#ef3340'] } },
  UKR: { name: 'Ukrajina', pop: 37, sport: 0.62, ph: 'ru', cities: ['Kyjev', 'Oděsa'], flag: { h: ['#0057b7', '#ffd700'] } },
  KAZ: { name: 'Kazachstán', pop: 20, sport: 0.48, ph: 'ru', cities: ['Astana', 'Almaty'], flag: { h: ['#00afca'], disc: ['#fec50c', 0.5, 0.45, 0.14] } },
  POR: { name: 'Portugalsko', pop: 10.3, sport: 0.64, ph: 'pt', cities: ['Lisabon', 'Porto'], flag: { v: ['#006600', '#ff0000', '#ff0000'], disc: ['#ffe000', 0.36, 0.5, 0.13] } },
  COL: { name: 'Kolumbie', pop: 52, sport: 0.45, ph: 'es', cities: ['Bogotá', 'Medellín'], flag: { h: ['#fcd116', '#fcd116', '#003893', '#ce1126'] } },
  CHI: { name: 'Chile', pop: 19.6, sport: 0.52, ph: 'es', cities: ['Santiago', 'Viña del Mar'], flag: { h: ['#fff', '#d52b1e'], sq: ['#0039a6', 0, 0, 0.34, 0.5], star: ['#fff', 0.17, 0.25, 0.09] } },
  RSA: { name: 'Jižní Afrika', pop: 60, sport: 0.5, ph: 'en', cities: ['Johannesburg', 'Kapské Město'], flag: { h: ['#e03c31', '#fff', '#007749', '#fff', '#001489'], tri: ['#000'] } },
  KEN: { name: 'Keňa', pop: 55, sport: 0.38, ph: 'af', cities: ['Nairobi', 'Eldoret'], flag: { h: ['#000', '#fff', '#bb0000', '#fff', '#006600'] } },
  NGR: { name: 'Nigérie', pop: 223, sport: 0.24, ph: 'af', cities: ['Lagos', 'Abuja'], flag: { v: ['#008751', '#fff', '#008751'] } },
  EGY: { name: 'Egypt', pop: 112, sport: 0.27, ph: 'ar', cities: ['Káhira', 'Alexandrie'], flag: { h: ['#ce1126', '#fff', '#000'], disc: ['#c09300', 0.5, 0.5, 0.08] } },
  MAR: { name: 'Maroko', pop: 37, sport: 0.32, ph: 'ar', cities: ['Casablanca', 'Marrákeš'], flag: { h: ['#c1272d'], star: ['#006233', 0.5, 0.5, 0.2] } },
  NZL: { name: 'Nový Zéland', pop: 5.2, sport: 0.8, ph: 'en', cities: ['Auckland', 'Wellington'] },
  JAM: { name: 'Jamajka', pop: 2.8, sport: 0.55, ph: 'en', cities: ['Kingston'] },
  NEP: { name: 'Nepál', pop: 30, sport: 0.08, ph: 'in', cities: ['Káthmándú'], flag: { h: ['#dc143c'], disc: ['#fff', 0.4, 0.62, 0.1], star: ['#fff', 0.4, 0.3, 0.1] } },
};
const NATION_IDS = Object.keys(NATIONS);

// podíl na populaci závodníků: obyvatelstvo (tlumeně) × sportovní kultura (silně)
const RAW = Object.fromEntries(NATION_IDS.map((n) => [n, NATIONS[n].pop ** 0.4 * NATIONS[n].sport ** 2.2]));
const SUM = Object.values(RAW).reduce((a, b) => a + b, 0);
const NAT_SHARE = Object.fromEntries(NATION_IDS.map((n) => [n, RAW[n] / SUM]));
// kvalita tréninku (násobí potenciál): špičková kultura +2 %, nulová −10 %
const natDev = (n) => 0.9 + 0.12 * (NATIONS[n]?.sport ?? 0.5);

// váhy pro výběr pořadatelských měst
const hostWeight = (n) => NATIONS[n].sport ** 3 * NATIONS[n].pop ** 0.35;

return { NATIONS, NATION_IDS, NAT_SHARE, natDev, hostWeight };
})();

__m['people'] = (function () {
// Kuličky jako lidé: jména, pohlaví, geny, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 10 sezón po 100 dnech → 1 sezóna ≈ 1 lidský rok.

const SEASON_DAYS = 100;
const YEAR_DAYS = 1000;

const { NATIONS, natDev } = __m['nations'];
// ---------------------------------------------------------------- náhodná jména ze slabik podle země
// a = začátky, mid = prostředky, m/f = mužské/ženské konce, ra = kořeny příjmení, rs = přípony
const PH = {
  cz: { a: ['Bo', 'Ja', 'Mi', 'Vo', 'Ra', 'Lu', 'Zde', 'Kře', 'Pe', 'To', 'Vla', 'Sva', 'Bře', 'Do', 'Ji', 'Ma', 'Sta', 'Hy', 'Ctí', 'Dob', 'Vě', 'Ku', 'Ro', 'Ze'], mid: ['', '', 'ro', 'li', 'mi', 'sla', 'bo', 'de', 'ru'], m: ['slav', 'mír', 'děk', 'an', 'oš', 'mil', 'el', 'ík', 'in', 'tan', 'bor', 'hoš', 'pek', 'ěj'], f: ['slava', 'na', 'ka', 'la', 'mila', 'ra', 'nka', 'ie', 'ena', 'ěna', 'uše', 'duna', 'bora'],
    ra: ['Hrud', 'Kut', 'Pros', 'Vrt', 'Klob', 'Dub', 'Skal', 'Bram', 'Lop', 'Hroch', 'Med', 'Kroup', 'Brab', 'Mrk', 'Valn', 'Ploch', 'Kul', 'Rych', 'Krt', 'Hrb', 'Pech', 'Čáp', 'Žab', 'Sýk', 'Nov', 'Lysk', 'Bur', 'Šim', 'Pták', 'Votr'], rs: ['ák', 'ek', 'íček', 'al', 'ec', 'oň', 'ský', 'ný', 'ička', 'ous', 'ýř', 'ál', 'ánek', 'ka', 'ič'] },
  sk: { a: ['Ma', 'Ju', 'Šte', 'Ľu', 'Bra', 'Mi', 'Pa', 'Dro', 'Ra', 'Zo', 'Vla', 'Ti', 'Ja', 'Bo', 'Kve', 'Ro'], mid: ['', '', 'ro', 'li', 'do', 'bo'], m: ['ián', 'raj', 'fan', 'boš', 'slav', 'ko', 'mír', 'vol', 'tej', 'ro', 'án', 'do'], f: ['rika', 'ka', 'ena', 'na', 'lia', 'ta', 'nka', 'zia', 'ška', 'žena'],
    ra: ['Hor', 'Kov', 'Šim', 'Baj', 'Ďur', 'Lan', 'Mik', 'Gáb', 'Tót', 'Var', 'Kuk', 'Šul', 'Žil', 'Hrd', 'Pal', 'Ruž'], rs: ['ák', 'ík', 'ovič', 'an', 'ko', 'ský', 'ár', 'uš', 'ina', 'ec', 'čík'] },
  ru: { a: ['Vla', 'Bo', 'Iv', 'Ser', 'Dmi', 'Pa', 'Mi', 'Ole', 'Ana', 'Ju', 'Gle', 'Ste', 'Ti', 'Ar', 'Kon', 'Ja', 'Ro', 'Fjo'], mid: ['', '', 'ro', 'sla', 'le', 'ka'], m: ['dimir', 'ris', 'an', 'gej', 'trij', 'vel', 'chail', 'g', 'tolij', 'rij', 'pan', 'mur', 'kadij', 'stantin', 'dor', 'slav'], f: ['ťána', 'talja', 'ina', 'dežda', 'lena', 'ga', 'rina', 'sja', 'jana', 'ksana', 'ša', 'via'],
    ra: ['Kuz', 'Pet', 'Smir', 'Vol', 'Sok', 'Lebe', 'Moro', 'Pop', 'Bel', 'Kozl', 'Zaj', 'Gus', 'Med', 'Grom', 'Cvet', 'Lomon', 'Bur', 'Šča', 'Žar', 'Kras'], rs: ['ov', 'ev', 'in', 'enko', 'ovič', 'skij', 'jakov', 'ušin', 'cev'] },
  fi: { a: ['Ju', 'Ee', 'Ve', 'Ka', 'Mi', 'Aa', 'Pe', 'Oi', 'Ta', 'Ri', 'Ilk', 'Jou', 'Paa', 'Toi', 'Hul', 'Sa', 'Ku', 'Lau'], mid: ['', '', 'ri', 'ko', 'la', 'mi'], m: ['ho', 'kka', 'ro', 'ri', 'vo', 'sko', 'po', 'no', 'mo', 'kki', 'nu', 'ppo', 'mi'], f: ['ja', 'na', 'li', 'ri', 'tta', 'ella', 'nni', 'kka', 'iju', 'lla', 'ina'],
    ra: ['Mäk', 'Kor', 'Vir', 'Lai', 'Hei', 'Nie', 'Haa', 'Saa', 'Kos', 'Jär', 'Lehm', 'Rant', 'Huu', 'Pel', 'Kuu', 'Hul', 'Uko', 'Tuo', 'Pöl', 'Ryy'], rs: ['inen', 'onen', 'ola', 'ala', 'ikko', 'vaara', 'järvi', 'salo', 'mäki', 'lahti', 'len', 'nen'] },
  nord: { a: ['Sve', 'Bjö', 'Ola', 'Lar', 'Gus', 'Nil', 'Er', 'Hå', 'Ax', 'Lin', 'Ru', 'Ing', 'Mag', 'Tor', 'Ul', 'Fre', 'As', 'Sig'], mid: ['', '', 'e', 'o'], m: ['n', 'rn', 'f', 's', 'tav', 'ik', 'kan', 'el', 'us', 'ne', 'var', 'nus', 'sten', 'björn', 'vid'], f: ['ga', 'rid', 'na', 'lin', 'da', 'ja', 'sa', 'ka', 'vi', 'hild', 'tilda'],
    ra: ['Lind', 'Berg', 'Ek', 'Sjö', 'Ström', 'Holm', 'Lund', 'Dahl', 'Fors', 'Ny', 'Ljung', 'Hag', 'Sand', 'Gran', 'Bäck', 'Karl', 'Nils', 'Pers'], rs: ['son', 'berg', 'ström', 'qvist', 'lund', 'gren', 'man', 'blad', 'dahl', 'holm', 'sson'] },
  de: { a: ['Ur', 'Re', 'Fri', 'Bea', 'Ma', 'Lu', 'Ste', 'Wer', 'Rü', 'Hei', 'Pas', 'Gian', 'Sil', 'Fa', 'Ue', 'Chri', 'Do', 'Va'], mid: ['', '', 'li', 'ra'], m: ['s', 'to', 'dolin', 't', 'rkus', 'ca', 'fan', 'stian', 'ner', 'edi', 'ri', 'cal', 'van', 'bio', 'li', 'min'], f: ['sula', 'gula', 'da', 'rta', 'cia', 'ffi', 'na', 'ja', 'rena', 'ela', 'nja', 'sina'],
    ra: ['Brun', 'Meier', 'Schmid', 'Zur', 'Eg', 'Hof', 'Stu', 'Bach', 'Wid', 'Gug', 'Kel', 'Am', 'Frei', 'Stein', 'Wyss', 'Gerb', 'Zing', 'Rüe'], rs: ['li', 'mann', 'er', 'egger', 'bühl', 'berger', 'acher', 'ig', 'en', 'ler', 'gg'] },
  en: { a: ['Bra', 'Ja', 'Ty', 'Co', 'Ma', 'Da', 'Lo', 'Ry', 'Ke', 'Hu', 'Wa', 'Dex', 'Cha', 'Bro', 'Gar', 'Ka', 'Jo', 'Bre'], mid: ['', '', 'ri', 'ly', 'den'], m: ['ndon', 'son', 'ler', 'dy', 'ylor', 'gan', 'an', 'vin', 'nter', 'de', 'ter', 'se', 'rett', 'ck', 'ton'], f: ['ylee', 'nna', 'die', 'ley', 'sie', 'lyn', 'ra', 'na', 'ssa', 'ndra', 'tty', 'rah', 'leigh'],
    ra: ['Hol', 'Wat', 'Mil', 'Thom', 'Bak', 'Hard', 'Rob', 'Carl', 'Stan', 'Whit', 'Rus', 'Ever', 'Fos', 'Gold', 'Hamp', 'Brook', 'Cun', 'Dun'], rs: ['ton', 'son', 'er', 'ley', 'ford', 'man', 'wood', 'field', 'well', 'ington', 'stein', 'sby', 'ningham'] },
  fr: { a: ['Ga', 'Jean', 'Lu', 'Ma', 'Fran', 'Ré', 'An', 'Pier', 'Ol', 'Sé', 'Cal', 'Bry', 'Ow', 'Lan', 'Tris', 'Mar', 'Noé'], mid: ['', '', 'i', 'li'], m: ['ston', 'çois', 'c', 'xime', 'mi', 'dré', 're', 'ivier', 'bastien', 'len', 'ce', 'en', 'don', 'tan', 'el'], f: ['line', 'rie', 'ie', 'lle', 'ette', 'anne', 'ya', 'ise', 'dine', 'lyn', 'éa'],
    ra: ['Trem', 'Gag', 'Bou', 'Lav', 'Fort', 'Pel', 'Des', 'Mor', 'Lec', 'Gir', 'Bea', 'Mac', 'Duf', 'Ros', 'Lap', 'Ouel', 'Ber'], rs: ['blay', 'non', 'chard', 'oie', 'ier', 'letier', 'jardins', 'in', 'lerc', 'ard', 'uchamp', 'resne', 'eau', 'ointe', 'lette', 'gé'] },
  pl: { a: ['Ja', 'Pio', 'Kr', 'Mi', 'To', 'Ka', 'Ma', 'Wo', 'Ło', 'Ag', 'Zo', 'Bar', 'Prze', 'Jar', 'Hu'], mid: ['', '', 'ro'], m: ['kub', 'tr', 'zysztof', 'chał', 'masz', 'rol', 'rek', 'jciech', 'kasz', 'mysław', 'osław', 'bert'], f: ['nieszka', 'fia', 'bara', 'ta', 'sia', 'ela', 'ina', 'lena', 'gda'],
    ra: ['Now', 'Kowal', 'Wiśniew', 'Lewan', 'Kamiń', 'Zieliń', 'Szyman', 'Dąbrow', 'Kozłow', 'Jankow', 'Mazur', 'Piotrow', 'Grab', 'Wrób', 'Kacz', 'Mich'], rs: ['ak', 'ski', 'czyk', 'owski', 'ek', 'dowski', 'iec', 'alski'] },
  yu: { a: ['No', 'Mi', 'Dra', 'Ste', 'Lu', 'Mar', 'Iva', 'Ni', 'Bo', 'Go', 'Pe', 'Je', 'Ve', 'Du', 'Sr'], mid: ['', '', 'ro', 'le'], m: ['vak', 'loš', 'gan', 'fan', 'ka', 'ko', 'n', 'kola', 'jan', 'ran', 'tar', 'ša', 'đan'], f: ['na', 'jana', 'lena', 'ica', 'ra', 'ja', 'sna', 'vana', 'ška'],
    ra: ['Jo', 'Petro', 'Niko', 'Mar', 'Iva', 'Đo', 'Kova', 'Ili', 'Pav', 'Babi', 'Modr', 'Popo', 'Ra', 'Sto', 'Tro', 'Kraji'], rs: ['vić', 'ković', 'lić', 'nović', 'čić', 'jević', 'šević', 'dić', 'kić', 'ić'] },
  es: { a: ['Al', 'Ca', 'Die', 'Ja', 'Ma', 'Ra', 'Pa', 'Lu', 'Se', 'Fer', 'Gon', 'Ro', 'Car', 'An', 'Ju', 'Ser', 'Pi'], mid: ['', '', 'ri'], m: ['ejandro', 'rlos', 'go', 'vier', 'teo', 'fael', 'blo', 'is', 'bastián', 'nando', 'zalo', 'drigo', 'drés', 'gio', 'an', 'rco'], f: ['rmen', 'ra', 'na', 'lena', 'ria', 'bel', 'cía', 'nela', 'ita', 'lia'],
    ra: ['Gar', 'Rodrí', 'Mar', 'Fer', 'Ló', 'Gon', 'Pé', 'Sán', 'Ro', 'Mo', 'Al', 'Na', 'Ji', 'Ru', 'Vel', 'Cas', 'Or', 'Agui', 'Ben', 'Quin', 'Ser', 'Pa', 'Esco', 'Bal', 'Vi', 'Cue', 'Iba', 'Men', 'Sal', 'Tor'], rs: ['cía', 'guez', 'tínez', 'nández', 'pez', 'zález', 'rez', 'chez', 'mero', 'reno', 'varez', 'varro', 'ménez', 'iz', 'asco', 'tillo', 'tega', 'rre', 'ítez', 'tana', 'rano', 'dilla', 'bar', 'llejo', 'vas', 'rra', 'doza', 'gado', 'res', 'cedo'] },
  it: { a: ['Lu', 'Mar', 'Gio', 'Fran', 'An', 'Ste', 'Mat', 'Ales', 'Ri', 'Pa', 'Da', 'Si', 'Ro', 'Fe', 'Vit', 'Ja'], mid: ['', '', 'ri'], m: ['ca', 'co', 'vanni', 'cesco', 'drea', 'fano', 'teo', 'sandro', 'ccardo', 'olo', 'vide', 'mone', 'berto', 'derico', 'torio', 'nnik'], f: ['cia', 'tina', 'lia', 'na', 'ra', 'chiara', 'ssa', 'nna', 'ola', 'ella', 'ria'],
    ra: ['Ros', 'Bian', 'Ro', 'Fer', 'Espo', 'Co', 'Ric', 'Mo', 'Gal', 'Con', 'Bru', 'Mar', 'Gre', 'Sin', 'Bere', 'Mu'], rs: ['si', 'chi', 'mano', 'rari', 'sito', 'lombo', 'ci', 'retti', 'lo', 'ti', 'ca', 'no', 'tini', 'co', 'ner', 'setti'] },
  pt: { a: ['Jo', 'Pe', 'Lu', 'Ga', 'Ra', 'Fe', 'Ti', 'Ma', 'Gu', 'Ri', 'Ca', 'Bru', 'Be', 'Lar', 'Jú'], mid: ['', '', 'ri'], m: ['ão', 'dro', 'cas', 'briel', 'fael', 'lipe', 'ago', 'theus', 'ilherme', 'cardo', 'io', 'no'], f: ['lia', 'triz', 'na', 'ssa', 'ra', 'nda', 'ela', 'ita', 'liana'],
    ra: ['Sil', 'San', 'Oli', 'Sou', 'Ro', 'Fer', 'Al', 'Pe', 'Li', 'Go', 'Car', 'Ri', 'Mar', 'Ara'], rs: ['va', 'tos', 'veira', 'za', 'drigues', 'reira', 'ves', 'ma', 'mes', 'valho', 'beiro', 'tins', 'újo'] },
  nl: { a: ['Jan', 'Pie', 'Dirk', 'Ma', 'Ruud', 'Ar', 'Fre', 'Wes', 'Ste', 'Lie', 'Saar', 'Ro', 'Bram', 'Daan', 'Ti'], mid: [''], m: ['', 'ter', 'jen', 'rten', 'ley', 'tijn', 'nk', 'ven', 'm'], f: ['ke', 'tje', 'ma', 'sa', 'nne', 'ja', 'line', 'sje'],
    ra: ['de Jong', 'van Dijk', 'van den Berg', 'Bakker', 'Janssen', 'Visser', 'Smit', 'Meijer', 'de Boer', 'Mulder', 'Bos', 'Dekker', 'van Leeuwen', 'de Vries', 'Hendriks', 'Peeters', 'Maes', 'Wouters', 'Claes', 'Vermeulen', 'Kuiper', 'Verbeek', 'Brouwer', 'van Rijn'], rs: [''] },
  jp: { a: ['Hi', 'Ta', 'Ke', 'Ju', 'Ka', 'Ma', 'Ši', 'To', 'Na', 'Ri', 'Ko', 'Sa', 'Ha', 'Mi', 'Jo', 'Dai'], mid: ['', 'ka', 'ki', 'ro', 'na'], m: ['ro', 'ši', 'ta', 'to', 'ja', 'ki', 'suke', 'dži', 'iči', 'kazu'], f: ['ko', 'mi', 'na', 'ka', 'e', 'ri', 'jo', 'ki'],
    ra: ['Sa', 'Su', 'Taka', 'Ta', 'Wata', 'Jama', 'Naka', 'Koba', 'Ka', 'Joši', 'Sasa', 'Mat', 'I', 'Kimu', 'Haja', 'Ši', 'Mori', 'Oka'], rs: ['to', 'zuki', 'haši', 'naka', 'nabe', 'moto', 'mura', 'ši', 'da', 'kawa', 'ki', 'ra', 'no', 'zaki', 'jama'] },
  cn: { a: ['Wej', 'Ťie', 'Siao', 'Ming', 'Chao', 'Jün', 'Čen', 'Fang', 'Li', 'Ťing', 'Chung', 'Mej', 'Lan', 'Šan', 'Tchao', 'Lung', 'Ču'], mid: [''], m: ['', 'kang', 'wej', 'pin', 'ťün', 'fej', 'min', 'tung', 'chua'], f: ['', 'mej', 'lan', 'tching', 'ťing', 'ja', 'jen', 'li', 'süe'],
    ra: ['Wang', 'Li', 'Čang', 'Liou', 'Čchen', 'Jang', 'Chuang', 'Čao', 'Wu', 'Čou', 'Sü', 'Sun', 'Ma', 'Ču', 'Chu', 'Kuo', 'Lin', 'Kao', 'Luo', 'Čeng', 'Sie', 'Tchang'], rs: [''] },
  kr: { a: ['Min', 'Su', 'Či', 'Hje', 'Jong', 'Sung', 'Tong', 'Če', 'Hjun', 'Ha', 'Čun', 'Se', 'Ju', 'Te'], mid: [''], m: ['ho', 'sik', 'čun', 'hun', 'su', 'jong', 'gu', 'min', 'u'], f: ['jon', 'ji', 'mi', 'hi', 'jong', 'na', 'rim', 'a', 'in'],
    ra: ['Kim', 'Pak', 'I', 'Čchoe', 'Čong', 'Kang', 'Čo', 'Jun', 'Čang', 'Lim', 'Han', 'O', 'Sin', 'Jang', 'Son', 'Ko'], rs: [''] },
  in: { a: ['Ra', 'Vi', 'Ar', 'Ad', 'Sa', 'Pri', 'An', 'Ka', 'De', 'Ro', 'Su', 'Ma', 'Ni', 'Am', 'Iš'], mid: ['', '', 'ja', 'vi', 'ni'], m: ['hul', 'kram', 'džun', 'ítja', 'nil', 'eš', 'dev', 'ndra', 'vin', 'hit', 'džaj'], f: ['ka', 'ita', 'nja', 'ši', 'vi', 'na', 'tri', 'ja', 'mita'],
    ra: ['Šar', 'Pa', 'Ku', 'Si', 'Gup', 'Me', 'Re', 'Chau', 'Ja', 'Na', 'Bha', 'Des', 'Ka', 'Thá', 'Ta'], rs: ['ma', 'tel', 'mar', 'ngh', 'ta', 'hta', 'ddy', 'dhari', 'dav', 'ir', 'tt', 'pur', 'pa'] },
  af: { a: ['Ki', 'Ol', 'Či', 'Ob', 'Wan', 'Ka', 'Mu', 'Ade', 'Bu', 'Ngo', 'E', 'Ji', 'Ama', 'Ko', 'Fe'], mid: ['', '', 'na', 'wa', 'si'], m: ['ptoo', 'dike', 'geri', 'ngi', 'tai', 'mola', 'ru', 'wale', 'nde', 'mo', 'bi', 'kun'], f: ['ra', 'ru', 'mara', 'nu', 'ka', 'ša', 'ne', 'wa', 'mi', 'je'],
    ra: ['Ki', 'Oti', 'Mwa', 'Ada', 'Oko', 'Kip', 'Nja', 'Ke', 'Wan', 'Ola', 'Ezo', 'Bek', 'Ro', 'Ogu', 'Ake'], rs: ['bet', 'eno', 'ngi', 'mu', 'kwo', 'čoge', 'rono', 'sang', 'džiru', 'wale', 'le', 'tič', 'ba', 'njo'] },
  ar: { a: ['Mo', 'Ah', 'Cha', 'Ja', 'Ha', 'Sa', 'Ka', 'Ra', 'Na', 'Ju', 'Fa', 'Om', 'Zi', 'Ay'], mid: ['', '', 'ha', 'ri'], m: ['hamed', 'med', 'lid', 'sin', 'san', 'mir', 'rim', 'šid', 'bil', 'sef', 'ar', 'jad'], f: ['tima', 'ila', 'ra', 'sna', 'na', 'lma', 'mina', 'jla', 'da'],
    ra: ['El-Sajed', 'Ben Ali', 'Abdalla', 'Hassan', 'Mansur', 'Nasser', 'Kassim', 'Kamal', 'Taufík', 'Zajd', 'Haddad', 'Farúk', 'Saleh', 'Bakr', 'Amrani', 'Idrísí', 'Benani', 'Šaríf', 'Mustafa', 'Júsuf', 'Džabir'], rs: [''] },
};

// ženské tvary příjmení (slovanské země)
function genderLast(base, nat, sex) {
  if (sex === 'm') return base;
  const ph = NATIONS[nat]?.ph;
  if (ph === 'cz' || ph === 'sk') {
    if (/ý$/.test(base)) return base.slice(0, -1) + 'á';
    if (/í$/.test(base)) return base;
    if (/ek$/.test(base)) return base.slice(0, -2) + 'ková';
    if (/ec$/.test(base)) return base.slice(0, -2) + 'cová';
    if (/[ae]$/.test(base)) return base.slice(0, -1) + 'ová';
    return base + 'ová';
  }
  if (ph === 'pl') {
    if (/(ski|cki|dzki)$/.test(base)) return base.slice(0, -1) + 'a';
    return base;
  }
  if (ph === 'ru') {
    if (/skij$/.test(base)) return base.slice(0, -4) + 'skaja';
    if (/(ov|ev|ěv|in|yn)$/.test(base)) return base + 'a';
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

// skutečná křestní jména a častá příjmení podle země (generované slabiky jen doplňují rozmanitost příjmení)
const L = (t) => t.split(' ');
const REAL = {
  cz: { m: L('Jan Petr Jiří Pavel Tomáš Martin Jakub Lukáš Ondřej David Michal Filip Vojtěch Adam Matěj Dominik Radek Karel Josef Václav Marek Roman Zdeněk Aleš Stanislav Vladimír Antonín Libor Daniel Šimon Vít Kryštof Hynek Bohumil Jaroslav Miroslav Ladislav Oldřich Patrik Robin'),
    f: L('Jana Petra Lucie Tereza Kateřina Barbora Eliška Anna Veronika Markéta Klára Lenka Martina Hana Monika Zuzana Michaela Kristýna Adéla Nikola Šárka Alena Ivana Jitka Simona Pavla Denisa Natálie Karolína Ester Vendula Radka Magdaléna Dagmar'),
    l: L('Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Pokorný Marek Pospíšil Hájek Jelínek Král Růžička Beneš Fiala Sedláček Doležal Zeman Kolář Navrátil Čermák Vaněk Urban Blažek Kříž Kovář Bartoš Vlček Polák Kopecký Musil Šimek Konečný Malý Holub Štěpánek Kadlec Dostál Soukup Mareš Sýkora Bureš Kubíček Hruška Říha Toman Matoušek Vávra Bednář Mach Šťastný Ptáček Krejčí Skála Hrubý') },
  sk: { m: L('Marek Juraj Štefan Ľubomír Branislav Michal Peter Martin Tomáš Matej Miroslav Dušan Rastislav Zoltán Igor Patrik Ján Samuel Andrej Vladimír'),
    f: L('Zuzana Jana Lucia Mária Katarína Ivana Martina Dominika Veronika Simona Michaela Lenka Petra Monika Barbora Natália Soňa Andrea'),
    l: L('Horváth Kováč Varga Tóth Nagy Baláž Szabó Molnár Šimko Lukáč Kollár Hudák Gajdoš Kráľ Polák Bartoš Oravec Hlavatý Šuster Mráz') },
  ru: { m: L('Vladimir Boris Ivan Sergej Dmitrij Pavel Michail Oleg Anatolij Jurij Gleb Stěpan Timur Artěm Konstantin Jaroslav Roman Fjodor Alexej Nikolaj Andrej Maxim Ilja Viktor'),
    f: L('Anna Jelena Olga Taťána Natalja Irina Marija Svetlana Jekatěrina Darja Polina Ksenija Alina Viktorija Anastasija Ljudmila Věra Galina Sofja'),
    l: L('Ivanov Smirnov Kuzněcov Popov Vasiljev Petrov Sokolov Michajlov Novikov Fjodorov Morozov Volkov Aleksejev Lebeděv Semjonov Jegorov Pavlov Kozlov Stěpanov Nikolajev Orlov Andrejev Makarov Zajcev') },
  fi: { m: L('Juha Eero Veikko Kari Mikko Aatu Pekka Oiva Tapio Risto Ilkka Jouni Paavo Toivo Sami Kimi Lauri Antti Jari Teemu Valtteri Mika'),
    f: L('Aino Eeva Kaisa Minna Anu Pirjo Tiina Riikka Satu Laura Sanna Hanna Johanna Elina Noora Venla Emilia Helmi'),
    l: L('Korhonen Virtanen Mäkinen Nieminen Mäkelä Hämäläinen Laine Heikkinen Koskinen Järvinen Lehtonen Lehtinen Saarinen Salminen Heinonen Niemi Kinnunen Salonen Turunen Räikkönen') },
  nord: { m: L('Sven Björn Olaf Lars Gustav Nils Erik Håkan Axel Linus Rune Ingvar Magnus Tor Ulf Fredrik Anders Sigurd Henrik Mats Johan Oskar Jonas'),
    f: L('Ingrid Astrid Karin Linnea Freja Sigrid Elsa Maja Ebba Saga Annika Hanna Ida Sofia Märta Tove Liv Malin'),
    l: L('Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Lindberg Lindqvist Berg Holm Lund Dahl Hansen Johansen Olsen Larsen Nielsen Jensen Haugen Bakken Solberg') },
  de: { m: L('Lukas Felix Maximilian Jonas Leon Paul Tobias Florian Stefan Markus Andreas Thomas Michael Matthias Sebastian Dominik Fabian Moritz Niklas Jan Simon Daniel Kai Ralf'),
    f: L('Anna Lena Laura Julia Sarah Lisa Katharina Johanna Hannah Sophie Marie Lea Leonie Franziska Sabine Petra Heike Nina Clara Greta Ursula'),
    l: L('Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Hofmann Hartmann Krüger Lange Werner Huber Keller Frei Brunner') },
  en: { m: L('James John Robert Michael William David Richard Thomas Daniel Matthew Ryan Tyler Brandon Kevin Justin Jason Eric Kyle Jacob Ethan Noah Liam Mason Logan Connor Owen Harry Jack George Oliver Charlie'),
    f: L('Mary Jennifer Linda Sarah Jessica Emily Ashley Megan Hannah Olivia Emma Ava Sophia Madison Chloe Grace Lily Amelia Ella Abigail Brooke Taylor Kayla Holly'),
    l: L('Smith Johnson Williams Brown Jones Miller Davis Wilson Anderson Taylor Thomas Moore Jackson White Harris Martin Thompson Clark Lewis Walker Hall Allen Young King Wright Scott Green Baker Adams Nelson Hill Campbell Mitchell Carter Roberts Evans Turner Parker Collins Edwards Stewart Morris Murphy Cook Rogers') },
  fr: { m: L('Gaston Jean Lucas Mathis Hugo Louis Gabriel Arthur Raphaël Théo Antoine Julien Nicolas Pierre Olivier Sébastien Maxime Thomas Alexandre Clément Bastien Florian Rémi'),
    f: L('Camille Léa Manon Chloé Emma Inès Jade Louise Lucie Juliette Sarah Mathilde Pauline Margaux Céline Amélie Élodie Claire Océane Zoé'),
    l: L('Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garcia David Bertrand Roux Vincent Fournier Morel Girard Bonnet Dupont Lambert Fontaine Rousseau Blanc Guérin Chevalier') },
  pl: { m: L('Jakub Piotr Krzysztof Michał Tomasz Karol Marek Wojciech Łukasz Kamil Mateusz Paweł Bartosz Adam Szymon Przemysław Jarosław Hubert Robert Grzegorz'),
    f: L('Agnieszka Zofia Anna Katarzyna Małgorzata Joanna Magdalena Monika Natalia Aleksandra Julia Maja Karolina Iga Weronika Ewa Marta'),
    l: L('Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur Kwiatkowski Krawczyk Piotrowski Grabowski Pawłowski Michalski Nowicki Adamczyk') },
  yu: { m: L('Novak Miloš Dragan Stefan Luka Marko Ivan Nikola Bojan Goran Petar Jovan Vuk Dušan Srđan Filip Matej Ante Dario Igor'),
    f: L('Ana Jelena Milica Ivana Marija Nina Jovana Maja Tamara Sara Katarina Dragana Snežana Lana Petra Mia'),
    l: L('Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Pavlović Popović Kovačević Babić Horvat Kovačić Knežević Perić Radić Modrić Tomić Lukić Matić') },
  es: { m: L('Alejandro Carlos Diego Javier Mateo Rafael Pablo Luis Sebastián Fernando Gonzalo Rodrigo Andrés Sergio Miguel Antonio Manuel Álvaro Iker Hugo Santiago Martín'),
    f: L('Lucía María Sofía Paula Valentina Camila Martina Daniela Carmen Elena Laura Marta Isabel Alba Julia Ana Claudia Sara'),
    l: L('García Rodríguez Martínez Fernández López González Pérez Sánchez Romero Moreno Álvarez Navarro Jiménez Ruiz Torres Ramírez Flores Díaz Vázquez Castro Ortega Herrera Medina Silva Rojas') },
  it: { m: L('Luca Marco Giovanni Francesco Andrea Stefano Matteo Alessandro Riccardo Paolo Davide Simone Roberto Federico Vittorio Lorenzo Gianluca Fabio Antonio Leonardo'),
    f: L('Giulia Francesca Chiara Sara Martina Valentina Alessia Elisa Federica Silvia Laura Elena Sofia Aurora Beatrice Giorgia Alice Bianca'),
    l: L('Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti Costa Giordano Mancini Rizzo Lombardi Moretti Barbieri Fontana Santoro Mariani Rinaldi') },
  pt: { m: L('João Pedro Lucas Gabriel Rafael Felipe Tiago Mateus Guilherme Ricardo Bruno Bernardo Gustavo Diogo Rodrigo Thiago Vinícius Caio'),
    f: L('Júlia Beatriz Ana Larissa Mariana Fernanda Camila Letícia Rafaela Gabriela Inês Leonor Carolina Bruna Isabela'),
    l: L('Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes Costa Ribeiro Martins Carvalho Almeida Lopes Sousa Fernandes Araújo Barbosa') },
  nl: { m: L('Jan Pieter Dirk Daan Ruud Arjen Frenk Wesley Stijn Bram Tim Sem Lars Thijs Joost Bas Koen Jesse Robin Wout'),
    f: L('Anke Saar Lieke Femke Sanne Emma Julia Lotte Fleur Iris Eva Noor Anouk Marieke Esther Ilse'),
    l: L('de Jong Jansen de Vries van den Berg van Dijk Bakker Janssen Visser Smit Meijer de Boer Mulder de Groot Bos Vos Peters Hendriks Dekker Brouwer Peeters Maes Wouters Claes') },
  jp: { m: L('Hiroši Takeši Kenta Džun Kazuki Masaki Šota Takuja Naoki Rjóta Kódži Satoši Haruto Jamato Daiki Jusuke Kaito Tecuja Sóta Ren'),
    f: L('Haruka Jui Sakura Aiko Juki Mai Rina Misaki Nanami Ajaka Hana Kaori Jumi Emi Saki Mio Nacuki Akane'),
    l: L('Sató Suzuki Takahaši Tanaka Watanabe Itó Jamamoto Nakamura Kobajaši Kató Jošida Jamada Sasaki Jamaguči Macumoto Inoue Kimura Hajaši Šimizu Mori Ikeda Hašimoto Okada Ogawa') },
  cn: { m: L('Wej Ťie Siao Ming Chao Jün Čen Fang Lej Ťing Chung Lung Kang Pin Pcheng Tchao Chua Ťün Bo Jang'),
    f: L('Mej Lan Jing Siu Fang Li Na Tching Jen Chua Siao-mej Ťing Lu Chung Ping Jü'),
    l: L('Wang Li Čang Liou Čchen Jang Chuang Čao Wu Čou Sü Sun Ma Ču Chu Kuo Lin Kao Luo Čeng Sie Tchang') },
  kr: { m: L('Min-ho Ťi-hun Sung-min Hjun-u Tong-hjun Čun-ho Se-džin Jong-su Te-jang Ki-sung Do-hjon Si-u Ha-džun Ťi-ho'),
    f: L('Ťi-jon Min-ťi Su-ah Hje-rim Jun-a Se-jon Ha-na Jong-hi Su-ťin Ťi-u Da-in Mi-rae'),
    l: L('Kim I Pak Čchoe Čong Kang Čo Jun Čang Lim Han O Sin Jang Son Ko') },
  in: { m: L('Rahul Vikram Arjun Aditja Sandžaj Anil Karan Dev Rohit Suresh Mahesh Nikhil Amit Rádž Viraj Kunal Prakáš Ravi'),
    f: L('Prija Ananja Kavita Déepika Sunita Ánjá Neha Púdža Šrija Isha Lakšmí Diveja Meera Radhika'),
    l: L('Šarma Patel Kumar Singh Gupta Mehta Reddy Čaudhari Jádav Nair Bhatt Desai Kapur Iyer Malhotra Joshi Rao') },
  af: { m: L('Kipchoge Oluwaseun Chidi Obi Wanjiru Kamau Mustafa Ade Bukola Ngozi Emeka Jabari Amadou Kofi Femi Kwame Tendai Sizwe Thabo Moussa'),
    f: L('Amara Wanjiku Chioma Nia Zainab Folake Ama Esi Thandiwe Naledi Aminata Faith Grace Adaeze Kemi Imani'),
    l: L('Kiprotich Otieno Mwangi Adeyemi Okafor Kiptum Njoroge Kamau Wanjala Olawale Eze Bekele Gebremariam Diallo Traoré Mensah Asante Ndlovu Dlamini Okoye Chebet') },
  ar: { m: L('Mohamed Ahmed Chálid Jásin Hasan Amír Karím Rašíd Bilál Júsuf Omar Zijád Faris Tárik Sámí Ibráhím'),
    f: L('Fatima Lajla Sára Jasmína Nadia Salma Amira Mariam Nour Hana Rania Dina Zajnab Jasmín'),
    l: L('El-Sajed Ben Ali Abdalla Hassan Mansur Nasser Kassim Kamal Haddad Farúk Saleh Bakr Amrani Idrísí Benani Šaríf Mustafa Júsuf Džabir') },
};
const PHG = (nat) => PH[NATIONS[nat]?.ph] || PH.en;
const RG = (nat) => REAL[NATIONS[nat]?.ph] || REAL.en;
// křestní jméno vždy skutečné; příjmení většinou skutečné, občas složené ze slabik dané země (víc různých rodů)
const genFirst = (rng, nat, sex) => rng.pick(RG(nat)[sex === 'm' ? 'm' : 'f']);
const genLastBase = (rng, nat) => {
  if (rng.chance(0.7)) {
    const l = rng.pick(RG(nat).l);
    // slovanské ženské tvary se dělají až genderLast(); tady jen mužský základ
    return l;
  }
  const P = PHG(nat); return glue(rng, [P.ra, P.rs]);
};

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
  // rozmanitost: jedno příjmení nesmí mít moc kuliček (dítě ho zdědí, jen když ještě není „obsazené")
  const sk = (b) => 'S:' + nat + ':' + b;
  if (parentBase && (used[sk(parentBase)] || 0) >= 3) parentBase = null;
  if (parentBase) {
    used[sk(parentBase)] = (used[sk(parentBase)] || 0) + 1;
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
  // nové příjmení: z několika pokusů to nejméně používané
  let best = null, bc = 1e9;
  for (let k = 0; k < 14 && bc > 0; k++) {
    const b = genLastBase(rng, nat), c = used[sk(b)] || 0;
    if (c < bc) { best = b; bc = c; }
  }
  used[sk(best)] = bc + 1;
  return { first, lastBase: best, egg: null };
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
  bloom: [1.25, 0.25, 0.5, 0.75, 1.9], peakEnd: [3.4, 0.24, 0.5, 2.7, 4.1], decline: [0.2, 0.05, 0.4, 0.08, 0.36],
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
function derivePot(genes, sex = 'm', dev = 1) {
  const sum = genes.raw.reduce((a, b) => a + b, 0);
  const pot = {};
  ATTRS.forEach((a, i) => { pot[a.id] = clamp(Math.round(genes.budget * (genes.raw[i] * ATTRS.length) / sum), 25, 99); });
  // vyrovnání: velká a těžká kulička má méně zrychlení a techniky, malá a lehká naopak
  pot.accel = clamp(Math.round(pot.accel - (genes.w - 1) * 22 - (genes.r - 20) * 1.2), 20, 99);
  pot.technique = clamp(Math.round(pot.technique - (genes.r - 20) * 1.3 - (genes.b - 0.4) * 25), 20, 99);
  pot.speed = clamp(Math.round(pot.speed + (genes.w - 1) * 10 + (genes.r - 20) * 0.8), 20, 99);
  pot.racecraft = clamp(Math.round(pot.racecraft + (genes.w - 1) * 18 + (genes.r - 20) * 1.0), 20, 99);
  for (const [k, f] of Object.entries(SEX_ATTR[sex] || {})) pot[k] = clamp(Math.round(pot[k] * f), 18, 99);
  // kvalita tréninku v zemi (akademie, trenéři, zázemí)
  if (dev !== 1) for (const a of ATTRS) pot[a.id] = clamp(Math.round(pot[a.id] * dev), 18, 99);
  return pot;
}

// Nová kulička. father/mother volitelně (dědí se geny, vzhled, příjmení).
function makeMarble(rng, { id, born, nat, sex, father = null, mother = null, used = {}, localName = false, school = false }) {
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
  // česká škola: jednou za pár let vychová mimořádný talent, který brzy dozraje (ve 14–16 na úrovni 1.–3. ligy)
  if (school) {
    genes.prodigy = true; genes.school = true;
    genes.budget = clamp(Math.max(genes.budget, 77) + rng.range(5, 10), 45, 97);
    genes.bloom = rng.range(0.9, 1.08);
    genes.consistency = clamp(genes.consistency + 12, 15, 95);
  }
  const traitPool = TRAITS.map((t) => t.id);
  const trait = pa && rng.chance(0.3) ? rng.pick([pa.trait, pb.trait]) : rng.pick(traitPool);
  if (trait === 'veteran') { genes.life += 0.6; genes.peakEnd += 0.3; }
  for (const k of ['budget', 'r', 'w', 'b', 'bloom', 'peakEnd', 'decline', 'life']) genes[k] = +genes[k].toFixed(3);
  genes.consistency = Math.round(genes.consistency);

  // localName: dítě ze smíšeného páru vyrůstá v zemi matky a nese tamní příjmení
  const inheritName = pa && !localName;
  const nm = pickName(rng, nat, sex, genes.budget, inheritName ? pa.lastBase : null, used);
  const lastNat = inheritName ? pa.lastNat || pa.nat : nat;   // ženský tvar podle země, odkud rod pochází
  const fixed = nm.fixed || (inheritName && pa.lastFixed);
  const look = makeLook(rng, pa && pb ? rng.pick([pa, pb]) : null);
  const phys = { r: +(genes.r * SEX_PHYS[sex].r).toFixed(1), w: +(genes.w * SEX_PHYS[sex].w).toFixed(2), b: +genes.b.toFixed(2) };
  return {
    id, sex, first: nm.first, lastBase: nm.lastBase, lastNat, lastFixed: fixed || undefined, last: fixed ? nm.lastBase : genderLast(nm.lastBase, lastNat, sex), egg: nm.egg,
    nick: rng.chance(0.1) ? rng.pick(NICKS) : null, nat, born, died: null, status: 'baby',
    parents: pa && pb ? [pa.id, pb.id] : null, children: [], spouse: null, exes: [],
    phys, pot: derivePot({ ...genes, r: phys.r, w: phys.w }, sex, natDev(nat)), genes, trait,
    fav: rng.pick(FAV_OBSTACLES), look,
    form: 0, ovrHist: [], seasons: [], titles: [], events: [],
    career: { races: 0, wins: 0, podiums: 0, points: 0 }, junior: { races: 0, wins: 0, podiums: 0 },
    rp: [], rank: null, prevRank: null, bestRank: null, no1w: 0, tw: {}, proSince: null, retiredAt: null, peak: 0, lastRace: -99,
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
  if (age > ge.peakEnd) d *= Math.max(0.35, 1 - ge.decline * (age - ge.peakEnd) - 0.12 * (age - ge.peakEnd) ** 2);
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

return { SEASON_DAYS, YEAR_DAYS, genderLast, LEGENDS, PUNS, LEGEND_FIRST, TRAITS, ATTRS, FAV_OBSTACLES, clamp, gauss, g, SEX_PHYS, SEX_ATTR, derivePot, makeMarble, makeLook, ageOf, maturity, current, ovr, potOvr, fullName, shortName, tag, humanAge, traitName, drawLook };
})();

__m['themes'] = (function () {
// PROSTŘEDÍ (světy) – vzhled tratě, pozadí, materiály, názvy úseků a výběr překážek.
// Styl: kouzelný pinballový automat z herny – neonové hrany, běžící světla, záblesky, body za zásahy.

// barevná pomůcka: posun jasu hex barvy (-1 … 1)
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  r = f(r); g = f(g); b = f(b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const mat = (c, glow, stroke) => ({ fill: c, hi: shade(c, 0.55), lo: shade(c, -0.55), stroke: stroke || shade(c, -0.7), glow });

const THEMES = {
  space: {
    id: 'space', name: 'Vesmír', icon: '🌌',
    desc: 'Mezi planetami a mlhovinami – černé díry, červí díry a oběžnice.',
    bg: ['#120a2e', '#03020b'], track: 'rgba(14,10,40,0.55)', ambient: 'space',
    c: { ramp: '#4b3a9e', rampGlow: '#7ef9ff', wall: '#2c2463', peg: '#fff1b8', bumper: '#ff3fb4', spinner: '#ff9a3c', moving: '#39e6c2', door: '#ff4d6d', accent: '#7ef9ff', chase: '#b9a4ff' },
    water: { top: 'rgba(170,90,255,0.32)', bottom: 'rgba(40,10,120,0.55)', line: 'rgba(230,200,255,0.8)', bubble: 'rgba(240,220,255,0.5)' },
    deco: 'planet',
    names: {
      bumpers: 'Planetární pole', pegs: 'Hvězdokupa', spinners: 'Satelity', zigzag: 'Meteorický roj', funnel: 'Gravitační trychtýř',
      blackhole: 'Černá díra', portals: 'Červí díry', orbit: 'Oběžnice', crystals: 'Meteority', geysers: 'Sluneční erupce',
      tank: 'Mlhovina', serpentine: 'Vesmírná dráha', tower: 'Orbitální věž', magnet: 'Neutronová hvězda', drum: 'Vesmírná stanice',
    },
    pool: ['wireRamp', 'dropTargets', 'blackhole', 'portals', 'orbit', 'crystals', 'geysers', 'bumpers', 'pegs', 'spinners', 'magnet', 'drum', 'zigzag', 'funnel', 'pendulums', 'gates', 'threeWay', 'flippers'],
    kit: { use: ['hammer', 'wheel', 'current', 'blocks', 'flaps', 'gate'], names: { hammer: 'METEOR NA LANĚ', wheel: 'SATELIT', flaps: 'SOLÁRNÍ PANELY', current: 'GRAVITAČNÍ VLNA', blocks: 'ASTEROIDY', gate: 'PŘECHODOVÁ KOMORA', fast: 'VAKUUM', slow: 'MĚSÍČNÍ PRACH', jump: 'SKOK V BEZTÍŽI' } },
  },
  forest: {
    id: 'forest', name: 'Kouzelný les', icon: '🍄',
    desc: 'Svítící houby, vílí kruhy, světlušky a strom života.',
    bg: ['#0b2416', '#020805'], track: 'rgba(8,30,16,0.55)', ambient: 'forest',
    c: { ramp: '#7a4e2a', rampGlow: '#c6ff6b', wall: '#4a2f18', peg: '#ffe48a', bumper: '#ff3b3b', spinner: '#e8b04a', moving: '#9be15d', door: '#ff6b9e', accent: '#c6ff6b', chase: '#fff3a0' },
    water: { top: 'rgba(60,200,150,0.30)', bottom: 'rgba(10,70,50,0.55)', line: 'rgba(200,255,220,0.8)', bubble: 'rgba(220,255,230,0.5)' },
    deco: 'mushroom',
    names: {
      bumpers: 'Houbový palouk', pegs: 'Žaludy', spinners: 'Větrné mlýnky', zigzag: 'Větve', seesaw: 'Lávky',
      blackhole: 'Kouzelná studna', portals: 'Vílí kruhy', orbit: 'Tanec světlušek', crystals: 'Krystalové květy', geysers: 'Pylové gejzíry',
      tank: 'Lesní tůň', serpentine: 'Kořenová dráha', tower: 'Strom života', paddleWheel: 'Mlýnské kolo', shelves: 'Patra stromu',
    },
    pool: ['saucers', 'wireRamp', 'portals', 'crystals', 'geysers', 'orbit', 'blackhole', 'bumpers', 'seesaw', 'paddleWheel', 'shelves', 'split', 'switcher', 'pegs', 'zigzag', 'rollers', 'pendulums', 'sieve'],
    kit: { use: ['hammer', 'flaps', 'wheel', 'blocks', 'current'], names: { hammer: 'ŽALUD NA PROVÁZKU', wheel: 'MLÝNSKÉ KOLO', flaps: 'LISTY KAPRADÍ', current: 'LESNÍ POTOK', blocks: 'HOUBY', gate: 'VÍLÍ BRÁNA', fast: 'ROSA', slow: 'MECH', jump: 'SKOK PŘES POTOK' } },
  },
  ocean: {
    id: 'ocean', name: 'Podmořská říše', icon: '🐚',
    desc: 'Korály, medúzy, víry a perlové laguny hluboko pod hladinou.',
    bg: ['#05365c', '#010c1c'], track: 'rgba(4,30,60,0.5)', ambient: 'ocean',
    c: { ramp: '#1f8a8a', rampGlow: '#7dfff0', wall: '#125a6b', peg: '#f4f0ff', bumper: '#ff6fb5', spinner: '#ffc14d', moving: '#b78cff', door: '#ff6a5c', accent: '#7dfff0', chase: '#c7fffb' },
    water: { top: 'rgba(80,220,255,0.30)', bottom: 'rgba(5,50,110,0.55)', line: 'rgba(210,250,255,0.85)', bubble: 'rgba(230,250,255,0.55)' },
    deco: 'anemone',
    names: {
      bumpers: 'Sasanky', pegs: 'Perly', spinners: 'Lodní šrouby', zigzag: 'Korálový útes', fans: 'Mořské proudy',
      blackhole: 'Vír', portals: 'Mušlové brány', orbit: 'Medúzy', crystals: 'Korálové terče', geysers: 'Bublinové gejzíry',
      tank: 'Perlová laguna', serpentine: 'Mořský had', tower: 'Maják', drum: 'Vrak lodi', magnet: 'Kotva',
    },
    pool: ['saucers', 'dropTargets', 'tank', 'blackhole', 'orbit', 'geysers', 'portals', 'crystals', 'bumpers', 'fans', 'drum', 'spinners', 'pegs', 'zigzag', 'magnet', 'scale', 'gates', 'flippers'],
    kit: { use: ['current', 'flaps', 'wheel', 'hammer', 'blocks'], names: { hammer: 'KOTVA', wheel: 'LODNÍ ŠROUB', flaps: 'CHALUHY', current: 'MOŘSKÝ PROUD', blocks: 'MUŠLE', gate: 'MUŠLOVÁ BRÁNA', fast: 'PROUD', slow: 'MOŘSKÉ DNO', jump: 'SKOK PŘES PŘÍKOP' } },
  },
  volcano: {
    id: 'volcano', name: 'Dračí sopka', icon: '🌋',
    desc: 'Láva, ohnivé brány, dračí vejce a gejzíry žhavého magmatu.',
    bg: ['#2a0905', '#070101'], track: 'rgba(30,8,4,0.55)', ambient: 'volcano',
    c: { ramp: '#3d2a2a', rampGlow: '#ff7a1a', wall: '#2a1a18', peg: '#ffd36b', bumper: '#ff4a1f', spinner: '#ffb21f', moving: '#ff5e3a', door: '#ffcc00', accent: '#ff7a1a', chase: '#ffd27a' },
    water: { top: 'rgba(255,120,30,0.30)', bottom: 'rgba(120,20,0,0.6)', line: 'rgba(255,220,140,0.85)', bubble: 'rgba(255,200,120,0.55)' },
    deco: 'egg',
    names: {
      bumpers: 'Dračí vejce', pegs: 'Žhavé uhlíky', spinners: 'Ohnivé lopatky', zigzag: 'Čedičové římsy', pendulums: 'Dračí ocasy',
      blackhole: 'Lávový vír', portals: 'Ohnivé brány', orbit: 'Ohnivé koule', crystals: 'Obsidiánové terče', geysers: 'Lávové gejzíry',
      tank: 'Magmatické jezírko', serpentine: 'Lávová dráha', tower: 'Dračí věž', flippers: 'Dračí drápy', pistons: 'Kovárna',
    },
    pool: ['dropTargets', 'wireRamp', 'saucers', 'geysers', 'blackhole', 'crystals', 'portals', 'orbit', 'pendulums', 'flippers', 'pistons', 'bumpers', 'drum', 'gates', 'threeWay', 'zigzag', 'spinners', 'shelves', 'scale'],
    kit: { use: ['blocks', 'hammer', 'wheel', 'gate', 'current'], names: { hammer: 'DRAČÍ OCAS', wheel: 'OHNIVÉ KOLO', flaps: 'ŽÁRUVZDORNÉ CLONY', current: 'LÁVOVÝ PROUD', blocks: 'ČEDIČOVÉ SLOUPY', gate: 'OHNIVÁ BRÁNA', fast: 'OBSIDIÁN', slow: 'POPEL', jump: 'SKOK PŘES LÁVU' } },
  },
  ice: {
    id: 'ice', name: 'Ledové království', icon: '❄',
    desc: 'Polární záře, sněhové koule, ledové krystaly a zamrzlá jezera.',
    bg: ['#0c2244', '#030814'], track: 'rgba(10,28,60,0.5)', ambient: 'ice',
    c: { ramp: '#5f8fc2', rampGlow: '#e4fbff', wall: '#2f4f7a', peg: '#ffffff', bumper: '#7fd8ff', spinner: '#c9b8ff', moving: '#9fe8ff', door: '#ff7aa8', accent: '#bff6ff', chase: '#ffffff' },
    water: { top: 'rgba(170,230,255,0.32)', bottom: 'rgba(30,90,160,0.55)', line: 'rgba(240,252,255,0.9)', bubble: 'rgba(250,255,255,0.6)' },
    deco: 'globe',
    names: {
      bumpers: 'Sněhové koule', pegs: 'Rampouchy', spinners: 'Sněhové vločky', zigzag: 'Ledové skluzavky', seesaw: 'Ledové kry',
      blackhole: 'Sněhová vánice', portals: 'Brány polární záře', orbit: 'Kroužící vločky', crystals: 'Ledové krystaly', geysers: 'Mrazivé gejzíry',
      tank: 'Zamrzlé jezero', serpentine: 'Bobová dráha', tower: 'Ledová věž', sieve: 'Ledové síto', rollers: 'Ledové válce',
    },
    pool: ['wireRamp', 'saucers', 'crystals', 'portals', 'orbit', 'blackhole', 'geysers', 'tower', 'serpentine', 'zigzag', 'seesaw', 'sieve', 'rollers', 'bumpers', 'pegs', 'spinners', 'funnel', 'switcher'],
    kit: { use: ['wheel', 'hammer', 'flaps', 'blocks', 'gate'], names: { hammer: 'RAMPOUCH', wheel: 'SNĚHOVÁ FRÉZA', flaps: 'LEDOVÉ ZÁVĚSY', current: 'TAJÍCÍ LED', blocks: 'KRY', gate: 'LEDOVÁ BRÁNA', fast: 'ZRCADLOVÝ LED', slow: 'SNĚHOVÉ ZÁVĚJE', jump: 'SKOK PŘES TRHLINU' } },
  },
  rome: {
    id: 'rome', name: 'Starověký Řím', icon: '🏛',
    desc: 'Mramor, sloupy, akvadukty a aréna – gladiátorské cepy a brány cirku.',
    bg: ['#3a2a1c', '#120b06'], track: 'rgba(40,28,16,0.5)', ambient: 'rome',
    c: { ramp: '#b8a68a', rampGlow: '#ffd98a', wall: '#6e5a44', peg: '#f3ead8', bumper: '#c0392b', spinner: '#d4a017', moving: '#c97a3d', door: '#a8322a', accent: '#ffd98a', chase: '#fff0c0' },
    water: { top: 'rgba(120,200,230,0.30)', bottom: 'rgba(30,80,120,0.55)', line: 'rgba(220,245,255,0.85)', bubble: 'rgba(230,250,255,0.5)' },
    deco: 'globe',
    names: { pendulums: 'Gladiátorské cepy', spinners: 'Kola vozů', drum: 'Aréna', bumpers: 'Štíty legie', pegs: 'Sloupořadí', zigzag: 'Schody fóra', funnel: 'Vstup do arény', seesaw: 'Váhy senátu', tank: 'Lázně', paddleWheel: 'Mlýn na Tibeře', pistons: 'Katapulty' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'seesaw', 'pistons', 'tank'],
    kit: { use: ['hammer', 'wheel', 'flaps', 'current', 'blocks', 'gate'], names: { hammer: 'GLADIÁTORSKÝ CEP', wheel: 'KOLO VOZU', flaps: 'OPONY ARÉNY', current: 'AKVADUKT', blocks: 'KAMENY VIA APPIA', gate: 'BRÁNA CIRKU', fast: 'LEŠTĚNÝ MRAMOR', slow: 'PÍSEK ARÉNY', jump: 'SKOK PŘES ARÉNU' } },
  },
  egypt: {
    id: 'egypt', name: 'Egypt', icon: '🏺',
    desc: 'Pyramidy, hrobky faraonů, Nil a tajné komory plné kvádrů.',
    bg: ['#4a3410', '#140c02'], track: 'rgba(50,34,10,0.5)', ambient: 'egypt',
    c: { ramp: '#c9a45a', rampGlow: '#ffe08a', wall: '#7a5a22', peg: '#3fd0c9', bumper: '#2a9db5', spinner: '#e0b030', moving: '#3fd0c9', door: '#b8322a', accent: '#3fd0c9', chase: '#ffe08a' },
    water: { top: 'rgba(60,200,200,0.30)', bottom: 'rgba(10,70,90,0.55)', line: 'rgba(200,255,250,0.85)', bubble: 'rgba(220,255,250,0.5)' },
    deco: 'egg',
    names: { pendulums: 'Kyvadla faraona', spinners: 'Sluneční kotouče', drum: 'Sarkofág', bumpers: 'Skarabeové', pegs: 'Hieroglyfy', zigzag: 'Schody pyramidy', funnel: 'Hrdlo hrobky', pistons: 'Pohyblivé kvádry', tank: 'Nil', geysers: 'Písečné prameny' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'pistons', 'tank', 'geysers'],
    kit: { use: ['blocks', 'hammer', 'flaps', 'wheel', 'current', 'gate'], names: { hammer: 'KYVADLO FARAONA', wheel: 'SLUNEČNÍ KOLO', flaps: 'ZÁVĚSY HROBKY', current: 'NIL', blocks: 'KVÁDRY PYRAMIDY', gate: 'BRÁNA HROBKY', fast: 'ZLATÁ DLAŽBA', slow: 'POUŠTNÍ PÍSEK', jump: 'SKOK PŘES HROBKU' } },
  },
  jungle: {
    id: 'jungle', name: 'Prales', icon: '🌴',
    desc: 'Liány, kmeny, řeky a ztracené chrámy v hustém pralese.',
    bg: ['#0d3016', '#030a04'], track: 'rgba(10,34,14,0.5)', ambient: 'jungle',
    c: { ramp: '#6b8f2a', rampGlow: '#b8ff5a', wall: '#3d5a1a', peg: '#ffd34a', bumper: '#ff5a8a', spinner: '#ff9a2a', moving: '#4ad0a0', door: '#ff6a3a', accent: '#b8ff5a', chase: '#ffe98a' },
    water: { top: 'rgba(80,200,140,0.30)', bottom: 'rgba(10,70,40,0.55)', line: 'rgba(210,255,220,0.85)', bubble: 'rgba(220,255,230,0.5)' },
    deco: 'mushroom',
    names: { pendulums: 'Kmeny na liánách', spinners: 'Opičí houpačky', drum: 'Dutý strom', bumpers: 'Kokosy', pegs: 'Liány', zigzag: 'Větve', funnel: 'Kráter', seesaw: 'Bambusové lávky', tank: 'Tůň', paddleWheel: 'Vodní kolo', rollers: 'Kmeny' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'seesaw', 'tank', 'paddleWheel', 'rollers'],
    kit: { use: ['hammer', 'flaps', 'current', 'wheel', 'blocks'], names: { hammer: 'KMEN NA LIÁNĚ', wheel: 'VODNÍ KOLO', flaps: 'OBŘÍ LISTY', current: 'ŘEKA', blocks: 'KOŘENY', gate: 'BAMBUSOVÁ ZÁVORA', fast: 'KLUZKÉ BAHNO', slow: 'HUSTÝ MECH', jump: 'SKOK PŘES ROKLI' } },
  },
  desert: {
    id: 'desert', name: 'Poušť', icon: '🏜',
    desc: 'Duny, oázy, karavany a písečné bouře pod rozpáleným sluncem.',
    bg: ['#5a2e14', '#1a0a04'], track: 'rgba(60,30,12,0.5)', ambient: 'desert',
    c: { ramp: '#d09050', rampGlow: '#ffc070', wall: '#8a5028', peg: '#fff0c0', bumper: '#e0603a', spinner: '#f0b040', moving: '#70c0a0', door: '#c04020', accent: '#ffc070', chase: '#fff0c0' },
    water: { top: 'rgba(90,200,200,0.30)', bottom: 'rgba(20,90,90,0.55)', line: 'rgba(220,255,250,0.85)', bubble: 'rgba(230,255,250,0.5)' },
    deco: 'egg',
    names: { pendulums: 'Kyvadla karavany', spinners: 'Větrníky', drum: 'Písečný vír', bumpers: 'Kaktusy', pegs: 'Kameny', zigzag: 'Duny', funnel: 'Písečné hodiny', tank: 'Oáza', fans: 'Písečná bouře', geysers: 'Prameny' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'tank', 'fans', 'geysers'],
    kit: { use: ['blocks', 'wheel', 'hammer', 'flaps', 'gate'], names: { hammer: 'KYVADLO KARAVANY', wheel: 'VĚTRNÍK', flaps: 'PLACHTY STANU', current: 'PRAMEN OÁZY', blocks: 'KAMENY', gate: 'ZÁVORA OÁZY', fast: 'ROZPÁLENÝ KÁMEN', slow: 'DUNA', jump: 'SKOK PŘES DUNU' } },
  },
  water: {
    id: 'water', name: 'Vodní svět', icon: '🌊',
    desc: 'Tobogány, proudy, stavidla a vodní kola – trať plná vody.',
    bg: ['#0a4a7a', '#021428'], track: 'rgba(6,40,70,0.5)', ambient: 'water',
    c: { ramp: '#2ab0d0', rampGlow: '#aaf4ff', wall: '#1a6a8a', peg: '#ffffff', bumper: '#ff8a5a', spinner: '#ffd34a', moving: '#7affc0', door: '#ff5a6a', accent: '#aaf4ff', chase: '#e0ffff' },
    water: { top: 'rgba(90,220,255,0.32)', bottom: 'rgba(5,60,120,0.55)', line: 'rgba(220,250,255,0.9)', bubble: 'rgba(235,252,255,0.6)' },
    deco: 'anemone',
    names: { pendulums: 'Kotvy', spinners: 'Lodní šrouby', drum: 'Vír', bumpers: 'Bóje', pegs: 'Kapky', zigzag: 'Tobogán', funnel: 'Odtok', tank: 'Bazén', paddleWheel: 'Vodní kolo', geysers: 'Fontány', fans: 'Proudy' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'tank', 'paddleWheel', 'geysers'],
    kit: { use: ['current', 'wheel', 'flaps', 'hammer', 'gate'], names: { hammer: 'KOTVA', wheel: 'LODNÍ KOLO', flaps: 'CHALUHY', current: 'PROUD', blocks: 'BÓJE', gate: 'STAVIDLO', fast: 'TOBOGÁN', slow: 'MĚLČINA', jump: 'SKOK DO VODY' } },
  },
  mine: {
    id: 'mine', name: 'Zlatý důl', icon: '⛏',
    desc: 'Šachty, dopravníky, důlní kola a třpytivé krystaly.',
    bg: ['#2a2422', '#0a0807'], track: 'rgba(30,24,20,0.55)', ambient: 'mine',
    c: { ramp: '#7a6a58', rampGlow: '#ffcf4a', wall: '#4a3a2a', peg: '#ffd84a', bumper: '#d84a3a', spinner: '#c0a060', moving: '#e0a040', door: '#ffcf4a', accent: '#ffcf4a', chase: '#fff0a0' },
    water: { top: 'rgba(120,160,200,0.30)', bottom: 'rgba(30,40,70,0.6)', line: 'rgba(220,230,255,0.8)', bubble: 'rgba(230,240,255,0.5)' },
    deco: 'globe',
    names: { pendulums: 'Krumpáče', spinners: 'Důlní ventilátory', drum: 'Drtič', bumpers: 'Zlaté valouny', pegs: 'Krystaly', zigzag: 'Štoly', funnel: 'Násypka', pistons: 'Lisy', rollers: 'Dopravníky', crystals: 'Drahokamy', paddleWheel: 'Těžní kolo' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'pistons', 'rollers', 'crystals'],
    kit: { use: ['current', 'hammer', 'blocks', 'wheel', 'gate', 'flaps'], names: { hammer: 'KRUMPÁČ', wheel: 'TĚŽNÍ KOLO', flaps: 'VĚTRACÍ PLACHTY', current: 'DOPRAVNÍK', blocks: 'VOZÍKY RUDY', gate: 'ZÁVORA ŠACHTY', fast: 'KOLEJE', slow: 'ŠTĚRK', jump: 'SKOK PŘES ŠACHTU' } },
  },
  japan: {
    id: 'japan', name: 'Japonská zahrada', icon: '🌸',
    desc: 'Sakury, brány torii, bambusové háje a zahradní potůčky.',
    bg: ['#3a1424', '#10050a'], track: 'rgba(40,14,24,0.5)', ambient: 'japan',
    c: { ramp: '#b04050', rampGlow: '#ffb0c8', wall: '#5a2030', peg: '#ffe0ea', bumper: '#ff5a7a', spinner: '#ffd0a0', moving: '#80d0b0', door: '#e03040', accent: '#ffb0c8', chase: '#fff0f4' },
    water: { top: 'rgba(120,210,200,0.30)', bottom: 'rgba(20,80,80,0.55)', line: 'rgba(220,255,250,0.85)', bubble: 'rgba(240,255,250,0.5)' },
    deco: 'mushroom',
    names: { pendulums: 'Chrámové zvony', spinners: 'Větrníky', drum: 'Pagoda', bumpers: 'Lampiony', pegs: 'Bambus', zigzag: 'Zahradní můstky', funnel: 'Kamenná mísa', seesaw: 'Šišioši', tank: 'Jezírko s kapry', paddleWheel: 'Vodní mlýnek' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'seesaw', 'tank', 'paddleWheel'],
    kit: { use: ['flaps', 'hammer', 'wheel', 'current', 'blocks'], names: { hammer: 'CHRÁMOVÝ ZVON', wheel: 'VODNÍ MLÝNEK', flaps: 'NOREN', current: 'POTŮČEK', blocks: 'KAMENY ZAHRADY', gate: 'TORII', fast: 'LAKOVANÉ DŘEVO', slow: 'HRABANÝ ŠTĚRK', jump: 'SKOK PŘES POTOK' } },
  },
  castle: {
    id: 'castle', name: 'Středověký hrad', icon: '🏰',
    desc: 'Padací mosty, hradní brány, rytířské turnaje a hladomorna.',
    bg: ['#262a36', '#0a0b10'], track: 'rgba(24,26,36,0.55)', ambient: 'castle',
    c: { ramp: '#8a8f9a', rampGlow: '#ffb060', wall: '#4a4e5a', peg: '#e0e4ea', bumper: '#c03030', spinner: '#d0a040', moving: '#a0703a', door: '#8a3020', accent: '#ffb060', chase: '#ffe0a0' },
    water: { top: 'rgba(80,140,120,0.32)', bottom: 'rgba(20,50,40,0.6)', line: 'rgba(200,240,220,0.8)', bubble: 'rgba(220,240,230,0.5)' },
    deco: 'globe',
    names: { pendulums: 'Řemdihy', spinners: 'Rumpály', drum: 'Hladomorna', bumpers: 'Štíty', pegs: 'Cimbuří', zigzag: 'Hradní schody', funnel: 'Hradní příkop', seesaw: 'Padací mosty', pistons: 'Beranidla', tank: 'Vodní příkop' },
    pool: ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'seesaw', 'pistons', 'tank'],
    kit: { use: ['hammer', 'gate', 'flaps', 'wheel', 'blocks'], names: { hammer: 'ŘEMDIH', wheel: 'RUMPÁL', flaps: 'PRAPORY', current: 'VODNÍ PŘÍKOP', blocks: 'PADACÍ KAMENY', gate: 'PADACÍ MŘÍŽ', fast: 'HRADNÍ CHODBA', slow: 'BLÁTIVÉ NÁDVOŘÍ', jump: 'SKOK PŘES PŘÍKOP' } },
  },
};
const THEME_IDS = Object.keys(THEMES);
// výbava pro staré tratě: obecné názvy prvků na kolejích
const DEFAULT_KIT = { use: ['hammer', 'wheel', 'flaps', 'current', 'blocks', 'gate'], names: { hammer: 'KLADIVO', wheel: 'MLÝNEK', flaps: 'LÍTAČKY', current: 'PROUD', blocks: 'VYSKAKOVACÍ KAMENY', gate: 'ZÁVORA', fast: 'LED', slow: 'PÍSEK', jump: 'SKOK PŘES PROPAST' } };
const kitOf = (t) => t?.kit || DEFAULT_KIT;

// materiály pro renderer (stejné klíče jako STYLE v render.js) + neonová záře
function themeStyle(t) {
  const c = t.c;
  return {
    side:    { fill: '#0b0d16', hi: '#22283d', lo: '#06070c', stroke: '#1c2236' },
    wall:    mat(c.wall, c.rampGlow),
    ramp:    mat(c.ramp, c.rampGlow),
    floor:   mat(shade(c.ramp, 0.15), c.accent),
    rail:    { fill: '#c3cde0', hi: '#ffffff', lo: '#55607a', stroke: '#1d2333', glow: c.rampGlow },
    glass:   mat(shade(c.accent, -0.35), c.accent),
    grid:    { fill: '#2e323d', hi: '#7c8394', lo: '#111318', stroke: '#e9e9e9' },
    peg:     mat(c.peg, c.peg),
    hub:     mat('#ffb627', null),
    bumper:  mat(c.bumper, c.bumper, shade(c.bumper, 0.6)),
    kicker:  mat(c.bumper, c.bumper, shade(c.bumper, 0.6)),
    spinner: mat(c.spinner, c.spinner),
    piston:  mat(c.moving, c.moving),
    seesaw:  mat(c.moving, c.moving),
    pendulum: mat(shade(c.peg, -0.2), c.accent),
    drum:    mat(c.moving, c.moving),
    door:    { ...mat(c.door, c.door), hazard: true },
    gate:    { ...mat('#ffb627', '#ffb627'), hazard: true },
    scale:   mat('#c98a2b', '#ffe0a3'),
    grate:   mat('#9fb1d6', c.accent),
    roller:  mat('#2b3145', null),
    flipper: { fill: '#f2f2f2', hi: '#ffffff', lo: '#9aa3b5', stroke: c.bumper, glow: c.bumper },
    magnet:  mat('#d22f3b', '#ff6b7a'),
    ice:     { ...mat('#9fe6ff', '#d8f6ff'), ice: true },
    sand:    { ...mat('#d9a95b', null), sand: true },
    grass:   { fill: '#6e4a2a', hi: '#a77c4c', lo: '#3a2414', stroke: '#1f130a', grass: true },
    wood:    { fill: '#9a6a3a', hi: '#e0b07a', lo: '#56361a', stroke: '#2a1a0a', wood: true },
    planet:  mat(c.moving, c.moving),
    crystal: mat(c.accent, c.accent),
    flap:    mat(shade(c.door, 0.1), c.door),
    block:   mat(shade(c.wall, 0.25), c.rampGlow),
  };
}

// téma pro závod: daná mapa / volba hráče / náhodně podle seedu
function pickTheme(id, seed) {
  if (id && THEMES[id]) return THEMES[id];
  let h = 7;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return THEMES[THEME_IDS[h % THEME_IDS.length]];
}

return { shade, THEMES, THEME_IDS, DEFAULT_KIT, kitOf, themeStyle, pickTheme };
})();

__m['track'] = (function () {
// Procedurální generátor tratě. Každá překážka je funkce (builder, rng, params) → nové y.
// Trať vede shora dolů, kuličky padají gravitací. Mezi etapami jsou fronty s hromadným startem.
const { Bodies, Body, Constraint, Vertices } = Matter;
const { kitOf } = __m['themes'];
const WORLD_W = 900;      // šířka jednoho „okna" trati (trať se může posouvat do stran)
const WALL = 20;           // vnitřní hrana levé stěny
const MARBLE_R = 20;
const D = MARBLE_R * 2;
let L = WALL, R = WORLD_W - WALL, INNER = R - L, CX = WORLD_W / 2;
// okno trati: všechny překážky se staví mezi L a R; přejezd (traverse) okno posune do strany
function setWin(ox) { L = ox + WALL; R = ox + WORLD_W - WALL; INNER = R - L; CX = ox + WORLD_W / 2; }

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
    this.tubes = [];        // skleněné trubky (jen vzhled)
    this.bends = [];        // zatáčky trubek (jen vzhled)
    this.waters = [];       // vodní nádrže
    this.narrow = null;     // { x0, x1, y } – úzká sekce (kamera přiblíží)
    this.wells = [];        // černé díry / víry
    this.portals = [];      // portály – vstup do bočního tunelu
    this.orbits = [];       // dráhy oběžnic (jen vzhled)
    this.crystals = [];     // rozbitné terče
    this.geysers = [];      // gejzíry
    this.saucers = [];      // pinballové jamky (chytí kuličku a vykopnou ji)
    this.drops = [];        // padací terče (banky)
    this.wires = [];        // drátěné rampy s loopingem (vstup = čidlo, pak jízda trubkou)
    this.ox = 0;            // levý okraj aktuálního okna
    this.rails = [];        // plynulé kolejnice/oblouky – fyzika z úseček, vykreslí se jako jeden kus
    this.noHop = [];        // obdélníky, kde kulička neskáče (otočky)
    this.paths = [];        // osy tras v sekci (pořadí podle ujeté dráhy, ne jen podle výšky)
    this.live = { bodies: [] }; // kuličky (doplní závod) – závory na ně nesjedou
    this.currents = [];     // proudy na kolejích (akvadukt, řeka, dopravník) – postrkují kuličky po směru
    this.lifts = [];        // výtahy z editoru dílů (kabina, semafor, šachta)
    this.ptubes = [];       // sací tuby z editoru dílů (osa = střed kuličky)
    this.launchers = [];    // katapulty z editoru dílů
    this.semas = [];        // semafory / dveře (stav pro vykreslení)
  }

  add(body, kind) {
    body.kind = kind;
    this.bodies.push(body);
    return body;
  }

  // Úsečka se zaoblenými konci (rampa, stěna). Rampa, která vychází výš ze stěny, dostane u stěny oblouk
  // místo ostrého rohu – kuličky, které na ni přiletí s hybností ke stěně, se v oblouku otočí a nehromadí se.
  line(x1, y1, x2, y2, t = 18, kind = 'ramp', opts = {}) {
    if ((kind === 'ramp' || kind === 'ice' || kind === 'sand') && !opts.noFillet) {
      const atW = (x) => Math.abs(x - L) < 1.5 || Math.abs(x - R) < 1.5;
      let W = null, O = null;
      if (atW(x1) && !atW(x2)) { W = { x: x1, y: y1 }; O = { x: x2, y: y2 }; } else if (atW(x2) && !atW(x1)) { W = { x: x2, y: y2 }; O = { x: x1, y: y1 }; }
      const dx = W ? Math.abs(O.x - W.x) : 0, sl = W ? (O.y - W.y) / dx : 0;
      if (W && dx > 160 && sl > 0.04 && sl < 1.4) {
        const d = Math.sign(O.x - W.x), Rf = 64, k = Math.hypot(1, sl);
        const C = { x: W.x + d * Rf, y: W.y + Rf * sl - Rf * k };
        const n = { x: (-sl * d) / k, y: 1 / k };
        const a0 = Math.atan2(0, -d), a1 = Math.atan2(n.y, n.x);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const N = 8, P = [];
        for (let i = 0; i <= N; i++) { const a = a0 + (da * i) / N; P.push({ x: C.x + Math.cos(a) * Rf, y: C.y + Math.sin(a) * Rf }); }
        const bodies = this.poly(P.concat([O]), t, kind, { ...opts, fillet: true });
        // vlastní rampa (poslední díl) není oblouk – smí na ni zóny
        const main = bodies[bodies.length - 1];
        delete main.fillet;
        return main;
      }
    }
    const { noFillet, fillet, surf, ...bo } = opts;
    opts = bo;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const body = Bodies.rectangle((x1 + x2) / 2, (y1 + y2) / 2, len + t, t, {
      isStatic: true, angle: Math.atan2(y2 - y1, x2 - x1),
      chamfer: { radius: t / 2 - 0.5 }, friction: 0.05, restitution: 0.2, ...opts,
    });
    body.len = len; body.th = t / 2;
    if (fillet) body.fillet = true;
    if (surf) { body.surf = surf; body.dh = Math.sign((y2 - y1) * (x2 - x1)) || 0; } // dh: směr z kopce (±x)
    return this.add(body, kind);
  }

  // Lomená kolejnice / oblouk: fyzikálně úsečky, vykreslí se jako jeden plynulý profil (bez švů ve spojích)
  poly(pts, t = 18, kind = 'ramp', opts = {}) {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
      const bd = this.line(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, t, kind, { ...opts, noFillet: true });
      bd.hide = true; out.push(bd);
    }
    const { noFillet, fillet, ...rest } = opts;
    this.rails.push({ pts: pts.map((p) => ({ x: p.x, y: p.y })), t, kind, surf: rest.surf || null });
    return out;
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
  body.deco = { type: 'spinner', r: radius, cross, w };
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
  plank.deco = { type: 'seesaw', cx, cy, len };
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
    // hydraulika: válec od stěny k plošině, vodicí kolejnice pod dráhou plošiny
    body.mach = { type: 'piston', x0: cx, y, amp, len, tilt, wall: rng.sign() };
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
  wheel.deco = { type: 'wheel', r: rw, n, w };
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
    body.deco = { type: 'pendulum', px, py, Lp, headR };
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
    const tilt = rng.range(0.08, 0.12);
    const gapEnd = 124; // široká mezera na konci patra – 16 kuliček se v ní nezaklíní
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
  const cx = CX + rng.range(-50, 50);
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
  const cx = CX;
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
      body.mach = { type: 'door', s, x0: body.position.x, y0: yMid, xWall, xEnd, retract, tilt, P, off, open };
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
    const cx = CX + rng.range(-120, 120);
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
      body.deco = { type: 'flipper', px, py, len, s };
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
  funnelTo(b, py + 120, CX + rng.range(-60, 60), py + 300, 130);
  return py + 360;
}

// ---------------------------------------------------------------- 21. Magnet
// Elektromagnet se v intervalech zapíná a přitáhne kuličky k sobě. Těžké kuličky drží slaběji.
function magnet(b, rng) {
  const y0 = b.y + 40;
  const cy = y0 + 280;
  const two = rng.chance(0.55);
  const xs = two ? [L + INNER * 0.28, R - INNER * 0.28] : [CX + rng.range(-80, 80)];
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
  funnelTo(b, by, CX + rng.range(-60, 60), by + 170, 130);
  return by + 230;
}


// ---------------------------------------------------------------- 22. Serpentina (vláček v trubce)
// Uzavřená skleněná trubka jen pro jednu kuličku: jede se za sebou jako vláček, předjíždět nejde.
// Varianta „věž“ je úzká a vysoká – kamera se přiblíží.
function serpentine(b, rng, p = {}) {
  const tower = !!p.tower;
  const w = tower ? rng.range(330, 440) : rng.range(INNER - 140, INNER - 30);
  const cx = CX + (tower ? rng.range(-160, 160) : rng.range(-(INNER - w) / 2, (INNER - w) / 2));
  const Rc = tower ? 52 : 62, fo = 36, t = 18, h = fo - t / 2;
  const slope = tower ? rng.range(0.08, 0.1) : rng.range(0.055, 0.07);
  const legs = tower ? rng.int(6, 8) : rng.int(3, 5);
  const xl = cx - w / 2 + Rc + fo + 12, xr = cx + w / 2 - Rc - fo - 12;
  let s = rng.sign();
  const y0 = b.y + 30;
  // vstup: zadní uzávěr + otvor ve stropě, trychtýř od obou stěn
  const xBack = s > 0 ? xl - 40 : xr + 40;
  let yc = y0 + 300;
  const open = tower ? 124 : 132; // široký vstup – nad úzkým otvorem se kuličky zaklíní do klenby
  const capTop = yc - fo - 46;
  const nearWall = s > 0 ? L : R, farWall = s > 0 ? R : L;
  if (Math.abs(xBack - nearWall) > 40) b.line(nearWall, y0 + 40, xBack - s * 2, capTop, t, 'ramp');
  b.line(farWall, y0, xBack + s * open, yc - fo, t, 'ramp');
  b.line(xBack - s * 9, capTop, xBack - s * 9, yc + fo, t, 'rail');
  let xs = xBack;
  let lastEnd = null;
  for (let k = 0; k < legs; k++) {
    const xe = s > 0 ? xr : xl;
    const ye = yc + Math.abs(xe - xs) * slope;
    const last = k === legs - 1;
    const xeF = last ? xe + s * 30 : xe;
    const yeF = yc + Math.abs(xeF - xs) * slope;
    b.line(xs, yc + fo, xeF, yeF + fo, t, 'rail');
    const cs = k === 0 ? xs + s * open : xs;
    const ce = last ? xe - s * 60 : xe;
    b.line(cs, yc - fo + Math.abs(cs - xs) * slope, ce, yc - fo + Math.abs(ce - xs) * slope, t, 'rail');
    b.tubes.push({ x1: xs, y1: yc, x2: last ? xeF : xe, y2: last ? yeF : ye, h });
    if (!last) {
      // zatáčka: vnější oblouk + vnitřní váleček
      const ccy = ye + Rc, N = 9, Ro = Rc + fo;
      let px = xe, py = ye - fo;
      for (let i = 1; i <= N; i++) {
        const a = -Math.PI / 2 + (i / N) * Math.PI;
        const qx = xe + s * Math.cos(a) * Ro, qy = ccy + Math.sin(a) * Ro;
        b.line(px, py, qx, qy, t, 'rail');
        px = qx; py = qy;
      }
      b.circle(xe, ccy, Rc - h, 'rail', { restitution: 0.2, friction: 0.02 });
      b.bends.push({ x: xe, y: ccy, r: Rc, s, h });
      xs = xe; yc = ye + 2 * Rc; s = -s;
    } else lastEnd = { x: xeF, y: yeF };
  }
  b.narrow = { x0: Math.min(xl, xr, xBack) - Rc - fo - 30, x1: Math.max(xl, xr, xBack) + Rc + fo + 30, y: y0 + 200 };
  return lastEnd.y + fo + 130;
}
function tower(b, rng, p = {}) { return serpentine(b, rng, { ...p, tower: true }); }

// ---------------------------------------------------------------- 23. Akvárium (pomalé klesání vodou)
// Ve vodě kuličky zpomalí a klesají – těžké rychleji, lehké a velké pomaleji. Uvnitř šikmé přepážky.
function tank(b, rng) {
  const w = rng.range(440, 600);
  const cx = CX + rng.range(-(INNER - w) / 2 + 60, (INNER - w) / 2 - 60);
  const x0 = cx - w / 2, x1 = cx + w / 2, t = 18;
  const y0 = b.y + 40, mouth = y0 + 190;
  b.line(L, y0, x0 + 2, mouth, t, 'ramp');
  b.line(R, y0, x1 - 2, mouth, t, 'ramp');
  const H = rng.range(700, 840);
  const ws = mouth + 60, yb = mouth + H;
  b.line(x0, mouth, x0, yb, t, 'glass');
  b.line(x1, mouth, x1, yb, t, 'glass');
  const hole = 100;
  b.line(x0, yb, cx - hole / 2 - t / 2, yb + 120, t, 'glass');
  b.line(x1, yb, cx + hole / 2 + t / 2, yb + 120, t, 'glass');
  // šikmé přepážky střídavě od stěn
  let side = rng.sign();
  let yy = ws + 80;
  for (let k = 0; k < 3; k++) {
    const len = w * rng.range(0.46, 0.54);
    if (yy + len * 0.5 > yb - 230) break;
    const xa = side < 0 ? x0 + 9 : x1 - 9, xb = xa - side * len;
    b.line(xa, yy, xb, yy + len * 0.5, 14, 'glass');
    yy += len * 0.5 + 95;
    side = -side;
  }
  if (rng.chance(0.5)) addSpinner(b, rng, cx + rng.range(-30, 30), yb - 90, Math.min(78, w * 0.16), true, rng.sign() * rng.range(0.5, 0.8));
  else for (let k = 0; k < 4; k++) b.circle(x0 + w * (0.2 + 0.2 * k) + rng.range(-12, 12), yb - 90 + rng.range(-20, 20), 9, 'peg');
  b.waters.push({ x0: x0 + 9, x1: x1 - 9, y0: ws, y1: yb + 120, yb, cx, hole });
  b.narrow = { x0: x0 - 60, x1: x1 + 60, y: mouth };
  return yb + 120 + 110;
}

// ---------------------------------------------------------------- 24. Černá díra (vír)
// Gravitační studna přitahuje a roztáčí kuličky. Kdo spadne do jádra, chvíli krouží a pak ho díra vyplivne dolů.
function blackhole(b, rng) {
  const y0 = b.y + 40;
  const cx = CX + rng.range(-110, 110);
  const cy = y0 + 360;
  b.line(L, y0, cx - 190, y0 + 150, 18, 'ramp');
  b.line(R, y0 + rng.range(-25, 25), cx + 190, y0 + 150, 18, 'ramp');
  const R0 = rng.range(210, 250);
  // pár „měsíčků“ kolem díry
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (0.15 + 0.7 * (k / 4)) + rng.range(-0.1, 0.1);
    b.circle(cx + Math.cos(a) * R0 * 0.95, cy + Math.sin(a) * R0 * 0.75, 9, 'peg', { restitution: 0.6 });
  }
  const dir = rng.sign();
  b.wells.push({ x: cx, y: cy, R: R0, core: 26, dir, hold: [0.8, 1.7], exit: { x: cx + rng.range(-70, 70), y: cy + 175 } });
  const fy = cy + 250;
  funnelTo(b, fy, cx + rng.range(-90, 90), fy + 170, 140);
  return fy + 230;
}

// ---------------------------------------------------------------- boční tunely
// Kulička propadne dírou v rampě do skleněné trubky, ta vede podél kraje dráhy o kus níž
// a z ozdobného chrliče kuličku zase vypustí na rampu. Nikdy nevede přes frontu ani do cíle.
const TUNNEL_R = 25;
function makeTunnel(A, B, kind, hue = 190) {
  const pts = [{ x: A.x, y: A.y }];
  const cubic = (p0, c1, c2, p1, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({
        x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x,
        y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y,
      });
    }
  };
  const side = (A.x + B.x) / 2 < CX ? L + 34 : R - 34;
  const d1 = { x: A.x, y: A.y + 46 };
  pts.push(d1);
  const span = B.y - d1.y;
  if (span > 420) {
    const top = d1.y + 90, bot = B.y - 120;
    cubic(d1, { x: A.x, y: top }, { x: side, y: top - 40 }, { x: side, y: top + 60 }, 14);
    const yb = bot - 60;
    for (let y = top + 120; y < yb; y += 60) pts.push({ x: side, y });
    cubic({ x: side, y: yb }, { x: side, y: bot + 30 }, { x: B.x, y: bot - 30 }, { x: B.x, y: B.y - 30 }, 14);
  } else {
    cubic(d1, { x: side, y: d1.y + span * 0.15 }, { x: side, y: B.y - span * 0.55 }, { x: B.x, y: B.y - 30 }, 22);
  }
  pts.push({ x: B.x, y: B.y });
  let len = 0;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len; }
  return { kind, hue, ax: A.x, ay: A.y, aa: A.a || 0, bx: B.x, by: B.y, odx: B.dx, ody: B.dy, pts, len, side };
}
function tunnelAt(tn, s) {
  const p = tn.pts;
  if (s <= 0) return { x: p[0].x, y: p[0].y };
  for (let i = 1; i < p.length; i++) {
    if (p[i].s >= s) {
      const f = (s - p[i - 1].s) / Math.max(1e-6, p[i].s - p[i - 1].s);
      const q = { x: p[i - 1].x + (p[i].x - p[i - 1].x) * f, y: p[i - 1].y + (p[i].y - p[i - 1].y) * f };
      if (p[i].dep != null) q.dep = (p[i - 1].dep ?? p[i].dep) + (p[i].dep - (p[i - 1].dep ?? p[i].dep)) * f;
      return q;
    }
  }
  const l = p[p.length - 1];
  return { x: l.x, y: l.y };
}
// vystřelovací trubka (pinballová past): z díry dolů, podél kraje NAHORU, obloukem přes vrchol a dolů do chrliče
function makeLaunchTube(A, B, hue = 330) {
  const pts = [{ x: A.x, y: A.y }];
  const cubic = (p0, c1, c2, p1, n) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({ x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x, y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y });
    }
  };
  const side = (A.x + B.x) / 2 < CX ? L + 34 : R - 34;
  const d1 = { x: A.x, y: A.y + 40 };
  pts.push(d1);
  const y2 = A.y - 40;
  cubic(d1, { x: A.x, y: A.y + 130 }, { x: side, y: A.y + 130 }, { x: side, y: y2 }, 14);
  const yTop = B.y - 170;
  for (let y = y2 - 60; y > yTop + 60; y -= 60) pts.push({ x: side, y });
  cubic({ x: side, y: yTop + 60 }, { x: side, y: yTop - 120 }, { x: B.x, y: yTop - 120 }, { x: B.x, y: B.y - 30 }, 18);
  pts.push({ x: B.x, y: B.y });
  let len = 0, peakS = 0, minY = Infinity;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len;
    if (pts[i].y < minY) { minY = pts[i].y; peakS = len; }
  }
  return { kind: 'launch', hue, ax: A.x, ay: A.y, aa: A.a || 0, bx: B.x, by: B.y, odx: B.dx, ody: B.dy, pts, len, side, peakS };
}

// bod nad povrchem rampy (f = posun od středu podél rampy, lift = výška nad povrchem)
function rampPoint(body, f, lift) {
  const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
  let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
  const down = sa >= 0 ? 1 : -1;
  return { x: body.position.x + ca * f + nx * (body.th + lift), y: body.position.y + sa * f + ny * (body.th + lift), dx: ca * down, dy: sa * down, a };
}

// ---------------------------------------------------------------- 25. Portály (červí díry)
// Na rampách jsou kouzelné brány, které se v intervalech otevírají. Kdo projede otevřenou,
// propadne do bočního tunelu a z chrliče vypadne o dvě–tři patra níž.
function portals(b, rng) {
  const i0 = b.bodies.length;
  const n = rng.int(5, 6);
  const end = zigzag(b, rng, { count: n });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  const hues = rng.shuffle([190, 30, 300, 120]);
  const used = new Set();
  const pairs = rng.int(2, 3);
  for (let p = 0; p < pairs; p++) {
    const i = rng.int(0, Math.max(0, ramps.length - 3));
    if (used.has(i)) continue;
    used.add(i);
    const ra = ramps[i], rb = ramps[Math.min(ramps.length - 1, i + rng.int(2, 3))];
    if (ra === rb || rb.position.y - ra.position.y < 250) continue;
    const da = Math.sin(ra.angle) >= 0 ? 1 : -1, db = Math.sin(rb.angle) >= 0 ? 1 : -1;
    const A = rampPoint(ra, rng.range(0.0, 0.25) * da * ra.len, 2);
    const B = rampPoint(rb, -0.22 * db * rb.len, 62);
    if (!exitClear(b, B, false)) continue;
    const P = rng.range(2.6, 3.8);
    const tn = makeTunnel(A, B, 'portal', hues[p % hues.length]);
    Object.assign(tn, { P, on: P * rng.range(0.38, 0.5), off: rng.range(0, P), r: 26 });
    b.portals.push(tn);
  }
  return end;
}

// ---------------------------------------------------------------- 26. Oběžnice
// Kolem slunce (odrážeče) krouží planety po kruhových drahách a odpalují kuličky.
function orbit(b, rng) {
  const y0 = b.y + 40;
  b.line(L, y0, L + 160, y0 + 90, 16, 'ramp');
  b.line(R, y0, R - 160, y0 + 90, 16, 'ramp');
  const two = rng.chance(0.5);
  const centers = two
    ? [{ x: L + INNER * 0.33 + rng.range(-20, 20), y: y0 + 330, rings: 2 }, { x: R - INNER * 0.33 + rng.range(-20, 20), y: y0 + 700, rings: 2 }]
    : [{ x: CX + rng.range(-50, 50), y: y0 + 400, rings: 3 }];
  if (two && rng.chance(0.5)) { const t = centers[0].x; centers[0].x = centers[1].x; centers[1].x = t; }
  let bottom = 0;
  for (const c of centers) {
    const sun = b.circle(c.x, c.y, rng.range(34, 42), 'bumper', { restitution: 0.9 });
    sun.sun = true;
    for (let k = 0; k < c.rings; k++) {
      const r = 105 + k * 72;
      const count = k === 2 ? 3 : 2;
      const w = rng.sign() * rng.range(0.45, 0.9) / Math.sqrt(k + 1);
      const ph0 = rng.range(0, Math.PI * 2);
      b.orbits.push({ x: c.x, y: c.y, r });
      for (let q = 0; q < count; q++) {
        const ph = ph0 + (q / count) * Math.PI * 2;
        const pr = rng.range(15, 23);
        const body = Bodies.circle(c.x + r * Math.cos(ph), c.y + r * Math.sin(ph), pr, { isStatic: true, restitution: 0.8, friction: 0.02 });
        b.add(body, 'planet');
        body.planetSeed = rng.int(0, 1e6);
        b.slide(body, (t) => ({ x: r * Math.cos(w * t + ph) - r * Math.cos(ph), y: r * Math.sin(w * t + ph) - r * Math.sin(ph) }));
      }
    }
    bottom = Math.max(bottom, c.y + 105 + (c.rings - 1) * 72 + 60);
  }
  funnelTo(b, bottom, CX + rng.range(-80, 80), bottom + 160, 140);
  return bottom + 220;
}

// ---------------------------------------------------------------- 27. Krystalové terče (pinballové padací terče)
// Mezeru v podlaze ucpávají krystaly. Nárazy a tlak kuliček je rozbijí, po chvíli zase dorostou.
function crystals(b, rng) {
  const tiers = rng.int(2, 3);
  let y = b.y + 60;
  let side = rng.sign();
  for (let i = 0; i < tiers; i++) {
    const count = rng.int(3, 4), sp = 58, gw = count * sp;
    const gx = CX + side * rng.range(60, 200);
    const depth = rng.range(150, 200);
    const yd = y + depth;
    b.line(L, y, gx - gw / 2 - 6, yd, 18, 'ramp');
    b.line(R, y + rng.range(-20, 20), gx + gw / 2 + 6, yd, 18, 'ramp');
    for (let k = 0; k < count; k++) {
      const body = Bodies.polygon(gx - gw / 2 + sp / 2 + k * sp, yd + 4, 6, 31, { isStatic: true, angle: Math.PI / 6, restitution: 0.25, friction: 0.05 });
      b.add(body, 'crystal');
      body.hpMax = rng.int(2, 3); body.hp = body.hpMax; body.press = 0;
      b.crystals.push(body);
    }
    y = yd + 150;
    side = -side;
  }
  return y + 40;
}

// ---------------------------------------------------------------- 28. Gejzíry
// Na schodech z ramp jsou průduchy. Před výbuchem zaduní, pak vystřelí kuličky vysoko do vzduchu.
function geysers(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(4, 5) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1 && rng.chance(0.5)) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    const f = rng.range(-0.15, 0.2) * body.len;
    const x = body.position.x + ca * f + nx * body.th, yy = body.position.y + sa * f + ny * body.th;
    const P = rng.range(2.6, 4);
    // směr z kopce: gejzír kuličku vyhodí šikmo dopředu, ne kolmo do rampy nad ním
    const dx = Math.sign(sa >= 0 ? ca : -ca) || 1;
    // výška sloupce podle volného místa nad průduchem (rampa výš by kuličku přimáčkla)
    let head = 400;
    for (const o of ramps) {
      if (o === body) continue;
      const ha = o.len / 2, oc = Math.cos(o.angle), os = Math.sin(o.angle);
      const xa = o.position.x - oc * ha, xb = o.position.x + oc * ha;
      if ((x - xa) * (x - xb) > 0) continue;
      const yo = o.position.y + (x - o.position.x) * Math.tan(o.angle);
      if (yo < yy) head = Math.min(head, yy - yo);
    }
    const h = Math.max(110, Math.min(rng.range(230, 300), head * 0.6));
    b.geysers.push({ x, y: yy, w: 74, h, P, on: 0.7, off: rng.range(0, P), a, dx, str: rng.range(3.0, 3.8) * Math.min(1, h / 230) + 0.4 });
  });
  return end;
}

// ---------------------------------------------------------------- trubky pro tunelovou jízdu
function finishPath(pts) {
  let len = 0;
  pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len; }
  return len;
}
function cubicInto(pts, p0, c1, c2, p1, n) {
  for (let i = 1; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push({ x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p1.x, y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p1.y });
  }
}
// šroubovice za frontou: elipsy klesající dolů (jako stočená trubka viděná z boku), výjezd směrem do trati
function makeCoil(A, hx, hy, s, turns = 2) {
  const rx = 62, ry = 30, drop = 66;
  const pts = [{ x: A.x, y: A.y }];
  const a0 = s > 0 ? 0 : Math.PI;                       // začátek na vnější straně (u brány)
  const start = { x: hx + rx * Math.cos(a0), y: hy };
  cubicInto(pts, A, { x: A.x + s * 12, y: A.y + 14 }, { x: start.x + s * 14, y: start.y - 34 }, start, 8);
  const N = Math.round(turns * 28), dir = s > 0 ? 1 : -1;  // vnější strana → dolů pod osu → vnitřní…
  for (let i = 1; i <= N; i++) {
    const f = i / N, a = a0 + dir * f * turns * Math.PI * 2;
    pts.push({ x: hx + rx * Math.cos(a), y: hy + ry * Math.sin(a) + drop * turns * f, front: Math.sin(a) > 0, dep: Math.sin(a) });
  }
  const e = pts[pts.length - 1];
  const B = { x: hx - s * 190, y: e.y + 120 };
  cubicInto(pts, e, { x: e.x - s * 10, y: e.y + 60 }, { x: B.x + s * 70, y: B.y - 20 }, B, 12);
  const len = finishPath(pts);
  return { kind: 'coil', hue: 160, ax: A.x, ay: A.y, bx: B.x, by: B.y, odx: -s, ody: 0.3, pts, len, noEntry: true };
}
// drátěná rampa s loopingem: čidlo pod hrdlem trychtýře, smyčka, dlouhá zatáčka a výjezd
function makeWire(A, dir, yLb) {
  const r = 112, lx = CX - dir * 70;
  const pts = [{ x: A.x, y: A.y }];
  const bot = { x: lx - dir * 70, y: yLb };
  cubicInto(pts, A, { x: A.x, y: A.y + 120 }, { x: bot.x - dir * 120, y: bot.y }, bot, 14);
  const cy = yLb - r, N = 44, shift = 86;
  const b0 = { x: lx, y: yLb };
  cubicInto(pts, bot, { x: bot.x + dir * 30, y: yLb }, { x: b0.x - dir * 30, y: yLb }, b0, 4);
  for (let i = 1; i <= N; i++) {
    const f = i / N, th = Math.PI / 2 - dir * f * Math.PI * 2; // dir=+1: dole doprava, nahoru, přes vrchol, zpět dolů
    pts.push({ x: lx + r * Math.cos(th) + dir * shift * f, y: cy + r * Math.sin(th), loop: true });
  }
  const e = pts[pts.length - 1];
  const far = { x: CX + dir * 330, y: yLb + 40 };
  cubicInto(pts, e, { x: e.x + dir * 90, y: yLb }, { x: far.x - dir * 40, y: far.y - 10 }, far, 10);
  const B = { x: CX + dir * 140, y: yLb + 230 };
  cubicInto(pts, far, { x: far.x + dir * 60, y: far.y + 40 }, { x: B.x + dir * 120, y: B.y - 30 }, B, 14);
  const len = finishPath(pts);
  return { kind: 'wire', hue: 200, ax: A.x, ay: A.y, bx: B.x, by: B.y, odx: -dir, ody: 0.4, pts, len, noEntry: true, loopC: { x: lx + dir * shift / 2, y: cy, r } };
}

// výjezdová lávka: kulička z trubky / kolejnic dosedne na krátkou rampu a plynule se kutálí dál (ne pád do prázdna)
function exitApron(b, tn) {
  const d = Math.sign(tn.odx) || 1;
  const clampX = (x) => Math.max(L + 80, Math.min(R - 80, x)); // u stěny mezera širší než kulička – žádná kapsa
  const x0 = clampX(tn.bx - d * 34), x1 = clampX(tn.bx + d * 150);
  const y0 = tn.by + 34, y1 = tn.by + 34 + Math.abs(x1 - x0) * 0.3;
  b.line(x0, y0, x1, y1, 16, 'ramp');
  tn.apron = { x0, y0, x1, y1 };
}

// ---------------------------------------------------------------- 29. Drátěná rampa (looping)
function wireRamp(b, rng) {
  const dir = rng.sign();
  const y0 = b.y + 30;
  const ax = CX - dir * 250;
  const neckY = y0 + 190;
  b.line(L, y0, ax - 42, neckY, 18, 'ramp');
  b.line(R, y0, ax + 42, neckY, 18, 'ramp');
  const tn = makeWire({ x: ax, y: neckY + 26 }, dir, neckY + 360);
  // čidlo zasahuje i nad hrdlo – kulička čekající v hrdle (zácpa) taky vjede
  tn.sensor = { x0: ax - 46, x1: ax + 46, y0: neckY - 46, y1: neckY + 80 };
  b.wires.push(tn);
  exitApron(b, tn);
  b.text('🎢 LOOPING', CX + dir * 40, neckY - 40, '#9fe3ff');
  return tn.by + 200;
}

// ---------------------------------------------------------------- 30. Pinballové jamky (kick-out)
// Na klikatých rampách jsou jamky – kulička do nich zapadne, jamka se roztočí a vykopne ji obloukem dál.
function saucers(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(4, 5) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    let dx = ca, dy = sa; if (dy < 0) { dx = -dx; dy = -dy; } // směr z kopce
    const f = rng.range(-0.2, 0.15) * body.len;
    const x = body.position.x + ca * f + nx * body.th, y = body.position.y + sa * f + ny * body.th;
    b.saucers.push({ x, y, nx, ny, dx, dy, hold: [0.7, 1.4], busy: null, cool: 0, spin: 0, flash: 0, hits: 0 });
  });
  return end;
}

// ---------------------------------------------------------------- 31. Padací terče
// Banky tří terčů stojí na rampách. Náraz terč srazí (zapadne do rampy), celá sražená banka se po chvíli zvedne.
function dropTargets(b, rng) {
  const i0 = b.bodies.length;
  const end = zigzag(b, rng, { count: rng.int(3, 4) });
  const ramps = b.bodies.slice(i0).filter((x) => x.kind === 'ramp' && !x.fillet);
  ramps.forEach((body, i) => {
    if (i === ramps.length - 1 && ramps.length > 2) return;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    let dx = ca, dy = sa; if (dy < 0) { dx = -dx; dy = -dy; }
    const bank = { targets: [], downAll: null, hue: rng.int(0, 360) };
    for (let k = 0; k < 3; k++) {
      const f = (k - 1) * 0.16 * body.len;
      const bx = body.position.x + dx * f + nx * (body.th + 22), by = body.position.y + dy * f + ny * (body.th + 22);
      const tg = Bodies.rectangle(bx, by, 14, 44, { isStatic: true, angle: a, chamfer: { radius: 3 }, restitution: 0, friction: 0.02 }); // bez odrazu – kulička terč srazí a jede dál
      b.add(tg, 'droptarget');
      tg.bank = bank; tg.sink = 0; tg.down = false; tg.base = { x: bx, y: by }; tg.n = { x: nx, y: ny }; tg.k = k;
      bank.targets.push(tg);
      b.kinematic.push({ body: tg, update: () => {
        tg.sink += ((tg.down ? 1 : 0) - tg.sink) * 0.22;
        Body.setPosition(tg, { x: tg.base.x - tg.n.x * tg.sink * 40, y: tg.base.y - tg.n.y * tg.sink * 40 }, true);
      } });
    }
    b.drops.push(bank);
  });
  return end;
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
    case 'countTimer': return `ČEKÁ NA ${rule.n} ${rule.n < 5 ? 'KULIČKY' : 'KULIČEK'} · PAK ${rule.t} s`;
    case 'final': return `MIN. ${rule.minT} s A ${rule.minN} KULIČKY`;
  }
  return '';
}

function queue(b, rng) {
  const s = rng.sign();                 // +1 = fronta vede doprava
  const y0 = b.y + 30;
  const laneLen = (b.count || 8) > 8 ? 800 : 560, slope = 0.09, t = 18; // víc kuliček → delší fronta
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
    rule: queueRule(rng), launch: rng.pick(['cannon', 'stream', 'stream', 'roll']), open: 0,
    tube: { x1: cx0, y1: ya + entry * slope - ceil / 2, x2: xb, y2: yb - ceil / 2, h: ceil / 2 - t / 2 + 2 },
    released: false, arrivals: [], releaseAt: null, firstT: null, lastCountT: null, lastCount: 0,
  };
  const gy0 = gate.position.y;
  b.kinematic.push({ body: gate, update: () => Body.setPosition(gate, { x: gate.position.x, y: gy0 - pen.open * (ceil + 26) }, true) });
  b.pens.push(pen);
  if (pen.launch === 'cannon') b.text('💥 DĚLO', xb - s * 70, yb + 40, '#ff8a1f');
  if (pen.launch === 'stream') b.text('🎱 PO JEDNÉ', xb - s * 90, yb + 40, '#7dffc4');
  b.text('FRONTA', xa + s * 60, ya - ceil - 10, '#ffb627');
  if (pen.launch === 'cannon') return yb + 130;
  // za bránou: stočená skleněná tuba (šroubovice) – kuličky jí sjedou jedna za druhou a vyjedou do trati
  pen.coil = makeCoil({ x: xb + s * 22, y: pen.gy }, xb - s * 58, yb + 70, s, rng.int(2, 3));
  pen.coil.pen = pen;
  exitApron(b, pen.coil);
  return pen.coil.by + 200; // pod lávkou volné místo, ať se nevytvoří kapsa s další sekcí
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

const FLOW = ['serpentine', 'tower', 'tank'];
const MAGIC = ['blackhole', 'portals', 'orbit', 'crystals', 'geysers'];
const PINBALL = ['wireRamp', 'saucers', 'dropTargets'];


// ================================================================ VELKÝ SVAH: dlouhé mírné svahy, oblouky, rozcestí
const OFF = MARBLE_R + 9; // střed kuličky nad osou rampy (tloušťka 18)
// oblouk z krátkých úseček – střed (cx, cy), poloměr osy stěny ra, úhly a0 → a1
function arcPts(cx, cy, ra, a0, a1) {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.16));
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return { x: cx + Math.cos(a) * ra, y: cy + Math.sin(a) * ra }; });
}
function arcWall(b, cx, cy, ra, a0, a1, t = 16, tail = null, kind = 'ramp', opts = {}) {
  const pts = arcPts(cx, cy, ra, a0, a1);
  const out = b.poly(tail ? pts.concat(tail) : pts, t, kind, { ...opts, fillet: true });
  if (tail) for (let i = pts.length - 1; i < out.length; i++) delete out[i].fillet;
}
// rampa ze schodků: střídá prudší a mírnější kousky (pořád klesá → nikde se nezastaví, ale je vidět zrychlování a brzdění)
function stepRail(b, x0, y0, x1, y1, t, path) {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 85));
  const tot = y1 - y0, w = [];
  for (let i = 0; i < n; i++) w.push(i % 2 ? 0.35 : 1.65);
  const ws = w.reduce((a, q) => a + q, 0);
  let py = y0;
  const pts = [{ x: x0, y: y0 }];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 1)) / n, y = py + (tot * w[i]) / ws;
    pts.push({ x, y }); path.push({ x, y: y - OFF });
    py = y;
  }
  return pts;
}
// Série ramp s obloukovými otočkami: rampa vede k otočce, oblouk kuličku stočí dolů a pošle zpátky o patro níž.
// Vrací { y, x } konce poslední rampy (z jejího konce kulička spadne dál).
function runs(b, rng, o) {
  const { left = L, right = R, n, rp = 56, slope = [0.06, 0.09], t = 18, path, steps = [], kinds = {}, out = [] } = o;
  let dir = o.dir;
  // oblouk má poloměr o kus větší než dráha kuličky a střed posunutý ven: kulička z konce rampy vletí do jeho vnitřní
  // strany (žádná hrana proti hlavě), oblouk ji stočí dolů a plynule předá další rampě – oblouk + rampa = jeden kus
  const clr = 14, dx0 = 10, ra = rp + OFF + clr;
  const xcR = right - ra - t / 2 - dx0, xcL = left + ra + t / 2 + dx0;
  let x = o.x0 ?? (dir > 0 ? left : right), y = o.y;
  path.push({ x, y: y - OFF });
  let ye = y, arc = null;
  for (let i = 0; i < n; i++) {
    const kind = kinds[i] || 'ramp', opts = kind === 'ramp' ? {} : { surf: kind };
    const sl = Array.isArray(slope[0]) ? rng.range(slope[i][0], slope[i][1]) : rng.range(slope[0], slope[1]);
    const xe = dir > 0 ? xcR : xcL;
    ye = y + Math.abs(xe - x) * sl;
    let rail;
    if (steps.includes(i)) rail = stepRail(b, x, y, xe, ye, t, path);
    else { rail = [{ x, y }, { x: xe, y: ye }]; path.push({ x: xe, y: ye - OFF }); }
    if (arc) arcWall(b, arc.cx, arc.cy, ra, arc.a0, Math.PI / 2, t, rail.slice(1), kind, opts);
    else if (rail.length === 2) b.line(x, y, xe, ye, t, kind, opts);
    else b.poly(rail, t, kind, opts);
    arc = null;
    out.push({ x, y, xe, ye, kind });
    if (i < n - 1) {
      const cx = xe + dir * dx0, cy = ye - OFF + rp;
      const a0 = dir > 0 ? -0.8 : Math.PI + 0.8;
      arc = { cx, cy, a0 };
      // výplň mezi špičkou oblouku a stěnou: žádná kapsa, kde by kulička shora zůstala ležet
      const tx = cx + Math.cos(a0) * ra, ty = cy + Math.sin(a0) * ra, wx = dir > 0 ? right : left;
      b.line(wx, ty - 30 - Math.abs(wx - tx) * 0.6, tx, ty, 14, 'ramp', { noFillet: true, fillet: true });
      const pr = ra - OFF;
      b.noHop.push({ x0: cx - ra - 40, x1: cx + ra + 40, y0: cy - ra - 90, y1: cy + ra + 30 });
      for (let k = 1; k <= 6; k++) { const a = -Math.PI / 2 + (Math.PI * k) / 6; path.push({ x: cx + dir * Math.cos(a) * pr, y: cy + Math.sin(a) * pr }); }
      x = cx; y = cy + ra; dir = -dir;
    }
  }
  return { x: dir > 0 ? xcR : xcL, y: ye, dir };
}

// ---------------------------------------------------------------- Dlouhé svahy
function slopes(b, rng, p = {}) {
  const n = p.count ?? rng.int(4, 5);
  const dir = p.dir ?? rng.sign();
  const y = b.y + 90;
  const path = [];
  // stříška nad první otočkou: kdo přiletí shora mimo rampu, sklouzne na ni
  const ra = 56 + OFF;
  if (dir > 0) b.line(R, y - 120, R - ra * 2 - 40, y - 40, 16, 'ramp'); else b.line(L, y - 120, L + ra * 2 + 40, y - 40, 16, 'ramp');
  const steps = p.wavy === false ? [] : [rng.int(1, n - 2)];
  // jedna rampa ledová (klouže), jedna písečná (brzdí – je prudší), na dalších kladiva
  // (první kolej ne – kuličky na ni padají skoro bez rychlosti a na mírném ledu/písku by se ploužily)
  const idx = rng.shuffle(Array.from({ length: n }, (_, i) => i).filter((i) => i > 0 && !steps.includes(i)));
  const kinds = {};
  if (idx.length) kinds[idx.pop()] = 'ice';
  if (idx.length) kinds[idx.pop()] = 'sand';
  const sl = Array.from({ length: n }, (_, i) => (kinds[i] === 'sand' ? [0.1, 0.12] : kinds[i] === 'ice' ? [0.042, 0.05] : [0.055, 0.085]));
  const out = [];
  const end = runs(b, rng, { n, dir, y, path, steps, kinds, out, slope: sl });
  for (const r of out) {
    if (r.kind !== 'ramp' || steps.length && r === out[steps[0]] || !rng.chance(0.8)) continue;
    const len = Math.abs(r.xe - r.x); if (len < 400) continue;
    const u = rng.range(0.35, 0.65), px = r.x + (r.xe - r.x) * u;
    const yAt = (x) => r.y + ((r.ye - r.y) * (x - r.x)) / (r.xe - r.x);
    railObstacle(b, rng, kitPick(b, rng, len < 560 ? ['hammer', 'wheel', 'flaps', 'gate'] : null), px, yAt, Math.sign(r.xe - r.x), { Lp: 80 });
  }
  if (kinds) for (const r of out) if (r.kind !== 'ramp') b.text(r.kind === 'ice' ? '❄ ' + b.kit.names.fast : '⏳ ' + b.kit.names.slow, (r.x + r.xe) / 2, (r.y + r.ye) / 2 + 40, r.kind === 'ice' ? '#bff0ff' : '#ffd9a0');
  b.paths.push(path);
  return end.y + 120;
}

// ---------------------------------------------------------------- Rozcestí (2–3 trasy, výhybka se přehodí po každé kuličce)
// výhybka se občas přehodí i sama (motorek), nejen vahou projíždějících kuliček
function autoFlip(b, f) {
  const per = Array.from({ length: 8 }, () => b.rng.range(2.5, 7));
  let k = 0;
  f.next = b.rng.range(3, 8);
  f.tick = (tm) => {
    if (tm < f.next) return;
    f.i = (f.i + 1) % f.states.length; f.last = tm; f.autoT = tm;
    f.next = tm + per[k++ % per.length];
  };
  return f;
}
function flipFlop(b, cx, y, len, states) {
  const body = Bodies.rectangle(cx, y, len, 16, { isStatic: true, chamfer: { radius: 7 }, friction: 0.04, restitution: 0.15 });
  b.add(body, 'door');
  const f = autoFlip(b, { i: 0, cur: states[0], states, last: -9 });
  body.flip = f;
  b.kinematic.push({ body, update: (tm) => { f.tick(tm); f.cur += (f.states[f.i] - f.cur) * 0.07; Body.setAngle(body, f.cur, true); Body.setPosition(body, { x: cx, y }, true); } });
  b.circle(cx, y, 10, 'hub');
  return body;
}
// klapka s pantem na začátku: rovně = most na horní trasu, sklopená dolů = kuličky propadnou na dolní trasu
function hingeFlap(b, hx, hy, len, d, states) {
  const body = Bodies.rectangle(hx + d * len / 2, hy, len, 14, { isStatic: true, chamfer: { radius: 6 }, friction: 0.03, restitution: 0.1 });
  b.add(body, 'door');
  const f = autoFlip(b, { i: 0, cur: states[0], states, last: -9 });
  body.flip = f;
  const ox = d * len / 2;
  b.kinematic.push({ body, update: (tm) => {
    f.tick(tm);
    f.cur += (f.states[f.i] - f.cur) * 0.09;
    const c = Math.cos(f.cur), sn = Math.sin(f.cur);
    Body.setAngle(body, f.cur, true);
    Body.setPosition(body, { x: hx + ox * c, y: hy + ox * sn }, true);
  } });
  b.circle(hx, hy, 9, 'hub');
  return body;
}
function routes(b, rng, p = {}) {
  const nR = p.n ?? rng.int(2, 3);
  const cx = CX;
  const y0 = b.y + 40, fy = y0 + 190;
  funnelTo(b, y0, cx, fy, 104);
  const sy = fy + 70;
  const t = 20;
  const st = nR === 2 ? [-0.55, 0.55] : [-0.55, Math.PI / 2, 0.55];
  flipFlop(b, cx, sy, 130, st);
  let top = sy + 70;
  if (nR === 3) {
    // vodítka pod koncem výhybky: z levé/pravé polohy pošlou kuličku do krajní trasy, ze svislé spadne doprostřed
    b.line(cx - 52, sy + 34, cx - 175, sy + 92, 16, 'ramp', { noFillet: true });
    b.line(cx + 52, sy + 34, cx + 175, sy + 92, 16, 'ramp', { noFillet: true });
    top = sy + 120;
  }
  const head = [{ x: cx, y: y0 }, { x: cx, y: sy - 30 }];
  const cw = INNER / nR;
  const kinds = nR === 2 ? rng.shuffle(['short', 'long']) : rng.shuffle(['short', 'wave', 'long']);
  const ends = [];
  const NAME = { short: ['ZKRATKA', '#5fe08a'], wave: ['VLNOVKA', '#ffd166'], long: ['SERPENTINA', '#7db4ff'] };
  kinds.forEach((kind, k) => {
    const a = L + k * cw + (k ? t / 2 : 0), z = L + (k + 1) * cw - (k < nR - 1 ? t / 2 : 0);
    // kulička do trasy padá u výhybky → první rampa začíná u stěny bližší středu
    const dir = (a + z) / 2 < cx - 5 ? -1 : (a + z) / 2 > cx + 5 ? 1 : rng.sign();
    const path = head.slice();
    const w = z - a, rp = w > 380 ? 46 : 36;
    let yEnd;
    if (kind === 'short') {
      // přímá: dvě prudké rampy a pod nimi pinballové odrážeče – rychlá, ale loterie
      const r = runs(b, rng, { left: a, right: z, n: 2, rp, dir, y: top + 40, path, slope: [0.24, 0.3] });
      const by = r.y + 110, mx = (a + z) / 2;
      b.circle(mx + rng.range(-40, 40), by, 22, 'bumper', { restitution: 0.9 });
      b.circle(mx - w * 0.28, by + 120, 18, 'bumper', { restitution: 0.85 });
      b.circle(mx + w * 0.28, by + 120, 18, 'bumper', { restitution: 0.85 });
      path.push({ x: mx, y: by + 160 });
      yEnd = by + 190;
    } else if (kind === 'wave') {
      const r = runs(b, rng, { left: a, right: z, n: 3, rp, dir, y: top + 40, path, steps: [1], slope: [0.1, 0.13] });
      yEnd = r.y + 60;
    } else {
      const r = runs(b, rng, { left: a, right: z, n: nR === 2 ? 4 : 4, rp, dir, y: top + 40, path, slope: [0.08, 0.11] });
      yEnd = r.y + 60;
    }
    b.text(NAME[kind][0], (a + z) / 2, top + 6, NAME[kind][1]);
    ends.push(yEnd);
    path.push({ x: cx, y: 0 }); // doplní se níž
    b.paths.push(path);
  });
  const y1 = Math.max(...ends);
  for (let k = 1; k < nR; k++) b.line(L + k * cw, nR === 3 ? sy + 100 : sy + 58, L + k * cw, y1, t, 'wall');
  funnelTo(b, y1 + 10, cx, y1 + 170, 110);
  for (const pth of b.paths) pth[pth.length - 1].y = y1 + 170;
  return y1 + 240;
}

// ---------------------------------------------------------------- prvky na dlouhých tratích
// kladivo (kyvadlo) nad kolejnicí: povrch v bodě x je ySurf
function hammer(b, rng, px, ySurf, Lp = 120) {
  const headR = 22, headY = ySurf - 9 - 8 - headR, py = headY - Lp;
  const body = b.compound([Bodies.rectangle(px, py + Lp / 2, 10, Lp), Bodies.circle(px, headY, headR)], 'pendulum');
  body.restitution = 0.15;
  body.deco = { type: 'pendulum', px, py, Lp, headR };
  const A = rng.range(1.1, 1.3), w = rng.range(0.8, 1.05), ph = rng.range(0, Math.PI * 2);
  b.pivot(body, px, py, (t) => A * Math.sin(w * t + ph));
  b.circle(px, py, 9, 'hub');
}
// mlýnek: pomalu se točící kolo s lopatkami nad kolejnicí – spodní lopatka jede po směru trati, takže kuličky
// za ní chvíli počkají a pak je kolo posune dál (zdrží rychlé, nikoho nezasekne)
function railWheel(b, rng, px, ySurf, d, Rb = 66) {
  const hy = ySurf - 9 - 24 - Rb;
  const parts = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    parts.push(Bodies.rectangle(px + Math.cos(a) * Rb / 2, hy + Math.sin(a) * Rb / 2, Rb, 12, { angle: a, chamfer: { radius: 5 } }));
  }
  parts.push(Bodies.circle(px, hy, 16));
  const body = b.compound(parts, 'drum');
  body.restitution = 0.1;
  const w = -d * rng.range(1.5, 2.1), ph = rng.range(0, 2);
  b.pivot(body, px, hy, (t) => ph + w * t);
  b.circle(px, hy, 8, 'hub');
  return Rb + 24 + 9;
}
// závora v kanálu: svislá tyč ze stropu, v intervalech sjede dolů a na chvíli trať zavře
// Zavřená je jen krátce (~0,8 s z 4–6 s) a nikdy nesjede na kuličku pod sebou – počká, až projede (nikoho nezasekne).
function laneGate(b, rng, gx, ySurf, h = 100) {
  const y0 = ySurf - 9 - h / 2 - 6;
  const bar = Bodies.rectangle(gx, y0, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0 });
  b.add(bar, 'gate');
  const P = rng.range(4, 6), off = rng.range(0, P), up = h + 10;
  let cur = -up; // 0 = dole (zavřeno), -up = nahoře
  const k = { body: bar, update: (t) => {
    const target = -up * (1 - timedOpen(t, P, 0.8, off, 0.3));
    if (target > cur) {
      // spouští se: pod tyčí nesmí být kulička
      const bottom = y0 + cur + h / 2;
      const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
      if (!blocked) cur = Math.min(target, cur + 4);
    } else cur = target;
    Body.setPosition(bar, { x: gx, y: y0 + cur }, true);
  } };
  k.update(0);
  b.kinematic.push(k);
}


// ---------------------------------------------------------------- výbava kolejí podle prostředí
// lítačky: lehké klapky zavěšené na čepu – kulička je odstrčí a projede (trochu zdrží, nikdy nezaseknou)
function flaps(b, px, yAt, d, n = 2) {
  const Lf = 50;
  for (let k = 0; k < n; k++) {
    const x = px + d * (k - (n - 1) / 2) * 80, py = yAt(x) - 9 - 8 - Lf;
    const flap = Bodies.rectangle(x, py + Lf / 2, 9, Lf, { density: 0.004, frictionAir: 0.05, friction: 0, frictionStatic: 0, restitution: 0.05, chamfer: { radius: 4 } });
    flap.kind = 'flap';
    b.dynamic.push(flap);
    b.constraints.push(Constraint.create({ pointA: { x, y: py }, bodyB: flap, pointB: { x: 0, y: -Lf / 2 }, stiffness: 1, length: 0 }));
    b.circle(x, py, 7, 'hub', { collisionFilter: { mask: 0 } });
  }
}
// vyskakovací kameny: tři kvádry v kolejnici se střídavě pomalu vysunou (kulička přes ně přeskočí nebo počká)
function blocks(b, rng, px, yAt, d) {
  const n = 3, gap = 100, P = rng.range(2.4, 3.2), ph = rng.range(0, P);
  for (let k = 0; k < n; k++) {
    const x = px + d * (k - 1) * gap, top = yAt(x) - 9;
    const sl = (yAt(x + 2) - yAt(x - 2)) / 4, w = 46, h = 30;
    const body = Bodies.rectangle(x, top + h / 2 + 3, w, h, { isStatic: true, chamfer: { radius: 6 }, angle: Math.atan(sl), restitution: 0.1, friction: 0 });
    b.add(body, 'block');
    body.clipY = { x, y: top, sl }; // vykreslí se jen část nad kolejnicí
    const off = ph + (k * P) / n;
    b.slide(body, (t) => {
      const u = (((t + off) % P) + P) % P / P;
      const up = u < 0.14 ? u / 0.14 : u < 0.42 ? 1 : u < 0.58 ? 1 - (u - 0.42) / 0.16 : 0;
      return { x: 0, y: -24 * up * up * (3 - 2 * up) };
    });
  }
}
// proud: úsek kolejnice s tekoucí vodou / pásem – postrkuje kuličky po směru trati (rychlejší, ale ne divoce)
function current(b, x0, x1, yAt, d) {
  b.currents.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: yAt(Math.min(x0, x1)) - 9, y1: yAt(Math.max(x0, x1)) - 9, d });
}
const KIT_SKY = { hammer: 1, wheel: 1 }; // potřebují mezeru ve stropě
function kitPick(b, rng, allowed = null, not = null) {
  const u = b.kit.use.filter((k) => (!allowed || allowed.includes(k)) && k !== not);
  if (!u.length) return null;
  const w = u.map((_, i) => 1 / Math.sqrt(i + 1));
  let r = rng.next() * w.reduce((a, q) => a + q, 0);
  for (let i = 0; i < u.length; i++) { r -= w[i]; if (r <= 0) return u[i]; }
  return u[u.length - 1];
}
// jeden prvek výbavy na kolejnici (yAt(x) = osa kolejnice, d = směr jízdy); ceil = výška stropu nad osou
function railObstacle(b, rng, kind, px, yAt, d, o = {}) {
  const N = b.kit.names, ly = yAt(px) + 50;
  switch (kind) {
    case 'hammer': hammer(b, rng, px, yAt(px), o.Lp ?? 85); b.text('⚒ ' + N.hammer, px, ly, '#ffd9a0'); break;
    case 'wheel': railWheel(b, rng, px, yAt(px), d, o.Rb ?? 56); b.text('⚙ ' + N.wheel, px, ly, '#9fd0ff'); break;
    case 'gate':
      laneGate(b, rng, px, yAt(px), o.ceil ? o.ceil - 16 : 100);
      if (!o.ceil) b.line(px - 90, yAt(px - 90) - 114, px + 90, yAt(px + 90) - 114, 14, 'wall', { noFillet: true });
      b.text('⛔ ' + N.gate, px, ly, '#ffb627'); break;
    case 'flaps': flaps(b, px, yAt, d); b.text('🚪 ' + N.flaps, px, ly, '#ffc4a8'); break;
    case 'blocks': blocks(b, rng, px, yAt, d); b.text('▣ ' + N.blocks, px, ly, '#ffe7a3'); break;
    case 'current': current(b, px - 230, px + 230, yAt, d); b.text('≋ ' + N.current + ' ≋', px, ly, '#9fe8ff'); break;
    default: break;
  }
}
// strop nad kolejnicí od x0 do x1 s mezerami (u kladiv a mlýnků)
function ceilingGaps(b, x0, x1, yAt, CEIL, gaps, half = 140) {
  const g = gaps.slice().sort((a, q) => a - q);
  let c0 = x0;
  for (const gx of g.concat([x1 + half])) {
    const c1 = Math.min(x1, gx - half);
    if (c1 - c0 > 80) b.poly([{ x: c0, y: yAt(c0) - CEIL }, { x: c1, y: yAt(c1) - CEIL }], 14, 'wall');
    c0 = Math.max(c0, gx + half);
  }
}

// ---------------------------------------------------------------- Přejezd: dlouhá jízda do strany se dvěma trasami nad sebou
// Výhybka posílá kuličky střídavě nahoru na rychlou předjížděcí dráhu (LED – klouže, bez závor) nebo dolů do pomalejšího
// PÍSKU. Rozdíl je jen pár sekund – obě trasy jsou férové. Varianta „skok": horní dráha má mezery, rychlé kuličky je
// přeskočí, pomalé spadnou do písku pod ní. Trasy se na konci spojí a společný úsek vede přes výbavu prostředí.
function traverse(b, rng, p = {}) {
  const d = Math.sign(p.dx ?? rng.sign()) || 1, dx = Math.abs(p.dx ?? 5200) * d, jump = !!p.jump;
  const t = 18, GAP = 135, CEIL = 112, N = b.kit.names;
  const newOx = b.ox + dx;
  const X = (u) => xs + d * u;                     // u = vzdálenost ve směru jízdy
  const xs = d > 0 ? L : R;
  const xEnd = d > 0 ? newOx + WORLD_W - 190 : newOx + 190;
  const U = Math.abs(xEnd - xs);
  const y0 = b.y + 90;
  const U2x = (yf) => (x) => yf(Math.abs(x - xs));  // y jako funkce světového x
  // 1) nájezd ve starém okně
  const uJ = WORLD_W - 170, yJ = y0 + uJ * 0.08;
  b.line(X(0), y0, X(uJ), yJ, t, 'ramp');
  b.line(d > 0 ? R : L, y0 - 150, X(uJ - 260), y0 + (uJ - 260) * 0.08 - 70, 14, 'ramp', { noFillet: true }); // stříška
  const uS = uJ + 130, uM = Math.min(U - 1500, uS + 3600);
  const loY0 = yJ + GAP;
  const loSl = jump ? rng.range(0.092, 0.098) : rng.range(0.096, 0.102);
  const loY = (u) => loY0 + (u - (uJ - 40)) * loSl;
  const gaps = [];
  let upY;
  if (!jump) {
    // výhybka: klapka za koncem nájezdu – rovně vede na led, sklopená pustí kuličku dolů do písku
    hingeFlap(b, X(uJ + 6), yJ + 2, 116, d, [d * 0.06, d * 1.15]);
    b.text('VÝHYBKA', X(uJ + 60), yJ - 70, '#ffd166');
    const upY0 = yJ + 8, upSl = rng.range(0.026, 0.03);
    upY = (u) => upY0 + (u - uS) * upSl;
    b.poly([{ x: X(uS), y: upY(uS) }, { x: X(uM), y: upY(uM) }], t, 'ice', { surf: 'ice' });
    b.poly([{ x: X(uS + 40), y: upY(uS + 40) - CEIL }, { x: X(uM - 20), y: upY(uM - 20) - CEIL }], 14, 'wall');
    // rychlá dráha je čistá (žádné závory ani dveře) – je to předjížděcí pruh
    b.text(`❄ ${N.fast} – RYCHLEJŠÍ PŘEDJÍŽDĚCÍ DRÁHA`, X(uS + 450), upY(uS + 450) - CEIL - 26, '#bff0ff');
    b.text(`⏳ ${N.slow} – POMALEJŠÍ, ALE BEZ PŘEKÁŽEK`, X(uS + 760), loY(uS + 760) + 46, '#ffd9a0');
  } else {
    // skok: horní dráha navazuje rovnou na nájezd, má 2–3 mezery s můstkem; kdo je pomalý, spadne do písku
    const upSl = 0.05, drop = 14;
    const nG = rng.int(2, 3);
    for (let k = 0; k < nG; k++) gaps.push({ u: uJ + 700 + ((uM - uJ - 1100) * (k + 0.5)) / nG, w: 74 + k * 12 });
    upY = (u) => yJ + (u - uJ) * upSl + drop * gaps.filter((g) => u > g.u).length;
    let pts = [{ x: X(uJ), y: yJ }];
    const lift = 9;
    for (const g of gaps) {
      const a = g.u - g.w / 2, z = g.u + g.w / 2;
      pts.push({ x: X(a - 70), y: upY(a - 70) }, { x: X(a), y: upY(a) - lift });
      b.poly(pts, t, 'ramp');
      b.text('⤴ ' + N.jump, X(g.u), upY(g.u) - CEIL - 26, '#ffd166');
      pts = [{ x: X(z), y: upY(z) }];
    }
    pts.push({ x: X(uM), y: upY(uM) });
    b.poly(pts, t, 'ramp');
    // strop nad horní dráhou (ať nikdo nevyletí)
    b.poly([{ x: X(uJ + 60), y: upY(uJ + 60) - CEIL }, { x: X(uM - 20), y: upY(uM - 20) - CEIL }], 14, 'wall');
    b.text(`⏳ ${N.slow} – KDO NESKOČÍ, JEDE TUDY`, X(uS + 760), loY(uS + 760) + 46, '#ffd9a0');
  }
  // dolní: písek (kolejnice pokračuje i po spojení dál)
  const uE = U - 40;
  b.poly([{ x: X(uJ - 40), y: loY(uJ - 40) }, { x: X(uM + 160), y: loY(uM + 160) }], t, 'sand', { surf: 'sand' });
  // strop dolní trasy (pod horní kolejnicí) – v mezerách pro skok vynechaný
  {
    const a0 = uS + 300, a1 = uM - 160;
    let c0 = a0;
    for (const g of gaps.concat([{ u: a1 + 200, w: 0 }])) {
      const c1 = Math.min(a1, g.u - g.w / 2 - 70);
      if (c1 - c0 > 80) b.poly([{ x: X(c0), y: loY(c0) - CEIL }, { x: X(c1), y: loY(c1) - CEIL }], 14, 'wall');
      c0 = Math.max(c0, g.u + g.w / 2 + 70);
    }
  }
  // 3) společný úsek: z konce horní dráhy kuličky spadnou na pokračování dolní kolejnice
  const cSl = 0.06, cY0 = loY(uM + 160);
  const cY = (u) => cY0 + (u - (uM + 160)) * cSl;
  b.line(X(uM + 160), cY0, X(uE), cY(uE), t, 'ramp', { noFillet: true });
  const cK1 = kitPick(b, rng), cK2 = kitPick(b, rng, null, cK1);
  railObstacle(b, rng, cK1, X(uM + 560), U2x(cY), d);
  railObstacle(b, rng, cK2, X(uM + 1000), U2x(cY), d);
  // šipky
  for (let k = 1; k < 6; k++) { const u = uS + ((uM - uS) * k) / 6; b.text(d > 0 ? '➜' : '⬅', X(u), loY(u) - 64, 'rgba(159,227,255,0.7)'); }
  // osy tras pro pořadí: horní a dolní, obě končí stejně
  const tail = [{ x: X(uM + 300), y: cY(uM + 300) - OFF }, { x: X(uE), y: cY(uE) - OFF }];
  const head = [{ x: X(0), y: y0 - OFF }, { x: X(uJ), y: yJ - OFF }];
  b.paths.push(head.concat([{ x: X(uS), y: upY(uS) - OFF }, { x: X(uM), y: upY(uM) - OFF }], tail));
  b.paths.push(head.concat([{ x: X(uJ + 60), y: loY(uJ + 60) - OFF }, { x: X(uM + 160), y: loY(uM + 160) - OFF }], tail));
  b.ox = newOx; setWin(newOx);
  return cY(uE) + 160;
}
function canyon(b, rng, p = {}) { return traverse(b, rng, { ...p, jump: true }); }

// ---------------------------------------------------------------- Startovní rovinka: kuličky sjedou z roštu rovnou
// na dlouhou mírnou rovinku do strany (pod stropem, ať nikdo nevyletí) – vlnky, kladiva a závora, pak trať pokračuje dolů
function prologue(b, rng, p = {}) {
  const dx = Math.abs(p.dx ?? 2700), t = 18, CEIL = 118, sl = 0.04;
  const newOx = b.ox + dx;
  const xA = L + 480, xEnd = newOx + WORLD_W - 190;
  const yLand = b.landY ?? b.y + 100;                 // výška kolejnice pod koncem roštu (x ≈ R - 40)
  // rozjezd: od dopadu kousek prudší, pak mírná rovinka (plynulý přechod)
  const xK = R + 260, sl0 = 0.11;
  const yAt = (x) => {
    const y1 = yLand + (Math.min(x, xK) - (R - 40)) * sl0;
    return x <= xK ? y1 : y1 + (x - xK) * sl;
  };
  // kolejnice s vlnkami (drncání) – jeden plynulý kus
  const pts = [];
  const bumps = [xA + 1500, xA + 1700, xA + 1900];
  for (let x = xA; x < xEnd; x += 20) {
    let y = yAt(x);
    for (const bx of bumps) { const u = (x - bx) / 90; if (Math.abs(u) < 1) y -= 9 * (1 + Math.cos(u * Math.PI)) / 2; }
    pts.push({ x, y });
  }
  pts.push({ x: xEnd, y: yAt(xEnd) });
  b.poly(pts, t, 'ramp');
  b.line(xA - 4, yAt(xA) - 90, xA - 4, yAt(xA) + 4, 16, 'wall', { noFillet: true }); // zarážka vzadu
  // výbava prostředí na čtyřech místech (strop má mezery u kladiv a mlýnků), začíná až za dopadem z roštu
  const spots = [xA + 700, xA + 1180, xA + 2280, xA + 2760];
  const kinds = [];
  for (const _ of spots) kinds.push(kitPick(b, rng, null, kinds[kinds.length - 1]));
  const ceilFrom = R + 90;
  ceilingGaps(b, ceilFrom, xEnd - 280, yAt, CEIL, spots.filter((_, i) => KIT_SKY[kinds[i]]));
  spots.forEach((x, i) => railObstacle(b, rng, kinds[i], x, yAt, 1, { ceil: CEIL, Lp: 90, Rb: 60 }));
  b.text('🏁 STARTOVNÍ ROVINKA', R + 420, yAt(R + 420) - CEIL - 26, '#ffd166');
  b.text('〰 VLNKY', bumps[1], yAt(bumps[1]) + 50, '#ffe7a3');
  for (let k = 1; k < 8; k++) { const x = ceilFrom + ((xEnd - ceilFrom) * k) / 8; b.text('➜', x, yAt(x) - 64, 'rgba(255,214,102,0.55)'); }
  b.paths.push([{ x: xA, y: yAt(xA) - OFF }, { x: xK, y: yAt(xK) - OFF }, { x: xEnd, y: yAt(xEnd) - OFF }]);
  const yEnd = yAt(xEnd); // před posunem okna (yAt počítá s R starého okna)
  b.ox = newOx; setWin(newOx);
  return yEnd + 160;
}

// ================================================================ DÍLKOVÉ MAPY (z editoru)
// Díl se položí tak, aby jeho začátek (0, 0) seděl na konci předchozího dílu (b.portX, b.portY).
// Kolejnice jsou plynulé profily (b.poly) – navazující kolejnice stejného povrchu se na konci spojí do jednoho kusu.
function polyYAt(pts, x) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], c = pts[i];
    if ((x - a.x) * (x - c.x) <= 0 && a.x !== c.x) return a.y + ((c.y - a.y) * (x - a.x)) / (c.x - a.x);
  }
  return null;
}
// závora, která sjede shora na kolej (zavřeno shut s z periody P); vrací stav pro semafor (cur: −up = nahoře/otevřeno, 0 = dole)
function railGate(b, rng, gx, yRail, h, P, shut, phase = null) {
  const ySurf = yRail, y0 = ySurf - 9 - h / 2 - 6;
  const bar = Bodies.rectangle(gx, y0, 12, h, { isStatic: true, chamfer: { radius: 5 }, restitution: 0 });
  b.add(bar, 'semabar');
  const off = phase == null ? rng.range(0, P) : phase * P, up = h + 10;
  const st = { cur: -up, up, want: 0 };
  const k = { body: bar, update: (t) => {
    st.want = 1 - timedOpen(t, P, Math.min(shut, P * 0.8), off, 0.3);
    const target = -up * (1 - st.want);
    if (target > st.cur) {
      const bottom = y0 + st.cur + h / 2;
      const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
      if (!blocked) st.cur = Math.min(target, st.cur + 4);
    } else st.cur = target;
    Body.setPosition(bar, { x: gx, y: y0 + st.cur }, true);
  } };
  k.update(0);
  b.kinematic.push(k);
  return st;
}
// výtah – páternoster: police jezdí pořád dokola. Kulička sjede do šachty na dno, police ji zespodu nabere,
// vyveze nahoru, tam se nakloní k výjezdu a kulička sjede na další kolej. Police nahoře zmizí a znovu se vynoří pod dnem.
function pieceLift(b, xc, yE, e) {
  const d = e.d || 1, W = e.W, H = e.H, X = (u) => xc + d * u; // u > 0 = strana výjezdu
  const sl = 0.08, ySurfL = yE - 6, ey0 = ySurfL + W * sl;     // dno šachty (plocha u vstupu / u výjezdu)
  const yTopR = ey0 - H, yFloor = ey0 + 30, yCeil = yTopR - 150;
  const gap = e.gap || 130, span = H + 100, spd = e.spd;
  // stěny šachty, dno a strop
  b.line(X(-W / 2 - 7), yE - 9 - 64, X(-W / 2 - 7), yCeil, 14, 'wall', { noFillet: true });
  b.line(X(W / 2 + 7), yFloor, X(W / 2 + 7), yTopR + 13, 14, 'wall', { noFillet: true });
  b.line(X(W / 2 + 7), yTopR - 9 - 62, X(W / 2 + 7), yCeil, 14, 'wall', { noFillet: true });
  b.line(X(-W / 2 - 7), yCeil, X(W / 2 + 7), yCeil, 14, 'wall', { noFillet: true });
  const fl = b.line(X(-W / 2 + 1), ySurfL + 7, X(W / 2 - 1), ey0 + 7, 14, 'liftfloor', { noFillet: true });
  void fl;
  // police
  const a0 = Math.atan(sl), aTop = 0.42, n = Math.ceil(span / gap);
  const shelves = [];
  for (let k = 0; k < n; k++) {
    const sh = Bodies.rectangle(xc, ey0 + 40, W - 8, 12, { isStatic: true, angle: d * a0, chamfer: { radius: 5 }, restitution: 0.05, friction: 0 });
    b.add(sh, 'liftcab');
    shelves.push(sh);
  }
  const pat = { shelves, xc, W, d, yCeil, yFloor, ey0, yTopR, H, spd, gap, span, t: 0 };
  shelves.forEach((sh, k) => b.kinematic.push({ body: sh, update: (t) => {
    pat.t = t;
    {
      const off = ((((t * spd + k * gap) % span) + span) % span) - 40; // −40 = pod dnem, H+60 = nad výjezdem
      const ang = a0 + Math.max(0, Math.min(1, (off - H + 30) / 70)) * (aTop - a0);
      const a = d * ang, c = Math.cos(a), sn = Math.sin(a), lx = -d * (W - 8) / 2, ly = 6;
      const ex = X(W / 2 - 4), ey = ey0 - off;
      const wrapped = sh.lastOff != null && off < sh.lastOff - 1;
      sh.lastOff = off; sh.lhide = off < -4;
      Body.setAngle(sh, a, !wrapped);
      Body.setPosition(sh, { x: ex + lx * c - ly * sn, y: ey + lx * sn + ly * c }, !wrapped);
    }
  } }));
  const x0 = Math.min(X(-W / 2 - 200), X(W / 2 + 30)), x1 = Math.max(X(-W / 2 - 200), X(W / 2 + 30));
  b.lifts.push({ x0, x1, y0: yCeil, y1: yFloor, pat, exitY: yTopR, d, xc, W });
  return { x0, x1, y0: yCeil - 30, y1: yFloor + 20 };
}
// sací tuba: skleněné stěny podél osy (střed kuličky); v závodě kuličku táhne po ose
function pieceTube(b, pts, spd) {
  const off = (sgn, dist) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(c.x - a.x, c.y - a.y) || 1, nx = -(c.y - a.y) / l, ny = (c.x - a.x) / l;
    return { x: p.x + nx * dist * sgn, y: p.y + ny * dist * sgn };
  });
  for (const sg of [-1, 1]) {
    const wp = off(sg, 37);
    for (let i = 1; i < wp.length; i++) { const bd = b.line(wp[i - 1].x, wp[i - 1].y, wp[i].x, wp[i].y, 10, 'tubewall', { noFillet: true }); bd.hide = true; }
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  b.ptubes.push({ pts, cum, len: cum[cum.length - 1], spd });
}
function piece(b, rng, p) {
  const ox = b.portX, oy = b.portY;
  const W = (q) => ({ x: ox + q[0], y: oy + q[1] });
  let mnx = ox, mxx = ox, mny = oy, mxy = oy;
  const grow = (x, y) => { mnx = Math.min(mnx, x); mxx = Math.max(mxx, x); mny = Math.min(mny, y); mxy = Math.max(mxy, y); };
  const rails = [];
  const pathA = [{ x: ox, y: oy - OFF }], pathB = [{ x: ox, y: oy - OFF }];
  let lanes = false;
  for (const e of p.els) {
    if (e.t === 'path' || e.t === 'tube') {
      // osa trasy (střed kuličky) – výtah, tuba, oblouk katapultu
      const pts = e.pts.map(W);
      pts.forEach((q) => grow(q.x, q.y));
      pathA.push(...pts); pathB.push(...pts);
      continue;
    }
    if (e.t !== 'rail') continue;
    const pts = e.pts.map(W);
    pts.forEach((q) => grow(q.x, q.y));
    const k = e.k === 'wall' ? 'wall' : e.k;
    const opts = k === 'ice' || k === 'sand' ? { surf: k } : {};
    b.poly(pts, e.th || 18, k, opts);
    const rl = b.rails[b.rails.length - 1];
    rl.pc = true; rl.over = p.over ?? 0.6;
    if (k !== 'wall') {
      rails.push({ pts, d: Math.sign(pts[pts.length - 1].x - pts[0].x) || 1 });
      const sh = pts.map((q) => ({ x: q.x, y: q.y - OFF }));
      if (e.lane) lanes = true;
      if (e.lane !== 'b') pathA.push(...sh);
      if (e.lane !== 'a') pathB.push(...sh);
    }
  }
  // kolejnice pod bodem (x, y): nejbližší osa, na kterou se překážka „přichytí"
  const railAt = (x, y) => {
    let best = null, bd = 1e9;
    for (const r of rails) {
      const ry = polyYAt(r.pts, x);
      if (ry == null) continue;
      const dd = Math.abs(ry - y);
      if (dd < bd) { bd = dd; best = r; }
    }
    return best && bd < 260 ? best : null;
  };
  for (const e of p.els) {
    if (e.t === 'rail' || e.t === 'path') continue;
    if (e.t === 'tube') { pieceTube(b, e.pts.map(W), e.spd); continue; }
    const q = W([e.x, e.y]);
    grow(q.x, q.y);
    const r = railAt(q.x, q.y);
    const yAt = r ? (x) => polyYAt(r.pts, x) ?? q.y : () => q.y;
    const d = r ? r.d : 1;
    switch (e.t) {
      case 'hammer': {
        const headR = 22, Lp = e.len, headY = yAt(q.x) - 9 - 8 - headR, py = headY - Lp;
        const body = b.compound([Bodies.rectangle(q.x, py + Lp / 2, 10, Lp), Bodies.circle(q.x, headY, headR)], 'pendulum');
        body.restitution = 0.15;
        body.deco = { type: 'pendulum', px: q.x, py, Lp, headR };
        const ph = rng.range(0, Math.PI * 2);
        b.pivot(body, q.x, py, (t) => e.amp * Math.sin(e.spd * t + ph));
        b.circle(q.x, py, 9, 'hub');
        grow(q.x, py - 20);
        break;
      }
      case 'wheel': {
        const Rb = e.r, hy = yAt(q.x) - 9 - 24 - Rb, parts = [];
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          parts.push(Bodies.rectangle(q.x + Math.cos(a) * Rb / 2, hy + Math.sin(a) * Rb / 2, Rb, 12, { angle: a, chamfer: { radius: 5 } }));
        }
        parts.push(Bodies.circle(q.x, hy, 16));
        const body = b.compound(parts, 'drum');
        body.restitution = 0.1;
        const w = -d * e.spd, ph = rng.range(0, 2);
        b.pivot(body, q.x, hy, (t) => ph + w * t);
        b.circle(q.x, hy, 8, 'hub');
        grow(q.x, hy - Rb);
        break;
      }
      case 'gate': {
        const gx = q.x, ySurf = yAt(gx), h = e.h, y0 = ySurf - 9 - h / 2 - 6;
        const bar = Bodies.rectangle(gx, y0, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0 });
        b.add(bar, 'gate');
        const P = e.per, off = rng.range(0, P), up = h + 10;
        let cur = -up;
        const k = { body: bar, update: (t) => {
          const target = -up * (1 - timedOpen(t, P, Math.min(e.shut, P * 0.6), off, 0.3));
          if (target > cur) {
            const bottom = y0 + cur + h / 2;
            const blocked = b.live.bodies.some((m) => Math.abs(m.position.x - gx) < m.circleRadius + 12 && m.position.y > bottom - 4 && m.position.y < ySurf + 4);
            if (!blocked) cur = Math.min(target, cur + 4);
          } else cur = target;
          Body.setPosition(bar, { x: gx, y: y0 + cur }, true);
        } };
        k.update(0);
        b.kinematic.push(k);
        grow(gx, y0 - up - h / 2);
        break;
      }
      case 'flaps': {
        const Lf = e.len;
        for (let k = 0; k < e.n; k++) {
          const x = q.x + d * (k - (e.n - 1) / 2) * e.gap, py = yAt(x) - 9 - 8 - Lf;
          const flap = Bodies.rectangle(x, py + Lf / 2, 9, Lf, { density: 0.004, frictionAir: 0.05, friction: 0, frictionStatic: 0, restitution: 0.05, chamfer: { radius: 4 } });
          flap.kind = 'flap';
          b.dynamic.push(flap);
          b.constraints.push(Constraint.create({ pointA: { x, y: py }, bodyB: flap, pointB: { x: 0, y: -Lf / 2 }, stiffness: 1, length: 0 }));
          b.circle(x, py, 7, 'hub', { collisionFilter: { mask: 0 } });
        }
        break;
      }
      case 'blocks': {
        const P = e.per, ph = rng.range(0, P);
        for (let k = 0; k < e.n; k++) {
          const x = q.x + d * (k - (e.n - 1) / 2) * e.gap, top = yAt(x) - 9;
          const sl = (yAt(x + 2) - yAt(x - 2)) / 4, w = 46, h = 30;
          const body = Bodies.rectangle(x, top + h / 2 + 3, w, h, { isStatic: true, chamfer: { radius: 6 }, angle: Math.atan(sl), restitution: 0.1, friction: 0 });
          b.add(body, 'block');
          body.clipY = { x, y: top, sl };
          const off = ph + (k * P) / e.n, upH = e.up;
          b.slide(body, (t) => {
            const u = (((t + off) % P) + P) % P / P;
            const up = u < 0.14 ? u / 0.14 : u < 0.42 ? 1 : u < 0.58 ? 1 - (u - 0.42) / 0.16 : 0;
            return { x: 0, y: -upH * up * up * (3 - 2 * up) };
          });
        }
        break;
      }
      case 'current': {
        const x0 = q.x - e.len / 2, x1 = q.x + e.len / 2;
        b.currents.push({ x0, x1, y0: yAt(x0) - 9, y1: yAt(x1) - 9, d, pow: e.pow });
        break;
      }
      case 'bumper': b.circle(q.x, q.y, e.r, 'bumper', { restitution: e.bounce }); break;
      case 'peg': b.circle(q.x, q.y, e.r, 'peg'); break;
      case 'spinner': addSpinner(b, rng, q.x, q.y, e.r, !!e.cross, e.spd); grow(q.x - e.r, q.y - e.r); grow(q.x + e.r, q.y + e.r); break;
      case 'switch': hingeFlap(b, q.x, q.y, e.len, e.d, [e.d * e.a0, e.d * e.a1]); grow(q.x + e.d * e.len, q.y + e.len); break;
      case 'text': b.text(e.text, q.x, q.y, e.color); break;
      case 'lift': { const g = pieceLift(b, q.x, q.y, e); grow(g.x0, g.y0); grow(g.x1, g.y1); break; }
      case 'launch': {
        b.launchers.push({ x: q.x, y: q.y, tx: q.x + e.tx, ty: q.y + e.ty, apex: e.apex, d: e.d || 1, x0: Math.min(q.x - 50 * (e.d || 1), q.x + 112 * (e.d || 1)), x1: Math.max(q.x - 50 * (e.d || 1), q.x + 112 * (e.d || 1)), fireT: -9 });
        grow(q.x, q.y - 80);
        break;
      }
      case 'door': {
        // dveře na pantu nahoře: zavřené visí svisle, v intervalech se vyklopí po směru jízdy
        const ySurf = yAt(q.x) - 9, h = e.h, hy = ySurf - h - 4;
        const body = Bodies.rectangle(q.x, hy + h / 2, 14, h, { isStatic: true, chamfer: { radius: 6 }, restitution: 0.05, friction: 0 });
        b.add(body, 'pdoor');
        const P = e.per, off = rng.range(0, P), st = { a: 0 };
        body.door = { hx: q.x, hy, h, d, st };
        b.kinematic.push({ body, update: (t) => {
          const target = -d * 1.45 * timedOpen(t, P, Math.min(e.open, P * 0.7), off, 0.35);
          const closing = Math.abs(target) < Math.abs(st.a);
          // nezavírat na kuličku pod dveřmi
          const blocked = closing && b.live.bodies.some((m) => Math.abs(m.position.x - q.x) < m.circleRadius + h * Math.abs(Math.sin(st.a)) + 10 && m.position.y > hy && m.position.y < ySurf + 4);
          if (!blocked) st.a += Math.max(-0.05, Math.min(0.05, target - st.a));
          const c = Math.cos(st.a), sn = Math.sin(st.a);
          Body.setAngle(body, st.a, true);
          Body.setPosition(body, { x: q.x - sn * h / 2, y: hy + c * h / 2 }, true);
        } });
        b.circle(q.x, hy, 8, 'hub');
        b.line(q.x - 70, hy - 8, q.x + 70, hy - 8, 12, 'wall', { noFillet: true });
        grow(q.x, hy - 30);
        break;
      }
      case 'sema': {
        const ySurf = yAt(q.x), g = railGate(b, rng, q.x, ySurf, 92, e.per, Math.max(0.3, e.per - e.green), 0.6);
        b.semas.push({ x: q.x - d * 46, y: ySurf - 9, st: g, d });
        b.line(q.x - 80, ySurf - 9 - 120, q.x + 80, ySurf - 9 - 120, 12, 'wall', { noFillet: true });
        grow(q.x, ySurf - 220);
        break;
      }
      case 'block': {
        const top = yAt(q.x) - 9, sl = (yAt(q.x + 2) - yAt(q.x - 2)) / 4;
        b.add(Bodies.rectangle(q.x - Math.sin(Math.atan(sl)) * (-e.h / 2 + 4), top - e.h / 2 + 4, e.w, e.h + 8, { isStatic: true, chamfer: { radius: Math.min(e.h + 4, e.w / 2) * 0.85 }, angle: Math.atan(sl), restitution: 0.15, friction: 0 }), 'pblock');
        break;
      }
      default: break;
    }
  }
  const ex = W(p.exit);
  pathA.push({ x: ex.x, y: ex.y - OFF }); pathB.push({ x: ex.x, y: ex.y - OFF });
  b.paths.push(pathA);
  if (lanes) b.paths.push(pathB);
  b.portX = ex.x; b.portY = ex.y; b.portD = p.dOut || 1;
  const PAD = 170;
  b.secX = [Math.min(mnx, ex.x) - PAD, Math.max(mxx, ex.x) + PAD];
  b.secY = [Math.min(oy, mny) - 240, Math.max(ex.y, mxy) + 90];
  return Math.max(ex.y, b.y + 20);
}

const SEGMENTS = {
  piece: { name: 'Díl', fn: piece },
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
  serpentine: { name: 'Serpentina', fn: serpentine },
  tower: { name: 'Spirálová věž', fn: tower },
  tank: { name: 'Akvárium', fn: tank },
  blackhole: { name: 'Černá díra', fn: blackhole },
  portals: { name: 'Portály', fn: portals },
  orbit: { name: 'Oběžnice', fn: orbit },
  crystals: { name: 'Krystalové terče', fn: crystals },
  geysers: { name: 'Gejzíry', fn: geysers },
  wireRamp: { name: 'Looping', fn: wireRamp },
  saucers: { name: 'Pinballové jamky', fn: saucers },
  dropTargets: { name: 'Padací terče', fn: dropTargets },
  queue: { name: 'Fronta', fn: queue },
  slopes: { name: 'Dlouhé svahy', fn: slopes },
  routes: { name: 'Rozcestí', fn: routes },
  traverse: { name: 'Přejezd', fn: traverse },
  canyon: { name: 'Skok přes propast', fn: canyon },
  prologue: { name: 'Startovní rovinka', fn: prologue },
  custom: { name: 'Vlastní sekce', fn: custom },
};

// místo pro výstup z chrliče: žádné těleso kolem a ne v úzkém / plynulém úseku
function exitClear(b, B, secCheck = true) {
  const sec = b.sections.find((q) => B.y >= q.y0 && B.y < q.y1);
  if (secCheck && (!sec || sec.narrow || FLOW.includes(sec.key) || sec.key === 'queue' || sec.key === 'blackhole')) return false;
  if (B.x < L + 50 || B.x > R - 50) return false;
  const pts = [[0, 0], [26, 0], [-26, 0], [0, -30], [0, 26], [18, 18], [-18, 18]].map(([dx, dy]) => ({ x: B.x + dx, y: B.y + dy }));
  for (const o of b.bodies) {
    if (o.kind === 'side' || o.bounds.max.y < B.y - 40 || o.bounds.min.y > B.y + 40) continue;
    for (const part of o.parts.length > 1 ? o.parts.slice(1) : [o]) {
      for (const p of pts) {
        if (part.circleRadius ? Math.hypot(p.x - part.position.x, p.y - part.position.y) < part.circleRadius : Vertices.contains(part.vertices, p)) return false;
      }
    }
  }
  return true;
}

function pickExit(b, rng, outs) {
  for (const ob of rng.shuffle(outs)) {
    for (let k = 0; k < 4; k++) {
      const B = rampPoint(ob, rng.range(-0.25, 0.25) * ob.len, 62);
      if (exitClear(b, B)) return B;
    }
  }
  return null;
}

// ---------------------------------------------------------------- tajné zóny
function placeZones(b, rng, finishY, finishTop, top0 = -640) {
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
  const nSecret = rng.chance(0.75) ? rng.int(1, 2) : 0, nTrap = rng.chance(0.6) ? 1 : 0, nBoost = rng.int(2, 4), nLaunch = rng.int(1, 3);
  for (let i = 0; i < nLaunch; i++) want.push('launch');
  for (let i = 0; i < nSecret; i++) want.push('secret');
  for (let i = 0; i < nTrap; i++) want.push('trap');
  for (let i = 0; i < nBoost; i++) want.push('boost');
  for (const kind of want) {
    const c = pool.pop();
    if (!c) break;
    const { body, len } = c;
    // okno sekce, ve které rampa leží (trať se může posouvat do stran)
    const sec = b.sections.find((q) => body.position.y >= q.y0 && body.position.y < q.y1);
    setWin(sec ? sec.ox : 0);
    if (sec && sec.x1 - sec.x0 > WORLD_W && kind !== 'boost') continue; // přes přejezd žádné tunely
    const near = (o) => o.position.x > L - 40 && o.position.x < R + 40;
    const a = body.angle, ca = Math.cos(a), sa = Math.sin(a);
    const f = rng.range(-0.28, 0.28) * len;
    // horní povrch rampy (normála směřuje nahoru)
    let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
    const th = body.th;
    const x = body.position.x + ca * f + nx * th, y = body.position.y + sa * f + ny * th;
    const down = sa >= 0 ? 1 : -1;                       // směr z kopce podél rampy
    const z = { kind, x, y, a, dx: ca * down, dy: sa * down, nx, ny, used: false, hits: 0 };
    if (kind === 'secret') {
      // tajná chodba = skrytý boční tunel o kus níž (nikdy přes frontu, nikdy do cíle)
      const pen = b.pens.find((p) => p.y0 > y);
      const lim = Math.min(y + 1700, pen ? pen.y0 - 180 : Infinity, finishTop - 450);
      const outs = b.bodies.filter((o) => o.kind === 'ramp' && near(o) && o.len >= 220 && Math.abs(Math.tan(o.angle)) < 0.6 &&
        o.position.y > y + 450 && o.position.y < lim && !b.pens.some((p) => o.position.y > p.y0 - 60 && o.position.y < p.y1 + 40));
      const B = pickExit(b, rng, outs);
      if (!B) { z.kind = 'boost'; z.p = 1; zones.push(z); continue; }
      z.tunnel = makeTunnel({ x, y, a }, B, 'secret', 150);
      z.p = 0.08;
    } else if (kind === 'launch') {
      // pinballová past: vystřelí kuličku trubkou zpátky nahoru – o pár pater výš, ale ne před předchozí frontu
      const pen = b.pens.filter((p) => p.y1 < y).pop();
      const lo = Math.max(pen ? pen.y1 + 120 : top0 + 700, y - 1500);
      const outs = b.bodies.filter((o) => o.kind === 'ramp' && near(o) && o.len >= 220 && Math.abs(Math.tan(o.angle)) < 0.6 &&
        o.position.y < y - 380 && o.position.y > lo && !b.pens.some((p) => o.position.y > p.y0 - 60 && o.position.y < p.y1 + 40));
      const B = pickExit(b, rng, outs);
      if (!B) { z.kind = 'boost'; z.p = 1; zones.push(z); continue; }
      z.tunnel = makeLaunchTube({ x, y, a }, B);
      z.p = 0.12;
    } else if (kind === 'trap') { z.p = 0.07; z.hold = rng.range(8, 12); }
    else z.p = 1;
    zones.push(z);
  }
  return zones;
}

// ---------------------------------------------------------------- celá trať

// osy tras: kumulativní délky, aby šlo pořadí počítat podle ujeté dráhy
function prepPaths(paths) {
  return paths.map((pts) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { pts, cum, len: cum[cum.length - 1] || 1 };
  });
}
// „virtuální výška" kuličky: v sekcích s trasami podíl ujeté dráhy převedený na výšku sekce, jinak skutečná výška
function courseY(track, x, y) {
  // nejbližší osa trasy ze všech úseků, do kterých bod spadá (díly z editoru se ve výšce překrývají)
  let best = 1e9, res = y;
  for (const s of track.sections) {
    if (!s.paths) continue;
    const ya = s.wy ? s.wy[0] : s.y0 - 40, yb = s.wy ? s.wy[1] : s.y1;
    if (y < ya || y > yb) continue;
    for (const P of s.paths) {
      for (let i = 1; i < P.pts.length; i++) {
        const a = P.pts[i - 1], c = P.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - x, a.y + dy * u - y);
        if (d < best) { best = d; const f = (P.cum[i - 1] + u * (P.cum[i] - P.cum[i - 1])) / P.len; res = s.v0 != null ? s.v0 + f * (s.v1 - s.v0) : s.y0 + f * (s.y1 - s.y0); }
      }
    }
    if (!s.wy) break; // staré tratě: úseky se nepřekrývají
  }
  return best < 110 ? res : track.pieceMode ? NaN : y;
}
// směr trasy v místě kuličky (tečna nejbližší osy trasy) – pro „inteligenci" kuliček; null mimo trasy
function courseDir(track, x, y) {
  let best = 1e9, out = null;
  for (const s of track.sections) {
    if (!s.paths) continue;
    const ya = s.wy ? s.wy[0] : s.y0 - 40, yb = s.wy ? s.wy[1] : s.y1;
    if (y < ya || y > yb) continue;
    for (const P of s.paths) {
      for (let i = 1; i < P.pts.length; i++) {
        const a = P.pts[i - 1], c = P.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy;
        if (l2 < 1) continue;
        const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - x, a.y + dy * u - y);
        if (d < best) { best = d; const l = Math.sqrt(l2); out = { tx: dx / l, ty: dy / l, key: s.key }; }
      }
    }
    if (!s.wy) break;
  }
  return best < 90 ? out : null;
}
// spojí navazující kolejnice dílků (konec jedné = začátek druhé, stejný povrch a tloušťka) do jednoho profilu
// a označí spoje, kde se potkávají různé kusy – tam vyroste tráva/mech, který spoj zakryje
function mergeRails(b) {
  const near = (a, c) => Math.hypot(a.x - c.x, a.y - c.y) < 3;
  const out = [];
  for (const r of b.rails) {
    let done = false;
    for (let j = out.length - 1; r.pc && j >= Math.max(0, out.length - 12); j--) {
      const q = out[j];
      if (q.pc && q.kind === r.kind && q.t === r.t && near(q.pts[q.pts.length - 1], r.pts[0])) { q.pts = q.pts.concat(r.pts.slice(1)); done = true; break; }
    }
    if (!done) out.push({ ...r, pts: r.pts.slice() });
  }
  b.rails = out;
  const joints = [];
  const pcs = out.filter((r) => r.pc && r.kind !== 'wall');
  for (const r of pcs) {
    for (const e of [r.pts[0], r.pts[r.pts.length - 1]]) {
      // konec kolejnice blízko jiné kolejnice = spoj
      const hit = out.some((o) => o !== r && o.pts.some((q, i) => i > 0 && segDist(e, o.pts[i - 1], q) < 34));
      if (hit) joints.push({ x: e.x, y: e.y, over: r.over ?? 0.6 });
    }
  }
  b.joints = joints;
}
function segDist(p, a, c) {
  const dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
  const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
}
function buildTrack(sequence, rng, count = 8, theme = null) {
  setWin(0);
  const b = new Builder(rng);
  b.count = count;
  b.kit = kitOf(theme);

  // startovní plošina: dlouhá šikmá dráha přes celou šířku, kuličky stojí v řadě za sebou (pole position vpravo dole).
  // Víc kuliček, než se vejde → další plošina nad ní. Box je garáž vlevo nahoře – kdo ulije start, toho vyhodí až nakonec.
  const first = sequence[0];
  const st = typeof first === 'object' && first?.type === 'piece' ? first.start || { w: 790, slope: 0.12, gap: 150, ex: -60, ey: 120 } : null;
  const xf = R - 70, yA = -150;
  const gL = st ? xf - st.w : L;   // levý konec roštu (s dílkovou mapou libovolně široký)
  const gslope = st ? st.slope : 0.12, laneGap = st ? st.gap : 150;
  const X0 = xf - 30, n = Math.max(2, count);
  const sp = Math.max(46, Math.min(60, (X0 - gL - 60) / Math.max(1, n - 1)));
  const cap = Math.max(2, Math.floor((X0 - gL - 60) / sp + 1e-6) + 1);
  const nLanes = Math.ceil(n / cap);
  const top = st ? Math.min(-640, yA - (nLanes - 1) * laneGap - (xf - gL) * gslope - 260) : -640;
  b.line(gL, top, R, top, 30, 'wall'); // strop
  const lanes = [];
  for (let li = 0; li < nLanes; li++) {
    const lf = xf + li * 30, yf = yA - li * laneGap;
    const ly = (x) => yf - (lf - x) * gslope;
    b.line(gL, ly(gL), lf, yf, 18, 'grid');
    lanes.push({ xf: lf, yf, slope: gslope, y0: ly(gL) });
  }
  const slots = [];
  for (let i = 0; i < n; i++) {
    const li = Math.floor(i / cap), k = i % cap;
    const x = X0 + li * 30 - k * sp;
    slots.push({ x, lane: li, surf: lanes[li].yf - (lanes[li].xf - x) * gslope - 9 });
  }
  // svod pod plošinou doleva do první sekce (se startovní rovinkou kuličky sjedou z roštu rovnou na ni)
  const longStart = (typeof first === 'string' ? first : first?.type) === 'prologue';
  if (!longStart && !st) b.line(R, yA + 70, R - 320, yA + 170, 16, 'ramp');
  const top0 = lanes[nLanes - 1];
  const pitX = gL + 92, pitSurf = top0.yf - (top0.xf - pitX) * gslope - 9;
  const gridInfo = {
    lanes, slots, exitY: yA + 30, lightsY: top0.y0 - 150, cy: (top0.y0 + yA) / 2 - 20,
    pit: { x: pitX, y: pitSurf - 118, lane: nLanes - 1, land: { x: gL + 96, y: pitSurf - 21 } },
  };
  b.y = yA + 260;
  if (longStart) { b.y = yA + 50; b.landY = yA + 150; }
  if (st) { b.portX = xf + st.ex; b.portY = yA + st.ey; b.y = b.portY; }

  let stage = 1;
  sequence.forEach((item, index) => {
    const key = typeof item === 'string' ? item : item.type;
    const seg = SEGMENTS[key];
    if (!seg) return;
    const y0 = b.y, ox0 = b.ox;
    b.narrow = null;
    b.paths = [];
    b.secX = null;
    b.y = seg.fn(b, rng, typeof item === 'object' ? item : undefined);
    let name = (typeof item === 'object' && item.name) || theme?.names?.[key] || seg.name;
    if (key === 'queue') name = `Fronta ${stage++}`;
    b.sections.push({ index, key, name, y0, y1: b.y, narrow: b.narrow, paths: b.paths.length ? prepPaths(b.paths) : null, x0: b.secX ? b.secX[0] : Math.min(ox0, b.ox), x1: b.secX ? b.secX[1] : Math.max(ox0, b.ox) + WORLD_W, ox: b.secX ? b.secX[0] : b.ox, free: !!b.secX, wy: b.secX ? b.secY : null });
    b.labels.push({ text: name, y: y0 + 30 });
  });

  // dílková mapa: cíl pod koncem posledního dílu; navazující kolejnice stejného povrchu = jeden plynulý kus
  if (st) {
    b.ox = Math.round(b.portX - WORLD_W / 2); setWin(b.ox);
    b.y = b.portY + 60;
    mergeRails(b);
    // virtuální postup (díly mohou vést i nahoru – výtah, tuba): každý díl = úsek délky své trasy
    let v = gridInfo.exitY;
    for (const s of b.sections) { const L = s.paths ? s.paths[0].len : 200; s.v0 = v; s.v1 = v + L; v = s.v1; }
    b.vEnd = v + 400;
  }
  // cílový trychtýř
  const y0 = b.y;
  b.line(L, y0, L + INNER * 0.3, y0 + 120, 18, 'ramp');
  b.line(R, y0, R - INNER * 0.3, y0 + 120, 18, 'ramp');
  const finishY = y0 + 230;
  const basin = finishY + 260;
  b.line(L, basin - 60, CX, basin, 24, 'wall');
  b.line(CX, basin, R, basin - 60, 24, 'wall');
  const bottom = basin + 60;

  // boční stěny: kolem každého okna (start, sekce, cíl); u přejezdu jen vnější stěny
  const s0 = b.sections[0]?.y0 ?? y0;
  const wins = [{ x0: Math.min(0, gL - WALL - 40), x1: WORLD_W, y0: top, y1: s0, noR: !!st }].concat(b.sections.map((q) => ({ x0: q.x0, x1: q.x1, y0: q.wy ? q.wy[0] : q.y0, y1: q.wy ? q.wy[1] : q.y1, free: q.free })), [{ x0: b.ox, x1: b.ox + WORLD_W, y0, y1: bottom }]);
  for (const wn of wins) {
    const hh = wn.y1 - wn.y0 + 60;
    if (wn.free) continue;
    for (const x of wn.noR ? [wn.x0 + WALL - 30] : [wn.x0 + WALL - 30, wn.x1 - WALL + 30]) b.add(Bodies.rectangle(x, (wn.y0 + wn.y1) / 2, 60, hh, { isStatic: true, friction: 0.02, restitution: 0.2 }), 'side');
  }
  const xMin = Math.min(...wins.map((q) => q.x0)), xMax = Math.max(...wins.map((q) => q.x1));

  // poslední fronta před cílem: přísnější pravidlo
  // fronty čekají na čím dál méně kuliček: např. 16 kuliček a 3 fronty → 12, 8, 4
  const P = b.pens.length;
  b.pens.forEach((pen, k) => {
    pen.rule = { type: 'countTimer', n: Math.max(2, Math.round(count * (P - k) / (P + 1))), t: rng.int(2, 4) };
  });

  // tajné prvky na rampách: tajná chodba (propadne na další frontu), past (zdržení), zrychlovač
  const zones = st ? [] : placeZones(b, rng, finishY, y0, top);
  const topAll = st ? Math.min(top, ...wins.map((w) => w.y0)) - 200 : top;

  return {
    bodies: b.bodies, dynamic: b.dynamic, constraints: b.constraints, kinematic: b.kinematic,
    sections: b.sections, labels: b.labels, decor: b.decor, pens: b.pens, scales: b.scales, rollers: b.rollers, winds: b.winds, magnets: b.magnets, zones, gate: null, finishY, top: topAll, bottom,
    grid: gridInfo, tubes: b.tubes, bends: b.bends, waters: b.waters,
    wells: b.wells, portals: b.portals, orbits: b.orbits, crystals: b.crystals, geysers: b.geysers,
    saucers: b.saucers, drops: b.drops, wires: b.wires, noHop: b.noHop, rails: b.rails, joints: b.joints || [], wins, xMin, xMax, finishX0: b.ox, finishX1: b.ox + WORLD_W, live: b.live, currents: b.currents,
    pieceMode: !!st, vEnd: b.vEnd, lifts: b.lifts, ptubes: b.ptubes, launchers: b.launchers, semas: b.semas,
  };
}

return { WORLD_W, WALL, MARBLE_R, TUNNEL_R, makeTunnel, tunnelAt, makeLaunchTube, makeCoil, ruleText, FLOW, MAGIC, PINBALL, SEGMENTS, courseY, courseDir, buildTrack };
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
// Plynulé úseky (vkládají se mezi překážky, aby závod nebyl jen padání):
//   serpentine  – Serpentina: skleněná trubka, jede se za sebou jako vláček
//   tower       – Spirálová věž: úzká vysoká serpentina
//   tank        – Akvárium: pomalé klesání vodou
//   flow: false v mapě je vypne
// Kouzelné prvky:
//   blackhole   – Černá díra: vtáhne kuličku, nechá ji kroužit a vyplivne ji níž
//   portals     – Portály: brány na rampách se v intervalech otevírají, kulička propadne do bočního
//                 skleněného tunelu a vypadne z ozdobného chrliče o 2–3 patra níž
//   orbit       – Oběžnice: planety kroužící kolem slunce odpalují kuličky
//   crystals    – Krystalové terče: rozbitné terče v mezeře podlahy, po chvíli dorostou
//   gejzíry     – geysers: průduchy na rampách vystřelí kuličky vzhůru
// Pinballové prvky:
//   wireRamp    – Looping: drátěná rampa se smyčkou, kuličky ji projedou jedna za druhou
//   saucers     – Pinballové jamky: kulička zapadne, jamka se roztočí a vykopne ji
//   dropTargets – Padací terče: náraz terč srazí, celá banka se zvedne
// Prostředí (theme): space, forest, ocean, volcano, ice – viz src/themes.js
// Speciální:
//   queue       – Fronta: kuličky se seřadí v pořadí příjezdu a vyrazí hromadně
//   random      – náhodná překážka
//   { type: 'custom', height, items: [...] } – ručně nakreslená sekce z editoru

const { FLOW, MAGIC, PINBALL } = __m['track'];
const { THEMES } = __m['themes'];
const { makeRng } = __m['rng'];
const ALL = [
  'zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw',
  'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale',
  'rollers', 'flippers', 'fans', 'magnet',
  ...MAGIC, ...PINBALL,
];

// Mapy prostředí: každý svět má vlastní výběr překážek, vzhled, pozadí i názvy úseků.
const themed = Object.values(THEMES).map((t) => ({
  id: 'svet-' + t.id, name: `${t.icon} ${t.name}`, desc: t.desc, theme: t.id,
  pool: t.pool, length: [12, 12], unique: true, stage: 3,
}));


// ================================================================ 50 TRATÍ SVĚTA
// Každá trať má pevnou podobu (stejná při každém závodě – kuličky se ji můžou naučit), prostředí a délku:
//   S – sprint, M – střední, L – dlouhá, XL – maraton. lg: trať napevno v kalendáři dané ligy (jede se každou sezónu),
//   ostatní tratě se v ligách střídají. Kdo už trať jel, zná ji (výhoda zkušenosti).
const W_MAPS = [
  // Starověký Řím
  ['koloseum', 'Koloseum', 'rome', 'L', 1], ['via-appia', 'Via Appia', 'rome', 'XL', 2], ['akvadukt', 'Akvadukt', 'rome', 'M', 4],
  ['circus-maximus', 'Circus Maximus', 'rome', 'L'], ['forum-romanum', 'Forum Romanum', 'rome', 'S'],
  // Egypt
  ['pyramidy', 'Pyramidy v Gíze', 'egypt', 'XL', 1], ['udoli-kralu', 'Údolí králů', 'egypt', 'L', 2], ['plavba-po-nilu', 'Plavba po Nilu', 'egypt', 'M'],
  ['karnak', 'Chrám v Karnaku', 'egypt', 'M'], ['sfinga', 'Sfinga', 'egypt', 'S'],
  // Prales
  ['amazonie', 'Amazonie', 'jungle', 'L', 2], ['ztraceny-chram', 'Ztracený chrám', 'jungle', 'XL'], ['lianovy-most', 'Liánový most', 'jungle', 'M'],
  ['hrmici-vodopady', 'Hřmící vodopády', 'jungle', 'L'], ['opici-stezka', 'Opičí stezka', 'jungle', 'S', 4],
  // Poušť
  ['sahara', 'Sahara', 'desert', 'L', 3], ['oaza', 'Oáza', 'desert', 'S', 4], ['karavanni-stezka', 'Karavanní stezka', 'desert', 'XL'], ['pisecna-boure', 'Písečná bouře', 'desert', 'M'],
  // Vodní svět
  ['koralovy-utes', 'Korálový útes', 'water', 'M', 3], ['vodni-park', 'Vodní park', 'water', 'S', 4], ['atlantida', 'Atlantida', 'water', 'XL'],
  ['pristav', 'Přístav', 'water', 'M'], ['vodopad', 'Vodopád', 'water', 'L'],
  // Zlatý důl
  ['zlaty-dul', 'Zlatý důl', 'mine', 'L', 2], ['uhelna-sachta', 'Uhelná šachta', 'mine', 'M'], ['krystalova-jeskyne', 'Krystalová jeskyně', 'mine', 'S', 5], ['dulni-draha', 'Důlní dráha', 'mine', 'XL'],
  // Japonská zahrada
  ['sakurova-zahrada', 'Sakurová zahrada', 'japan', 'M', 3], ['kjoto', 'Kjóto', 'japan', 'L'], ['bambusovy-haj', 'Bambusový háj', 'japan', 'S', 5], ['hora-fudzi', 'Hora Fudži', 'japan', 'XL'],
  // Středověký hrad
  ['hradni-nadvori', 'Hradní nádvoří', 'castle', 'M', 3], ['draci-hrad', 'Dračí hrad', 'castle', 'XL', 1], ['rytirsky-turnaj', 'Rytířský turnaj', 'castle', 'L'], ['hladomorna', 'Hladomorna', 'castle', 'S'],
  // Vesmír
  ['mesicni-zakladna', 'Měsíční základna', 'space', 'S', 5], ['prstence-saturnu', 'Prstence Saturnu', 'space', 'L'], ['mlecna-draha', 'Mléčná dráha', 'space', 'XL'],
  // Kouzelný les
  ['kouzelny-les', 'Kouzelný les', 'forest', 'M', 5], ['houbovy-palouk', 'Houbový palouk', 'forest', 'S'], ['strom-zivota', 'Strom života', 'forest', 'L'],
  // Podmořská říše
  ['podmorska-rise', 'Podmořská říše', 'ocean', 'M'], ['mariansky-prikop', 'Mariánský příkop', 'ocean', 'L'],
  // Dračí sopka
  ['draci-sopka', 'Dračí sopka', 'volcano', 'M'], ['lavova-reka', 'Lávová řeka', 'volcano', 'L'], ['ohniva-hora', 'Ohnivá hora', 'volcano', 'S'],
  // Ledové království
  ['ledove-kralovstvi', 'Ledové království', 'ice', 'M'], ['polarni-zare', 'Polární záře', 'ice', 'L'],
];
const LEN_INFO = { S: { name: 'sprint', blocks: 4, t: 50 }, M: { name: 'střední', blocks: 6, t: 90 }, L: { name: 'dlouhá', blocks: 8, t: 125 }, XL: { name: 'maraton', blocks: 10, t: 160 } };
// svislé překážky, které se dají vložit mezi koleje (fungují v posunutém okně trati)
const VERT_OK = ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'seesaw', 'pistons', 'tank', 'paddleWheel', 'rollers', 'geysers', 'fans', 'crystals'];

// Plán trati: startovní rovinka, pak střídání svahů, přejezdů (led/písek nebo skok přes propast), rozcestí
// a svislých překážek prostředí. Deterministický podle id mapy. queues: počet front (štafeta = předávky).
function mapSequence(map, queues = null) {
  if (map.sequence) return map.sequence;
  const rng = makeRng('mapa:' + map.id + ':plan');
  const th = THEMES[map.theme] || THEMES.space;
  const n = LEN_INFO[map.len].blocks;
  const seq = [];
  if (map.len !== 'S' || rng.chance(0.75)) seq.push({ type: 'prologue', dx: rng.int(22, 30) * 100 });
  const vert = rng.shuffle(th.pool.filter((k) => VERT_OK.includes(k)));
  const W = [['slopes', 3], ['traverse', 2.2], ['canyon', 1.4], ['routes', 1.4], ['vert', 2]];
  const tot = W.reduce((a, q) => a + q[1], 0);
  let dir = rng.sign(), last = null, vi = 0;
  const nq = queues ?? (map.len === 'XL' ? 2 : map.len === 'L' ? 1 : 0);
  const qAt = Array.from({ length: nq }, (_, k) => Math.round((n * (k + 1)) / (nq + 1)));
  for (let i = 0; i < n; i++) {
    let k;
    for (let tries = 0; tries < 20; tries++) {
      let r = rng.next() * tot;
      k = W.find((q) => (r -= q[1]) <= 0)?.[0] || 'slopes';
      if (k === last) continue; // žádné dva stejné úseky za sebou
      if (k === 'routes' && i === 0) continue;
      break;
    }
    last = k;
    if (k === 'slopes') seq.push({ type: 'slopes', count: rng.int(3, 5) });
    else if (k === 'traverse' || k === 'canyon') { if (rng.chance(0.4)) dir = -dir; seq.push({ type: k, dx: dir * rng.int(30, 46) * 100 }); }
    else if (k === 'routes') seq.push({ type: 'routes', n: rng.int(2, 3) });
    else seq.push(vert.length ? vert[vi++ % vert.length] : 'pendulums');
    if (qAt.includes(i + 1) && i < n - 1) seq.push('queue');
  }
  return seq;
}
const WORLD_MAPS = [
  { id: 'velky-svah', name: 'Velký svah', icon: '🛤', theme: null, len: 'XL', lg: 1, t: 205 },
  ...W_MAPS.map(([id, name, theme, len, lg]) => ({ id, name, icon: THEMES[theme].icon, theme, len, lg: lg || null, t: LEN_INFO[len].t })),
];
const mapById = (id) => WORLD_MAPS.find((m) => m.id === id) || null;
const worldMenu = W_MAPS.map(([id, name, theme, len, lg]) => {
  const th = THEMES[theme];
  const m = { id, name: `${th.icon} ${name}`, theme, len, wide: true, flow: false, trackSeed: 'mapa:' + id,
    desc: `${th.name} · ${LEN_INFO[len].name}${lg ? ` · napevno v kalendáři ${lg}. ligy` : ' · střídá se v ligách'}. ${th.desc}` };
  m.sequence = mapSequence({ id, theme, len });
  return m;
});

const MAPS = [
  {
    id: 'velky-svah', name: '🛤 Velký svah', desc: 'Nová trať bez omezení šířky: start na dlouhé rovince s mlýnkem, vlnkami, kladivy a závorou, kamera jede i do stran, dlouhé přejezdy se dvěma trasami nad sebou (led / písek), kladiva a závory, mírné svahy s obloukovými otočkami a rozcestí – zkratka, vlnovka nebo serpentina. Výhybky se přehazují po kuličkách i samy.',
    trackSeed: 'mapa:velky-svah', wide: true,
    sequence: [{ type: 'prologue', dx: 2700 }, 'slopes', { type: 'traverse', dx: 4600 }, { type: 'routes', n: 2 }, 'pendulums', 'queue', { type: 'traverse', dx: 4600 }, { type: 'slopes', count: 5 },
      'spinners', { type: 'routes', n: 3 }, { type: 'traverse', dx: -4600 }, 'queue', 'drum', 'slopes', { type: 'traverse', dx: -4600 }, { type: 'routes', n: 3 }], flow: false,
  },
  ...worldMenu,
  ...themed,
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
    seq = out;
  }
  return map.flow === false || map.custom ? seq : addFlow(seq, rng);
}

// Mezi překážky vloží plynulé úseky (serpentina, věž, akvárium) – kuličky déle v záběru, méně chaosu.
function addFlow(seq, rng, share = 0.5) {
  const out = [];
  let last = null;
  seq.forEach((s, i) => {
    out.push(s);
    const key = typeof s === 'string' ? s : s.type;
    const next = seq[i + 1];
    if (key === 'queue' || next === 'queue' || FLOW.includes(key) || !next) return;
    if (rng.chance(share)) {
      let f;
      do { f = rng.pick(FLOW); } while (f === last && FLOW.length > 1);
      out.push(f); last = f;
    }
  });
  return out;
}

return { ALL, LEN_INFO, mapSequence, WORLD_MAPS, mapById, MAPS, resolveSequence, addFlow };
})();

__m['map-data'] = (function () {
// VYGENEROVÁNO skriptem build.py ze složky maps/ – neupravuj ručně.
const MAP_DATA = [{"id": "vol-ukazka", "name": "Pinballová ukázka", "desc": "Ukázková trať ze stavebnice: výhybka, písek, led, propadlo s tubou, plinko, bahno, výtah a dělo.", "theme": "", "slot": "", "v": 2, "start": {"x": 600, "y": 0, "w": 520, "sl": 0.08, "fl": false}, "finish": {"x": 300, "y": 1500, "w": 340}, "items": [{"id": "dh98slv5", "type": "rail", "p0": {"x": 604, "y": 9}, "p1": {"x": 1100, "y": 49}, "c": {"x": 852, "y": 29}, "surf": "grass", "t": 18, "wav": 0, "wn": 3}, {"id": "d10e6ed0", "type": "funnel", "x": 1250, "y": 170, "rot": 0, "fl": false, "w": 340, "h": 110, "gap": 56, "surf": "wood"}, {"id": "d0wf7wgw", "type": "switch", "x": 1250, "y": 225, "rot": 0, "fl": false, "len": 100, "ang": 32, "mode": 0, "per": 3}, {"id": "d02voqes", "type": "rail", "p0": {"x": 1225, "y": 360}, "p1": {"x": 720, "y": 470}, "c": {"x": 972.5, "y": 415}, "surf": "ice", "t": 18, "wav": 0, "wn": 3}, {"id": "dfwee04e", "type": "rail", "p0": {"x": 1285, "y": 360}, "p1": {"x": 1800, "y": 400}, "c": {"x": 1542.5, "y": 380}, "surf": "sand", "t": 18, "wav": 0, "wn": 3}, {"id": "d2lbf7mx", "type": "gate", "x": 1450, "y": 364, "rot": 4, "fl": false, "h": 56, "per": 3, "open": 0.55}, {"id": "d6kukj3u", "type": "rail", "p0": {"x": 640, "y": 400}, "p1": {"x": 640, "y": 600}, "c": {"x": 640, "y": 500}, "surf": "wall", "t": 16, "wav": 0, "wn": 3}, {"id": "d71k59ss", "type": "rail", "p0": {"x": 650, "y": 575}, "p1": {"x": 900, "y": 610}, "c": {"x": 775, "y": 592.5}, "surf": "grass", "t": 18, "wav": 0, "wn": 3}, {"id": "dmdea2o4", "type": "trapdoor", "x": 900, "y": 610, "rot": 8, "fl": false, "w": 110, "per": 4, "open": 0.4, "mode": 0}, {"id": "dqhuhbtn", "type": "rail", "p0": {"x": 1009, "y": 625}, "p1": {"x": 1300, "y": 665}, "c": {"x": 1154.5, "y": 645}, "surf": "wood", "t": 18, "wav": 0, "wn": 3}, {"id": "d4ny9tga", "type": "funnel", "x": 955, "y": 700, "rot": 0, "fl": false, "w": 180, "h": 60, "gap": 56, "surf": "stone"}, {"id": "d2zajj0x", "type": "tube", "spd": 650, "pts": [{"x": 955, "y": 725}, {"x": 1060, "y": 830}, {"x": 1220, "y": 930}, {"x": 1380, "y": 1010}, {"x": 1470, "y": 1040}]}, {"id": "diz0ov4v", "type": "plinko", "x": 1900, "y": 520, "rot": 0, "fl": false, "cols": 5, "rows": 5, "sp": 72, "walls": 1}, {"id": "d1w2y8jj", "type": "funnel", "x": 1900, "y": 900, "rot": 0, "fl": false, "w": 420, "h": 100, "gap": 60, "surf": "wood"}, {"id": "d56jqrvf", "type": "rail", "p0": {"x": 1960, "y": 945}, "p1": {"x": 1700, "y": 980}, "c": {"x": 1830, "y": 962.5}, "surf": "mud", "t": 18, "wav": 0, "wn": 3}, {"id": "d8ub8jv9", "type": "bumper", "x": 1400, "y": 760, "rot": 0, "fl": false, "r": 30}, {"id": "dneh0bnw", "type": "bumper", "x": 1570, "y": 880, "rot": 0, "fl": false, "r": 26}, {"id": "drlb5e4e", "type": "rail", "p0": {"x": 2150, "y": 1100}, "p1": {"x": 877, "y": 1209}, "c": {"x": 1513.5, "y": 1154.5}, "surf": "grass", "t": 18, "wav": 0, "wn": 3}, {"id": "dbt94em9", "type": "spinner", "x": 1300, "y": 1080, "rot": 0, "fl": false, "r": 70, "arms": 4, "spd": 90}, {"id": "dr200all", "type": "hammer", "x": 1000, "y": 950, "rot": 0, "fl": false, "len": 200, "amp": 45, "per": 2.6}, {"id": "dfgjnxe6", "type": "lift", "x": 800, "y": 1200, "rot": 0, "fl": true, "H": 418, "W": 130, "spd": 160, "gap": 140}, {"id": "d23tqb4j", "type": "rail", "p0": {"x": 721, "y": 791}, "p1": {"x": 600, "y": 830}, "c": {"x": 660.5, "y": 810.5}, "surf": "boost", "t": 18, "wav": 0, "wn": 3}, {"id": "dp41z1cn", "type": "cannon", "x": 565, "y": 800, "rot": 0, "fl": false, "tx": 300, "ty": 1440, "arc": 150, "rate": 0.5}, {"id": "dwallR", "type": "rail", "p0": {"x": 2165, "y": 1020}, "p1": {"x": 2165, "y": 1105}, "c": {"x": 2165, "y": 1062}, "surf": "wall", "t": 16, "wav": 0, "wn": 3}]}];
const START_DATA = null;

return { MAP_DATA, START_DATA };
})();

__m['pieces'] = (function () {
// Dílkové mapy: trať složená ze startu a dílů, které na sebe přesně navazují (konec jednoho = začátek dalšího).
// Díl vznikne ze šablony a pak jde upravit do detailu: body kolejí, povrch, tloušťka, stropy, překážky a jejich parametry.
// Souřadnice dílu jsou místní – bod (0, 0) je začátek (osa kolejnice, kde díl navazuje na předchozí).
const { MAP_DATA, START_DATA } = __m['map-data'];
const KEY = 'marble-cup-pieces';
const START_KEY = 'marble-cup-start';
const OFF = 29; // střed kuličky nad osou kolejnice

// ---------------------------------------------------------------- povrchy a prvky
const SURF = {
  ramp: 'Kámen', grass: 'Tráva', ice: 'Led', sand: 'Písek', wood: 'Dřevo', wall: 'Strop / zeď',
};
// překážky – parametry: [klíč, popis, min, max, krok, výchozí]
const OBST = {
  hammer: { name: 'Kladivo', icon: '⚒', rail: true, p: [['len', 'délka ramene', 40, 200, 5, 85], ['amp', 'rozkmit', 0.3, 1.5, 0.05, 1.2], ['spd', 'rychlost', 0.3, 2, 0.05, 0.9]] },
  wheel: { name: 'Mlýnek', icon: '⚙', rail: true, p: [['r', 'poloměr', 30, 120, 2, 56], ['spd', 'rychlost', 0.3, 4, 0.1, 1.8]] },
  gate: { name: 'Závora', icon: '⛔', rail: true, p: [['h', 'výška', 50, 200, 5, 100], ['per', 'perioda (s)', 2, 12, 0.5, 5], ['shut', 'zavřeno (s)', 0.3, 3, 0.1, 0.8]] },
  flaps: { name: 'Lítačky', icon: '🚪', rail: true, p: [['n', 'počet', 1, 5, 1, 2], ['len', 'délka', 30, 80, 2, 50], ['gap', 'rozestup', 40, 160, 5, 80]] },
  blocks: { name: 'Vyskakovací kameny', icon: '▣', rail: true, p: [['n', 'počet', 1, 6, 1, 3], ['gap', 'rozestup', 50, 200, 5, 100], ['up', 'výška', 10, 40, 1, 24], ['per', 'perioda (s)', 1.5, 6, 0.1, 2.8]] },
  current: { name: 'Proud', icon: '≋', rail: true, p: [['len', 'délka', 100, 1500, 10, 460], ['pow', 'síla', 0.3, 2, 0.05, 1]] },
  bumper: { name: 'Odrážeč', icon: '⬤', p: [['r', 'poloměr', 10, 50, 1, 22], ['bounce', 'odraz', 0.3, 1.2, 0.05, 0.9]] },
  peg: { name: 'Kolík', icon: '•', p: [['r', 'poloměr', 4, 20, 1, 8]] },
  spinner: { name: 'Vrtule', icon: '✢', p: [['r', 'poloměr', 40, 200, 5, 90], ['spd', 'rychlost', -4, 4, 0.1, 1.2], ['cross', 'křížová (0/1)', 0, 1, 1, 0]] },
  switch: { name: 'Výhybka (klapka)', icon: '⤵', p: [['len', 'délka', 60, 200, 2, 116], ['a0', 'úhel rovně', -0.5, 0.5, 0.01, 0.06], ['a1', 'úhel dolů', 0.4, 1.6, 0.01, 1.15], ['d', 'směr (−1/1)', -1, 1, 2, 1]] },
  door: { name: 'Dveře', icon: '🚪', rail: true, p: [['h', 'výška', 50, 180, 5, 90], ['per', 'perioda (s)', 2, 12, 0.5, 4], ['open', 'otevřeno (s)', 0.5, 6, 0.1, 1.6]] },
  sema: { name: 'Semafor', icon: '🚦', rail: true, p: [['per', 'perioda (s)', 3, 14, 0.5, 6], ['green', 'zelená (s)', 1, 8, 0.1, 2.6]] },
  block: { name: 'Bedna', icon: '📦', rail: true, p: [['w', 'šířka', 30, 220, 5, 56], ['h', 'výška', 6, 36, 1, 14]] },
  text: { name: 'Popisek', icon: '🏷', p: [] },
  // stroje dílů (vznikají ze šablon výtah / tuba / katapult, v nabídce prvků nejsou)
  lift: { name: 'Výtah', icon: '🛗', hidden: true, p: [['W', 'šířka kabiny', 100, 300, 5, 150], ['H', 'výška', 100, 2500, 10, 500], ['spd', 'rychlost', 60, 500, 5, 170], ['gap', 'rozestup polic', 90, 300, 5, 130], ['d', 'směr', -1, 1, 2, 1]] },
  tube: { name: 'Tuba', icon: '◎', hidden: true, p: [['spd', 'rychlost', 2, 9, 0.1, 5]] },
  launch: { name: 'Katapult', icon: '⤴', hidden: true, p: [['tx', 'dálka', -3000, 3000, 1, 600], ['ty', 'výška', -1500, 400, 1, -260], ['apex', 'oblouk', 100, 400, 5, 150], ['d', 'směr', -1, 1, 2, 1]] },
  path: { name: 'Osa trasy', icon: '·', hidden: true, p: [] },
};
const PTS_EL = { tube: 1, path: 1 }; // prvky s body (osa = střed kuličky)

// ---------------------------------------------------------------- šablony dílů
// gen(p) → { els, exit: [x, y] } pro jízdu doprava; zrcadlí se podle směru
const R = (pts, k = 'ramp', extra = {}) => ({ t: 'rail', pts: pts.map(([x, y]) => [Math.round(x), Math.round(y)]), k, th: k === 'wall' ? 14 : 18, ...extra });
const arc = (cx, cy, ra, a0, a1) => {
  const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.16));
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * ra, cy + Math.sin(a) * ra]; });
};
const waveRail = (len, sl, bumps, amp = 9) => {
  const pts = [];
  for (let x = 0; x < len; x += 20) {
    let y = x * sl;
    for (let i = 0; i < bumps; i++) { const bx = (len * (i + 1)) / (bumps + 1), u = (x - bx) / 90; if (Math.abs(u) < 1) y -= amp * (1 + Math.cos(u * Math.PI)) / 2; }
    pts.push([x, y]);
  }
  pts.push([len, len * sl]);
  return pts;
};

const G = 0.001 * (1000 / 180) ** 2; // gravitace za krok fyziky (px/krok²)
const clampP = (tpl, k, v) => { const q = TEMPLATES[tpl].p.find((a) => a[0] === k); return q ? Math.min(q[3], Math.max(q[2], Math.round(v / q[4]) * q[4])) : v; };
const lenSl = (tpl) => (p, ex, ey) => { const len = clampP(tpl, 'len', Math.max(1, ex)); return { ...p, len, sl: clampP(tpl, 'sl', ey / len) }; };

const TEMPLATES = {
  straight: {
    name: 'Rovinka', icon: '━', grp: 'track', desc: 'Skoro rovná kolej. Táhni za konec – změníš délku i sklon.',
    p: [['len', 'délka', 150, 5000, 10, 700], ['sl', 'sklon', -0.05, 0.3, 0.005, 0.03], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => ({ els: [R([[0, 0], [p.len, p.len * p.sl]], p.k)], exit: [p.len, p.len * p.sl] }),
    drag: lenSl('straight'),
  },
  waves: {
    name: 'Vlnky', icon: '∿', grp: 'track', desc: 'Kolej s hrboly – kuličky poskakují nahoru a dolů.',
    p: [['len', 'délka', 300, 5000, 10, 1000], ['sl', 'sklon', 0.02, 0.3, 0.005, 0.07], ['n', 'počet vln', 1, 14, 1, 4], ['amp', 'výška vln', 5, 90, 1, 28], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const pts = [];
      for (let x = 0; x < p.len; x += 14) pts.push([x, x * p.sl - p.amp * Math.sin((Math.PI * p.n * x) / p.len) ** 2]);
      pts.push([p.len, p.len * p.sl]);
      return { els: [R(pts, p.k)], exit: [p.len, p.len * p.sl] };
    },
    drag: lenSl('waves'),
  },
  slope: {
    name: 'Svah', icon: '╲', grp: 'track', desc: 'Kolej z kopce. Povrch, sklon, strop i vlnky jdou nastavit.',
    drag: lenSl('slope'),
    p: [['len', 'délka', 200, 4000, 20, 1000], ['sl', 'sklon', 0.02, 0.4, 0.005, 0.12], ['k', 'povrch', 'surf', null, null, 'grass'], ['ceil', 'strop (0 = bez)', 0, 220, 2, 0], ['bumps', 'vlnky', 0, 8, 1, 0]],
    gen: (p) => {
      const els = [R(p.bumps ? waveRail(p.len, p.sl, p.bumps) : [[0, 0], [p.len, p.len * p.sl]], p.k)];
      if (p.ceil) els.push(R([[40, 40 * p.sl - p.ceil], [p.len - 20, (p.len - 20) * p.sl - p.ceil]], 'wall'));
      return { els, exit: [p.len, p.len * p.sl] };
    },
  },
  turn: {
    name: 'Otočka', icon: '↩', grp: 'track', desc: 'Oblouk dolů a zpět opačným směrem (o patro níž).',
    drag: (p, ex, ey) => {
      const ra = p.rp + OFF + 14, cy = -OFF + p.rp, y1 = cy + ra, tail = clampP('turn', 'tail', 10 - ex);
      return { ...p, tail, sl: clampP('turn', 'sl', (ey - y1) / tail) };
    },
    p: [['rp', 'poloměr', 36, 140, 2, 56], ['tail', 'kolej za obloukem', 100, 2000, 20, 500], ['sl', 'sklon', 0.02, 0.3, 0.005, 0.06], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const ra = p.rp + OFF + 14, cx = 10, cy = -OFF + p.rp;
      const a = arc(cx, cy, ra, -0.8, Math.PI / 2);
      const y1 = cy + ra, x2 = cx - p.tail;
      const tip = a[0];
      return {
        els: [
          R(a.concat([[x2, y1 + p.tail * p.sl]]), p.k),
          R([[tip[0], tip[1]], [tip[0] + 10, tip[1] - 150]], 'wall'),
        ],
        exit: [x2, y1 + p.tail * p.sl], turn: true,
      };
    },
  },
  steps: {
    name: 'Schody', icon: '⌇', grp: 'track', desc: 'Kolej ze schodků – střídá prudší a mírnější kousky.',
    drag: lenSl('steps'),
    p: [['len', 'délka', 300, 3000, 20, 1000], ['sl', 'sklon', 0.03, 0.3, 0.005, 0.08], ['n', 'schodů', 3, 30, 1, 10], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const pts = [[0, 0]], tot = p.len * p.sl, w = [];
      for (let i = 0; i < p.n; i++) w.push(i % 2 ? 0.35 : 1.65);
      const ws = w.reduce((a, q) => a + q, 0);
      let y = 0;
      for (let i = 0; i < p.n; i++) { y += (tot * w[i]) / ws; pts.push([(p.len * (i + 1)) / p.n, y]); }
      return { els: [R(pts, p.k)], exit: [p.len, tot] };
    },
  },
  jump: {
    name: 'Skok', icon: '⤼', grp: 'track', desc: 'Můstek a mezera. Kdo nedoskočí, spadne do písku pod ní a jede pomaleji.',
    drag: (p, ex) => ({ ...p, land: clampP('jump', 'land', ex - p.len - p.gap - 260) }),
    p: [['len', 'rozjezd', 300, 2000, 20, 800], ['gap', 'mezera', 40, 260, 2, 90], ['lift', 'můstek', 0, 30, 1, 9], ['drop', 'doskok níž o', 0, 80, 1, 16], ['land', 'doskok – délka', 200, 2000, 20, 700], ['sl', 'sklon', 0.02, 0.2, 0.005, 0.05], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const yA = p.len * p.sl, x1 = p.len + p.gap, y1 = yA + p.drop, x2 = x1 + p.land, y2 = y1 + p.land * p.sl;
      const lo = (x) => yA + 135 + (x - (p.len - 160)) * 0.09;
      const xe = x2 + 260;
      return {
        els: [
          R([[0, 0], [p.len - 70, (p.len - 70) * p.sl], [p.len, yA - p.lift]], p.k, { lane: 'a' }),
          R([[x1, y1], [x2, y2]], p.k, { lane: 'a' }),
          R([[p.len - 160, lo(p.len - 160)], [xe, lo(xe)]], 'sand', { lane: 'b' }),
          R([[x1 + 140, lo(x1 + 140) - 112], [x2 - 40, lo(x2 - 40) - 112]], 'wall'),
          { t: 'text', x: p.len + p.gap / 2, y: yA - 140, text: '⤴ SKOK', color: '#ffd166' },
        ],
        exit: [xe, lo(xe)],
      };
    },
  },
  lanes: {
    name: 'Rozdvojení', icon: '⑂', grp: 'track', desc: 'Výhybka pošle kuličku nahoru na rychlý led, nebo dolů do pomalejšího písku. Na konci se dráhy spojí.',
    drag: (p, ex) => ({ ...p, len: clampP('lanes', 'len', ex) }),
    p: [['len', 'délka', 1500, 6000, 50, 3000], ['up', 'sklon ledu', 0.015, 0.08, 0.001, 0.028], ['lo', 'sklon písku', 0.05, 0.16, 0.001, 0.099], ['gap', 'mezera mezi drahami', 110, 220, 2, 135], ['ku', 'horní povrch', 'surf', null, null, 'ice'], ['kl', 'dolní povrch', 'surf', null, null, 'sand']],
    gen: (p) => {
      const uJ = 500, yJ = uJ * 0.08, CEIL = 112, uS = uJ + 130, uM = p.len - 600;
      const upY = (u) => yJ + 8 + (u - uS) * p.up, loY = (u) => yJ + p.gap + (u - (uJ - 40)) * p.lo;
      const cY = (u) => loY(uM + 160) + (u - (uM + 160)) * 0.06, uE = p.len;
      return {
        els: [
          R([[0, 0], [uJ, yJ]], 'ramp'),
          { t: 'switch', x: uJ + 6, y: yJ + 2, len: 116, a0: 0.06, a1: 1.15, d: 1 },
          R([[uS, upY(uS)], [uM, upY(uM)]], p.ku, { lane: 'a' }),
          R([[uS + 40, upY(uS + 40) - CEIL], [uM - 20, upY(uM - 20) - CEIL]], 'wall'),
          R([[uJ - 40, loY(uJ - 40)], [uM + 160, loY(uM + 160)], [uE, cY(uE)]], p.kl, { lane: 'b' }),
          R([[uS + 300, loY(uS + 300) - CEIL], [uM - 160, loY(uM - 160) - CEIL]], 'wall'),
          { t: 'text', x: uS + 450, y: upY(uS + 450) - CEIL - 26, text: '❄ RYCHLÁ DRÁHA', color: '#bff0ff' },
          { t: 'text', x: uS + 760, y: loY(uS + 760) + 46, text: '⏳ POMALEJŠÍ DRÁHA', color: '#ffd9a0' },
        ],
        exit: [uE, cY(uE)],
      };
    },
  },
  shaft: {
    name: 'Šachta s kolíky', icon: '⁘', grp: 'track', desc: 'Kulička spadne do šachty plné kolíků, trychtýř ji pošle na další kolej.',
    drag: (p, ex, ey) => ({ ...p, tail: clampP('shaft', 'tail', ex - p.w / 2), drop: clampP('shaft', 'drop', ey - 60 - (ex - p.w / 2) * 0.06) }),
    p: [['w', 'šířka', 240, 900, 10, 420], ['drop', 'hloubka', 300, 2000, 20, 700], ['rows', 'řad kolíků', 0, 14, 1, 4], ['tail', 'kolej pod šachtou', 200, 2000, 20, 600], ['k', 'povrch koleje', 'surf', null, null, 'grass']],
    gen: (p) => {
      const w = p.w, D = p.drop, mid = w / 2, els = [];
      els.push(R([[-70, 50], [-70, D - 160]], 'wall'));
      els.push(R([[w + 60, -220], [w + 60, D - 160]], 'wall'));
      els.push(R([[-70, D - 160], [mid - 52, D - 40]], 'ramp'));
      els.push(R([[w + 60, D - 160], [mid + 52, D - 40]], 'ramp'));
      const sp = 82;
      for (let r = 0; r < p.rows; r++) {
        const y = 160 + ((D - 380) * (r + 0.5)) / Math.max(1, p.rows);
        for (let x = (r % 2 ? sp / 2 : 0) - 20; x <= w + 20; x += sp) els.push({ t: 'peg', x: Math.round(x), y: Math.round(y), r: 8 });
      }
      const y0 = D + 60;
      els.push(R([[mid - 60, y0], [mid + p.tail, y0 + p.tail * 0.06]], p.k));
      return { els, exit: [mid + p.tail, y0 + p.tail * 0.06] };
    },
  },
  free: {
    name: 'Prázdný díl', icon: '✏', grp: 'track', desc: 'Jedna krátká kolej – zbytek si nakresli sám.',
    drag: lenSl('free'),
    p: [['len', 'délka', 100, 3000, 20, 600], ['sl', 'sklon', 0, 0.5, 0.005, 0.06], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => ({ els: [R([[0, 0], [p.len, p.len * p.sl]], p.k)], exit: [p.len, p.len * p.sl] }),
  },
  lift: {
    name: 'Výtah', icon: '🛗', grp: 'lift', desc: 'Páternoster: police jezdí pořád dokola, naberou kuličky ze dna šachty, vyvezou je nahoru a vyklopí na další kolej.',
    p: [['H', 'výška zdvihu', 100, 2500, 10, 520], ['W', 'šířka polic', 90, 260, 5, 130], ['spd', 'rychlost', 60, 400, 5, 150], ['gap', 'rozestup polic', 90, 300, 5, 130],
      ['lin', 'kolej před výtahem', 120, 2000, 10, 320], ['lout', 'kolej za výtahem', 200, 4000, 10, 600], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const yE = p.lin * 0.04, xc = p.lin + 6 + p.W / 2;
      const yTopR = yE - 6 + p.W * 0.08 - p.H, x0 = xc + p.W / 2 + 4, y0 = yTopR + 13;
      const xe = xc + p.W / 2 + p.lout, ye = y0 + (xe - x0) * 0.05;
      return {
        els: [
          R([[0, 0], [p.lin, yE]], p.k),
          { t: 'lift', x: Math.round(xc), y: Math.round(yE), W: p.W, H: p.H, spd: p.spd, gap: p.gap, d: 1 },
          { t: 'path', pts: [[Math.round(xc), Math.round(yE - OFF)], [Math.round(xc), Math.round(yE - OFF - p.H)]] },
          R([[x0, y0], [xe, ye]], p.k),
        ],
        exit: [Math.round(xe), Math.round(ye)],
      };
    },
    drag: (p, ex, ey) => {
      const yE = p.lin * 0.04, xc = p.lin + 6 + p.W / 2, lout = clampP('lift', 'lout', ex - xc - p.W / 2);
      const H = clampP('lift', 'H', yE - 6 + p.W * 0.08 + 13 + lout * 0.05 - ey);
      return { ...p, lout, H };
    },
  },
  tube: {
    name: 'Tuba', icon: '◎', grp: 'lift', desc: 'Skleněná trubka se sáním – kuličky vystřelí nahoru a vypadnou na další kolej.',
    p: [['H', 'výška', 80, 2500, 10, 460], ['dx', 'dopředu nahoře', 0, 2500, 10, 220], ['spd', 'rychlost', 2, 9, 0.1, 5],
      ['lin', 'kolej před tubou', 100, 2000, 10, 260], ['lout', 'kolej za tubou', 200, 4000, 10, 600], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const yE = p.lin * 0.03, rr = Math.min(110, Math.max(60, p.H / 3)), ya = yE - OFF, yT = ya - p.H;
      const pts = [[p.lin - 20, ya], [p.lin + 50, ya]];
      pts.push(...arc(p.lin + 50, ya - rr, rr, Math.PI / 2, 0).slice(1));
      pts.push(...arc(p.lin + 50 + 2 * rr, yT + rr, rr, Math.PI, Math.PI * 1.5));
      const xEnd = p.lin + 50 + 2 * rr + Math.max(40, p.dx);
      pts.push([xEnd, yT]);
      const x0 = xEnd - 50, y0 = yT + OFF + 6, xe = xEnd + p.lout, ye = y0 + (xe - x0) * 0.04;
      return {
        els: [
          R([[0, 0], [p.lin, yE]], p.k),
          { t: 'tube', pts: pts.map(([x, y]) => [Math.round(x), Math.round(y)]), spd: p.spd },
          R([[x0, y0], [xe, ye]], p.k),
        ],
        exit: [Math.round(xe), Math.round(ye)],
      };
    },
    drag: (p, ex, ey) => {
      const rr = Math.min(110, Math.max(60, p.H / 3)), xEnd = p.lin + 50 + 2 * rr + Math.max(40, p.dx);
      const lout = clampP('tube', 'lout', ex - xEnd), ya = p.lin * 0.03 - OFF;
      return { ...p, lout, H: clampP('tube', 'H', ya + OFF + 6 + (lout + 50) * 0.04 - ey) };
    },
  },
  launch: {
    name: 'Katapult', icon: '⤴', grp: 'lift', desc: 'Pružina na konci koleje vystřelí kuličku obloukem nahoru na kolej o kus dál.',
    p: [['up', 'výš o', 0, 550, 10, 240], ['far', 'dálka skoku', 250, 1400, 10, 620], ['apex', 'oblouk nad cílem', 100, 320, 5, 150],
      ['lin', 'kolej před pružinou', 150, 2000, 10, 420], ['lout', 'kolej po dopadu', 300, 4000, 10, 700], ['k', 'povrch', 'surf', null, null, 'grass']],
    gen: (p) => {
      const yE = p.lin * 0.05, cx = p.lin + 40, cy = yE - OFF;
      const Tx = cx + p.far, Ty = cy - p.up;
      // přibližná dráha (bez odporu) – kvůli kreslení a začátku dopadové koleje
      const vy = Math.sqrt(2 * G * (p.up + p.apex)), tu = vy / G, td = Math.sqrt((2 * p.apex) / G), vx = p.far / (tu + td);
      const arcPts = [];
      for (let i = 0; i <= 16; i++) { const t = ((tu + td) * i) / 16; arcPts.push([Math.round(cx + vx * t), Math.round(cy - vy * t + 0.5 * G * t * t)]); }
      const xL = Tx - Math.min(220, 0.5 * vx * td), yAt = (x) => Ty + OFF + (x - Tx) * 0.04, xe = Tx + p.lout;
      return {
        els: [
          R([[0, 0], [p.lin + 70, yE + 70 * 0.05]], p.k),
          R([[p.lin + 150, yE + 8], [p.lin + 150, yE - 45]], 'wall'),
          { t: 'launch', x: Math.round(cx), y: Math.round(cy), tx: Math.round(p.far), ty: Math.round(-p.up), apex: p.apex, d: 1 },
          { t: 'path', pts: arcPts },
          R([[xL, yAt(xL)], [xe, yAt(xe)]], p.k),
        ],
        exit: [Math.round(xe), Math.round(yAt(xe))],
      };
    },
    drag: (p, ex, ey) => {
      const cy = p.lin * 0.05 - OFF, cx = p.lin + 40, lout = clampP('launch', 'lout', ex - cx - p.far);
      return { ...p, lout, up: clampP('launch', 'up', cy + OFF + lout * 0.04 - ey) };
    },
  },
};

function tplDefaults(tpl) {
  const o = {};
  for (const [k, , , , , def] of TEMPLATES[tpl].p) o[k] = def;
  return o;
}

// vytvoří díl ze šablony (dir = směr jízdy na začátku dílu)
function makePiece(tpl, params = null, dir = 1) {
  const T = TEMPLATES[tpl];
  const p = { ...tplDefaults(tpl), ...(params || {}) };
  const g = T.gen(p);
  const piece = { tpl, name: T.name, p, dir, els: g.els, exit: g.exit, dOut: g.turn ? -1 : 1 };
  if (dir < 0) mirrorPiece(piece);
  return piece;
}
function regenPiece(pc) {
  const np = makePiece(pc.tpl, pc.p, pc.dir);
  pc.els = np.els; pc.exit = np.exit; pc.dOut = np.dOut;
  return pc;
}
// zrcadlení dílu podle svislé osy (směr jízdy se otočí)
function mirrorPiece(pc) {
  for (const e of pc.els) {
    if (e.pts) e.pts = e.pts.map(([x, y]) => [-x, y]);
    if (e.x != null) e.x = -e.x;
    if (e.t === 'switch' || e.t === 'lift' || e.t === 'launch') e.d = -(e.d || 1);
    if (e.t === 'launch') e.tx = -e.tx;
  }
  pc.exit = [-pc.exit[0], pc.exit[1]];
  pc.dOut = -pc.dOut;
  return pc;
}

// ---------------------------------------------------------------- start (jeden pro všechny mapy)
const START_P = [
  ['w', 'délka roštu', 300, 5000, 10, 790], ['slope', 'sklon roštu', 0.04, 0.3, 0.005, 0.12], ['gap', 'mezera mezi řadami', 90, 300, 5, 150],
  ['ex', 'napojení – x od konce', -600, 600, 5, -60], ['ey', 'napojení – y pod koncem', 40, 600, 5, 120],
];
const DEFAULT_START = Object.fromEntries(START_P.map(([k, , , , , d]) => [k, d]));
const num = (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
function sanitizeStart(s) {
  const o = {};
  for (const [k, , mn, mx, , d] of START_P) o[k] = num(s?.[k], mn, mx, d);
  return o;
}
function loadStart() {
  try { const s = JSON.parse(localStorage.getItem(START_KEY)); if (s) return sanitizeStart(s); } catch { /* nic */ }
  return sanitizeStart(START_DATA || DEFAULT_START);
}
function saveStart(s) { localStorage.setItem(START_KEY, JSON.stringify(sanitizeStart(s))); }

// ---------------------------------------------------------------- validace a ukládání
const P = (v) => num(v, -1e5, 1e5, 0);
function sanitizeEl(e) {
  if (!e || typeof e !== 'object') return null;
  if (e.t === 'rail') {
    const pts = Array.isArray(e.pts) ? e.pts.slice(0, 600).map((q) => [P(q?.[0]), P(q?.[1])]) : [];
    if (pts.length < 2) return null;
    const o = { t: 'rail', pts, k: SURF[e.k] ? e.k : 'ramp', th: num(e.th, 6, 60, 18) };
    if (e.lane === 'a' || e.lane === 'b') o.lane = e.lane;
    return o;
  }
  if (PTS_EL[e.t]) {
    const pts = Array.isArray(e.pts) ? e.pts.slice(0, 600).map((q) => [P(q?.[0]), P(q?.[1])]) : [];
    if (pts.length < 2) return null;
    const o = { t: e.t, pts };
    for (const [k, , mn, mx, , d] of OBST[e.t].p) o[k] = num(e[k], mn, mx, d);
    return o;
  }
  if (e.t === 'text') return { t: 'text', x: P(e.x), y: P(e.y), text: String(e.text || '').slice(0, 60), color: /^#[0-9a-f]{3,8}$/i.test(e.color) ? e.color : '#ffd166' };
  const O = OBST[e.t];
  if (!O) return null;
  const o = { t: e.t, x: P(e.x), y: P(e.y) };
  for (const [k, , mn, mx, , d] of O.p) o[k] = num(e[k], mn, mx, d);
  if (o.d != null && (e.t === 'switch' || e.t === 'lift' || e.t === 'launch')) o.d = o.d < 0 ? -1 : 1;
  return o;
}
function sanitizePiece(pc) {
  if (!pc || typeof pc !== 'object' || !TEMPLATES[pc.tpl]) return null;
  const p = { ...tplDefaults(pc.tpl) };
  for (const [k, , mn, mx, , d] of TEMPLATES[pc.tpl].p) p[k] = mn === 'surf' ? (SURF[pc.p?.[k]] ? pc.p[k] : d) : num(pc.p?.[k], mn, mx, d);
  const els = Array.isArray(pc.els) ? pc.els.slice(0, 800).map(sanitizeEl).filter(Boolean) : [];
  const exit = Array.isArray(pc.exit) ? [P(pc.exit[0]), P(pc.exit[1])] : [0, 0];
  return { tpl: pc.tpl, name: String(pc.name || TEMPLATES[pc.tpl].name).slice(0, 40), p, dir: pc.dir < 0 ? -1 : 1, dOut: pc.dOut < 0 ? -1 : 1, els, exit };
}
function sanitizePieceMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.pieces)) return null;
  return {
    id: typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id) ? m.id : newPieceMapId(),
    pieces: true,
    name: String(m.name || 'Moje trať').slice(0, 40),
    desc: String(m.desc || '').slice(0, 200),
    theme: typeof m.theme === 'string' ? m.theme.slice(0, 20) : '',
    slot: typeof m.slot === 'string' ? m.slot.slice(0, 40) : '',
    over: num(m.over, 0, 1, 0.6),
    list: m.pieces.slice(0, 80).map(sanitizePiece).filter(Boolean),
  };
}
// uložený tvar: { id, name, desc, theme, slot, over, pieces: [...] } – v paměti má mapa pole `list`
function packMap(m) { return { id: m.id, name: m.name, desc: m.desc, theme: m.theme, slot: m.slot, over: m.over, pieces: m.list }; }
const newPieceMapId = () => 'dil-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

function loadPieceMaps() {
  let mine = [];
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) mine = l.map(sanitizePieceMap).filter(Boolean); } catch { /* nic */ }
  // mapy přibalené ve hře (složka maps/) – vlastní kopie v prohlížeči má přednost
  const built = (MAP_DATA || []).map(sanitizePieceMap).filter((m) => m && !mine.some((q) => q.id === m.id)).map((m) => ({ ...m, builtIn: true }));
  return mine.concat(built);
}
function savePieceMap(m) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  const i = l.findIndex((q) => q.id === m.id);
  if (i >= 0) l[i] = packMap(m); else l.push(packMap(m));
  localStorage.setItem(KEY, JSON.stringify(l));
}
function deletePieceMap(id) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  localStorage.setItem(KEY, JSON.stringify(l.filter((q) => q.id !== id)));
}
// mapa pro konkrétní trať světa (editor: „Použít místo trati světa")
function pieceMapForSlot(slot) { return loadPieceMaps().find((m) => m.slot === slot) || null; }

// sekvence pro buildTrack: díly nesou start, aby trať nezávisela na tom, kde se staví
function pieceSequence(m, start = null) {
  const st = sanitizeStart(start || loadStart());
  return m.list.map((pc, i) => ({ type: 'piece', name: pc.name, els: pc.els, exit: pc.exit, dOut: pc.dOut, start: i === 0 ? st : undefined, over: m.over }));
}

return { OFF, SURF, OBST, TEMPLATES, tplDefaults, makePiece, regenPiece, mirrorPiece, START_P, DEFAULT_START, sanitizeStart, loadStart, saveStart, sanitizePiece, sanitizePieceMap, packMap, newPieceMapId, loadPieceMaps, savePieceMap, deletePieceMap, pieceMapForSlot, pieceSequence };
})();

__m['free'] = (function () {
// Volná stavebnice tratí (pinballový styl). Trať = start + cíl + libovolně umístěné a natočené prvky:
// koleje (oblouk / vlnka / kreslená), zdi a stropy jen kde je uživatel chce, schody, trychtýře, bedny,
// odrážeče, kolíky, plinko, mlýnky, drtiče, kladiva, pálky, houpačky, výhybky, propadla, závory, čekárny,
// a doprava: tuba, looping, dělo, páternoster. Pořadí v závodě počítá „mapa vzdálenosti" k cíli po mřížce
// (gravitace: dolů levně, nahoru draze; tuby, děla a výtahy jsou zkratky v mapě).
const { Bodies, Body, Constraint } = Matter;
const { MAP_DATA } = __m['map-data'];
const STEP = 1 / 180, STEP_MS = 1000 / 180;
const R0 = 20; // poloměr kuličky
const D2R = Math.PI / 180;
const clampN = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };

// ---------------------------------------------------------------- katalog prvků
const SURFS = {
  grass: { n: 'Tráva', d: 'běžná kolej', col: '#62b62a' },
  stone: { n: 'Kámen', d: 'tvrdá, víc odráží', col: '#9aa0ad' },
  wood: { n: 'Dřevo', d: 'most z prken', col: '#b9773a' },
  ice: { n: 'Led', d: 'rychlá – klouže', col: '#bfe8fa' },
  sand: { n: 'Písek', d: 'pomalá', col: '#e8c27a' },
  mud: { n: 'Bahno', d: 'velmi pomalá', col: '#6b4423' },
  boost: { n: 'Zrychlovač', d: 'žene kuličky po šipkách', col: '#ffcf33' },
  wall: { n: 'Zeď', d: 'stěna / strop', col: '#5d6271' },
};
const REST = { grass: 0.2, stone: 0.3, wood: 0.32, ice: 0.12, sand: 0.05, mud: 0.02, boost: 0.2, wall: 0.3 };

// P: [klíč, popis, min, max, krok, jednotka]
const DEFS = {
  rail: { n: 'Kolej', i: '〰', g: 'track', tip: 'Rovná nebo prohnutá kolej. Táhni konce a prostřední úchyt.', P: [['wav', 'Vlnky – výška', 0, 40, 1], ['wn', 'Vlnky – počet', 1, 12, 1], ['t', 'Tloušťka', 12, 40, 1]] },
  wall: { n: 'Zeď / strop', i: '▮', g: 'track', tip: 'Zeď nebo strop – jen tam, kde nechceš, aby kuličky vyletěly.', P: [['t', 'Tloušťka', 12, 40, 1]] },
  stairs: { n: 'Schody', i: '▟', g: 'track', tip: 'Kuličky skáčou ze schodu na schod.', P: [['n', 'Počet schodů', 2, 12, 1], ['sw', 'Šířka schodu', 40, 140, 5], ['sh', 'Výška schodu', 14, 60, 2]] },
  funnel: { n: 'Trychtýř', i: '⏬', g: 'track', tip: 'Posbírá kuličky a pustí je úzkým hrdlem.', P: [['w', 'Šířka nahoře', 140, 700, 10], ['h', 'Výška', 60, 400, 10], ['gap', 'Hrdlo', 46, 140, 2]] },
  crate: { n: 'Bedna', i: '📦', g: 'track', tip: 'Dřevěná bedna – překážka, přes kterou se dá přeskočit.', P: [['w', 'Šířka', 24, 200, 2], ['h', 'Výška', 14, 160, 2]] },

  bumper: { n: 'Odrážeč', i: '🔴', g: 'pin', tip: 'Pinballový odrážeč – kuličku odpálí pryč.', P: [['r', 'Velikost', 14, 60, 1]] },
  peg: { n: 'Kolík', i: '•', g: 'pin', tip: 'Malý kolík, o který se kuličky odrazí.', P: [['r', 'Velikost', 5, 24, 1]] },
  plinko: { n: 'Plinko', i: '⁘', g: 'pin', tip: 'Deska s kolíky – kulička náhodně padá doleva nebo doprava.', P: [['cols', 'Sloupce', 2, 12, 1], ['rows', 'Řady', 2, 14, 1], ['sp', 'Rozestup', 62, 110, 2], ['walls', 'Boční stěny', 0, 1, 1]] },
  spinner: { n: 'Mlýnek', i: '✢', g: 'pin', tip: 'Otáčivý mlýnek s lopatkami.', P: [['r', 'Poloměr', 40, 180, 5], ['arms', 'Lopatky', 2, 6, 1], ['spd', 'Rychlost (°/s)', -360, 360, 10]] },
  grinder: { n: 'Drtič', i: '⚙', g: 'pin', tip: 'Dvě ozubená kola – kuličky se protlačí mezerou.', P: [['r', 'Velikost kol', 36, 110, 2], ['gap', 'Mezera', 44, 90, 1], ['spd', 'Rychlost (°/s)', 20, 240, 5]] },
  hammer: { n: 'Kladivo', i: '🔨', g: 'pin', tip: 'Houpající se kladivo – načasuj průjezd.', P: [['len', 'Délka', 60, 260, 5], ['amp', 'Rozkmit (°)', 10, 80, 1], ['per', 'Perioda (s)', 1, 6, 0.1]] },
  flipper: { n: 'Pálka', i: '🏓', g: 'pin', tip: 'Automatická pinballová pálka – odpaluje kuličky.', P: [['len', 'Délka', 60, 160, 5], ['per', 'Perioda (s)', 0.6, 4, 0.1]] },
  seesaw: { n: 'Houpačka', i: '⚖', g: 'pin', tip: 'Prkno na čepu – nakloní se podle kuliček.', P: [['len', 'Délka', 120, 400, 10]] },

  switch: { n: 'Výhybka', i: '⑂', g: 'split', tip: 'Pošle kuličky doleva nebo doprava – střídavě, náhodně nebo podle času.', P: [['len', 'Délka', 60, 200, 5], ['ang', 'Úhel (°)', 15, 60, 1], ['mode', 'Režim', 0, 2, 1], ['per', 'Perioda (s)', 1, 8, 0.5]] },
  trapdoor: { n: 'Propadlo', i: '⬇', g: 'split', tip: 'Část podlahy, která se otevírá – pod ní dej tubu nebo jinou cestu.', P: [['w', 'Šířka', 50, 200, 5], ['per', 'Perioda (s)', 1, 10, 0.5], ['open', 'Otevřeno (podíl)', 0.1, 0.8, 0.05], ['mode', 'Náhodně', 0, 1, 1]] },
  gate: { n: 'Závora', i: '🚧', g: 'split', tip: 'Závora na koleji – chvíli zavřená, chvíli otevřená. Nikoho neskřípne.', P: [['h', 'Výška', 30, 120, 2], ['per', 'Perioda (s)', 1, 8, 0.5], ['open', 'Otevřeno (podíl)', 0.2, 0.9, 0.05]] },
  wait: { n: 'Čekárna', i: '⏳', g: 'split', tip: 'Plošina, která počká na více kuliček (nebo na čas) a pak je pustí.', P: [['w', 'Šířka', 120, 400, 10], ['n', 'Čeká na kuliček', 2, 10, 1], ['t', 'Nejdéle (s)', 1, 15, 0.5]] },

  tube: { n: 'Tuba', i: '🧪', g: 'move', tip: 'Skleněná tuba – nasaje kuličku u ústí a dopraví ji na konec. Body táhni, dvojklikem přidáš.', P: [['spd', 'Rychlost', 200, 1100, 20]] },
  loop: { n: 'Looping', i: '➰', g: 'move', tip: 'Smyčka – kulička projede kruh a pokračuje dál.', P: [['r', 'Poloměr', 60, 200, 5], ['spd', 'Rychlost', 300, 1100, 20]] },
  cannon: { n: 'Dělo', i: '💣', g: 'move', tip: 'Nabere kuličku a vystřelí ji na cíl (táhni terč).', P: [['arc', 'Výška oblouku', 30, 600, 10], ['rate', 'Kadence (s)', 0.2, 2, 0.05]] },
  lift: { n: 'Výtah', i: '🛗', g: 'move', tip: 'Páternoster – police jezdí pořád dokola a vyvezou kuličky nahoru.', P: [['H', 'Výška', 120, 1200, 10], ['W', 'Šířka', 100, 200, 5], ['spd', 'Rychlost', 60, 400, 10], ['gap', 'Rozestup polic', 90, 300, 10]] },
};
const GROUPS = [['track', 'Dráha'], ['pin', 'Pinball'], ['split', 'Rozcestí'], ['move', 'Doprava']];
const MODES = { switch: ['střídavě', 'náhodně', 'podle času'], trapdoor: ['podle času', 'náhodně'] };

let uid = 0;
const newId = () => 'i' + Date.now().toString(36).slice(-5) + (uid++).toString(36) + Math.floor(Math.random() * 1296).toString(36);

// výchozí prvek v bodě (x, y)
function newItem(type, x, y) {
  const b = { id: newId(), type, x: Math.round(x), y: Math.round(y), rot: 0, fl: false };
  switch (type) {
    case 'rail': return { id: b.id, type, p0: { x: x - 150, y: y - 15 }, p1: { x: x + 150, y: y + 15 }, c: { x, y }, surf: 'grass', t: 18, wav: 0, wn: 3 };
    case 'wall': return { id: b.id, type: 'rail', p0: { x, y: y - 120 }, p1: { x, y: y + 120 }, c: { x, y }, surf: 'wall', t: 16, wav: 0, wn: 3 };
    case 'stairs': return { ...b, n: 5, sw: 70, sh: 28 };
    case 'funnel': return { ...b, w: 340, h: 160, gap: 56, surf: 'wood' };
    case 'crate': return { ...b, w: 46, h: 20 };
    case 'bumper': return { ...b, r: 28 };
    case 'peg': return { ...b, r: 9 };
    case 'plinko': return { ...b, cols: 5, rows: 5, sp: 72, walls: 1 };
    case 'spinner': return { ...b, r: 80, arms: 4, spd: 90 };
    case 'grinder': return { ...b, r: 60, gap: 48, spd: 70 };
    case 'hammer': return { ...b, len: 150, amp: 45, per: 2.6 };
    case 'flipper': return { ...b, len: 100, per: 1.6 };
    case 'seesaw': return { ...b, len: 220 };
    case 'switch': return { ...b, len: 110, ang: 32, mode: 0, per: 3 };
    case 'trapdoor': return { ...b, w: 110, per: 4, open: 0.35, mode: 0 };
    case 'gate': return { ...b, h: 60, per: 3, open: 0.55 };
    case 'wait': return { ...b, w: 200, n: 3, t: 5 };
    case 'tube': return { id: b.id, type, spd: 600, pts: [{ x: x - 160, y: y - 60 }, { x: x - 40, y: y + 40 }, { x: x + 80, y: y - 20 }, { x: x + 170, y: y + 50 }] };
    case 'loop': return { ...b, r: 100, spd: 650 };
    case 'cannon': return { ...b, tx: x + 420, ty: y - 60, arc: 160, rate: 0.5 };
    case 'lift': return { ...b, H: 420, W: 130, spd: 160, gap: 140 };
  }
  return b;
}
const DEFAULT_START = { x: 700, y: 0, w: 520, sl: 0.1, fl: false };
const DEFAULT_FINISH = { x: 900, y: 900, w: 320 };

function blankFreeMap(name = 'Moje trať') {
  const items = [];
  const r1 = newItem('rail', 0, 0); r1.p0 = { x: 760, y: 60 }; r1.p1 = { x: 1240, y: 130 }; r1.c = { x: 1000, y: 95 };
  const r2 = newItem('rail', 0, 0); r2.p0 = { x: 1400, y: 300 }; r2.p1 = { x: 880, y: 400 }; r2.c = { x: 1140, y: 350 }; r2.surf = 'wood';
  const r3 = newItem('rail', 0, 0); r3.p0 = { x: 720, y: 560 }; r3.p1 = { x: 1200, y: 660 }; r3.c = { x: 960, y: 640 }; r3.wav = 14; r3.wn = 3;
  const w1 = newItem('wall', 1440, 210);
  const bp = newItem('bumper', 1000, 230);
  items.push(r1, w1, r2, bp, r3);
  return { id: newFreeMapId(), name, desc: '', theme: '', slot: '', v: 2, start: { ...DEFAULT_START, x: 720, y: 40 }, finish: { x: 1400, y: 860, w: 320 }, items };
}

// ---------------------------------------------------------------- uložení
const KEY = 'marble-cup-free';
const newFreeMapId = () => 'vol-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
const P2 = (p, d) => ({ x: clampN(p?.x, -50000, 50000, d.x), y: clampN(p?.y, -50000, 50000, d.y) });
function sanitizeItem(it) {
  if (!it || typeof it !== 'object' || !DEFS[it.type === 'rail' && it.surf === 'wall' ? 'wall' : it.type]) return null;
  const base = newItem(it.type, 0, 0);
  const o = { ...base, id: typeof it.id === 'string' ? it.id.slice(0, 24) : newId() };
  if (it.type === 'rail') {
    o.p0 = P2(it.p0, { x: -150, y: 0 }); o.p1 = P2(it.p1, { x: 150, y: 0 }); o.c = P2(it.c, { x: (o.p0.x + o.p1.x) / 2, y: (o.p0.y + o.p1.y) / 2 });
    o.surf = SURFS[it.surf] ? it.surf : 'grass';
    o.t = clampN(it.t, 10, 50, 18); o.wav = clampN(it.wav, 0, 60, 0); o.wn = clampN(it.wn, 1, 20, 3);
    if (Array.isArray(it.pts) && it.pts.length >= 2) o.pts = it.pts.slice(0, 400).map((p) => P2(p, { x: 0, y: 0 }));
    return o;
  }
  if (it.type === 'tube') {
    o.pts = Array.isArray(it.pts) && it.pts.length >= 2 ? it.pts.slice(0, 200).map((p) => P2(p, { x: 0, y: 0 })) : base.pts;
    o.spd = clampN(it.spd, 100, 1500, 600);
    return o;
  }
  o.x = clampN(it.x, -50000, 50000, 0); o.y = clampN(it.y, -50000, 50000, 0);
  o.rot = clampN(it.rot, -360, 360, 0); o.fl = !!it.fl;
  for (const [k, , a, b] of DEFS[it.type].P) o[k] = clampN(it[k], a, b, base[k]);
  if (it.type === 'funnel') o.surf = SURFS[it.surf] ? it.surf : 'wood';
  if (it.type === 'cannon') { o.tx = clampN(it.tx, -50000, 50000, o.x + 400); o.ty = clampN(it.ty, -50000, 50000, o.y); }
  return o;
}
function sanitizeFreeMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.items)) return null;
  const s = m.start || {}, f = m.finish || {};
  return {
    id: typeof m.id === 'string' && m.id ? m.id.slice(0, 40) : newFreeMapId(),
    name: String(m.name || 'Moje trať').slice(0, 40), desc: String(m.desc || '').slice(0, 200),
    theme: typeof m.theme === 'string' ? m.theme : '', slot: typeof m.slot === 'string' ? m.slot : '', v: 2,
    start: { x: clampN(s.x, -50000, 50000, 700), y: clampN(s.y, -50000, 50000, 0), w: clampN(s.w, 120, 2400, 520), sl: clampN(s.sl, -0.2, 0.6, 0.1), fl: !!s.fl },
    finish: { x: clampN(f.x, -50000, 50000, 900), y: clampN(f.y, -50000, 50000, 900), w: clampN(f.w, 120, 900, 320) },
    items: m.items.slice(0, 600).map(sanitizeItem).filter(Boolean),
  };
}
function loadFreeMaps() {
  let mine = [];
  try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) mine = l.map(sanitizeFreeMap).filter(Boolean); } catch { /* nic */ }
  const built = (MAP_DATA || []).filter((d) => Array.isArray(d.items)).map(sanitizeFreeMap).filter((m) => m && !mine.some((q) => q.id === m.id)).map((m) => ({ ...m, builtIn: true }));
  return mine.concat(built);
}
function saveFreeMap(m) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  const { builtIn, ...clean } = m; void builtIn;
  const i = l.findIndex((q) => q.id === m.id);
  if (i >= 0) l[i] = clean; else l.push(clean);
  localStorage.setItem(KEY, JSON.stringify(l));
}
function deleteFreeMap(id) {
  let l = [];
  try { l = JSON.parse(localStorage.getItem(KEY)) || []; } catch { l = []; }
  localStorage.setItem(KEY, JSON.stringify(l.filter((q) => q.id !== id)));
}
function freeMapForSlot(slot) { return loadFreeMaps().find((m) => m.slot === slot) || null; }
function freeSequence(m) { return [{ type: 'free', map: m }]; }

// ---------------------------------------------------------------- geometrie
// místní souřadnice prvku → svět (zrcadlení podle osy y prvku, pak otočení)
function tf(it) {
  const a = (it.rot || 0) * D2R, c = Math.cos(a), s = Math.sin(a), f = it.fl ? -1 : 1;
  return (lx, ly) => ({ x: it.x + f * lx * c - ly * s, y: it.y + f * lx * s + ly * c });
}
// úhel tělesa (úsečky) z místního úhlu
const tfAng = (it, a) => (it.fl ? -a : a) + (it.rot || 0) * D2R;
const toLocal = (it, x, y) => {
  const a = -(it.rot || 0) * D2R, c = Math.cos(a), s = Math.sin(a), dx = x - it.x, dy = y - it.y;
  const lx = dx * c - dy * s, ly = dx * s + dy * c;
  return { x: it.fl ? -lx : lx, y: ly };
};

// body osy kolejnice (horní plocha = osa − t/2 ve směru normály „nahoru")
function railPts(it) {
  let pts;
  if (it.pts) pts = it.pts.map((p) => ({ x: p.x, y: p.y }));
  else {
    const { p0, p1, c } = it;
    const L = Math.hypot(c.x - p0.x, c.y - p0.y) + Math.hypot(p1.x - c.x, p1.y - c.y);
    const n = Math.max(2, Math.ceil(L / 8));
    pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, d = u * u;
      pts.push({ x: a * p0.x + b * c.x + d * p1.x, y: a * p0.y + b * c.y + d * p1.y, u });
    }
    if (it.wav > 0) {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)];
        const dx = r.x - q.x, dy = r.y - q.y, l = Math.hypot(dx, dy) || 1;
        let nx = dy / l, ny = -dx / l; if (ny > 0) { nx = -nx; ny = -ny; }
        const w = it.wav * Math.sin(Math.PI * 2 * it.wn * p.u);
        out.push({ x: p.x + nx * w, y: p.y + ny * w });
      }
      pts = out;
    }
  }
  return pts;
}
function resample(pts, step) {
  const out = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    let s = step - acc;
    while (s <= l) { out.push({ x: a.x + (b.x - a.x) * s / l, y: a.y + (b.y - a.y) * s / l }); s += step; }
    acc = l - (s - step);
  }
  const last = pts[pts.length - 1], q = out[out.length - 1];
  if (Math.hypot(last.x - q.x, last.y - q.y) > step * 0.35) out.push(last); else out[out.length - 1] = last;
  return out;
}
function cumLen(pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); return c; }
function pathAt(P, s) {
  const { pts, cum } = P;
  let i = 1;
  while (i < pts.length - 1 && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], l = cum[i] - cum[i - 1] || 1, u = Math.max(0, Math.min(1, (s - cum[i - 1]) / l));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, tx: (b.x - a.x) / l, ty: (b.y - a.y) / l };
}
// dráha loopingu (osa = střed kuličky): nájezd, kruh nahoru a dokola, výjezd o kus dál
function loopPts(it) {
  const T = tf(it), r = it.r, run = 70, sh = 56, pts = [];
  pts.push(T(0, 0), T(run, 0));
  const N = 48;
  for (let k = 1; k <= N; k++) {
    const a = Math.PI / 2 - (k / N) * Math.PI * 2, u = k / N;
    pts.push(T(run + sh * u + Math.cos(a) * r, -r + Math.sin(a) * r));
  }
  pts.push(T(run * 2 + sh, 0));
  return pts;
}
function tubePts(it) { return it.type === 'loop' ? loopPts(it) : resample(smoothPts(it.pts), 10); }
// Catmull-Rom – kreslená tuba je plynulá
function smoothPts(P) {
  if (P.length < 3) return P;
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 12));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
// start: plošiny (dráhy) a místa kuliček
function startLayout(st, n) {
  const d = st.fl ? -1 : 1, sp = 46, gapY = 96;
  const cap = Math.max(1, Math.floor((st.w - 34) / sp));
  const nl = Math.max(1, Math.ceil(n / cap));
  const lanes = [], slots = [];
  for (let li = 0; li < nl; li++) {
    const xf = st.x - d * li * 26, yf = st.y - li * gapY;
    lanes.push({ xf, yf, xb: xf - d * st.w, yb: yf - st.w * st.sl, d, slope: st.sl });
  }
  for (let i = 0; i < n; i++) {
    const li = Math.floor(i / cap), k = i % cap, ln = lanes[li];
    const x = ln.xf - d * (24 + k * sp);
    slots.push({ x, lane: li, surf: ln.yf - Math.abs(ln.xf - x) * st.sl });
  }
  return { lanes, slots, d };
}
// body, na které se dají napojit konce kolejí
function snapPoints(map) {
  const out = [];
  const st = map.start, d = st.fl ? -1 : 1;
  out.push({ x: st.x + d * 4, y: st.y + 9, k: 'start' });
  const f = map.finish;
  out.push({ x: f.x - f.w / 2 - 10, y: f.y - 110, k: 'fin' }, { x: f.x + f.w / 2 + 10, y: f.y - 110, k: 'fin' });
  for (const it of map.items) {
    if (it.type === 'rail') { const P = railPts(it); out.push({ x: P[0].x, y: P[0].y, k: 'end', id: it.id, e: 0 }, { x: P[P.length - 1].x, y: P[P.length - 1].y, k: 'end', id: it.id, e: 1 }); continue; }
    if (it.type === 'tube' || it.type === 'loop') {
      const P = tubePts(it), a = P[0], b = P[P.length - 1];
      out.push({ x: a.x, y: a.y + R0 + 9, k: 'in', id: it.id }, { x: b.x, y: b.y + R0 + 9, k: 'out', id: it.id });
      continue;
    }
    const T = tf(it);
    if (it.type === 'lift') { out.push({ ...T(-it.W / 2 - 12, 9), k: 'in', id: it.id }, { ...T(it.W / 2 + 14, -it.H + 11), k: 'out', id: it.id }); }
    if (it.type === 'funnel') out.push({ ...T(0, 30), k: 'out', id: it.id });
    if (it.type === 'cannon') out.push({ ...T(-30, 30), k: 'in', id: it.id });
    if (it.type === 'wait') out.push({ ...T(-it.w / 2, 9), k: 'in', id: it.id }, { ...T(it.w / 2, 9 + it.w * 0.05), k: 'out', id: it.id });
    if (it.type === 'stairs') out.push({ ...T(0, 9), k: 'in', id: it.id }, { ...T(it.n * it.sw, (it.n - 1) * it.sh + 9), k: 'out', id: it.id });
    if (it.type === 'trapdoor') out.push({ ...T(0, 9), k: 'end', id: it.id }, { ...T(it.w, 9), k: 'end', id: it.id });
  }
  return out;
}
// řešič střely (gravitace + odpor vzduchu po krocích): vrcholem nad výš položeným z bodů, dopad na cíl
function aimShot(x, y, tx, ty, arc, fa = 0.0012) {
  const g = 0.001 * STEP_MS * STEP_MS, apexY = Math.min(y, ty) - arc;
  let lo = 0.3, hi = 16;
  for (let it = 0; it < 26; it++) { const v0 = (lo + hi) / 2; let yy = y, v = -v0, n = 0; while (v < 0 && n < 4000) { v = v * (1 - fa) + g; yy += v; n++; } if (yy > apexY) lo = v0; else hi = v0; }
  const vy0 = -(lo + hi) / 2;
  let yy = y, v = vy0, n = 0;
  while (n < 4000 && !(v > 0 && yy >= ty)) { v = v * (1 - fa) + g; yy += v; n++; }
  let sum = 0, f = 1;
  for (let k = 0; k < n; k++) { f *= 1 - fa; sum += f; }
  return { vx: (tx - x) / Math.max(1, sum), vy: vy0, n };
}
function shotPath(x, y, s, fa = 0.0012) {
  const g = 0.001 * STEP_MS * STEP_MS, out = [{ x, y }];
  let vx = s.vx, vy = s.vy;
  for (let k = 0; k < s.n; k++) { vx *= 1 - fa; vy = vy * (1 - fa) + g; x += vx; y += vy; if (k % 4 === 3) out.push({ x, y }); }
  out.push({ x, y });
  return out;
}
// police páternosteru: posun nad dnem (−30 … H+60)
const liftOff = (L, k, t) => ((((t * L.spd + k * L.gap) % L.span) + L.span) % L.span) - 30;
// časové otevření (perioda, podíl otevřeno, fáze)
const opened = (t, per, frac, ph) => (((t + ph * per) % per) + per) % per < per * frac;

// ---------------------------------------------------------------- stavba fyziky
function capsule(B, a, c, t, kind, o = {}) {
  const len = Math.hypot(c.x - a.x, c.y - a.y);
  const body = Bodies.rectangle((a.x + c.x) / 2, (a.y + c.y) / 2, len + t, t, {
    isStatic: true, angle: Math.atan2(c.y - a.y, c.x - a.x), chamfer: { radius: t / 2 - 0.5 }, friction: 0, restitution: o.rest ?? 0.2,
  });
  body.kind = kind; body.len = len; body.th = t / 2;
  if (o.surf && o.surf !== 'grass' && o.surf !== 'stone' && o.surf !== 'wood' && o.surf !== 'wall') {
    body.surf = o.surf; body.dh = Math.sign((c.y - a.y) * (c.x - a.x)) || 0;
    const l = len || 1; body.btx = (c.x - a.x) / l; body.bty = (c.y - a.y) / l;
  }
  B.bodies.push(body);
  if (!o.noField) B.caps.push({ ax: a.x, ay: a.y, bx: c.x, by: c.y, r: t / 2 });
  return body;
}
function polyRail(B, pts, t, kind, o = {}) {
  const P = resample(pts, o.step || 28);
  for (let i = 1; i < P.length; i++) capsule(B, P[i - 1], P[i], t, kind, o);
}
function circle(B, x, y, r, kind, o = {}) {
  const body = Bodies.circle(x, y, r, { isStatic: true, friction: 0, restitution: o.rest ?? 0.4 });
  body.kind = kind; B.bodies.push(body);
  if (!o.noField) B.caps.push({ ax: x, ay: y, bx: x, by: y, r });
  return body;
}
function rect(B, cx, cy, w, h, ang, kind, o = {}) {
  const body = Bodies.rectangle(cx, cy, w, h, { isStatic: true, angle: ang, chamfer: { radius: o.ch ?? Math.min(6, h / 2 - 0.5, w / 2 - 0.5) }, friction: 0, restitution: o.rest ?? 0.2 });
  body.kind = kind;
  if (!o.moving) B.bodies.push(body);
  if (!o.noField) {
    const c = Math.cos(ang), s = Math.sin(ang), long = w >= h, hl = Math.abs(w - h) / 2;
    const ux = long ? c : -s, uy = long ? s : c;
    B.caps.push({ ax: cx - ux * hl, ay: cy - uy * hl, bx: cx + ux * hl, by: cy + uy * hl, r: Math.min(w, h) / 2 });
  }
  return body;
}
// kinematické těleso: obdélník otáčený kolem čepu (px, py), dál od čepu o `off` podél své osy
function swingRect(B, len, th, kind, rest = 0.25) {
  const body = Bodies.rectangle(0, 0, len, th, { isStatic: true, chamfer: { radius: th / 2 - 0.5 }, friction: 0, restitution: rest });
  body.kind = kind; B.bodies.push(body);
  return body;
}
function placeSwing(body, px, py, len, ang, first = false) {
  const c = Math.cos(ang), s = Math.sin(ang);
  Body.setAngle(body, ang, !first);
  Body.setPosition(body, { x: px + c * len / 2, y: py + s * len / 2 }, !first);
}
function gearBody(x, y, r, teeth) {
  const parts = [Bodies.circle(x, y, r - 9, { restitution: 0.3 })];
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * Math.PI * 2;
    parts.push(Bodies.rectangle(x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6), 22, 16, { angle: a, chamfer: { radius: 5 }, restitution: 0.3 }));
  }
  const body = Body.create({ parts, isStatic: true, friction: 0, restitution: 0.3 });
  return body;
}

function buildFreeTrack(map, rng, count = 8) {
  const B = { bodies: [], dynamic: [], constraints: [], kinematic: [], caps: [], live: { bodies: [] } };
  const F = { map, rides: [], lifts: [], cannons: [], waits: [], links: [], st: {}, boosts: [], count: Math.max(2, count) };
  const st = map.start, fin = map.finish;
  const kine = (body, update) => { B.kinematic.push({ body, update }); update(0, true); };

  // start
  const lay = startLayout(st, Math.max(2, count));
  for (const ln of lay.lanes) {
    const ext = 10;
    capsule(B, { x: ln.xb - ln.d * ext, y: ln.yb + 9 - ext * st.sl }, { x: ln.xf, y: ln.yf + 9 }, 18, 'fstart', { rest: 0.1 });
    // zarážka vzadu
    capsule(B, { x: ln.xb - ln.d * 16, y: ln.yb + 9 }, { x: ln.xb - ln.d * 16, y: ln.yb - 40 }, 12, 'fstart', { noField: true });
  }
  // cíl: koš s podlahou a bočnicemi
  const fx0 = fin.x - fin.w / 2, fx1 = fin.x + fin.w / 2;
  capsule(B, { x: fx0, y: fin.y + 9 }, { x: fx1, y: fin.y + 9 }, 18, 'ffinish', { rest: 0.05 });
  capsule(B, { x: fx0, y: fin.y + 9 }, { x: fx0 - 6, y: fin.y - 110 }, 14, 'ffinish', { rest: 0.1 });
  capsule(B, { x: fx1, y: fin.y + 9 }, { x: fx1 + 6, y: fin.y - 110 }, 14, 'ffinish', { rest: 0.1 });

  for (const it of map.items) {
    const S = (F.st[it.id] = {});
    if (it.type === 'rail') {
      const pts = railPts(it), kind = it.surf === 'wall' ? 'fwall' : 'frail';
      polyRail(B, pts, it.t, kind, { surf: it.surf, rest: REST[it.surf], step: it.wav > 0 || it.pts ? 14 : 28 });
      if (it.surf === 'boost') F.boosts.push(it);
      continue;
    }
    if (it.type === 'tube' || it.type === 'loop') {
      const pts = it.type === 'loop' ? loopPts(it) : resample(smoothPts(it.pts), 10);
      const cum = cumLen(pts);
      const R = { it, pts, cum, len: cum[cum.length - 1] || 1, spd: it.spd, mouth: pts[0] };
      F.rides.push(R);
      F.links.push({ from: pts[0], to: pts[pts.length - 1], cost: R.len * 0.25 });
      continue;
    }
    const T = tf(it), A = (a) => tfAng(it, a);
    switch (it.type) {
      case 'stairs': {
        for (let k = 0; k < it.n; k++) {
          const h = it.sh + 26, c = T((k + 0.5) * it.sw, k * it.sh + h / 2);
          rect(B, c.x, c.y, it.sw, h, A(0), 'fstep', { rest: 0.25, ch: 7 });
        }
        break;
      }
      case 'funnel': {
        const g = it.gap / 2 + 8;
        polyRail(B, [T(-it.w / 2, -it.h), T(-g, 0)], 16, 'frail', { rest: REST[it.surf] ?? 0.25 });
        polyRail(B, [T(it.w / 2, -it.h), T(g, 0)], 16, 'frail', { rest: REST[it.surf] ?? 0.25 });
        break;
      }
      case 'crate': rect(B, it.x, it.y, it.w, it.h, A(0), 'fcrate', { rest: 0.15, ch: Math.min(10, it.h / 2 - 1) }); break;
      case 'bumper': { const b = circle(B, it.x, it.y, it.r, 'bumper', { rest: 0.6 }); b.fid = it.id; S.body = b; break; }
      case 'peg': circle(B, it.x, it.y, it.r, 'fpeg', { rest: 0.45 }); break;
      case 'plinko': {
        const rows = it.rows, cols = it.cols, sp = it.sp, dy = sp * 0.86;
        for (let i = 0; i < rows; i++) {
          const n = i % 2 ? cols - 1 : cols;
          for (let j = 0; j < n; j++) { const p = T((j - (n - 1) / 2) * sp, i * dy); circle(B, p.x, p.y, 8, 'plinkpeg', { rest: 0.4 }); }
        }
        if (it.walls) {
          const wx = (cols - 1) / 2 * sp + sp * 0.55;
          for (const sg of [-1, 1]) polyRail(B, [T(sg * wx, -sp * 0.8), T(sg * wx, (rows - 1) * dy + sp * 0.4)], 14, 'fwall', { rest: 0.3 });
        }
        break;
      }
      case 'spinner': {
        const parts = [Bodies.circle(it.x, it.y, 14)];
        const n = it.arms;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          parts.push(Bodies.rectangle(it.x + Math.cos(a) * it.r / 2, it.y + Math.sin(a) * it.r / 2, it.r, 14, { angle: a, chamfer: { radius: 6 } }));
        }
        const body = Body.create({ parts, isStatic: true, friction: 0, restitution: 0.35 });
        body.kind = 'fspin'; B.bodies.push(body);
        const w = (it.spd * D2R) * (it.fl ? -1 : 1), a0 = it.rot * D2R;
        kine(body, (t, first) => { S.ang = a0 + w * t; Body.setAngle(body, S.ang, !first); });
        break;
      }
      case 'grinder': {
        const off = it.r + it.gap / 2, teeth = Math.max(6, Math.round(it.r / 7));
        const w = it.spd * D2R;
        S.gears = [];
        for (const sg of [-1, 1]) {
          const c = T(sg * off, 0), body = gearBody(c.x, c.y, it.r, teeth);
          body.kind = 'fgear'; B.bodies.push(body);
          B.caps.push({ ax: c.x, ay: c.y, bx: c.x, by: c.y, r: it.r - 4 });
          const g = { x: c.x, y: c.y, ang: 0 };
          S.gears.push(g);
          // levé kolo po směru hodin, pravé proti – obě táhnou kuličky do mezery dolů
          kine(body, (t, first) => { g.ang = -sg * w * t * (it.fl ? -1 : 1) + it.rot * D2R; Body.setAngle(body, g.ang, !first); });
        }
        S.teeth = teeth;
        break;
      }
      case 'hammer': {
        const stick = swingRect(B, it.len, 12, 'fhammer', 0.3);
        const head = Bodies.rectangle(0, 0, 34, 58, { isStatic: true, chamfer: { radius: 8 }, friction: 0, restitution: 0.55 });
        head.kind = 'fhammer'; B.bodies.push(head);
        const ph = rng.range(0, 1);
        kine(stick, (t, first) => {
          const a = Math.PI / 2 + (it.fl ? -1 : 1) * it.amp * D2R * Math.sin((t / it.per + ph) * Math.PI * 2) + it.rot * D2R;
          S.ang = a;
          placeSwing(stick, it.x, it.y, it.len, a, first);
          const hx = it.x + Math.cos(a) * it.len, hy = it.y + Math.sin(a) * it.len;
          Body.setAngle(head, a, !first); Body.setPosition(head, { x: hx, y: hy }, !first);
        });
        B.kinematic.push({ body: head, update: () => {} });
        break;
      }
      case 'flipper': {
        const body = swingRect(B, it.len, 20, 'fflip', 0.35);
        const ph = rng.range(0, it.per);
        const rest = 28 * D2R, up = -30 * D2R;
        kine(body, (t, first) => {
          const u = ((t + ph) % it.per + it.per) % it.per;
          const k = u < 0.08 ? u / 0.08 : u < 0.22 ? 1 : u < 0.55 ? 1 - (u - 0.22) / 0.33 : 0;
          S.ang = A(rest + (up - rest) * k);
          const px = it.x, py = it.y, c = Math.cos(S.ang), s = Math.sin(S.ang);
          Body.setAngle(body, S.ang, !first);
          Body.setPosition(body, { x: px + c * it.len / 2, y: py + s * it.len / 2 }, !first);
        });
        break;
      }
      case 'seesaw': {
        const p = T(0, -8);
        const plank = Bodies.rectangle(p.x, p.y, it.len, 14, { angle: A(0), chamfer: { radius: 6 }, density: 0.003, frictionAir: 0.04, friction: 0, restitution: 0.15 });
        plank.kind = 'fseesaw'; B.dynamic.push(plank);
        B.constraints.push(Constraint.create({ bodyA: plank, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        for (const sg of [-1, 1]) { const q = T(sg * (it.len / 2 - 22), 30); circle(B, q.x, q.y, 9, 'fstop', { rest: 0.1, noField: true }); }
        S.body = plank;
        break;
      }
      case 'switch': {
        const body = swingRect(B, it.len, 14, 'fswitch', 0.15);
        const a = it.ang * D2R, states = [A(Math.PI / 2 - a), A(Math.PI / 2 + a)];
        body.flip = { i: 0, states, last: -9, rand: it.mode === 1 };
        S.flip = body.flip;
        let cur = states[0];
        kine(body, (t, first) => {
          if (it.mode === 2) body.flip.i = Math.floor(t / it.per) % 2;
          const want = states[body.flip.i];
          cur = first ? want : cur + Math.max(-0.05, Math.min(0.05, want - cur));
          S.ang = cur;
          placeSwing(body, it.x, it.y, it.len, cur, first);
        });
        break;
      }
      case 'trapdoor': {
        const body = swingRect(B, it.w, 16, 'ftrap', 0.15);
        let open = 0, nextT = rng.range(1, it.per), until = -1;
        const ph = rng.range(0, 1);
        kine(body, (t, first) => {
          let want;
          if (it.mode === 1) {
            if (t >= nextT) { until = t + it.per * it.open; nextT = until + rng.range(0.4, 1.6) * it.per * (1 - it.open); }
            want = t < until ? 1 : 0;
          } else want = opened(t, it.per, it.open, ph) ? 1 : 0;
          open = first ? want : open + Math.max(-0.02, Math.min(0.06, want - open));
          S.open = open;
          const ang = A(open * 80 * D2R);
          placeSwing(body, it.x, it.y, it.w, ang, first);
        });
        // podlaha zavřeného propadla je v mapě vzdálenosti průchozí (cesta dolů)
        break;
      }
      case 'gate': {
        const body = rect(B, 0, 0, 12, it.h, A(0), 'fgate', { moving: true, noField: true, ch: 5 });
        B.bodies.push(body);
        const ph = rng.range(0, 1);
        let cur = 0; // 0 = nahoře (zavřeno), 1 = dole (otevřeno)
        kine(body, (t, first) => {
          const want = opened(t, it.per, it.open, ph) ? 1 : 0;
          if (want < cur) {
            // zavírá se: ne, když nad ní je kulička
            const base = T(0, 0);
            const blocked = B.live.bodies.some((m) => Math.hypot(m.position.x - base.x, m.position.y - base.y) < m.circleRadius + it.h * 0.7);
            if (!blocked || first) cur = Math.max(want, cur - 0.05);
          } else cur = Math.min(want, cur + 0.05);
          if (first) cur = want;
          S.open = cur;
          const c = T(0, -it.h / 2 + 2 + cur * (it.h + 6));
          Body.setPosition(body, c, !first);
        });
        break;
      }
      case 'wait': {
        const sl = 0.05;
        polyRail(B, [T(-it.w / 2, 9), T(it.w / 2, 9 + it.w * sl)], 18, 'frail', { rest: 0.1 });
        capsule(B, T(-it.w / 2 - 8, 9), T(-it.w / 2 - 8, -46), 12, 'fwall', { noField: true });
        const gh = 64, body = rect(B, 0, 0, 12, gh, A(0), 'fgate', { moving: true, noField: true, ch: 5 });
        B.bodies.push(body);
        const W = { it, S, n: it.n, t: it.t, first: null, openUntil: -1, cnt: 0 };
        F.waits.push(W);
        let cur = 0;
        const gx = it.w / 2 - 10;
        kine(body, (t, first) => {
          // kuličky na plošině
          let cnt = 0;
          for (const m of B.live.bodies) { const q = toLocal(it, m.position.x, m.position.y); if (q.x > -it.w / 2 - 4 && q.x < gx + 4 && q.y > -80 && q.y < 10) cnt++; }
          W.cnt = cnt;
          if (cnt && W.first == null) W.first = t;
          if (!cnt && t > W.openUntil) W.first = null;
          if (t > W.openUntil && W.first != null && (cnt >= it.n || t - W.first >= it.t)) { W.openUntil = t + 1.6; W.first = null; }
          const want = t < W.openUntil ? 1 : 0;
          if (want < cur) {
            const base = T(gx, 0);
            const blocked = B.live.bodies.some((m) => Math.hypot(m.position.x - base.x, m.position.y - base.y) < m.circleRadius + 30);
            if (!blocked) cur = Math.max(0, cur - 0.05);
          } else cur = Math.min(1, cur + 0.06);
          if (first) cur = 0;
          S.open = cur; S.cnt = cnt; S.left = W.first != null ? Math.max(0, it.t - (t - W.first)) : it.t;
          Body.setPosition(body, T(gx, 9 + gx * sl - 9 - gh / 2 + cur * (gh + 8)), !first);
        });
        F.links.push({ from: T(0, -30), to: T(it.w / 2 + 30, 0), cost: 2 });
        break;
      }
      case 'cannon': {
        const C = { it, x: it.x, y: it.y, tx: it.tx, ty: it.ty, arc: it.arc, rate: it.rate, queue: [], fireT: -9, S };
        C.shot = aimShot(C.x, C.y, C.tx, C.ty, C.arc);
        S.ang = Math.atan2(C.shot.vy, C.shot.vx);
        F.cannons.push(C);
        // podstavec (v mapě pevný)
        B.caps.push({ ax: it.x - 30, ay: it.y + 34, bx: it.x + 30, by: it.y + 34, r: 12 });
        F.links.push({ from: { x: it.x, y: it.y }, to: { x: it.tx, y: it.ty - 24 }, cost: Math.hypot(it.tx - it.x, it.ty - it.y) * 0.2 });
        break;
      }
      case 'lift': {
        const d = it.fl ? -1 : 1, H = it.H, W = it.W;
        // dno a horní výjezdová police (polička se sklonem k výjezdu)
        polyRail(B, [T(-W / 2 - 20, 9), T(W / 2 + 6, 9)], 18, 'frail', { rest: 0.05 });
        capsule(B, T(W / 2 + 10, 9), T(W / 2 + 10, -70), 14, 'fwall', { noField: true });
        polyRail(B, [T(-W / 2 + 4, -H + 7), T(W / 2 + 16, -H + 11)], 14, 'frail', { rest: 0.05 });
        capsule(B, T(-W / 2 - 4, -H + 7), T(-W / 2 - 4, -H - 60), 12, 'fwall', { noField: true });
        const L = { it, T, d, H, W, spd: it.spd, gap: it.gap, span: H + 100, queue: [], prev: [], S };
        L.n = Math.max(2, Math.ceil(L.span / L.gap));
        F.lifts.push(L);
        F.links.push({ from: T(0, -30), to: T(W / 2 + 40, -H - 26), cost: H * 0.12 });
        break;
      }
    }
  }

  // hranice světa
  let x0 = Math.min(st.x - st.w - 80, st.x + st.w + 80, fx0), x1 = Math.max(st.x - st.w - 80, st.x + st.w + 80, fx1);
  let y0 = Math.min(st.y - 260 - lay.lanes.length * 96, fin.y - 200), y1 = fin.y + 60;
  const ext = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const c of B.caps) { ext(c.ax - c.r, c.ay - c.r); ext(c.bx + c.r, c.by + c.r); }
  for (const R of F.rides) for (const p of R.pts) ext(p.x, p.y);
  for (const C of F.cannons) ext(C.tx, C.ty - C.arc);
  for (const it of map.items) if (it.type === 'lift') { const T = tf(it); const p = T(0, -it.H - 80); ext(p.x, p.y); }
  x0 -= 400; x1 += 400; y0 -= 500; y1 += 500;

  const field = buildField(B.caps, F.links, { x0: fx0 + 4, x1: fx1 - 4, y0: fin.y - 110, y1: fin.y - 2 }, x0, y0, x1, y1);
  F.field = field;
  const fc = (p) => freeCourseXY(F, p.x, p.y);
  const front = lay.lanes[0];
  const d0 = fieldAt(field, front.xf, front.yf - 30);
  F.D0 = Number.isFinite(d0) && d0 > 0 ? d0 : Math.max(10, Math.hypot(fin.x - st.x, fin.y - st.y) / field.C);
  for (const R of F.rides) { R.c0 = fc(R.pts[0]); R.c1 = fc(R.pts[R.pts.length - 1]); if (!(R.c1 === R.c1)) R.c1 = R.c0; }
  for (const L of F.lifts) { L.c0 = fc(L.T(0, -30)); L.c1 = fc(L.T(L.W / 2 + 40, -L.H - 26)); }
  for (const C of F.cannons) { C.c0 = fc(C); }

  const top = y0 + 200, bottom = y1 - 100;
  const finishY = fin.y - 112;
  const gridInfo = {
    lanes: lay.lanes.map((l) => ({ xf: l.xf, yf: l.yf + 0, slope: st.sl, y0: l.yb, d: l.d })),
    slots: lay.slots, exitY: st.y + 40, lightsY: lay.lanes[lay.lanes.length - 1].yb - 170, cy: st.y - 60,
    pit: { x: st.x, y: st.y - 300, lane: 0, land: { x: st.x, y: st.y - 10 } },
  };
  const wide = { x0: x0 - 4000, x1: x1 + 4000, y0: top - 2000, y1: bottom + 2000 };
  return {
    bodies: B.bodies, dynamic: B.dynamic, constraints: B.constraints, kinematic: B.kinematic,
    sections: [{ index: 0, key: 'free', name: map.name || 'Trať', y0: top, y1: bottom, x0, x1, ox: x0, free: true, paths: null }],
    labels: [], decor: [], pens: [], scales: [], rollers: [], winds: [], magnets: [], zones: [], gate: null, finishY, top, bottom,
    grid: gridInfo, tubes: [], bends: [], waters: [], wells: [], portals: [], orbits: [], crystals: [], geysers: [], saucers: [], drops: [], wires: [],
    noHop: [], rails: [], joints: [], wins: [wide], xMin: x0, xMax: x1, finishX0: fx0, finishX1: fx1, live: B.live, currents: [],
    waterY: Math.max(...B.caps.map((c) => Math.max(c.ay, c.by) + c.r), fin.y + 40) + 260,
    pieceMode: false, freeMode: true, vEnd: 0, lifts: [], ptubes: [], launchers: [], semas: [], free: F, fin,
  };
}

// ---------------------------------------------------------------- mapa vzdálenosti k cíli
function buildField(caps, links, fin, x0, y0, x1, y1) {
  let C = 24;
  while (((x1 - x0) / C) * ((y1 - y0) / C) > 360000) C += 4;
  const nx = Math.ceil((x1 - x0) / C), ny = Math.ceil((y1 - y0) / C), N = nx * ny;
  const solid = new Uint8Array(N);
  for (const c of caps) {
    const r = c.r + 3;
    const i0 = Math.max(0, Math.floor((Math.min(c.ax, c.bx) - r - x0) / C)), i1 = Math.min(nx - 1, Math.floor((Math.max(c.ax, c.bx) + r - x0) / C));
    const j0 = Math.max(0, Math.floor((Math.min(c.ay, c.by) - r - y0) / C)), j1 = Math.min(ny - 1, Math.floor((Math.max(c.ay, c.by) + r - y0) / C));
    const dx = c.bx - c.ax, dy = c.by - c.ay, l2 = dx * dx + dy * dy || 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = x0 + (i + 0.5) * C, py = y0 + (j + 0.5) * C;
      const u = Math.max(0, Math.min(1, ((px - c.ax) * dx + (py - c.ay) * dy) / l2));
      if (Math.hypot(c.ax + dx * u - px, c.ay + dy * u - py) < r) solid[j * nx + i] = 1;
    }
  }
  const dist = new Float64Array(N).fill(Infinity);
  const F = { x0, y0, nx, ny, C, solid, dist };
  // halda
  const hp = [], hi = [];
  const push = (p, i) => {
    let k = hp.length; hp.push(p); hi.push(i);
    while (k > 0) { const q = (k - 1) >> 1; if (hp[q] <= p) break; hp[k] = hp[q]; hi[k] = hi[q]; k = q; }
    hp[k] = p; hi[k] = i;
  };
  const pop = () => {
    const rp = hp[0], ri = hi[0], lp = hp.pop(), li = hi.pop();
    if (hp.length) {
      let k = 0;
      for (;;) {
        const a = 2 * k + 1, b = a + 1;
        if (a >= hp.length) break;
        const c = b < hp.length && hp[b] < hp[a] ? b : a;
        if (hp[c] >= lp) break;
        hp[k] = hp[c]; hi[k] = hi[c]; k = c;
      }
      hp[k] = lp; hi[k] = li;
    }
    return [rp, ri];
  };
  const cellOf = (x, y) => { const i = Math.floor((x - x0) / C), j = Math.floor((y - y0) / C); return i < 0 || j < 0 || i >= nx || j >= ny ? -1 : j * nx + i; };
  F.cellOf = cellOf;
  const nearFree = (x, y) => {
    const c = cellOf(x, y);
    if (c < 0) return -1;
    if (!solid[c]) return c;
    for (let r = 1; r <= 3; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const k = cellOf(x + di * C, y + dj * C);
      if (k >= 0 && !solid[k]) return k;
    }
    return -1;
  };
  const byTo = new Map();
  for (const L of links) {
    const a = nearFree(L.from.x, L.from.y), b = nearFree(L.to.x, L.to.y);
    if (a < 0 || b < 0) continue;
    if (!byTo.has(b)) byTo.set(b, []);
    byTo.get(b).push({ a, cost: L.cost / C });
  }
  for (let j = Math.max(0, Math.floor((fin.y0 - y0) / C)); j <= Math.min(ny - 1, Math.floor((fin.y1 - y0) / C)); j++) {
    for (let i = Math.max(0, Math.floor((fin.x0 - x0) / C)); i <= Math.min(nx - 1, Math.floor((fin.x1 - x0) / C)); i++) {
      const k = j * nx + i;
      if (!solid[k]) { dist[k] = 0; push(0, k); }
    }
  }
  const sup = (k) => (k + nx < N && solid[k + nx]) || (k + 2 * nx < N && solid[k + 2 * nx]);
  while (hp.length) {
    const [d, b] = pop();
    if (d > dist[b]) continue;
    const bx = b % nx, by = (b / nx) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const ax = bx - dx, ay = by - dy;
      if (ax < 0 || ay < 0 || ax >= nx || ay >= ny) continue;
      const a = ay * nx + ax;
      if (solid[a]) continue;
      if (dx && dy && (solid[ay * nx + bx] || solid[by * nx + ax])) continue;
      const cost = dy > 0 ? (dx ? 1.45 : 1) : dy < 0 ? (dx ? 9.5 : 9) : sup(a) ? 1.2 : 2.4;
      const nd = d + cost;
      if (nd < dist[a]) { dist[a] = nd; push(nd, a); }
    }
    const ls = byTo.get(b);
    if (ls) for (const L of ls) { const nd = d + L.cost; if (nd < dist[L.a]) { dist[L.a] = nd; push(nd, L.a); } }
  }
  return F;
}
function fieldAt(F, x, y) {
  const c = F.cellOf(x, y);
  if (c >= 0 && !F.solid[c] && Number.isFinite(F.dist[c])) return F.dist[c];
  let best = Infinity;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const k = F.cellOf(x + di * F.C, y + dj * F.C); if (k >= 0 && F.dist[k] < best) best = F.dist[k]; }
  return best;
}
// „vyšší = blíž cíli" (záporná vzdálenost v px); NaN mimo dosah
function freeCourseXY(Fr, x, y) { const d = fieldAt(Fr.field, x, y); return Number.isFinite(d) ? -d * Fr.field.C : NaN; }
function freeDirXY(Fr, x, y) {
  const F = Fr.field, here = fieldAt(F, x, y);
  let best = here, bx = 0, by = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    if (!di && !dj) continue;
    const k = F.cellOf(x + di * F.C, y + dj * F.C);
    if (k < 0 || F.solid[k]) continue;
    if (F.dist[k] < best) { best = F.dist[k]; bx = di; by = dj; }
  }
  if (!bx && !by) return null;
  const l = Math.hypot(bx, by);
  return { tx: bx / l, ty: by / l };
}

// ---------------------------------------------------------------- běh závodu (stroje)
function grab(m) {
  const b = m.body;
  if (m.maskSave == null) m.maskSave = b.collisionFilter.mask;
  b.collisionFilter.mask = 0;
}
function release(race, m, vx, vy) {
  const b = m.body;
  b.collisionFilter.mask = m.maskSave ?? -1;
  m.maskSave = null;
  b.positionPrev.x = b.position.x - vx; b.positionPrev.y = b.position.y - vy;
  m.ride = null; m.cool = race.time + 0.6; m.kickUntil = race.time + 0.35;
  m.lastProgress = race.time;
}
function hold(m, x, y, vx = 0, vy = 0) {
  const b = m.body;
  Body.setPosition(b, { x, y });
  b.positionPrev.x = x - vx; b.positionPrev.y = y - vy;
  Body.setAngularVelocity(b, 0);
}
// volá závod v každém kroku (před fyzikou)
function freeTick(race) {
  const tr = race.track, F = tr.free, t = race.time;
  if (t < 0) return;
  // páternoster: police projíždějící dnem naberou čekající kuličky
  for (const L of F.lifts) {
    for (let k = 0; k < L.n; k++) {
      const off = liftOff(L, k, t), pv = L.prev[k];
      L.prev[k] = off;
      if (pv == null || !(pv < 0 && off >= 0)) continue;
      const take = L.queue.splice(0, 3);
      take.forEach((m, j) => { m.ride = { kind: 'lift', L, k, j: take.length === 1 ? 1 : take.length === 2 ? j * 2 : j }; });
    }
  }
  for (const C of F.cannons) {
    if (!C.queue.length || t - C.fireT < C.rate) continue;
    const m = C.queue.shift();
    const b = m.body, s = aimShot(C.x, C.y, C.tx, C.ty, C.arc, b.frictionAir);
    const k = 1 + race.rng.range(-0.012, 0.012);
    hold(m, C.x, C.y);
    release(race, m, s.vx * k, s.vy);
    m.flyUntil = t + s.n * STEP * 0.92; m.kickUntil = m.flyUntil;
    C.fireT = t; C.S.fireT = t;
    race.events.push({ type: 'launch', x: C.x, y: C.y });
    race.events.push({ type: 'spark', x: C.x + Math.cos(C.S.ang) * 50, y: C.y + Math.sin(C.S.ang) * 50, nx: Math.cos(C.S.ang), ny: Math.sin(C.S.ang), f: 1 });
  }
  for (const m of race.marbles) {
    if (m.finished || m.held || m.air) { continue; }
    const b = m.body, p = b.position;
    if (!m.ride && !(m.cool > t)) {
      for (const R of F.rides) {
        if (Math.hypot(p.x - R.mouth.x, p.y - R.mouth.y) < 34) { grab(m); m.ride = { kind: 'path', R, s: 0 }; race.events.push({ type: 'tubeIn', x: p.x, y: p.y }); break; }
      }
      if (!m.ride) for (const L of F.lifts) {
        const q = toLocal(L.it, p.x, p.y);
        if (q.x > -L.W / 2 - 16 && q.x < L.W / 2 + 6 && q.y > -80 && q.y < 4) { grab(m); m.ride = { kind: 'liftq', L }; L.queue.push(m); break; }
      }
      if (!m.ride) for (const C of F.cannons) {
        if (Math.hypot(p.x - C.x, p.y - C.y) < 46) { grab(m); m.ride = { kind: 'cannonq', C }; C.queue.push(m); break; }
      }
    }
    const rd = m.ride;
    if (rd) {
      if (rd.kind === 'path') {
        const R = rd.R, v = R.spd * STEP;
        rd.s += v;
        if (rd.s >= R.len) {
          const e = pathAt(R, R.len);
          const ve = Math.min(v, 5.2);
          hold(m, e.x, e.y);
          release(race, m, e.tx * ve, e.ty * ve);
        } else { const q = pathAt(R, rd.s); hold(m, q.x, q.y, q.tx * v, q.ty * v); }
      } else if (rd.kind === 'liftq') {
        const L = rd.L, j = L.queue.indexOf(m);
        const q = L.T(((j % 3) - 1) * 42, -m.r - 1 - Math.floor(j / 3) * 42);
        hold(m, q.x, q.y);
      } else if (rd.kind === 'lift') {
        const L = rd.L, off = liftOff(L, rd.k, t), sx = (rd.j - 1) * 40;
        if (off >= L.H) {
          const q = L.T(sx, -L.H - m.r - 1);
          hold(m, q.x, q.y);
          const dir = L.T(1, 0), dx = dir.x - L.it.x, dy = dir.y - L.it.y;
          release(race, m, dx * 1.6, dy * 1.6 - 0.2);
        } else {
          const q = L.T(sx, -off - m.r - 1), q2 = L.T(sx, -off - m.r - 1 - L.spd * STEP);
          hold(m, q.x, q.y, q2.x - q.x, q2.y - q.y);
        }
      } else if (rd.kind === 'cannonq') {
        const C = rd.C, j = C.queue.indexOf(m);
        hold(m, C.x - Math.cos(C.S.ang) * (j * 30), C.y - Math.sin(C.S.ang) * (j * 30) + (j ? 8 : 0));
      }
      m.lastProgress = t;
    }
    m.mach = !!m.ride || m.flyUntil > t;
    // zrychlovač: tah po šipkách (směr kolejnice od začátku ke konci)
    if (!m.ride && m.surf === 'boost' && t - m.surfT < 0.06 && m.surfB) {
      const sb = m.surfB, vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
      if (vx * sb.btx + vy * sb.bty < 5.2) { b.positionPrev.x -= sb.btx * 0.06; b.positionPrev.y -= sb.bty * 0.06; }
      m.kickUntil = t + 0.15;
    }
  }
}
// postup kuličky (pro pořadí): stroje mají postup podle toho, kde v nich kulička je
function freeCourseOf(race, m) {
  const F = race.track.free, p = m.body.position, rd = m.ride;
  if (rd) {
    if (rd.kind === 'path') return rd.R.c0 + (rd.R.c1 - rd.R.c0) * (rd.s / rd.R.len);
    if (rd.kind === 'liftq') return rd.L.c0;
    if (rd.kind === 'lift') return rd.L.c0 + (rd.L.c1 - rd.L.c0) * Math.max(0, Math.min(1, liftOff(rd.L, rd.k, race.time) / rd.L.H));
    if (rd.kind === 'cannonq') return rd.C.c0;
  }
  return freeCourseXY(F, p.x, p.y);
}
// hlídání: zaseknutí → šťouchnutí po spádu mapy, pád mimo trať → návrat na poslední bezpečné místo
function freeWatch(race, m) {
  const tr = race.track, F = tr.free, b = m.body, p = b.position, t = race.time;
  if (m.held || m.ride || m.air) { m.lastProgress = t; m.anchor = null; return; }
  const out = p.y > tr.bottom + 200 || p.y < tr.top - 1500 || p.x < tr.xMin - 800 || p.x > tr.xMax + 800;
  if (!m.anchor || Math.hypot(p.x - m.anchor.x, p.y - m.anchor.y) > 34) { m.anchor = { x: p.x, y: p.y }; m.lastProgress = t; m.stuckN = 0; }
  // čekárna: čekání není zaseknutí
  for (const W of F.waits) { const q = toLocal(W.it, p.x, p.y); if (q.x > -W.it.w / 2 - 4 && q.x < W.it.w / 2 + 4 && q.y > -80 && q.y < 12) { m.lastProgress = t; break; } }
  if ((race.steps + m.slot) % 40 === 0 && !out) {
    const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
    const c = freeCourseXY(F, p.x, p.y);
    // bezpečné místo: kulička leží/jede po něčem a pod ní je pevná trať (ne na hraně)
    const Fd = F.field, k0 = Fd.cellOf(p.x, p.y + 30), k1 = Fd.cellOf(p.x, p.y + 30 + Fd.C);
    const firm = (k0 >= 0 && Fd.solid[k0]) || (k1 >= 0 && Fd.solid[k1]);
    if (c === c && firm && Math.hypot(vx, vy) < 4 && t - (m.touchT ?? -9) < 0.1) {
      const L = (m.safes ||= []), last = L[L.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 90) { L.push({ x: p.x, y: p.y - 4 }); if (L.length > 6) L.shift(); }
    }
  }
  if (out || (m.stuckN >= 5 && t - m.lastProgress > 2)) { respawn(race, m); return; }
  if (t - m.lastProgress > (m.stuckN ? 2 : 3.2)) {
    const k = Math.min(2.4, 1 + (m.stuckN || 0) * 0.4);
    m.stuckN = (m.stuckN || 0) + 1;
    const dir = freeDirXY(F, p.x, p.y) || { tx: race.rng.chance(0.5) ? 1 : -1, ty: 0 };
    const hx = Math.abs(dir.tx) > 0.2 ? Math.sign(dir.tx) : race.rng.chance(0.5) ? 1 : -1;
    b.positionPrev.x = p.x - hx * race.rng.range(1.4, 2.2) * k;
    b.positionPrev.y = p.y + race.rng.range(0.8, 1.4) * k;
    m.kickUntil = t + 0.2; m.lastProgress = t; m.nudges++;
    race.events.push({ type: 'nudge', x: p.x, y: p.y });
  }
}
function respawn(race, m) {
  const tr = race.track, b = m.body;
  // opakovaný pád: vrátit se o místo dál zpátky
  const L = m.safes || [];
  if (race.time - (m.respT ?? -99) < 12 && L.length > 1) L.pop();
  m.respT = race.time;
  const s = L[L.length - 1] || { x: tr.grid.lanes[0].xf - tr.grid.lanes[0].d * 30, y: tr.grid.lanes[0].yf - m.r - 12 };
  Body.setPosition(b, { x: s.x, y: s.y - 6 });
  b.positionPrev.x = s.x; b.positionPrev.y = s.y - 6;
  m.stuckN = 0; m.lastProgress = race.time; m.anchor = null; m.nudges++;
  race.events.push({ type: 'nudge', x: s.x, y: s.y });
}
function freeFinishOk(race, m) {
  const f = race.track.fin, p = m.body.position;
  return p.x > f.x - f.w / 2 - 6 && p.x < f.x + f.w / 2 + 6 && p.y > f.y - 112 && p.y < f.y + 20;
}

return { SURFS, DEFS, GROUPS, MODES, newId, newItem, DEFAULT_START, DEFAULT_FINISH, blankFreeMap, newFreeMapId, sanitizeItem, sanitizeFreeMap, loadFreeMaps, saveFreeMap, deleteFreeMap, freeMapForSlot, freeSequence, tf, tfAng, toLocal, railPts, resample, cumLen, pathAt, loopPts, tubePts, smoothPts, startLayout, snapPoints, aimShot, shotPath, liftOff, buildFreeTrack, fieldAt, freeCourseXY, freeDirXY, freeTick, freeCourseOf, freeWatch, freeFinishOk };
})();

__m['world'] = (function () {
// Svět kuliček – simulace na pozadí: život, vývoj, profesionální ligy jednotlivců (1.–5. liga po 16 kuličkách
// + otevřená kvalifikace), postupy a sestupy, Světový pohár, olympiáda a reprezentační štafeta.
// Závody se na pozadí počítají rychlým statistickým modelem (stejné vlastnosti jako ve fyzice).
// Kterýkoli závod se dá pustit naživo ve fyzice – pak platí jeho skutečný výsledek.
const { makeRng } = __m['rng'];
const { SEASON_DAYS, YEAR_DAYS, makeMarble, current, ovr, potOvr, ageOf, gauss, clamp, shortName, tag, g, ATTRS } = __m['people'];
const { NATIONS, NATION_IDS, NAT_SHARE, natDev, hostWeight } = __m['nations'];
const { ALL, addFlow, MAPS, WORLD_MAPS, mapById, mapSequence } = __m['maps'];
const { THEMES, THEME_IDS } = __m['themes'];
const { pieceMapForSlot, pieceSequence } = __m['pieces'];
const { freeMapForSlot, freeSequence } = __m['free'];
const WORLD_KEY = 'marble-world-v1'; // starý formát (localStorage)
const DB_NAME = 'marble-world', DB_STORE = 'world';
const LIVE_KEY = 'marble-live-race';
const LIVE_RESULT_KEY = 'marble-live-result';
const WORLD_V = 7;
const TS = 300 / YEAR_DAYS; // denní pravděpodobnosti byly laděné na rok o 300 dnech
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const SEXES = ['m', 'f'];
const AGE = { kid: 0.6, dorost: 1.2, pro: 1.7 };
const TARGET_ALIVE = 1300;
const WEEK_DAYS = 5;
const RELAY_LEGS = 4;
const RELAY_DAY = 100;
const RELAY_TEAMS = 8;

// ligy: 1.–5. liga po 16 kuličkách, pod nimi otevřená kvalifikace (6) pro všechny ostatní profíky
// historie od roku 1915: začíná se jednou ligou o 8 kuličkách a soutěže se postupně rozšiřují (jako skutečné ligy)
const YEAR0 = 1914;                      // sezóna 1 = rok 1915
const yr = (s) => YEAR0 + s;
const ERAS = [
  { from: 1915, n: 1, size: 8 }, { from: 1921, n: 1, size: 10 }, { from: 1927, n: 1, size: 12 },
  { from: 1932, n: 2, size: 12 }, { from: 1940, n: 2, size: 14 }, { from: 1948, n: 3, size: 14 },
  { from: 1956, n: 3, size: 16 }, { from: 1964, n: 4, size: 16 }, { from: 1975, n: 5, size: 16 },
];
const eraOf = (year) => ERAS.filter((e) => e.from <= year).pop();
// živé hodnoty podle aktuální éry (UI je čte přímo)
let LEAGUES = 5;
let LG_SIZE = 16;
const QUAL = 6;
let MOVE = 3;
const LG_PTS = [25, 20, 16, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const LG = {
  1: { name: '1. liga', imp: 1.5, len: 7 }, 2: { name: '2. liga', imp: 1.3, len: 6 }, 3: { name: '3. liga', imp: 1.15, len: 6 },
  4: { name: '4. liga', imp: 1.0, len: 5 }, 5: { name: '5. liga', imp: 0.95, len: 5 }, 6: { name: 'Kvalifikace', imp: 0.8, len: 4 },
};
const lgName = (k) => LG[k]?.name || 'Kvalifikace';
// 5. liga: první 3 postupují, 4.–8. zůstává, 9.–16. padá do kvalifikace; místo nich přijde 8 nejlepších z republikového finále
let L5_STAY = 8;   // kolik míst nejnižší ligy zůstává (zbytek padá do kvalifikace)
let Q_UP = 8;      // kolik postupuje z republikového finále
function applyEra(w, s = seasonOf(w.day)) {
  const e = eraOf(yr(s));
  LEAGUES = e.n; LG_SIZE = e.size; MOVE = e.size <= 10 ? 2 : 3;
  L5_STAY = e.n >= 3 ? Math.floor(e.size / 2) : e.size - MOVE;
  Q_UP = e.size - L5_STAY;
  w.era = e;
}
const CUP_FROM = 1925;
const OLY_FROM = 1928;
const RELAY_FROM = 1950;
// kvalifikace (amatérská pyramida): okresní přebory → krajské přebory → republikové finále
const QST = {
  1: { name: 'Okresní přebor', short: 'Okres', from: 0, to: 9, size: 64, imp: 0.75, len: 4 },
  2: { name: 'Krajský přebor', short: 'Kraj', from: 10, to: 15, size: 16, imp: 0.85, len: 4 },
  3: { name: 'Republikové finále', short: 'Finále', from: 16, to: 19, size: 0, imp: 0.95, len: 5 },
};
const qTab = (st) => 5 + st; // klíč tabulky stupně kvalifikace (6, 7, 8)
const REGIONS = ['Sever', 'Jih', 'Východ', 'Západ', 'Střed', 'Hory', 'Pobřeží', 'Nížina'];
// kolo ligy každý 3. den pětidenního týdne → 20 kol za sezónu
const ROUNDS = 20;
const isLeagueDay = (d) => d >= 3 && (d - 3) % WEEK_DAYS === 0;
const roundOfDay = (d) => (d - 3) / WEEK_DAYS;
// poháry
const CUP_DAY = 41;
const OLY_DAY = 66;
const CUP_QUAL = 16;
const isOlyS = (s) => yr(s) % 4 === 0 && yr(s) >= OLY_FROM; // olympiáda jednou za 4 roky (od 1928)
const TIERS = {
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
const alive = (w) => Object.values(w.marbles).filter((m) => m.died === null);
const seasonOf = (day) => Math.floor(day / SEASON_DAYS) + 1;
const dayInSeason = (day) => (day % SEASON_DAYS) + 1;
const weekOf = (day) => Math.floor((dayInSeason(day) - 1) / WEEK_DAYS);
let deadIdx = null, deadIdxLen = -1, deadIdxW = null;
function getMarble(w, id) {
  if (w.marbles[id]) return w.marbles[id];
  if (deadIdxW !== w || deadIdxLen !== w.dead.length) { deadIdx = new Map(w.dead.map((m) => [m.id, m])); deadIdxLen = w.dead.length; deadIdxW = w; }
  return deadIdx.get(id) || null;
}
const titleCount = (m) => Object.values(m.tw || {}).reduce((a, b) => a + b, 0);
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
function createWorld(seed = 'svet-' + Math.floor(Math.random() * 1e6)) {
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
function qualGroup(w, sx, gi) {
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
function qualAdv(w, sx) {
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

const tabRow = (w, sx, k, id) => w.cur.tab[sx][k]?.[id];
// členové ligy k (1–5) nebo kvalifikace (6) seřazení podle tabulky
function standings(w, sx, k) {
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
function rankOrder(w, sx) {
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
function makeTrack(rng, n = 6, venue = '', legs = 0, sig = null) {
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
const seqKey = (it) => (typeof it === 'string' ? it : it.type);

// ---------------------------------------------------------------- 50 tratí světa: kalendář a znalost tratí
// Trať pro závod: pevná podoba podle mapy (kuličky se ji učí). queues = počet front (štafeta: předávky).
function mapTrack(id, venue = '', queues = null) {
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
const trackKnow = (m, id) => { const n = (id && m.tx?.[id]) || 0; return n / (n + 3); };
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
const evById = (w, id) => w.cur?.events.find((e) => e.id === id) || null;

// ---------------------------------------------------------------- plán dne
function planDay(w) {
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
function simulateRace(w, race, rng) {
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
function runDay(w, live = {}) {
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
async function deleteWorld() {
  try { const db = await openDb(); await new Promise((res) => { const tx = db.transaction(DB_STORE, 'readwrite'); tx.objectStore(DB_STORE).delete('main'); tx.oncomplete = res; }); db.close(); } catch { /* nic */ }
}

// štafetový tým → účastník fyzikálního závodu (úseky se střídají ve frontách)
function toRelayRacer(w, team, mapId = null) {
  const legs = team.legs.map((id) => toRacer(w, w.marbles[id], mapId));
  return { id: 'N' + team.nat, wid: team.nat, name: natName(team.nat), short: team.nat, color: legs[0].color, nat: team.nat, legs };
}

// kulička → účastník fyzikálního závodu
function toRacer(w, m, mapId = null) {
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

return { WORLD_KEY, LIVE_KEY, LIVE_RESULT_KEY, WORLD_V, POINTS, SEXES, WEEK_DAYS, RELAY_LEGS, RELAY_DAY, RELAY_TEAMS, YEAR0, yr, ERAS, eraOf, get LEAGUES() { return LEAGUES; }, get LG_SIZE() { return LG_SIZE; }, QUAL, get MOVE() { return MOVE; }, LG_PTS, LG, lgName, get L5_STAY() { return L5_STAY; }, get Q_UP() { return Q_UP; }, applyEra, CUP_FROM, OLY_FROM, RELAY_FROM, QST, qTab, ROUNDS, isLeagueDay, roundOfDay, CUP_DAY, OLY_DAY, CUP_QUAL, isOlyS, TIERS, alive, seasonOf, dayInSeason, weekOf, getMarble, titleCount, createWorld, qualGroup, qualAdv, tabRow, standings, rankOrder, makeTrack, seqKey, mapTrack, trackKnow, evById, planDay, simulateRace, runDay, saveWorld, loadWorld, deleteWorld, toRelayRacer, toRacer };
})();

__m['teams'] = (function () {
const { drawLook } = __m['people'];
const { NATIONS } = __m['nations'];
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

function vStripes(ctx, s, colors) {
  const w = s / colors.length;
  colors.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * w, 0, w + 1, s); });
}
function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.42 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
// zjednodušený Union Jack (Británie, Austrálie, Nový Zéland)
function union(ctx, s, x0 = 0, y0 = 0, sz = s) {
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, sz, sz); ctx.clip();
  ctx.fillStyle = '#012169'; ctx.fillRect(x0, y0, sz, sz);
  ctx.lineCap = 'butt';
  for (const [c, lw] of [['#fff', 0.2], ['#c8102e', 0.08]]) {
    ctx.strokeStyle = c; ctx.lineWidth = sz * lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + sz, y0 + sz); ctx.moveTo(x0 + sz, y0); ctx.lineTo(x0, y0 + sz); ctx.stroke();
  }
  ctx.fillStyle = '#fff'; ctx.fillRect(x0 + sz * 0.38, y0, sz * 0.24, sz); ctx.fillRect(x0, y0 + sz * 0.38, sz, sz * 0.24);
  ctx.fillStyle = '#c8102e'; ctx.fillRect(x0 + sz * 0.44, y0, sz * 0.12, sz); ctx.fillRect(x0, y0 + sz * 0.44, sz, sz * 0.12);
  ctx.restore();
}
Object.assign(FLAGS, {
  GBR(ctx, s) { union(ctx, s); },
  AUS(ctx, s) {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, s, s); union(ctx, s, 0, 0, s * 0.5);
    ctx.fillStyle = '#fff'; star(ctx, s * 0.25, s * 0.75, s * 0.1); for (const [x, y] of [[0.75, 0.25], [0.62, 0.48], [0.86, 0.45], [0.75, 0.8]]) star(ctx, s * x, s * y, s * 0.06);
  },
  NZL(ctx, s) {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, s, s); union(ctx, s, 0, 0, s * 0.5);
    ctx.fillStyle = '#c8102e'; for (const [x, y] of [[0.75, 0.22], [0.62, 0.48], [0.86, 0.44], [0.75, 0.78]]) star(ctx, s * x, s * y, s * 0.065);
  },
  KOR(ctx, s) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#cd2e3a'; ctx.beginPath(); ctx.arc(s / 2, s / 2, s * 0.22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#0047a0'; ctx.beginPath(); ctx.arc(s / 2, s / 2, s * 0.22, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#000'; for (const [x, y] of [[0.15, 0.15], [0.75, 0.15], [0.15, 0.75], [0.75, 0.75]]) ctx.fillRect(s * x, s * y, s * 0.1, s * 0.1);
  },
  BRA(ctx, s) {
    ctx.fillStyle = '#009c3b'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#ffdf00'; ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.12); ctx.lineTo(s * 0.92, s * 0.5); ctx.lineTo(s * 0.5, s * 0.88); ctx.lineTo(s * 0.08, s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#002776'; ctx.beginPath(); ctx.arc(s / 2, s / 2, s * 0.2, 0, Math.PI * 2); ctx.fill();
  },
  JAM(ctx, s) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#009b3a';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s, 0); ctx.lineTo(s / 2, s / 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, s); ctx.lineTo(s, s); ctx.lineTo(s / 2, s / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fed100'; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s, s); ctx.moveTo(s, 0); ctx.lineTo(0, s); ctx.stroke();
  },
});
function specFlag(ctx, f, s) {
  if (f.h) hStripes(ctx, s, f.h);
  else if (f.v) vStripes(ctx, s, f.v);
  else if (f.nordic) nordic(ctx, s, ...f.nordic);
  if (f.tri) { ctx.fillStyle = f.tri[0]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.42, s / 2); ctx.lineTo(0, s); ctx.closePath(); ctx.fill(); }
  if (f.sq) { ctx.fillStyle = f.sq[0]; ctx.fillRect(s * f.sq[1], s * f.sq[2], s * f.sq[3], s * f.sq[4]); }
  if (f.disc) { ctx.fillStyle = f.disc[0]; ctx.beginPath(); ctx.arc(s * f.disc[1], s * f.disc[2], s * f.disc[3], 0, Math.PI * 2); ctx.fill(); }
  if (f.star) { ctx.fillStyle = f.star[0]; star(ctx, s * f.star[1], s * f.star[2], s * f.star[3]); }
}

function drawFlag(ctx, team, s) {
  const id = team.nat || team.id;
  const fn = FLAGS[id];
  if (fn) fn(ctx, s);
  else if (NATIONS[id]?.flag) specFlag(ctx, NATIONS[id].flag, s);
  else { ctx.fillStyle = team.color || '#888'; ctx.fillRect(0, 0, s, s); }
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

__m['world-ui'] = (function () {
// Svět kuliček – uživatelské rozhraní.
const { createWorld, loadWorld, saveWorld, deleteWorld, runDay, planDay, alive, getMarble, seasonOf, dayInSeason, weekOf, titleCount, evById, toRacer, toRelayRacer, LIVE_KEY, LIVE_RESULT_KEY, SEXES, TIERS, WEEK_DAYS, isOlyS, RELAY_DAY, QUAL, LG_PTS, LG, lgName, standings, tabRow, isLeagueDay, roundOfDay, ROUNDS, CUP_DAY, OLY_DAY, CUP_QUAL, POINTS, QST, qTab, qualGroup, qualAdv, yr, YEAR0, ERAS, eraOf, simulateRace } = __m['world'];
const { ATTRS, TRAITS, current, ovr, potOvr, ageOf, fullName, shortName, humanAge, SEASON_DAYS, YEAR_DAYS, g, traitName } = __m['people'];
const { NATIONS, NATION_IDS, NAT_SHARE } = __m['nations'];
const { makeMarbleTexture, flagDataUrl } = __m['teams'];
const { SEGMENTS } = __m['track'];
const { THEMES } = __m['themes'];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let w = null;
let tab = 'home';
// oblíbené kuličky (sdílené s živým přenosem v index.html)
const WFAV_KEY = 'marble-world-favs';
let wfav = new Set((() => { try { return JSON.parse(localStorage.getItem(WFAV_KEY)) || []; } catch { return []; } })());
const isWFav = (id) => wfav.has(+id);
function toggleWFav(id) {
  id = +id;
  if (wfav.has(id)) wfav.delete(id); else wfav.add(id);
  localStorage.setItem(WFAV_KEY, JSON.stringify([...wfav]));
}
const star = (m) => (m ? `<button class="wstar${isWFav(m.id) ? ' on' : ''}" data-fav="${m.id}" title="${isWFav(m.id) ? 'Odebrat z oblíbených' : 'Přidat do oblíbených'}">${isWFav(m.id) ? '★' : '☆'}</button>` : '');
const favCls = (m) => (m && isWFav(m.id) ? ' fav' : '');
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
const lgButtons = () => Array.from({ length: __m['world'].LEAGUES }, (_, i) => [String(i + 1), `${i + 1}. liga`]);
const lgShort = (k) => (k === QUAL ? 'Kval.' : `${k}. liga`);
const qStage = (m) => { const q = w.cur.q?.[m.sex]; return q ? q.r[m.id] || 0 : 0; };
const qStageName = (m) => { const st = qStage(m), q = w.cur.q?.[m.sex]; if (!st) return 'kvalifikace'; return st < (q?.st || 1) ? `vypadl(a) – ${QST[st].name.toLowerCase()}` : QST[st].name.toLowerCase(); };
const lgTag = (k) => `<span class="lgt l${k}">${lgShort(k)}</span>`;
const tierTag = (t) => `<span class="tier ${t}">${TIERS[t].icon} ${t === 'CUP' ? 'Pohár' : 'OH'}</span>`;
const TW = [['L1', '🏆 Mistr 1. ligy'], ['CUP', '🏆 Světový pohár'], ['OG', '🥇 Olympiáda'], ['L2', '2. liga'], ['L3', '3. liga'], ['L4', '4. liga'], ['L5', '5. liga'], ['Q', 'Kvalifikace']];
// pozice v lize z celkového pořadí
const posOf = (m) => {
  if (!m.rank || !m.lg) return null;
  let pre = 0;
  for (let k = 1; k < m.lg; k++) pre += w.lg[m.sex][k - 1]?.length ?? __m['world'].LG_SIZE;
  return m.rank - pre;
};
const where = (m) => (m.lg ? `${lgShort(m.lg)} · ${posOf(m)}.` : '');
const bestStr = (r) => (!r ? '' : r <= __m['world'].LEAGUES * __m['world'].LG_SIZE ? `${Math.ceil(r / __m['world'].LG_SIZE)}. liga · ${((r - 1) % __m['world'].LG_SIZE) + 1}.` : `${r}. celkově`);

function marblePic(m, size = 44) {
  const key = m.id + ':' + size;
  if (!pic.has(key)) pic.set(key, makeMarbleTexture({ id: 'M' + m.id, look: m.look }, size).toDataURL());
  return pic.get(key);
}
const mlink = (m, txt) => (m ? `<a class="ml${m.egg ? ' egg' : ''}${isWFav(m.id) ? ' fv' : ''}" data-m="${m.id}"><img class="mp" src="${marblePic(m)}">${esc(txt ?? shortName(m))}</a>` : '<span class="muted">?</span>');
const mid = (id) => mlink(id != null ? getMarble(w, id) : null);
const flag = (nat) => `<img class="fl" src="${flagPic[nat]}" title="${esc(NATIONS[nat]?.name || nat)}">`;
const natLink = (nat) => `<a class="nl" data-n="${nat}">${flag(nat)} ${esc(NATIONS[nat].name)}</a>`;
const dateStr = (day) => `${yr(seasonOf(day))} · den ${(((day % SEASON_DAYS) + SEASON_DAYS) % SEASON_DAYS) + 1}`;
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
    Kulička žije zhruba desetinu lidského života (~8 let); <b>jedna sezóna (100 dní) odpovídá zhruba jednomu lidskému roku</b>, takže kariéra trvá desítky sezón. Talenty smějí do kvalifikace už ve 14 letech.</p>
    <p>Svět začíná v roce <b>${YEAR0 + 1}</b> jedinou ligou o 8 kuličkách. Jak sport roste, přibývají místa i ligy
    (${ERAS.map((e) => `${e.from}: ${e.n}× ${e.size}`).join(' · ')}). Pod ligami je otevřená amatérská <b>kvalifikace</b>:
    <b>okresní přebor → krajský přebor → republikové finále</b>, odkud nejlepší postoupí do nejnižší ligy. Žádné přeskakování –
    kdo spadne, jezdí příští sezónu opravdu níž. Od roku 1925 se jezdí <b>Světový pohár</b>, od 1928 <b>olympiáda</b>, od 1950 <b>štafeta národů</b>.
    Ženy mají vlastní ligy. Za zemi se jezdí jen <b>olympiáda</b> a <b>smíšená štafeta národů</b>.
    Ve světě je ${NATION_IDS.length} zemí – kolik mají kuliček a jak dobře je trénují, záleží na počtu obyvatel a sportovní kultuře.</p>
    <p>Kterýkoli závod si můžeš pustit <b>naživo ve fyzice</b> – třeba jen kola 1. ligy.</p>
    <label>Seed světa <input id="worldSeed" placeholder="náhodný" size="16"></label>
    <label>Odsimulovat historii do roku <select id="preYears">${[0, 1930, 1950, 1975, 2000, 2026].map((y) => `<option value="${y}"${y === 1950 ? ' selected' : ''}>${y ? y : `žádná (start ${YEAR0 + 1})`}</option>`).join('')}</select></label>
    <button class="primary big" id="createBtn">🌱 Stvořit svět</button>
    <div id="progress" class="muted"></div></div>`;
  $('createBtn').onclick = async () => {
    const seed = $('worldSeed').value.trim() || undefined;
    w = createWorld(seed);
    const toYear = +$('preYears').value;
    if (toYear) {
      $('createBtn').disabled = true;
      const target = (toYear - YEAR0 - 1) * SEASON_DAYS, t0 = performance.now();
      while (w.day < target) {
        const until = performance.now() + 120;
        while (w.day < target && performance.now() < until) runDay(w);
        const done = w.day / target, el = (performance.now() - t0) / 1000;
        $('progress').innerHTML = `Plyne čas… rok <b>${yr(seasonOf(w.day))}</b> z ${toYear} · ${dateStr(w.day)} · ${Math.round(done * 100)} %<br>žije ${alive(w).length} kuliček, v archivu ${w.dead.length} · zbývá asi ${Math.round(el / done - el)} s`;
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
  $('date').innerHTML = `Sezóna <b>${yr(seasonOf(w.day))}</b> · den <b>${d}</b>/${SEASON_DAYS} <span class="muted">· ${rnd} </span>`;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  const fn = { home, today, leagues, season, archive, nations, marbles, history, records }[tab] || home;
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
    const r = (k === QUAL ? w.cur.tab[sx][qTab(qStage(m) || 1)]?.[m.id] : tabRow(w, sx, k, m.id)) || { p: 0, r: 0, w: 0, pod: 0 };
    const zone = k === QUAL ? (i < __m['world'].Q_UP && qStage(m) === 3 ? 'up' : '') : (k > 1 && i < __m['world'].MOVE ? 'up' : '') || (k === __m['world'].LEAGUES ? (i >= __m['world'].L5_STAY ? 'dn' : '') : (i >= n - __m['world'].MOVE && n > __m['world'].MOVE ? 'dn' : '')) || (k === 1 && i === 0 ? 'ch' : '');
    const val = r.p;
    const gap = opts.full && i > 0 && k !== QUAL ? `<td class="n muted">${val - (tabRow(w, sx, k, list[0].id)?.p || 0)}</td>` : opts.full ? '<td class="n muted">–</td>' : '';
    return `<tr class="${zone}${favCls(m)}"><td class="n"><b>${i + 1}.</b></td>${opts.full ? `<td>${move(m)}</td>` : ''}<td>${star(m)}${flag(m.nat)} ${mlink(m)}${opts.full && m.academy ? ` <span class="muted" title="akademie">✈</span>` : ''}</td>
      ${opts.full ? `<td>${ageStr(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="n">${r.r}</td><td class="n">${r.w || ''}</td><td class="n">${r.pod || ''}</td><td class="frm">${form(r)}</td>` : `<td class="n muted">${r.w ? r.w + '×🥇' : ''}</td>`}
      <td class="n"><b>${val}</b></td>${gap}</tr>`;
  }).join('');
  return `<table class="t lgtab"><tr><th class="n">#</th>${opts.full ? '<th></th>' : ''}<th>Kulička</th>${opts.full ? '<th>Věk</th><th class="n">OVR</th><th class="n">Z</th><th class="n">V</th><th class="n">Pód.</th><th>Forma</th>' : '<th></th>'}<th class="n">Body</th>${opts.full ? '<th class="n" title="ztráta na vedoucího">Ztráta</th>' : ''}</tr>${rows}</table>`;
}

// kvalifikační skupina (okres / kraj / finále)
function qualTable(sx, gi, opts = {}) {
  const q = w.cur.q?.[sx];
  const list = qualGroup(w, sx, gi);
  const adv = qualAdv(w, sx);
  const T = w.cur.tab[sx][qTab(q.st)] || {};
  const top = T[list[0]?.id]?.p || 0;
  const rows = (opts.limit ? list.slice(0, opts.limit) : list).map((m, i) => {
    const r = T[m.id] || { p: 0, r: 0, w: 0, pod: 0 };
    return `<tr class="${i < adv ? 'up' : ''}${favCls(m)}"><td class="n"><b>${i + 1}.</b></td><td>${star(m)}${flag(m.nat)} ${mlink(m)}</td>${opts.full ? `<td>${ageStr(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="n">${r.r}</td><td class="n">${r.w || ''}</td><td class="frm">${form(r)}</td>` : `<td class="n muted">${r.w ? r.w + '×🥇' : ''}</td>`}<td class="n"><b>${r.p}</b></td><td class="n muted">${i ? r.p - top : '–'}</td></tr>`;
  }).join('');
  return `<table class="t lgtab"><tr><th class="n">#</th><th>Kulička</th>${opts.full ? '<th>Věk</th><th class="n">OVR</th><th class="n">Z</th><th class="n">V</th><th>Forma</th>' : '<th></th>'}<th class="n">Body</th><th class="n">Ztráta</th></tr>${rows}</table>`;
}
function qualView(sx) {
  const q = w.cur.q?.[sx];
  if (!q) return '<p class="muted">Kvalifikace se rozlosuje s prvním kolem.</p>';
  const nq = alive(w).filter((m) => m.status === 'pro' && m.sex === sx && m.lg === QUAL).length;
  const steps = [1, 2, 3].map((st) => `<span class="qstep${q.st === st ? ' on' : q.st > st ? ' done' : ''}"><b>${st}. ${QST[st].name}</b><br><span class="muted">kola ${QST[st].from + 1}–${QST[st].to + 1}${st === 1 ? ` · postupuje ~40 %` : st === 2 ? ` · postupuje ${QST[2].size}` : ` · ${__m['world'].Q_UP} do ${lgName(__m['world'].LEAGUES)}`}</span></span>`).join('<span class="qarr">→</span>');
  const adv = qualAdv(w, sx);
  const S = QST[q.st];
  return `<p class="muted">Amatérská pyramida pro všech ${nq} profíků mimo ligy (i ty, kdo spadli z 5. ligy). Postup jen krok po kroku: okres → kraj → republikové finále → <b>${lgName(__m['world'].LEAGUES)}</b>.
    Ve skupinách ${q.st < 3 ? `postupuje prvních <b>${adv}</b>` : `postupuje prvních <b>${__m['world'].Q_UP}</b> rovnou do ${lgName(__m['world'].LEAGUES)}`}.</p>
    <div class="qsteps">${steps}</div>
    <h2>${S.name} – ${q.g.length} ${q.g.length === 1 ? 'skupina' : q.g.length < 5 ? 'skupiny' : 'skupin'}</h2>
    <div class="grid2 tight">${q.g.map((_, gi) => `<div><h3>${q.st === 3 ? '🏁 Republikové finále' : `${S.short} ${esc(q.gn[gi])}`}</h3>${qualTable(sx, gi, { full: q.g.length <= 2 })}</div>`).join('')}</div>`;
}

// ---------------------------------------------------------------- výsledky odjetých závodů
const MEDAL = ['🥇', '🥈', '🥉'];
const raceTk = (r) => (r.comp === 'league' ? (r.lg === QUAL && r.qst ? qTab(r.qst) : r.lg) : null);
function awardOf(r, i) {
  if (r.comp === 'league') return `+${LG_PTS[i] ?? 0} b.`;
  if (r.comp === 'kid' || r.comp === 'dorost') return POINTS[i] ? `+${POINTS[i]} b.` : '';
  if (r.comp === 'cup') return r.final ? MEDAL[i] || '' : i < 4 ? '<span class="adv">✅ postup</span>' : '<span class="out">vypadává</span>';
  return MEDAL[i] || '';
}
const timeGap = (r, i) => (r.t?.[i] == null ? '' : i === 0 ? `${r.t[0].toFixed(2)} s` : `+${(r.t[i] - r.t[0]).toFixed(2)} s`);
function resultRows(r, limit = 0) {
  if (r.comp === 'relay') return r.res.map((n, i) => `<tr><td class="n"><b>${i + 1}.</b></td><td>${flag(n)} ${esc(NATIONS[n]?.name || n)}</td><td class="muted">${timeGap(r, i)}</td><td class="n">${MEDAL[i] || ''}</td></tr>`).join('');
  const tk = raceTk(r), same = seasonOf(r.d) === seasonOf(w.day);
  const idx = r.res.map((id, i) => i);
  const show = limit && r.res.length > limit ? idx.filter((i) => i < limit || isWFav(r.res[i])) : idx;
  return show.map((i) => {
    const m = getMarble(w, r.res[i]);
    const tot = tk && same && m ? w.cur.tab[r.sx]?.[tk]?.[m.id]?.p : null;
    return `<tr class="${favCls(m)}${i === 0 ? ' win' : ''}"><td class="n"><b>${i + 1}.</b></td><td>${star(m)}${m ? flag(m.nat) : ''} ${mlink(m)}</td><td class="muted n">${timeGap(r, i)}</td><td class="n">${awardOf(r, i)}</td>${tk ? `<td class="n muted">${tot != null ? tot + ' b.' : ''}</td>` : ''}</tr>`;
  }).join('') + (show.length < r.res.length ? `<tr><td colspan="5" class="muted">… a dalších ${r.res.length - show.length}</td></tr>` : '');
}
function resultCard(r) {
  const head = r.comp === 'league' ? lgTag(r.lg) + ' ' : r.tier ? tierTag(r.tier) + ' ' : r.comp === 'relay' ? '🏃 ' : '';
  return `<div class="race res ${r.comp} ${r.lg ? 'l' + r.lg : ''}"><div class="rh"><b>${head}${esc(r.title)}</b><span class="muted">📍 ${esc(r.venue || '')}${r.live ? ' · <span class="tag">živě</span>' : ''}</span><button data-race="${r.id}">📋 Celý výsledek</button></div>
    <table class="t small">${resultRows(r, 8)}</table></div>`;
}
function raceResult(id) {
  const r = w.races.find((q) => q.id === id);
  if (!r) return '<p>Výsledek už není v archivu.</p>';
  const tk = raceTk(r);
  const how = r.comp === 'league' ? `body ${LG_PTS.slice(0, 6).join('-')}…` : r.comp === 'cup' ? (r.final ? 'finále – medaile' : 'první 4 postupují') : r.comp === 'relay' ? 'štafeta – medaile' : `body ${POINTS.join('-')}`;
  return `<div class="prof"><h2>${r.tier ? tierTag(r.tier) + ' ' : r.comp === 'league' ? lgTag(r.lg) + ' ' : ''}${esc(r.title)}</h2>
    <p class="muted">${dateStr(r.d)} · 📍 ${esc(r.venue || '')}${r.live ? ' · <b>odjeto naživo</b>' : ' · simulováno'} · ${how}</p>
    <p class="obs">${(r.seq || []).map((k) => `<span class="ob ${k}">${SEGMENTS[k]?.name || k}</span>`).join('')}</p>
    <table class="t"><tr><th class="n">#</th><th>${r.comp === 'relay' ? 'Země' : 'Kulička'}</th><th class="n">Čas</th><th class="n">Zisk</th>${tk ? '<th class="n">Celkem v tabulce</th>' : ''}</tr>${resultRows(r)}</table></div>`;
}

// oblíbení: body, pořadí a odstupy
function favInfo(m) {
  if (m.died !== null) return { m, comp: '✝ zesnulý', key: 9e9 };
  if (m.status !== 'pro') {
    const J = w.cur.junior[m.status]?.[m.id];
    return { m, comp: stat(m), pts: J?.pts ?? null, key: 8e9 - (J?.pts || 0), grp: 'J' + m.status };
  }
  if (!m.lg) return { m, comp: stat(m), key: 8.5e9 };
  if (m.lg === QUAL) {
    const q = w.cur.q?.[m.sex];
    const gi = q ? q.g.findIndex((gr) => gr.includes(m.id)) : -1;
    if (gi < 0 || qStage(m) < q.st) return { m, comp: `Kval. · ${qStageName(m)}`, key: 7e9 + (m.rank || 9999) };
    const list = qualGroup(w, m.sex, gi), T = w.cur.tab[m.sex][qTab(q.st)] || {};
    const pos = list.indexOf(m), p = T[m.id]?.p || 0;
    return { m, comp: `${QST[q.st].short}${q.st < 3 ? ' ' + q.gn[gi] : ''}`, pos: pos + 1, pts: p, lead: (T[list[0].id]?.p || 0) - p, above: pos > 0 ? (T[list[pos - 1].id]?.p || 0) - p : null, zone: pos < qualAdv(w, m.sex) ? 'up' : '', key: 6e9 + (m.rank || 9999), grp: `Q${m.sex}${gi}`, row: T[m.id] };
  }
  const k = m.lg, list = standings(w, m.sex, k), pos = list.indexOf(m), row = tabRow(w, m.sex, k, m.id), p = row?.p || 0;
  const n = list.length;
  const zone = (k > 1 && pos < __m['world'].MOVE) ? 'up' : (k === __m['world'].LEAGUES ? pos >= L5_STAY : pos >= n - __m['world'].MOVE) ? 'dn' : k === 1 && pos === 0 ? 'ch' : '';
  return { m, comp: lgTag(k) + (m.sex === 'f' ? ' ♀' : ''), pos: pos + 1, pts: p, lead: (tabRow(w, m.sex, k, list[0].id)?.p || 0) - p, above: pos > 0 ? (tabRow(w, m.sex, k, list[pos - 1].id)?.p || 0) - p : null, zone, key: m.rank || 9999, grp: `L${m.sex}${k}`, row };
}
function favPanel() {
  const list = [...wfav].map((id) => getMarble(w, id)).filter(Boolean).map(favInfo).sort((a, b) => a.key - b.key);
  if (!list.length) return `<h2>★ Moji oblíbení</h2><p class="muted">Klikni na <b>☆</b> u kuličky v kterékoli tabulce (Přehled, Ligy, Dnes, Kuličky, profil). Tady pak uvidíš, kolik mají bodů, kolik ztrácí na vedoucího a kolik je mezi nimi. V živém přenosu budou zvýraznění na trati.</p>`;
  const zl = { up: '<span class="adv">⬆ postup</span>', dn: '<span class="out">⬇ sestup</span>', ch: '🏆 vede' };
  const rows = list.map((x, i) => {
    const prev = list.slice(0, i).reverse().find((y) => y.grp && y.grp === x.grp);
    const last = x.m.died === null ? w.races.find((r) => r.res.includes(x.m.id)) : null;
    const lp = last ? last.res.indexOf(x.m.id) : -1;
    return `<tr class="fav"><td>${star(x.m)}${flag(x.m.nat)} ${mlink(x.m)}</td><td>${x.comp}</td><td class="n">${x.pos ? `<b>${x.pos}.</b>` : ''}</td><td class="n"><b>${x.pts ?? ''}</b></td>
      <td class="n muted">${x.lead ? '−' + x.lead : x.pos === 1 ? 'vede' : ''}</td><td class="n muted">${x.above ? '−' + x.above : ''}</td>
      <td class="small">${prev ? `${x.pts - prev.pts > 0 ? '+' : x.pts - prev.pts < 0 ? '−' : ''}${Math.abs(x.pts - prev.pts)} b. na ★ ${esc(shortName(prev.m))}` : ''}</td>
      <td>${zl[x.zone] || ''}</td><td class="frm">${form(x.row)}</td>
      <td class="small">${last ? `<a data-race="${last.id}">${lp + 1}. ${awardOf(last, lp)}</a> <span class="muted">${esc(last.title.split(' · ')[0])}</span>` : ''}</td></tr>`;
  }).join('');
  return `<h2>★ Moji oblíbení</h2><table class="t favtab"><tr><th>Kulička</th><th>Soutěž</th><th class="n">Pořadí</th><th class="n">Body</th><th class="n" title="ztráta na vedoucího">Na 1.</th><th class="n" title="ztráta na kuličku před sebou">Na před.</th><th>Mezi oblíbenými</th><th>Zóna</th><th>Forma</th><th>Poslední závod</th></tr>${rows}</table>`;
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
  return `<section class="favbox">${favPanel()}</section><div class="grid2">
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
          const tr = r.comp === 'league' ? tabRow(w, r.sx, k === QUAL && r.qst ? qTab(r.qst) : k, m.id) : null;
          return `<tr class="${favCls(m)}"><td class="n muted">${r.comp === 'league' && k !== QUAL ? posOf(m) + '.' : m.lg ? lgShort(m.lg) : ''}</td><td>${star(m)}${flag(m.nat)} ${mlink(m)}</td><td class="n">${ovr(m, w.day)}</td><td class="muted">⌀${(c.phys.r * 2).toFixed(0)} · ${(c.phys.w * 20).toFixed(1)} g</td>${r.comp === 'league' ? `<td class="n"><b>${tr?.p || 0}</b> <span class="muted">b.</span></td>` : ''}</tr>`;
        }).join('')}</table>`}
    </div>`;
  };
  const races = plan.races.filter((r) => !tdSex || r.comp === 'relay' || (r.sx || '') === tdSex || (!r.sx && r.comp === 'kid'));
  const groups = [...lgButtons(), [String(QUAL), 'Kvalifikace'], ['cup', 'Poháry'], ['youth', 'Mládež'], ['all', 'Vše']];
  const cnt = (gk) => races.filter((r) => gk === 'all' || raceGroup(r) === gk).length;
  const bar = groups.map(([k, t]) => `<button data-td="${k}" class="${tdSel === k ? 'active' : ''}">${t}${cnt(k) ? ` <span class="cnt">${cnt(k)}</span>` : ''}</button>`).join('') + '<span class="sep"></span>' +
    [['', 'Oba'], ['m', '♂'], ['f', '♀']].map(([k, t]) => `<button data-tdsx="${k}" class="sxb ${tdSex === k ? 'active' : ''}">${t}</button>`).join('');
  const shown = races.filter((r) => tdSel === 'all' || raceGroup(r) === tdSel).sort((a, b) => (a.lg || 9) - (b.lg || 9) || (a.sx === 'f') - (b.sx === 'f') || (b.final ? 1 : 0) - (a.final ? 1 : 0));
  const other = races.filter((r) => !shown.includes(r) && (r.comp === 'cup' || r.comp === 'relay'));
  const nd = nextLeagueDay();
  const empty = !shown.length ? `<p class="muted">Dnes tu nic není.${nd && nd !== dayInSeason(w.day) ? ` Příští kolo lig je ${nd}. den.` : ''} <button data-skip="1">⏭ Přeskočit na další kolo</button></p>` : '';
  const lgSel = +tdSel;
  const recent = w.races.filter((r) => (lgSel ? r.comp === 'league' && r.lg === lgSel : tdSel === 'cup' ? r.comp === 'cup' || r.comp === 'relay' : r.comp === 'league' && r.lg === 1) && (!tdSex || !r.sx || r.sx === tdSex)).slice(0, 30);
  // naposledy odjeté závody v této skupině → výsledkové karty
  const pastG = w.races.filter((r) => (tdSel === 'all' || (r.comp === 'league' ? String(r.lg) : r.comp === 'cup' || r.comp === 'relay' ? 'cup' : 'youth') === tdSel) && (!tdSex || !r.sx || r.sx === tdSex));
  const lastD = pastG[0]?.d;
  const lastRes = lastD != null ? pastG.filter((r) => r.d === lastD).sort((a, b) => (a.lg || 9) - (b.lg || 9) || (a.sx === 'f') - (b.sx === 'f')).slice(0, 24) : [];
  const resBlock = lastRes.length ? `<h2>📋 Výsledky – ${dateStr(lastD)}${lastD === w.day - 1 ? ' <span class="muted">(právě odsimulováno)</span>' : ''}</h2><div class="races">${lastRes.map(resultCard).join('')}</div>` : '';
  return `<h2>🏁 Dnes – ${dateStr(w.day)}</h2><div class="subtabs">${bar}</div>
    ${resBlock}
    ${empty}
    ${other.length ? `<p class="hotline">Dnes se jede i ${[...new Set(other.map((r) => r.comp === 'relay' ? '🏃 štafeta národů' : TIERS[r.tier].icon + ' ' + TIERS[r.tier].name))].join(', ')} – <a data-td="cup">ukázat</a>.</p>` : ''}
    <div class="races">${shown.map(card).join('')}</div>
    ${lgSel && lgSel <= __m['world'].LEAGUES ? `<div class="grid2 tight">${SEXES.filter((sx) => !tdSex || sx === tdSex).map((sx) => `<div><h2>${lgName(lgSel)} – ${SXN[sx]}</h2>${leagueTable(sx, lgSel)}</div>`).join('')}</div>` : ''}
    <h2>🗒 Poslední výsledky</h2>
    <table class="t">${recent.map((r) => {
      if (r.comp === 'relay') return `<tr class="click" data-race="${r.id}"><td class="muted">${dateStr(r.d)}</td><td>🏃 ${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${flag(r.res[0])} ${NATIONS[r.res[0]].name}</td><td class="muted">${r.res.slice(1, 3).map((n) => NATIONS[n].name).join(', ')}</td></tr>`;
      return `<tr class="click" data-race="${r.id}"><td class="muted">${dateStr(r.d)}</td><td>${r.tier ? tierTag(r.tier) + ' ' : ''}${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${mid(r.res[0])}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`;
    }).join('') || '<tr><td class="muted">Zatím nic.</td></tr>'}</table>`;
}

// průběžná tabulka ligy pro živý přenos (body před závodem, kolik kol zbývá, postupová a sestupová pásma)
function liveTable(r) {
  if (r.comp !== 'league' || r.lg === QUAL) return null;
  const k = r.lg, sx = r.sx;
  return {
    name: `${lgName(k)}${sx === 'f' ? ' žen' : ''}`, left: ROUNDS - r.rnd, pts: LG_PTS, champ: k === 1 ? (__m['world'].LEAGUES === 1 ? 'mistr ligy' : 'mistr 1. ligy') : null,
    up: k > 1 ? MOVE : 0, down: k === __m['world'].LEAGUES ? __m['world'].LG_SIZE - L5_STAY : __m['world'].MOVE,
    rows: standings(w, sx, k).map((m) => { const t = tabRow(w, sx, k, m.id) || {}; return { id: 'M' + m.id, name: shortName(m), p: t.p || 0, w: t.w || 0 }; }),
  };
}
async function goLive(raceId) {
  const r = planDay(w).races.find((q) => q.id === raceId);
  if (!r) return;
  await saveWorld(w);
  localStorage.setItem(LIVE_KEY, JSON.stringify({
    raceId: r.id, day: w.day, title: r.title, venue: r.track.venue, seq: r.track.seq, seed: `${r.track.seed}:${w.day}:${r.id}`, trackSeed: r.track.seed, theme: r.track.theme,
    // bodování přesně podle toho, jak výsledek zapíše svět (liga 25-20-16…, žáci/dorost 10-8-6…, pohár postup/medaile)
    scoring: r.comp === 'league' ? { kind: 'pts', pts: LG_PTS, label: 'body do ligy' }
      : r.comp === 'relay' ? { kind: 'medals', label: 'štafeta – medaile' }
        : r.comp === 'cup' ? (r.final ? { kind: 'medals', label: 'finále – medaile' } : { kind: 'advance', n: 4, label: 'první 4 postupují' })
          : { kind: 'pts', pts: [10, 8, 6, 5, 4, 3, 2, 1], label: 'body do juniorské tabulky' },
    racers: r.comp === 'relay' ? r.teams.map((t) => toRelayRacer(w, t, r.track.map)) : r.entrants.map((id) => toRacer(w, w.marbles[id], r.track.map)),
 
    table: liveTable(r),
  }));
  location.href = 'index.html?live=1';
}

// ---------------------------------------------------------------- ligy
let lgSex = 'm', lgView = '1';
function leagues() {
  const tabs = SEXES.map((sx) => `<button data-lsex="${sx}" class="sxb ${lgSex === sx ? 'active' : ''}">${SXN[sx]}</button>`).join('') + '<span class="sep"></span>' +
    [...lgButtons(), [String(QUAL), 'Kvalifikace'], ['all', 'Všechny ligy'], ['kid', 'Žáci'], ['dorost', 'Dorost']]
      .map(([k, t]) => `<button data-lv="${k}" class="${lgView === k ? 'active' : ''}">${t}</button>`).join('');
  const d = dayInSeason(w.day);
  const played = Math.min(ROUNDS, Math.floor((d - 3) / WEEK_DAYS) + (isLeagueDay(d) ? 0 : 1));
  let body = '';
  const k = +lgView;
  if (k) {
    const bottom = `${__m['world'].L5_STAY < __m['world'].LG_SIZE ? `<b>${__m['world'].L5_STAY + 1}.–${__m['world'].LG_SIZE}. padá do kvalifikace</b>, místo nich přijde ${__m['world'].Q_UP} nejlepších z republikového finále` : ''}`;
    const note = __m['world'].LEAGUES === 1 ? `Jediná profesionální liga (${__m['world'].LG_SIZE} kuliček). Vítěz po ${ROUNDS} kolech je <b>mistr ligy</b>; ${bottom}.`
      : k === 1 ? `Elita. Vítěz po ${ROUNDS} kolech je <b>mistr 1. ligy</b>, ${__m['world'].MOVE} poslední sestupují do 2. ligy.`
        : k === __m['world'].LEAGUES ? `Nejnižší profesionální liga. ${__m['world'].MOVE} nejlepší postupují do ${lgName(k - 1)}, ${bottom}.`
          : `${__m['world'].MOVE} nejlepší postupují do ${lgName(k - 1)}, ${__m['world'].MOVE} poslední sestupují do ${lgName(k + 1)}.`;
    body = k === QUAL ? qualView(lgSex) : `<p class="muted">${note} Kdo sestoupí, jezdí příští sezónu opravdu níž – zpátky se musí probojovat. Odjeto ${Math.max(0, played)}/${ROUNDS} kol. Body za umístění: ${LG_PTS.slice(0, 10).join(', ')}…</p>${leagueTable(lgSex, k, { full: true })}`;
  } else if (lgView === 'all') {
    body = `<div class="grid2 tight">${Array.from({ length: __m['world'].LEAGUES }, (_, i) => i + 1).map((q) => `<div><h3>${lgName(q)}</h3>${leagueTable(lgSex, q)}</div>`).join('')}<div><h3>Kvalifikace (top 16)</h3>${leagueTable(lgSex, QUAL, { limit: 16 })}</div></div>`;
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
  return `<h2>🗓 Sezóna ${yr(s)}</h2>
    <div class="grid2"><section><h3>Kola 1. ligy – vítězové</h3><p class="muted">Ligy jedou každý 5. den (3., 8., 13. … 98. den), ${__m['world'].LEAGUES === 1 ? 'liga' : `všech ${__m['world'].LEAGUES} lig`} a kvalifikace najednou.</p>
    <table class="t cal"><tr><th class="n">Kolo</th><th></th><th>Místo</th><th>♂ Vítěz</th><th>♀ Vítězka</th></tr>${rows}</table></section>
    <section><h3>Poháry a reprezentace</h3><table class="t">
      ${evRow('CUP', CUP_DAY, 'Světový pohár')}
      ${isOlyS(s) ? evRow('OG', OLY_DAY, 'Olympijské hry') : `<tr><td colspan="3" class="muted">🏅 Olympiáda je jednou za 4 sezóny – příště v sezóně ${[1, 2, 3, 4].map((q) => s + q).find(isOlyS)}.</td></tr>`}
      <tr><td>🏃 <b>Smíšená štafeta národů</b><br><span class="muted small">${RELAY_DAY}. den · 8 nejlepších zemí, 2 muži + 2 ženy</span></td><td colspan="2">${w.cur.relay ? `🥇 ${flag(w.cur.relay)} ${NATIONS[w.cur.relay].name}` : ''}</td></tr></table>
      <p class="muted">Světový pohár: všech ${__m['world'].LEAGUES * __m['world'].LG_SIZE} kuliček z lig + ${CUP_QUAL} nejlepších z kvalifikace, vyřazovací rozjížďky po 8, postupují první čtyři. Tady se rodí senzace – kulička z nižší ligy může vyřadit mistra.
      Olympiáda: nejlepší podle lig, nejvýš 2 kuličky za zemi.</p>
      <h3>Body v lize</h3><table class="t small"><tr>${LG_PTS.map((_, i) => `<th class="n">${i + 1}.</th>`).join('')}</tr><tr>${LG_PTS.map((p) => `<td class="n">${p}</td>`).join('')}</tr></table>
    </section></div>`;
}


// ---------------------------------------------------------------- archiv: prohlížeč sezón, závodů a statistiky po kolech
const arc = { s: 0, sx: 'm', c: '1', r: 0, pick: new Set() };
const RCOL = ['#ffd166', '#5ad1ff', '#ff6b8b', '#8be07a', '#c792ea', '#ff9f43', '#4dd0c4', '#f78fb3'];
function lgSeason(S, sx, k) {
  const races = w.races.filter((r) => r.comp === 'league' && r.lg === k && r.sx === sx && seasonOf(r.d) === S).sort((a, b) => a.d - b.d);
  const ids = [...new Set(races.flatMap((r) => r.res))];
  const T = Object.fromEntries(ids.map((id) => [id, { id, p: 0, w: 0, pod: 0, r: 0, sum: 0, pos: [], rank: [], got: [] }]));
  const order = () => Object.values(T).sort((a, b) => b.p - a.p || b.w - a.w || b.pod - a.pod || a.sum / (a.r || 1) - b.sum / (b.r || 1));
  races.forEach((r, n) => {
    const seen = new Set();
    r.res.forEach((id, i) => { const x = T[id]; seen.add(id); x.p += LG_PTS[i] ?? 0; x.r++; x.sum += i + 1; if (!i) x.w++; if (i < 3) x.pod++; x.pos[n] = i + 1; x.got[n] = LG_PTS[i] ?? 0; });
    for (const x of Object.values(T)) if (!seen.has(x.id)) { x.pos[n] = null; x.got[n] = 0; }
    order().forEach((x, i) => { x.rank[n] = i + 1; x.pts = x.pts || []; x.pts[n] = x.p; });
  });
  return { races, T, ids };
}
// tabulka po kole n (počítá se znovu jen po dané kolo)
function tableAfter(L, n) {
  return Object.values(L.T).map((x) => {
    const p = x.pts?.[n - 1] ?? 0, rk = x.rank[n - 1], prev = n > 1 ? x.rank[n - 2] : null;
    let w0 = 0, pod = 0, r = 0, sum = 0;
    for (let i = 0; i < n; i++) { const q = x.pos[i]; if (q == null) continue; r++; sum += q; if (q === 1) w0++; if (q <= 3) pod++; }
    return { ...x, p, rk, prev, w: w0, pod, r, avg: r ? sum / r : null, last: x.pos[n - 1], lastPts: x.got[n - 1] };
  }).sort((a, b) => a.rk - b.rk);
}
function rankChart(L, n, sel) {
  const N = L.ids.length, R = L.races.length;
  if (R < 2 || !sel.length) return '';
  const W = 640, H = 34 + N * 16, x0 = 34, x1 = W - 130, y = (rk) => 18 + (rk - 1) * 16, x = (i) => x0 + (R === 1 ? 0 : (i * (x1 - x0)) / (R - 1));
  let svg = `<line x1="${x(n - 1)}" y1="8" x2="${x(n - 1)}" y2="${H - 10}" class="cur"/>`;
  for (let k = 1; k <= N; k++) svg += `<text x="${x0 - 8}" y="${y(k) + 4}" class="ax" text-anchor="end">${k}.</text>`;
  for (let i = 0; i < R; i++) svg += `<text x="${x(i)}" y="${H - 2}" class="ax" text-anchor="middle">${i + 1}</text>`;
  sel.forEach((id, j) => {
    const t = L.T[id], m = getMarble(w, id), col = RCOL[j % RCOL.length];
    const pts = t.rank.map((rk, i) => `${x(i).toFixed(1)},${y(rk)}`).join(' ');
    svg += `<polyline points="${pts}" style="stroke:${col}" class="ln${isWFav(id) ? ' fv' : ''}"/>`;
    svg += `<circle cx="${x(n - 1)}" cy="${y(t.rank[n - 1])}" r="4.5" style="fill:${col}"/>`;
    svg += `<text x="${x1 + 8}" y="${y(t.rank[R - 1]) + 4}" style="fill:${col}" class="lb" data-m="${id}">${t.rank[R - 1]}. ${esc(m ? shortName(m) : '?')}</text>`;
  });
  return `<div class="rchart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMin meet">${svg}</svg></div>`;
}
function archive() {
  const cur = seasonOf(w.day);
  if (!arc.s || arc.s > cur) arc.s = cur;
  const S = arc.s, era = eraOf(yr(S));
  const seasons = Array.from({ length: cur }, (_, i) => cur - i);
  const head = `<div class="subtabs"><button data-arcs="${Math.max(1, S - 1)}" ${S <= 1 ? 'disabled' : ''}>◀</button>
    <select id="arcS">${seasons.map((q) => `<option value="${q}"${q === S ? ' selected' : ''}>${yr(q)}${q === cur ? ' (probíhá)' : ''}</option>`).join('')}</select>
    <button data-arcs="${Math.min(cur, S + 1)}" ${S >= cur ? 'disabled' : ''}>▶</button><span class="sep"></span>
    ${SEXES.map((sx) => `<button data-asx="${sx}" class="sxb ${arc.sx === sx ? 'active' : ''}">${SXN[sx]}</button>`).join('')}<span class="sep"></span>
    ${Array.from({ length: era.n }, (_, i) => `<button data-ac="${i + 1}" class="${arc.c === String(i + 1) ? 'active' : ''}">${i + 1}. liga</button>`).join('')}
    <button data-ac="cup" class="${arc.c === 'cup' ? 'active' : ''}">🏆 Poháry a OH</button><button data-ac="q" class="${arc.c === 'q' ? 'active' : ''}">Kvalifikace</button></div>`;
  const list = (rs) => rs.length ? `<table class="t">${rs.map((r) => r.comp === 'relay'
    ? `<tr class="click" data-race="${r.id}"><td class="muted">${dateStr(r.d)}</td><td>🏃 ${esc(r.title)}</td><td>🥇 ${flag(r.res[0])} ${esc(NATIONS[r.res[0]]?.name || '')}</td><td class="muted">${r.res.slice(1, 3).map((q) => NATIONS[q]?.name || q).join(', ')}</td></tr>`
    : `<tr class="click${r.res.slice(0, 3).some(isWFav) ? ' fav' : ''}" data-race="${r.id}"><td class="muted">${dateStr(r.d)}</td><td>${r.tier ? tierTag(r.tier) + ' ' : ''}${esc(r.title)}${r.live ? ' <span class="tag">živě</span>' : ''}</td><td>🥇 ${mid(r.res[0])}</td><td class="muted">${r.res.slice(1, 3).map((id) => { const m = getMarble(w, id); return m ? shortName(m) : '?'; }).join(', ')}</td></tr>`).join('')}</table>` : '<p class="muted">Žádné závody v archivu.</p>';
  if (arc.c === 'cup') {
    const rs = w.races.filter((r) => (r.comp === 'cup' || r.comp === 'relay') && seasonOf(r.d) === S && (!r.sx || r.sx === arc.sx)).sort((a, b) => a.d - b.d);
    return `${head}<h2>🏆 Poháry, olympiáda a štafeta ${yr(S)}</h2>${list(rs)}`;
  }
  if (arc.c === 'q') {
    const rs = w.races.filter((r) => r.comp === 'league' && r.lg === QUAL && r.sx === arc.sx && seasonOf(r.d) === S).sort((a, b) => a.d - b.d);
    return `${head}<h2>Kvalifikace ${yr(S)}${sxs2(arc.sx)}</h2><p class="muted">Kvalifikační závody se archivují jen pro letošní a loňskou sezónu.</p>${list(rs)}`;
  }
  const k = Math.min(+arc.c || 1, era.n);
  const L = lgSeason(S, arc.sx, k), R = L.races.length;
  if (!R) return `${head}<p class="muted">V téhle sezóně ${lgName(k)} zatím nejela${S < cur ? ' (nebo už je mimo archiv)' : ''}.</p>`;
  const n = arc.r && arc.r <= R ? arc.r : R;
  const rows = tableAfter(L, n);
  const lead = rows[0]?.p || 0, H = w.history.find((h) => h.s === S)?.lg?.[arc.sx], done = n === R && S < cur;
  const left = (S === cur ? ROUNDS : R) - n;
  const ups = done && H ? new Set(H.up?.[k - 1] || []) : new Set(), dns = done && H ? new Set(H.down?.[k] || []) : new Set();
  if (!arc.pick.size) rows.slice(0, 4).forEach((x) => arc.pick.add(x.id));
  const sel = rows.filter((x) => arc.pick.has(x.id) || isWFav(x.id)).map((x) => x.id);
  const mv = (x) => (x.prev == null ? '' : x.prev > x.rk ? `<span class="up">▲${x.prev - x.rk}</span>` : x.prev < x.rk ? `<span class="dn">▼${x.rk - x.prev}</span>` : '<span class="muted">=</span>');
  const tr = rows.map((x, i) => {
    const m = getMarble(w, x.id);
    const zone = done ? (k === 1 && i === 0 ? 'ch' : ups.has(x.id) ? 'up' : dns.has(x.id) ? 'dn' : '') : '';
    const can = left * LG_PTS[0] + x.p >= lead; // ještě matematicky může vyhrát
    return `<tr class="${zone}${favCls(m)}"><td class="n"><b>${x.rk}.</b></td><td>${mv(x)}</td><td>${star(m)}${m ? flag(m.nat) : ''} ${mlink(m)}${ups.has(x.id) ? ' ⬆' : dns.has(x.id) ? ' ⬇' : ''}</td>
      <td class="n">${x.last ? `<a data-race="${L.races[n - 1].id}">${x.last}.</a> <span class="muted">+${x.lastPts}</span>` : '<span class="muted">–</span>'}</td>
      <td class="n">${x.r}</td><td class="n">${x.w || ''}</td><td class="n">${x.pod || ''}</td><td class="n muted">${x.avg ? x.avg.toFixed(1) : ''}</td>
      <td class="n"><b>${x.p}</b></td><td class="n muted">${i ? x.p - lead : '–'}</td>
      <td class="n">${left && i && can ? '<span class="muted" title="ještě může vyhrát">🔓</span>' : ''}</td>
      <td><input type="checkbox" data-apick="${x.id}" ${sel.includes(x.id) ? 'checked' : ''} title="Zobrazit v grafu"></td></tr>`;
  }).join('');
  const chips = L.races.map((r, i) => `<button data-ar="${i + 1}" class="rchip${i + 1 === n ? ' active' : ''}" title="${esc(r.venue || '')} · 🥇 ${esc(shortName(getMarble(w, r.res[0]) || { first: '?', last: '' }))}">${i + 1}</button>`).join('');
  const champ = done && k === 1 ? rows[0] : null;
  return `${head}<h2>${lgName(k)}${sxs2(arc.sx)} ${yr(S)} – ${n === R && S < cur ? 'konečná tabulka' : `po ${n}. kole`}</h2>
    <div class="rnav"><button data-ar="${Math.max(1, n - 1)}" ${n <= 1 ? 'disabled' : ''}>◀</button><input type="range" id="arcR" min="1" max="${R}" value="${n}"><button data-ar="${Math.min(R, n + 1)}" ${n >= R ? 'disabled' : ''}>▶</button>
      <span>Kolo <b>${n}</b> z ${S === cur ? ROUNDS : R}${left > 0 ? ` · zbývá ${left} kol, ve hře až ${left * LG_PTS[0]} b.` : ''}</span>
      <button data-race="${L.races[n - 1].id}">📋 Výsledek ${n}. kola</button></div>
    <div class="rchips">${chips}</div>
    ${champ ? `<p class="champ">🏆 Mistr: ${mid(champ.id)} · ${champ.p} b., ${champ.w}× vítěz</p>` : ''}
    <div class="grid2 arcg"><section><table class="t lgtab"><tr><th class="n">#</th><th></th><th>Kulička</th><th class="n">Kolo</th><th class="n">Z</th><th class="n">V</th><th class="n">Pód.</th><th class="n" title="průměrné umístění">Ø</th><th class="n">Body</th><th class="n">Ztráta</th><th></th><th title="v grafu">📈</th></tr>${tr}</table></section>
    <section><h3>📈 Vývoj pořadí v tabulce</h3><p class="muted small">Zaškrtni kuličky v tabulce (oblíbené ★ jsou vidět vždy). Svislá čára = vybrané kolo.</p>${rankChart(L, n, sel)}
    <h3>Body v jednotlivých kolech</h3>${pointsGrid(L, sel, n)}</section></div>`;
}
const sxs2 = (sx) => (sx === 'f' ? ' · ženy' : ' · muži');
function pointsGrid(L, sel, n) {
  if (!sel.length) return '';
  return `<table class="t small pgrid"><tr><th></th>${L.races.map((_, i) => `<th class="n${i + 1 === n ? ' on' : ''}">${i + 1}</th>`).join('')}</tr>${sel.map((id, j) => {
    const t = L.T[id], m = getMarble(w, id);
    return `<tr><td style="color:${RCOL[j % RCOL.length]}">${esc(m ? shortName(m) : '?')}</td>${L.races.map((_, i) => { const q = t.pos[i]; return `<td class="n${i + 1 === n ? ' on' : ''} ${q === 1 ? 'w' : q && q <= 3 ? 'p' : ''}">${q ?? '·'}</td>`; }).join('')}</tr>`;
  }).join('')}</table>`;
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
    return { n, N: NATIONS[n], alive: ms.length, pm: pros.filter((m) => m.sex === 'm').length, pf: pros.filter((m) => m.sex === 'f').length, l1: pros.filter((m) => m.lg === 1).length, lgs: pros.filter((m) => m.lg && m.lg <= __m['world'].LEAGUES).length, bm: best('m'), bf: best('f'), S };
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
  return `<table class="t"><tr><th>Kulička</th>${cols.map((c) => `<th class="${c === 'age' || c === 'status' || c === 'lg' || c === 'best' ? '' : 'n'}">${H[c]}</th>`).join('')}</tr>${list.map((m) => `<tr class="${favCls(m)}"><td>${star(m)}${flag(m.nat)} ${sexIcon(m)} ${mlink(m)}</td>${cols.map((c) => {
    switch (c) {
      case 'ovr': return `<td class="n"><b>${m.died === null ? ovr(m, w.day) : m.peak || '–'}</b></td>`;
      case 'age': return `<td>${ageStr(m)}</td>`;
      case 'wins': return `<td class="n">${m.career.wins}</td>`;
      case 'races': return `<td class="n">${m.career.races}</td>`;
      case 'titles': return `<td class="n">${titleCount(m) || ''}</td>`;
      case 'champ': return `<td class="n">${m.tw?.L1 || ''}</td>`;
      case 'lg': return `<td>${m.lg && m.died === null ? (m.lg === QUAL ? `${lgTag(m.lg)} <span class="muted">${qStageName(m)}</span>` : `${lgTag(m.lg)} ${posOf(m)}.`) : '<span class="muted">–</span>'}</td>`;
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
    <tr><td rowspan="2"><a class="click" data-arcs="${h.s}" title="Otevřít v archivu"><b>${yr(h.s)}</b> 📚</a></td><td>♂</td>${row(h, 'm')}<td rowspan="2">${nat(h.relay)}</td><td>${mid(h.awards.rookie)}</td></tr>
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
    return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polyline points="${xs.map((x, i) => `${x},${ys[i]}`).join(' ')}" /></svg><div class="muted">vývoj hodnocení po sezónách (${yr(hist[0][0])}–${yr(hist[hist.length - 1][0])})</div>`;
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
      <div><h2>${star(m)} ${flag(m.nat)} ${esc(fullName(m))}</h2>
      <p>${sexIcon(m)} ${stat(m)} · ${ageStr(m)} · ${natLink(m.nat)}${m.academy ? ` · ✈ akademie: ${natLink(m.academy)}` : ''}</p>
      <p class="muted">${g(m, 'Narozen', 'Narozena')} ${dateStr(m.born)}${deadRec ? ` · ${g(m, 'zemřel', 'zemřela')} ${dateStr(m.died)}` : ''}${m.proSince != null ? ` · profi od ${yr(Math.max(1, m.proSince))}` : ''}</p>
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
      ${seasons.length ? `<h3>Po sezónách</h3><table class="t small"><tr><th>Rok</th><th>Kategorie</th><th>Liga</th><th class="n">Závody</th><th class="n">Výhry</th><th class="n">Tituly</th><th class="n">Body</th></tr>${seasons.map((r) => `<tr><td>${yr(r.s)}</td><td>${stat(m, r.cat)}</td><td>${r.lg ? `${lgTag(r.lg)} ${r.pos}.` : ''}</td><td class="n">${r.races}</td><td class="n">${r.w}</td><td class="n">${r.tt || ''}</td><td class="n">${r.pts}</td></tr>`).join('')}</table>` : ''}
      ${m.events?.length ? `<h3>Životní příběh</h3><ul class="life">${m.events.slice().reverse().map(([d, t]) => `<li><span class="d">${dateStr(Math.max(0, d))}</span>${richText(t)}</li>`).join('')}</ul>` : ''}
    </section></div></div>`;
}

function openModal(html) { $('modalBody').innerHTML = html; $('modal').classList.remove('hidden'); $('modalBody').scrollTop = 0; }

// ---------------------------------------------------------------- události
document.addEventListener('click', (e) => {
  const fv = e.target.closest('[data-fav]');
  if (fv) {
    e.preventDefault(); e.stopPropagation();
    toggleWFav(fv.dataset.fav);
    const inModal = !$('modal').classList.contains('hidden');
    if (inModal) document.querySelectorAll(`[data-fav="${fv.dataset.fav}"]`).forEach((b) => { const on = isWFav(b.dataset.fav); b.classList.toggle('on', on); b.textContent = on ? '★' : '☆'; b.closest('tr')?.classList.toggle('fav', on); });
    render();
    return;
  }
  const a = e.target.closest('[data-m]');
  if (a) { e.preventDefault(); openModal(profile(+a.dataset.m)); return; }
  const rc = e.target.closest('[data-race]');
  if (rc) { e.preventDefault(); openModal(raceResult(+rc.dataset.race)); return; }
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
  const acs = e.target.closest('[data-arcs]');
  if (acs) { e.preventDefault(); arc.s = +acs.dataset.arcs; arc.r = 0; arc.pick.clear(); tab = 'archive'; $('modal').classList.add('hidden'); render(); return; }
  const asx = e.target.closest('[data-asx]');
  if (asx) { arc.sx = asx.dataset.asx; arc.r = 0; arc.pick.clear(); render(); return; }
  const ac = e.target.closest('[data-ac]');
  if (ac) { arc.c = ac.dataset.ac; arc.r = 0; arc.pick.clear(); render(); return; }
  const ar = e.target.closest('[data-ar]');
  if (ar) { arc.r = +ar.dataset.ar; render(); return; }
  const ap = e.target.closest('[data-apick]');
  if (ap) { const id = +ap.dataset.apick; if (arc.pick.has(id)) arc.pick.delete(id); else arc.pick.add(id); render(); return; }
  const pg = e.target.closest('[data-pg]');
  if (pg) { mf.page = Math.max(0, mf.page + +pg.dataset.pg); render(); return; }
  if (e.target.id === 'modal' || e.target.id === 'modalClose') $('modal').classList.add('hidden');
});
document.addEventListener('change', (e) => { if (e.target.id === 'arcS') { arc.s = +e.target.value; arc.r = 0; arc.pick.clear(); render(); } });
document.addEventListener('change', (e) => { if (e.target.id === 'arcR') { arc.r = +e.target.value; render(); } });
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

return {  };
})();
})();
