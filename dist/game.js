// VYGENEROVÁNO skriptem build.py ze složky src/ – neupravuj ručně.
(function () {
'use strict';
const __m = {};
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

__m['race'] = (function () {
// Simulace závodu – fyzika Matter.js s pevným časovým krokem (deterministická).
const { makeRng } = __m['rng'];
const { buildTrack, tunnelAt, courseY, courseDir, MARBLE_R, WALL, WORLD_W } = __m['track'];
const { resolveSequence } = __m['maps'];
const { buildFreeTrack, freeTick, freeCourseOf, freeWatch, freeFinishOk } = __m['free'];
const { Engine, Composite, Bodies, Body, Events, Query } = Matter;

const STEP_MS = 1000 / 180;     // 180 Hz fyzika
const MAX_STEP_DIST = 6.5;             // ochrana proti protunelování stěnou
const STUCK_TIME = 6;                  // s bez pokroku = šťouchnutí
const STUCK_AGAIN = 2.5;               // další (silnější) šťouchnutí, když se pořád nehýbe
const DNF_AFTER_WINNER = 60;
const MAX_RACE_TIME = 900;
const SWAP_MARGIN = 40;                // px – hystereze, ať pořadí nebliká
// vyrovnání velikosti: velká kulička se v překážkách častěji zasekne a nevejde do zkratek,
// takže má menší odpor a silnější tah (setrvačnost), malá naopak
const sizeDrag = (r) => (MARBLE_R / r) ** 1.6;
const sizePush = (r) => 1 + ((r / MARBLE_R) ** 1.8 - 1) * 0.12; // velká kulička trochu silnější tah (setrvačnost)
const SAND_K = 0.998, ICE_K = 1.0006, MUD_K = 0.991; // násobek rychlosti za krok na písku / ledu
const PERF_G = 0.45; // o kolik % silnější „gravitace" na každých 0,1 výkonu nad průměr (×4,5 %)
const sizeCap = (r) => (r / MARBLE_R) ** 0.7 * (1 + Math.max(0, r - 21) * 0.035);
const V_SOFT = 3.2;
const NO_HOP = new Set(['queue', 'relay', 'tank', 'tower', 'serpentine', 'sieve', 'scale', 'switcher', 'threeWay', 'split', 'drum', 'blackhole', 'portals', 'saucers', 'routes']);                    // px/krok – nad touto rychlostí kuličky jemně brzdí (pomalejší pády)
const AI_EVERY = 4;                    // „inteligence" kuliček rozhoduje každé 4 kroky (45× za s)
// zrychlení gravitace za jedno rozhodnutí (px/krok) – zásahy inteligence jsou jen zlomky gravitace, ne trhnutí
const G4 = 0.001 * STEP_MS * STEP_MS * AI_EVERY;
const PENALTY = 3;                     // s – trest za předčasný start
const gauss = (rng) => { let u = 0; for (let i = 0; i < 6; i++) u += rng.next(); return (u - 3) / 1.22; };

class Race {
  // grid: pořadí id na startovním roštu (z kvalifikace); qual: sólo jízda kvalifikace;
  // sequence + trackSeed: pevná trať nezávislá na seedu jízdy (kvalifikace = stejná trať pro všechny)
  // fieldSize: kolik kuliček má trať (kvalifikace jede po stejné trati jako závod celého pole)
  constructor({ map, seed, teams, grid = null, qual = false, sequence = null, trackSeed = null, theme = null, fieldSize = null, ghost = false }) {
    this.fieldSize = fieldSize;
    this.ghost = ghost; // kvalifikace všech naráz: kuličky se navzájem nevidí (každá jede jako sama)
    this.theme = theme;
    this.map = map;
    this.seed = seed;
    this.teams = teams;
    this.grid = grid;
    this.qual = qual;
    this.seqOverride = sequence;
    this.trackSeed = trackSeed;
    this.rng = makeRng(seed);
    this.time = 0;
    this.state = 'ready'; // ready | running | finished
    this.finishOrder = [];
    this.events = [];     // efekty pro renderer (konfety, šťouchnutí)
    this.feed = [];       // události pro komentátora / UI
    this.steps = 0;
    this.build();
  }

  build() {
    const rng = this.rng;
    const trng = this.trackSeed ? makeRng(this.trackSeed) : rng;
    this.sequence = this.seqOverride || resolveSequence(this.map, trng);
    const fr = this.sequence[0] && this.sequence[0].type === 'free' ? this.sequence[0].map : null;
    this.track = fr ? buildFreeTrack(fr, trng, this.fieldSize || this.teams.length) : buildTrack(this.sequence, trng, this.fieldSize || this.teams.length, this.theme);
    // kvalifikace má být férová: bez tajných chodeb a pastí (zrychlovače zůstávají)
    if (this.qual) {
      this.track.zones = this.track.zones.filter((z) => z.kind === 'boost');
      // měřený úsek: stejná trať jako závod, první etapa (nejvýš 4 úseky, končí před první frontou)
      const secs = this.track.sections;
      const qi = secs.findIndex((q) => q.key === 'queue');
      const upto = Math.min(4, qi >= 0 ? qi : secs.length);
      if (this.track.pieceMode) this.qualEndV = upto > 0 && upto < secs.length ? secs[upto - 1].v1 : null; // díly: konec měří postup po trase
      else this.qualEndY = upto > 0 ? secs[upto - 1].y1 - 10 : this.track.finishY;
      this.qualSections = upto;
    }
    // víc iterací řešení kontaktů: kuličky v hloučku se nepřekrývají a neprojdou jedna druhou
    const engine = (this.engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.001 }, positionIterations: 10, velocityIterations: 8 }));
    engine.positionIterations = 10;
    engine.velocityIterations = 8;

    const t = this.track;
    // bez statického tření – jinak Matter.js „lepí" kuličky na mírné svahy
    for (const body of [...t.bodies, ...t.dynamic]) for (const p of body.parts) p.frictionStatic = 0;
    Composite.add(engine.world, [...t.bodies, ...t.dynamic, ...t.constraints]);

    let order = rng.shuffle(this.teams);
    if (this.grid) order = this.grid.map((id) => this.teams.find((q) => q.id === id)).filter(Boolean).concat(this.teams.filter((q) => !this.grid.includes(q.id)));
    // světla: rozsvěcí se jedno po druhém, po náhodné pauze zhasnou = start (čas 0)
    const n = 5, stepL = this.qual ? 0.3 : 0.7, hold = this.qual ? 0.4 : rng.range(0.5, 1.8);
    this.lights = { n, step: stepL, T: n * stepL + hold };
    this.time = -this.lights.T;
    this.marbles = order.map((team, i) => {
      const slot = t.grid.slots[this.ghost ? 0 : i];
      // vlastnosti kuličky (světový režim); národní týmy mají výchozí hodnoty. Štafeta: první úsek.
      const leg = team.legs ? team.legs[0] : null;
      const src = leg || team;
      const r = src.radius ?? MARBLE_R;
      const weight = src.weight ?? 1;
      const perf = src.perf || null;
      const s = { x: slot.x + (this.qual ? rng.range(-3, 3) : 0), y: slot.surf - r - 0.5 };
      const body = Bodies.circle(s.x, s.y, r, {
        // tření 0: Matter.js jinak valení kuliček nesmyslně brzdí (rotace se dopočítává vizuálně)
        restitution: src.bounce ?? 0.4, friction: 0, frictionStatic: 0,
        frictionAir: (perf ? 0.0012 * (1.35 - 0.7 * perf.speed) : 0.0012) * sizeDrag(r),
        density: 0.004 * weight * (MARBLE_R / r) ** 2, label: 'marble',
        ...(this.ghost ? { collisionFilter: { group: -7 } } : {}),
      });
      body.kind = 'marble';
      const m = {
        team, body, r, weight, perf, roll: rng.range(0, Math.PI * 2), best: s.y, lastProgress: 0,
        finished: false, finishTime: null, rank: null, trail: [], nudges: 0, pens: new Set(), waiting: false,
        leg, legIdx: 0, slot: i, lane: slot.lane, holdPos: { x: s.x, y: s.y }, held: true, onGrid: true, pv: s.y,
        hopPh: rng.range(0, 6.28), score: 0, hopAt: rng.range(5, 10), hops: 0,
      };
      // reakce na zhasnutí světel; odvážné kuličky riskují – kdo vyrazí před zhasnutím, startuje z boxu.
      // Zkušenost (0–1, počet odjetých závodů) chyby zmenšuje.
      const risk = team.risk ?? src.risk ?? 0.2;
      const exp = team.exp ?? src.exp ?? 0.5;
      m.exp = exp; m.kslot = i;
      // inteligence: postřeh (zrychlení, rychlost) + zkušenost; agresivita v soubojích podle ochoty riskovat
      m.iq = Math.max(0, Math.min(1, (perf ? 0.3 * perf.accel + 0.25 * perf.speed + 0.1 * perf.stamina : 0.4) + 0.3 * exp));
      m.aggr = Math.min(1, 0.15 + risk * 1.8);
      m.tk = Math.max(0, Math.min(1, team.tk ?? src.tk ?? 0)); // znalost této trati (kolikrát ji už jela)
      m.ai = m.iq; m.seen = {}; m.wrongT = 0; m.fxT = -9; m.duelT = -9; m.aiHopT = -9;
      m.risky = !this.qual && rng.chance(risk);
      const base = perf ? 0.34 - 0.2 * perf.accel : 0.24;
      m.react = this.qual ? 0.15 : m.risky ? 0.05 + gauss(rng) * 0.05 * (1.15 - 0.6 * exp) : base + rng.range(0, 0.14);
      // skok po výstřelu: riskující kulička zezadu se pokusí přeskočit kus pole (zisk 3–8 míst), může se ale ulít
      if (!this.qual && slot.lane > 0) m.react += 0.6 * slot.lane; // vyšší plošina startuje o kousek později
      if (m.risky && i >= 2 && m.react >= 0) m.leapPlan = { gain: Math.min(i, rng.int(1, 3)), ok: rng.chance(0.42 + 0.45 * exp), h: rng.range(60, 85) };
      body.marble = m;
      return m;
    });
    // volná trať: bez předčasných startů, skoků a poskoků (start je jen plošina)
    if (t.freeMode) for (const m of this.marbles) { m.react = Math.max(0.02, m.react); m.leapPlan = null; m.risky = false; m.hopAt = Infinity; }
    Composite.add(engine.world, this.marbles.map((m) => m.body));
    if (t.live) t.live.bodies = this.marbles.map((m) => m.body);
    // nebezpečí, která kuličky „vidí" před sebou: závory a kladiva
    this.haz = [...t.bodies, ...t.dynamic].filter((q) => q.kind === 'gate' || q.kind === 'pendulum' || q.kind === 'block');
    this.duelFeedT = -99;
    this.order = this.marbles.slice();
    this.stageStartRank = new Map(this.order.map((m, i) => [m, i]));

    Events.on(engine, 'collisionStart', (ev) => this.onCollision(ev));
    // výhybka (flip-flop): když z ní kulička sjede, přehodí se na další stranu
    Events.on(engine, 'collisionEnd', (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA.parent, c = pair.bodyB.parent;
        const fl = a.flip ? a : c.flip ? c : null;
        if (!fl || (a.kind !== 'marble' && c.kind !== 'marble')) continue;
        const f = fl.flip;
        if (this.time - f.last > 0.35) { f.i = f.rand ? (this.rng.chance(0.5) ? 0 : 1) : (f.i + 1) % f.states.length; f.last = this.time; }
      }
    });
    Events.on(engine, 'collisionActive', (ev) => {
      for (const pair of ev.pairs) {
        const a = pair.bodyA.parent, c = pair.bodyB.parent;
        // povrch kolejnice (led / písek) pod kuličkou
        const sf = a.surf ? a : c.surf ? c : null;
        if (sf) { const mm = (a.kind === 'marble' ? a : c.kind === 'marble' ? c : null)?.marble; if (mm) { mm.surf = sf.surf; mm.surfT = this.time; mm.surfDh = sf.dh; mm.surfB = sf; } }
        if (a.kind === 'marble' && c.kind !== 'marble' && a.marble) a.marble.touchT = this.time;
        else if (c.kind === 'marble' && a.kind !== 'marble' && c.marble) c.marble.touchT = this.time;
        const cr = a.kind === 'crystal' ? a : c.kind === 'crystal' ? c : null;
        if (cr && (a.kind === 'marble' || c.kind === 'marble')) cr.touchT = this.time;
      }
    });
  }

  onCollision(ev) {
    for (const pair of ev.pairs) {
      const a = pair.bodyA.parent, b = pair.bodyB.parent;
      const marble = a.kind === 'marble' ? a : b.kind === 'marble' ? b : null;
      if (!marble) continue;
      const other = marble === a ? b : a;
      // jiskry při tvrdém nárazu
      const sp = Math.hypot(marble.position.x - marble.positionPrev.x, marble.position.y - marble.positionPrev.y);
      if (sp > 3 && other.kind !== 'marble' && this.time - (marble.lastSpark || -1) > 0.2) {
        marble.lastSpark = this.time;
        const c = pair.collision.supports && pair.collision.supports[0];
        if (c) this.events.push({ type: 'spark', x: c.x, y: c.y, nx: -pair.collision.normal.x, ny: -pair.collision.normal.y, f: Math.min(1, (sp - 3) / 3) });
      }
      if (other.kind === 'droptarget' && !other.down && marble.marble) {
        other.down = true; other.collisionFilter.mask = 0; other.bank.last = marble.marble;
        pair.isActive = false; // terč zapadne – kulička jede dál, neodrazí se zpátky (jinak by se točila mezi terči a stěnou)
        this.events.push({ type: 'dropHit', x: other.base.x, y: other.base.y, hue: other.bank.hue });
        this.addScore(marble.marble, 250, other.base.x, other.base.y - 40);
        continue;
      }
      if (other.kind === 'plinkpeg' && marble.marble) {
        // plinko: kulička se od kolíku odrazí náhodně doleva nebo doprava
        marble.positionPrev.x += this.rng.range(-0.35, 0.35);
        other.flash = 1;
        continue;
      }
      if (other.kind === 'bumper') {
        const dx = marble.position.x - other.position.x, dy = marble.position.y - other.position.y;
        const d = Math.hypot(dx, dy) || 1;
        const kick = 3 + this.rng.range(0, 1.2); // px za krok
        marble.positionPrev.x = marble.position.x - (dx / d) * kick;
        marble.positionPrev.y = marble.position.y - (dy / d) * kick;
        other.flash = 1;
        if (marble.marble) { marble.marble.kickUntil = this.time + 0.3; this.addScore(marble.marble, other.sun ? 250 : 100, other.position.x, other.position.y - (other.circleRadius || 20) - 10); }
      } else if (other.kind === 'kicker') {
        let { x, y } = pair.collision.normal;
        if (x * (marble.position.x - other.position.x) + y * (marble.position.y - other.position.y) < 0) { x = -x; y = -y; }
        const kick = 3.2 + this.rng.range(0, 1);
        marble.positionPrev.x = marble.position.x - x * kick;
        marble.positionPrev.y = marble.position.y - y * kick;
        other.flash = 1;
        if (marble.marble) { marble.marble.kickUntil = this.time + 0.3; this.addScore(marble.marble, 50, marble.position.x, marble.position.y - 30); }
      } else if (other.kind === 'planet') {
        other.flash = 1;
        if (marble.marble && sp > 1) this.addScore(marble.marble, 150, other.position.x, other.position.y - 30);
      } else if (other.kind === 'crystal' && !other.broken) {
        if (sp > 0.7) { other.hp--; other.flash = 1; this.events.push({ type: 'crack', x: other.position.x, y: other.position.y }); }
        if (other.hp <= 0 && marble.marble) this.breakCrystal(other, marble.marble);
      }
    }
  }

  // pinballové body za zásahy (jen pro radost a „cenu za styl“)
  addScore(m, pts, x, y) {
    if (this.qual || m.finished) return;
    m.score += pts;
    this.events.push({ type: 'score', pts, x, y, color: m.team.color });
  }

  breakCrystal(cr, m) {
    if (cr.broken) return;
    cr.broken = true; cr.respawnAt = this.time + 7;
    Composite.remove(this.engine.world, cr);
    this.events.push({ type: 'shatter', x: cr.position.x, y: cr.position.y });
    if (m) this.addScore(m, 500, cr.position.x, cr.position.y - 30);
  }

  // kouzelné prvky: krystaly, gejzíry, portály, černé díry
  updateMagic(dt) {
    const t = this.time, tr = this.track;
    for (const cr of tr.crystals) {
      if (cr.broken) {
        if (t >= cr.respawnAt && !this.marbles.some((m) => Math.hypot(m.body.position.x - cr.position.x, m.body.position.y - cr.position.y) < m.r + 36)) {
          cr.broken = false; cr.hp = cr.hpMax; cr.press = 0;
          Composite.add(this.engine.world, cr);
          this.events.push({ type: 'grow', x: cr.position.x, y: cr.position.y });
        }
        continue;
      }
      // tlak ležících kuliček krystal postupně rozdrtí
      if (t - (cr.touchT ?? -9) < 0.05) { cr.press += dt; if (cr.press > 1.6) this.breakCrystal(cr, null); }
      else cr.press = Math.max(0, cr.press - dt * 0.5);
    }
    for (const g of tr.geysers) {
      const ph = (((t + g.off) % g.P) + g.P) % g.P;
      g.warn = ph > g.P - g.on - 0.7 && ph <= g.P - g.on;
      g.active = ph > g.P - g.on;
      if (!g.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.captured || m.tunnel) continue;
        const p = m.body.position;
        if (Math.abs(p.x - g.x) > g.w / 2 || p.y > g.y + 6 || p.y < g.y - g.h) continue;
        const f = m.body.mass * 0.001 * g.str * (1 - (g.y - p.y) / g.h);
        Body.applyForce(m.body, p, { x: (g.x - p.x) * 0.00002 * m.body.mass + (g.dx || 0) * f * 0.35, y: -f });
        m.kickUntil = t + 0.4;
        if (!m.geyserT || t - m.geyserT > 1.5) { m.geyserT = t; this.addScore(m, 200, g.x, g.y - 40); }
      }
    }
    for (const po of tr.portals) {
      po.open = ((((t + po.off) % po.P) + po.P) % po.P) < po.on;
      if (!po.open) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.captured || m.held || m.tunnel) continue;
        const p = m.body.position;
        if ((p.x - po.ax) ** 2 + (p.y - po.ay) ** 2 > (po.r + m.r * 0.3) ** 2) continue;
        if (m.portalT && t - m.portalT < 0.6) continue;
        if (!this.tunnelFree(po, m)) continue;
        m.portalT = t;
        po.flash = 1;
        this.enterTunnel(m, po);
        this.feed.push({ type: 'portal', marble: m });
      }
    }
    this.updateTunnels(dt);
    for (const wl of tr.wells) {
      for (const m of this.marbles) {
        if (m.finished || m.trapped || m.held || m.tunnel) continue;
        const b = m.body, p = b.position;
        if (m.captured) {
          if (m.captured.well !== wl) continue;
          const c = m.captured;
          c.a += dt * 7 * wl.dir;
          const rr = Math.max(0, 14 * (1 - (t - c.t0) / 0.5));
          Body.setPosition(b, { x: wl.x + Math.cos(c.a) * rr, y: wl.y + Math.sin(c.a) * rr });
          Body.setVelocity(b, { x: 0, y: 0 });
          m.lastProgress = t;
          if (t >= c.until && !this.marbles.some((o) => o !== m && !o.captured && Math.hypot(o.body.position.x - wl.exit.x, o.body.position.y - wl.exit.y) < o.r + m.r + 6)) {
            m.captured = null;
            b.collisionFilter.mask = 0xFFFFFFFF;
            Body.setPosition(b, { x: wl.exit.x + this.rng.range(-20, 20), y: wl.exit.y });
            Body.setVelocity(b, { x: this.rng.range(-1.6, 1.6), y: 1.6 });
            m.kickUntil = t + 0.4; m.trail = [];
            this.events.push({ type: 'eject', x: wl.exit.x, y: wl.exit.y, marble: m });
            this.addScore(m, 1000, wl.exit.x, wl.exit.y - 40);
          }
          continue;
        }
        const dx = wl.x - p.x, dy = wl.y - p.y, d = Math.hypot(dx, dy);
        if (d > wl.R) continue;
        if (d < wl.core + m.r * 0.4) {
          m.captured = { well: wl, until: t + this.rng.range(wl.hold[0], wl.hold[1]), a: Math.atan2(-dy, -dx), t0: t };
          b.collisionFilter.mask = 0;
          wl.flash = 1;
          this.events.push({ type: 'swallow', x: wl.x, y: wl.y, marble: m });
          this.feed.push({ type: 'swallow', marble: m });
          continue;
        }
        const k = 2.3 * Math.pow(1 - d / wl.R, 1.1);
        const f = b.mass * 0.001 * k;
        const nx = dx / d, ny = dy / d;
        Body.applyForce(b, p, { x: (nx - ny * 0.55 * wl.dir) * f, y: (ny + nx * 0.55 * wl.dir) * f });
        b.positionPrev.x = p.x - (p.x - b.positionPrev.x) * 0.996;
        b.positionPrev.y = p.y - (p.y - b.positionPrev.y) * 0.996;
        m.kickUntil = t + 0.1;
      }
    }
  }

  // ---------------------------------------------------------------- pinballové prvky: looping, jamky, padací terče
  updatePinball(dt) {
    const tr = this.track, t = this.time;
    for (const tn of tr.wires || []) {
      const S = tn.sensor;
      for (const m of this.marbles) {
        if (m.finished || m.tunnel || m.trapped || m.captured || m.held || m.wireOf === tn) continue;
        const p = m.body.position;
        if (p.x >= S.x0 && p.x <= S.x1 && p.y >= S.y0 && p.y <= S.y1 && this.tunnelFree(tn, m)) { m.wireOf = tn; this.enterTunnel(m, tn); tn.flash = 1; }
      }
    }
    for (const sc of tr.saucers || []) {
      sc.flash = Math.max(0, sc.flash - dt * 2);
      const m = sc.busy;
      if (m) {
        const b = m.body;
        sc.spin += dt * (6 + 14 * Math.min(1, (t - sc.t0) / (sc.until - sc.t0)));
        Body.setPosition(b, { x: sc.x + sc.nx * (m.r - 3), y: sc.y + sc.ny * (m.r - 3) }); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = t; m.roll += 0.3;
        if (t < sc.until) continue;
        // vykopnutí: obloukem nahoru a z kopce
        sc.busy = null; sc.cool = t + 0.7; sc.flash = 1;
        b.collisionFilter.mask = 0xFFFFFFFF;
        const kv = this.rng.range(3.4, 4.4);
        b.positionPrev.x = b.position.x - (sc.dx * kv * 0.8 + sc.nx * kv * 0.7);
        b.positionPrev.y = b.position.y - (sc.dy * kv * 0.8 + sc.ny * kv * 0.7);
        m.kickUntil = t + 0.6; m.saucer = null;
        this.events.push({ type: 'kickout', x: sc.x, y: sc.y, nx: sc.nx, ny: sc.ny });
        this.addScore(m, 500, sc.x, sc.y - 50);
        continue;
      }
      if (t < sc.cool) continue;
      for (const o of this.marbles) {
        if (o.finished || o.tunnel || o.trapped || o.captured || o.held || o.saucer || o.air) continue;
        const p = o.body.position;
        const cx = sc.x + sc.nx * o.r, cy = sc.y + sc.ny * o.r;
        if ((p.x - cx) ** 2 + (p.y - cy) ** 2 > 15 * 15) continue;
        sc.busy = o; sc.t0 = t; sc.until = t + this.rng.range(sc.hold[0], sc.hold[1]); sc.hits++;
        o.saucer = sc; // kulička v jamce zůstává pevná – ostatní ji objedou, neprojedou skrz ni
        this.events.push({ type: 'saucerIn', x: sc.x, y: sc.y });
        break;
      }
    }
    for (const bank of tr.drops || []) {
      if (bank.downAll == null && bank.targets.every((tg) => tg.down)) {
        bank.downAll = t; bank.flash = 1;
        if (bank.last) this.addScore(bank.last, 1500, bank.targets[1].base.x, bank.targets[1].base.y - 60);
        this.events.push({ type: 'bankDown', x: bank.targets[1].base.x, y: bank.targets[1].base.y, hue: bank.hue });
      }
      if (bank.flash) bank.flash = Math.max(0, bank.flash - dt * 0.8);
      if (bank.downAll != null && t - bank.downAll > 2.6) {
        // zvednout banku, až nad terči nikdo není
        const clear = bank.targets.every((tg) => !this.marbles.some((m) => Math.hypot(m.body.position.x - tg.base.x, m.body.position.y - tg.base.y) < m.r + 22));
        if (clear) {
          for (const tg of bank.targets) { tg.down = false; tg.collisionFilter.mask = 0xFFFFFFFF; }
          bank.downAll = null;
          this.events.push({ type: 'bankUp', x: bank.targets[1].base.x, y: bank.targets[1].base.y, hue: bank.hue });
        }
      }
    }
  }

  // ---------------------------------------------------------------- boční tunely
  // ústí trubky je volné – kulička nevjede do jiné, která je teprve na začátku (nesmí se překrývat)
  tunnelFree(tn, m) {
    for (const o of this.marbles) if (o !== m && o.tunnel && o.tunnel.tn === tn && o.tunnel.s < o.r + m.r + 6) return false;
    return true;
  }

  enterTunnel(m, tn) {
    const b = m.body;
    const v = Math.hypot(b.position.x - b.positionPrev.x, b.position.y - b.positionPrev.y);
    // plynulý vjezd: odchylka od ústí tuby se během pár kroků vyrovná (žádné cuknutí)
    const p0 = tunnelAt(tn, 0);
    m.tunnel = { tn, s: 0, v: Math.max(1.6, Math.min(3, v)), ox: b.position.x - p0.x, oy: b.position.y - p0.y };
    b.collisionFilter.mask = 0;
    m.trail = [];
    this.events.push({ type: 'tunnelIn', x: tn.ax, y: tn.ay, tn, marble: m });
  }

  updateTunnels(dt) {
    const inside = this.marbles.filter((m) => m.tunnel).sort((a, b) => b.tunnel.s - a.tunnel.s);
    const t = this.time;
    for (let i = 0; i < inside.length; i++) {
      const m = inside[i], c = m.tunnel, tn = c.tn, b = m.body;
      if (c.wait) {
        // pinballová pružina se natahuje
        tn.charge = Math.min(1, 1 - (c.wait - t) / 1.1);
        const p0 = tunnelAt(tn, 0);
        Body.setPosition(b, { x: p0.x, y: p0.y + 10 * tn.charge }); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = t;
        if (t < c.wait) continue;
        c.wait = 0; tn.charge = 0; tn.fire = 1;
        this.events.push({ type: 'launchFire', x: tn.ax, y: tn.ay, tn, marble: m });
      }
      // trubka je skloněná dolů – kulička zrychluje (px za krok), ale nepředjede kuličku před sebou;
      // vystřelená kulička nahoru zpomaluje, za vrcholem zase zrychlí
      if (tn.kind === 'launch' && c.s < tn.peakS) c.v = Math.max(2.6, c.v - dt * 2.4);
      else if (tn.kind === 'wire' || tn.kind === 'coil') {
        // drátěná rampa / šroubovice: z kopce zrychluje, do loopingu zpomaluje
        const q0 = tunnelAt(tn, c.s), q1 = tunnelAt(tn, c.s + 6);
        const sl = (q1.y - q0.y) / 6;
        c.v = Math.max(tn.kind === 'wire' ? 2.4 : 2.2, Math.min(tn.kind === 'wire' ? 5.4 : 4.2, c.v + sl * dt * 7));
      } else c.v = Math.min(3.6, c.v + dt * 2.2);
      let s = c.s + c.v * Math.sqrt(m.gk || 1);
      const ahead = inside.slice(0, i).find((o) => o.tunnel && o.tunnel.tn === tn);
      if (ahead) s = Math.min(s, ahead.tunnel.s - (ahead.r + m.r + 2));
      c.s = Math.max(c.s, s);
      const p = tunnelAt(tn, Math.min(c.s, tn.len));
      const pn = tunnelAt(tn, Math.min(c.s + 4, tn.len));
      c.dx = pn.x - p.x; c.dy = pn.y - p.y;
      if (c.ox || c.oy) { c.ox *= 0.88; c.oy *= 0.88; if (Math.abs(c.ox) + Math.abs(c.oy) < 0.3) c.ox = c.oy = 0; }
      Body.setPosition(b, { x: p.x + (c.ox || 0), y: p.y + (c.oy || 0) }); Body.setVelocity(b, { x: 0, y: 0 });
      c.dep = p.dep ?? 0;
      // kulička se v trubce kutálí po směru jízdy
      m.lastProgress = t; if (tn.kind !== 'launch') m.best = Math.max(m.best, p.y); m.roll += (c.dx >= 0 ? 1 : -1) * c.v / m.r;
      if (c.s < tn.len) continue;
      // výstup z chrliče – až bude volno
      if (this.marbles.some((o) => o !== m && !o.tunnel && Math.hypot(o.body.position.x - tn.bx, o.body.position.y - tn.by) < o.r + m.r + 4)) continue;
      m.tunnel = null;
      b.collisionFilter.mask = 0xFFFFFFFF;
      Body.setPosition(b, { x: tn.bx, y: tn.by + 4 });
      // výjezd s hybností z trubky (směr chrliče + kus rychlosti, kterou kulička v trubce měla)
      const ev = Math.min(c.v, 4) * 0.35;
      const dl = Math.hypot(c.dx || 0, c.dy || 0) || 1;
      Body.setVelocity(b, { x: tn.odx * 1.3 + ((c.dx || 0) / dl) * ev, y: 1.4 + Math.max(0, ((c.dy || 0) / dl) * ev) });
      m.kickUntil = t + 0.3; m.trail = [];
      tn.flash = 1;
      this.events.push({ type: 'tunnelOut', x: tn.bx, y: tn.by, tn, marble: m });
      if (tn.kind === 'portal') this.addScore(m, 300, tn.bx, tn.by - 40);
      else if (tn.kind === 'secret') this.addScore(m, 500, tn.bx, tn.by - 40);
      else if (tn.kind === 'launch') this.addScore(m, 750, tn.bx, tn.by - 40);
      else if (tn.kind === 'wire') this.addScore(m, 400, tn.bx, tn.by - 40);
    }
  }

  // spustí světla; samotný start (čas 0) nastane po jejich zhasnutí
  start() {
    if (this.state !== 'ready') return;
    this.state = 'running';
    this.feed.push({ type: 'lights' });
  }

  lightsOn() {
    if (this.time >= 0) return 0;
    return Math.max(0, Math.min(this.lights.n, Math.floor((this.time + this.lights.T) / this.lights.step)));
  }

  // držení na roštu, reakce, předčasné starty, skoky a start z boxu
  updateGrid() {
    for (const m of this.marbles) {
      if (m.air) { this.updateLeap(m); continue; }
      if (!m.held) continue;
      const b = m.body;
      if (m.pit) {
        // box: pustí se, až celé pole opustí rošt
        const others = this.marbles.filter((o) => o !== m && !o.pit);
        const clear = others.every((o) => !o.held && !o.air && (!o.onGrid || o.body.position.x > m.holdPos.x + 160));
        if (this.time > 0.6 && clear) { m.pitClearT ??= this.time; }
        if (m.pitClearT != null && this.time >= m.pitClearT + 0.6 + m.pitIdx * 0.55) {
          // garáž kuličku vyhodí obloukem na plošinu – až za celým polem
          m.held = false; m.pit = false;
          const land = this.track.grid.pit.land;
          m.air = { t0: this.time, dur: 0.7, from: { x: b.position.x, y: b.position.y }, to: { x: land.x, y: land.y - (m.r - 20), vx: 1.1, vy: 0.13 }, gain: 0, ok: true, h: 70, tries: 9, pitThrow: true };
          this.track.grid.pit.throwT = this.time;
          this.events.push({ type: 'pitOut', marble: m, x: b.position.x, y: b.position.y });
          this.feed.push({ type: 'pitOut', marble: m });
          continue;
        }
        Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = this.time;
        continue;
      }
      if (this.time >= m.react) {
        m.held = false;
        const ln = this.track.grid.lanes[m.lane];
        const k = 0.35 / Math.hypot(1, ln.slope);
        b.positionPrev.x = b.position.x - k * (ln.d || 1); b.positionPrev.y = b.position.y - k * ln.slope;
        if (m.react < 0 && !this.qual) {
          // předčasný start: čidlo zaznamená pohyb před zhasnutím → kulička jde do boxu a startuje poslední
          m.jumped = true;
          this.events.push({ type: 'jump', marble: m });
          this.feed.push({ type: 'jump', marble: m, early: -m.react });
          this.toPit(m);
        } else if (m.leapPlan && this.time >= 0) this.startLeap(m);
        continue;
      }
      Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
      m.lastProgress = this.time;
    }
  }

  // přesun do boxu za koncem startovního pole
  toPit(m) {
    const gr = this.track.grid, b = m.body;
    const k = this.marbles.filter((o) => o.pitIdx != null).length;
    // garáž (box) vlevo nad plošinou: kuličky v ní stojí vedle sebe
    const x = gr.pit.x + (k % 3) * (m.r * 2 + 4) - (m.r * 2 + 4), y = gr.pit.y - Math.floor(k / 3) * (m.r * 2 + 2);
    m.pit = true; m.pitIdx = k; m.held = true; m.lane = gr.pit.lane; m.air = null;
    m.holdPos = { x, y };
    m.maskSave ??= b.collisionFilter.mask;
    b.collisionFilter.mask = 0;
    m.kslot = 900 + k;
    Body.setPosition(b, m.holdPos); Body.setVelocity(b, { x: 0, y: 0 });
    this.events.push({ type: 'pitIn', marble: m, x: m.holdPos.x, y: m.holdPos.y });
  }

  // skok po výstřelu: let obloukem nad ostatními (bez kolizí), přistání před kuličkou o několik míst vpředu
  startLeap(m) {
    const b = m.body;
    m.maskSave = b.collisionFilter.mask;
    b.collisionFilter.mask = 0;
    const p = m.leapPlan;
    m.air = { t0: this.time, dur: 0.95 + p.gain * 0.06, from: { x: b.position.x, y: b.position.y }, to: null, gain: p.gain, ok: p.ok, h: p.h, tries: 0 };
    m.air.tgt = this.pickLeapTarget(m, p.gain);
    m.leaped = true;
    this.events.push({ type: 'leap', marble: m, x: b.position.x, y: b.position.y });
    this.feed.push({ type: 'leapGo', marble: m });
  }

  // cílová kulička skoku: o `gain` míst vpředu (počítá se jen s kuličkami na dráze)
  pickLeapTarget(m, gain) {
    let ahead = 0;
    const ord = [];
    for (const o of this.order) {
      if (o === m) break;
      if (o.air || o.pit || o.finished) continue;
      ord.push(o); ahead++;
    }
    return ord[Math.max(0, ahead - gain)] || null;
  }

  leapTarget(m) {
    const a = m.air;
    const t = a.tgt;
    if (!t || t.finished || t.pit) return null;
    const tb = t.body;
    let dx = tb.position.x - tb.positionPrev.x, dy = tb.position.y - tb.positionPrev.y;
    const v = Math.hypot(dx, dy);
    if (v < 0.4) { const ln = this.track.grid.lanes[t.lane] || this.track.grid.lanes[0]; dx = 1; dy = ln.slope; }
    const d = Math.hypot(dx, dy) || 1;
    const off = m.r + t.r + 8;
    return { t, x: tb.position.x + (dx / d) * off, y: tb.position.y + (dy / d) * off - 2 - Math.max(0, m.r - t.r), vx: dx, vy: dy };
  }

  updateLeap(m) {
    const a = m.air, b = m.body;
    const f = Math.min(1, (this.time - a.t0) / a.dur);
    if (!a.ok) {
      // ulitý skok: zakopne o kuličku před sebou, odskočí stranou a jde do boxu
      if (!a.to) a.to = { x: a.from.x + 90, y: a.from.y - 10 };
      if (f >= 0.5) {
        m.air = null;
        this.events.push({ type: 'leapFail', marble: m, x: b.position.x, y: b.position.y });
        this.feed.push({ type: 'leapFail', marble: m });
        m.leapFailed = true;
        this.toPit(m);
        return;
      }
    } else if (!a.pitThrow) {
      const tg = this.leapTarget(m);
      if (tg) a.to = tg;
    }
    const to = a.to || a.from;
    const x = a.from.x + (to.x - a.from.x) * f;
    const y = a.from.y + (to.y - a.from.y) * f - 4 * a.h * f * (1 - f);
    a.f = f; a.gx = x; a.gy = a.from.y + (to.y - a.from.y) * f;
    const px = b.position.x, py = b.position.y;
    Body.setPosition(b, { x, y });
    Body.setVelocity(b, { x: x - px, y: y - py });
    m.lastProgress = this.time;
    if (f < 1) return;
    // přistání: místo musí být volné, jinak skok o kousek prodloužit (zkusí dalšího před sebou)
    const hit = Query.collides(b, this.track.bodies.concat(this.marbles.filter((o) => o !== m && !o.pit).map((o) => o.body))).length;
    if (hit && a.tries < 4) {
      a.tries++; a.dur += 0.12;
      const nt = a.tgt ? this.pickLeapTarget(a.tgt, 1) : null;
      if (nt) a.tgt = nt;
      return;
    }
    m.air = null;
    b.collisionFilter.mask = m.maskSave ?? -1;
    const tv = a.to && a.to.vx != null ? a.to : { vx: 0.8, vy: 0.1 };
    Body.setVelocity(b, { x: tv.vx, y: tv.vy });
    if (a.pitThrow) { this.events.push({ type: 'leapLand', marble: m, x, y }); return; }
    if (a.to?.t) {
      const t = a.to.t;
      m.kslot = t.kslot - 0.5;
      m.pv = (t.pv ?? t.body.position.y) + 2;
      m.onGrid = t.onGrid;
    }
    const before = this.order.indexOf(m);
    // srovnat pořadí hned (skok má být vidět i v tabulce)
    this.order = this.order.filter((o) => o !== m);
    const ti = a.to?.t ? this.order.indexOf(a.to.t) : 0;
    this.order.splice(Math.max(0, ti), 0, m);
    const gained = before - this.order.indexOf(m);
    this.events.push({ type: 'leapLand', marble: m, x, y });
    this.feed.push({ type: 'leapLand', marble: m, gained: Math.max(0, gained) });
  }

  racing() { return this.marbles.filter((m) => !m.finished); }

  winAt(y, x = null) {
    const t = this.track;
    if (!t.wins) return { x0: 0, x1: WORLD_W };
    // okna se na hranách překrývají – přednost má to, ve kterém kulička opravdu je
    if (x != null) {
      // ze všech oken, ve kterých kulička je, to, kde je nejdál od kraje (díly z editoru se překrývají)
      let best = null, bd = -1e9;
      for (const w of t.wins) {
        if (y < w.y0 - 30 || y >= w.y1 + 30 || x < w.x0 || x > w.x1) continue;
        const d = Math.min(x - w.x0, w.x1 - x, (y - w.y0 + 30) * 2, (w.y1 + 30 - y) * 2);
        if (d > bd) { bd = d; best = w; }
      }
      if (best) return best;
    }
    for (const w of t.wins) if (y >= w.y0 - 30 && y < w.y1 + 30) return w;
    return y < t.wins[0].y0 ? t.wins[0] : t.wins[t.wins.length - 1];
  }

  step() {
    if (this.state === 'ready') return;
    const dt = STEP_MS / 1000;
    const before = this.time;
    this.updateGrid();
    this.updateScales(dt);
    for (const k of this.track.kinematic) k.update(this.time);
    if (this.track.freeMode) freeTick(this);
    this.updateRollers();
    this.updateFields();
    this.updateMagic(dt);
    this.updatePinball(dt);
    Engine.update(this.engine, STEP_MS);
    this.time += dt;
    this.steps++;
    if (before < 0 && this.time >= 0) {
      this.feed.push({ type: 'start' });
      const l0 = this.track.grid.lanes[0];
      if (!this.qual) this.events.push({ type: 'startShot', x: l0.xf - 40, y: this.track.grid.lightsY + 40 });
      if (!this.qual) {
        const ok = this.marbles.filter((m) => !m.jumped).sort((a, b) => a.react - b.react)[0];
        if (ok && ok.react < 0.12) this.feed.push({ type: 'bestStart', marble: ok, react: ok.react });
      }
    }

    this.updatePens();
    this.updateZones();
    if (this.steps % 30 === 0) this.breakJams();

    for (const m of this.marbles) {
      const b = m.body;
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y;
      const v = Math.hypot(vx, vy);
      m.roll += vx / m.r;
      if (this.track.pieceMode && !m.finished) this.pieceMachines(m, vx, vy);
      const free = this.track.freeMode;
      if (!m.finished && !m.waiting && !m.trapped && !m.held && !m.captured && !m.tunnel && !m.penHold && !m.mach) this.propel(m);
      if (this.track.currents?.length && !m.finished) this.currentPush(m, vx);
      if (!free && (this.steps + m.slot) % AI_EVERY === 0 && this.time > 0 && !m.mach) this.think(m);
      // led: skoro bez odporu (klouže, zrychluje); písek: brzdí
      if (m.surf && this.time - m.surfT < 0.06) {
        // led zrychluje jen z kopce – odražená kulička nesmí po ledu ujet zpátky nahoru
        // chytrá kulička v písku líp drží rychlost a na ledu líp využije skluz
        const k = m.surf === 'sand' ? SAND_K + (1 - SAND_K) * 0.45 * m.ai : m.surf === 'mud' ? MUD_K + (1 - MUD_K) * 0.3 * m.ai : m.surf === 'boost' ? 1 : Math.sign(vx) === m.surfDh ? ICE_K + 0.0003 * m.ai : 1;
        b.positionPrev.x = b.position.x - vx * k; b.positionPrev.y = b.position.y - vy * k;
      }
      if (!this.qual && this.time >= m.hopAt) { if (m.mach) m.hopAt = this.time + 1; else this.hop(m, vx, vy, v); }
      if (m.onGrid && (free ? !m.held && Math.hypot(b.position.x - m.holdPos.x, b.position.y - m.holdPos.y) > 70 : b.position.y > this.track.grid.exitY)) m.onGrid = false;
      // strop rychlosti: rychlejší kulička (vlastnost rychlost, únava podle výdrže) smí jet rychleji
      const vs = V_SOFT * sizeCap(m.r) * Math.sqrt(m.gk || 1);
      if (v > vs && !(m.kickUntil > this.time)) {
        // měkký strop rychlosti: kuličky nepadají střemhlav, déle zůstanou v záběru (velká kulička má větší setrvačnost)
        const nv = vs + (v - vs) * 0.94, k = nv / v;
        b.positionPrev.x = b.position.x - vx * k;
        b.positionPrev.y = b.position.y - vy * k;
      } else if (v > MAX_STEP_DIST && !m.mach) {
        const s = MAX_STEP_DIST / v;
        b.positionPrev.x = b.position.x - vx * s;
        b.positionPrev.y = b.position.y - vy * s;
      }
      // mimo okno trati (trať se může posouvat do stran – každý úsek má svoje okno)
      const wn = free ? null : this.winAt(b.position.y, b.position.x);
      if (wn && (b.position.x < wn.x0 + WALL - 5 || b.position.x > wn.x1 - WALL + 5 || b.position.y < this.track.top)) {
        const x = Math.min(Math.max(b.position.x, wn.x0 + WALL + m.r + 20), wn.x1 - WALL - m.r - 20);
        Body.setPosition(b, { x, y: Math.max(b.position.y, this.track.top + 60) });
        Body.setVelocity(b, { x: 0, y: 0 });
      }

      if (m.finished) continue;

      if (free) freeWatch(this, m);
      else {
      if (this.track.pieceMode && (this.steps + m.slot) % 6 === 0) { const c = courseY(this.track, b.position.x, b.position.y); if (c === c) m.lastCY = Math.max(m.lastCY ?? -1e9, c); }
      if (b.position.y > m.best + 30 || m.waiting || m.mach) { m.best = Math.max(m.best, b.position.y); m.lastProgress = this.time; m.stuckN = 0; }
      // na vodorovných úsecích se postup měří po trase (výška tam skoro neroste) – jinak by kuličku zbytečně šťouchal
      else if (this.track.wins && this.steps % 6 === 0) {
        const cy = courseY(this.track, b.position.x, b.position.y);
        if (cy === cy) m.lastCY = cy;
        if (cy === cy && (m.cbest == null || cy > m.cbest + 12)) { m.cbest = Math.max(m.cbest ?? cy, cy); m.lastProgress = this.time; m.stuckN = 0; }
      }
      if (this.time - m.lastProgress > (m.stuckN ? STUCK_AGAIN : STUCK_TIME)) {
        // šťouchnutí sílí, dokud se kulička nepohne – rozbije i „klenbu" kuliček nad úzkým otvorem
        const k = Math.min(2.6, 1 + (m.stuckN || 0) * 0.5);
        m.stuckN = (m.stuckN || 0) + 1;
        const sec = this.track.sections.find((q) => b.position.y >= q.y0 && b.position.y < q.y1);
        const flat = sec && sec.x1 - sec.x0 > WORLD_W;
        const pcd = this.track.pieceMode ? courseDir(this.track, b.position.x, b.position.y) : null;
        if (pcd) {
          // díly z editoru: postrčit po směru trasy (vodorovně, ať kulička nevyletí)
          b.positionPrev.x = b.position.x - (Math.sign(pcd.tx) || 1) * this.rng.range(1.5, 2.5) * k;
          b.positionPrev.y = b.position.y + 0.6;
        } else if (flat) {
          // na přejezdu postrčit směrem jízdy, ne vyhodit nahoru
          const cd = sec.free ? courseDir(this.track, b.position.x, b.position.y) : null;
          const dirx = sec.free ? (cd ? Math.sign(cd.tx) || 1 : Math.sign(vx) || 1) : Math.sign(sec.ox - (sec.x0 === sec.ox ? sec.x1 - WORLD_W : sec.x0)) || 1;
          b.positionPrev.x = b.position.x - dirx * this.rng.range(1.5, 2.5) * k;
          b.positionPrev.y = b.position.y + 0.6;
        } else {
          b.positionPrev.x = b.position.x - this.rng.range(-2, 2) * k;
          b.positionPrev.y = b.position.y + this.rng.range(1.2, 2) * k;
        }
        m.kickUntil = this.time + 0.2;
        m.lastProgress = this.time;
        m.nudges++;
        this.events.push({ type: 'nudge', x: b.position.x, y: b.position.y });
      }
      }

      if (!m.dnf && (this.qualEndV != null ? (m.lastCY ?? -1e9) >= this.qualEndV : b.position.y > (this.qualEndY ?? this.track.finishY) && this.finishOk(m))) {
        m.finished = true;
        m.finishTime = this.time;
        this.finishOrder.push(m);
        m.rank = this.finishOrder.length;
        this.events.push({ type: 'finish', rank: m.rank, marble: m });
        const from = this.stageStartRank.get(m) + 1;
        this.feed.push({ type: 'finish', marble: m, rank: m.rank, from });
        if (m.rank === 2 && m.finishTime - this.finishOrder[0].finishTime < 0.3) this.feed.push({ type: 'photo', a: this.finishOrder[0], b: m, gap: m.finishTime - this.finishOrder[0].finishTime });
      }

      if (this.steps % 5 === 0) {
        m.trail.push({ x: b.position.x, y: b.position.y });
        if (m.trail.length > 14) m.trail.shift();
      }
    }

    if (this.steps % 6 === 0) this.updateOrder();

    const winner = this.finishOrder[0];
    const allDone = this.finishOrder.length === this.marbles.length;
    if (allDone || (winner && this.time - winner.finishTime > Math.max(DNF_AFTER_WINNER, winner.finishTime * 0.45)) || this.time > MAX_RACE_TIME) {
      if (this.state !== 'finished') {
        this.state = 'finished';
        this.endT = this.time;
        this.updateOrder();
        for (const m of this.marbles) if (!m.finished) m.dnf = true;
        this.feed.push({ type: 'end' });
      }
    }
  }

  // Štafeta: ve frontě převezme kuličku další člen týmu (jiná velikost, váha i výkon)
  onPenArrival(m) {
    const legs = m.team.legs;
    if (!legs || m.legIdx >= legs.length - 1) return;
    const prev = m.leg;
    m.legIdx++;
    const leg = (m.leg = legs[m.legIdx]);
    const r = leg.radius ?? MARBLE_R;
    Body.scale(m.body, r / m.r, r / m.r);
    m.r = r; m.weight = leg.weight ?? 1; m.perf = leg.perf || null;
    Body.setDensity(m.body, 0.004 * m.weight * (MARBLE_R / r) ** 2);
    m.body.restitution = leg.bounce ?? 0.4;
    m.body.frictionAir = (m.perf ? 0.0012 * (1.35 - 0.7 * m.perf.speed) : 0.0012) * sizeDrag(r);
    m.legStart = this.time;
    this.feed.push({ type: 'handoff', marble: m, from: prev, to: leg, leg: m.legIdx + 1, of: legs.length });
  }

  // Rozbíječ zácpy: kuličky stojící ~2 s natlačené na sobě (klenba nad úzkým otvorem, hlouček v rohu)
  // dostanou malé boční šťouchnutí – hlouček se rozpadne dřív, než zasáhne šťouchnutí po 6 s.
  breakJams() {
    const live = this.marbles.filter((m) => !m.finished && !m.waiting && !m.held && !m.tunnel && !m.trapped && !m.captured && !m.penHold && !m.air && !m.saucer && !m.onGrid);
    for (const m of live) {
      const b = m.body, v = Math.hypot(b.position.x - b.positionPrev.x, b.position.y - b.positionPrev.y);
      if (v > 0.25) { m.jamT = 0; continue; }
      const packed = live.filter((o) => o !== m && Math.hypot(o.body.position.x - b.position.x, o.body.position.y - b.position.y) < o.r + m.r + 5).length;
      if (packed < 2) { m.jamT = 0; continue; }
      m.jamT = (m.jamT || 0) + 30 * STEP_MS / 1000;
      if (m.jamT < 1.8) continue;
      m.jamT = 0;
      b.positionPrev.x = b.position.x - this.rng.range(-1.4, 1.4);
      b.positionPrev.y = b.position.y + this.rng.range(0.4, 1.1);
    }
  }

  // ---------------------------------------------------------------- inteligence kuliček
  // Kulička čte trať před sebou: brzdí před zavřenou závorou a kladivem, proklouzne, když je volno, z protisměru
  // se rychle vrátí do správného směru, pomalejší soupeřku přeskočí a v soubojích se strká. Čím chytřejší
  // (postřeh, zkušenost) a čím líp zná úsek (každý další stejný typ úseku v závodě zná o kus líp), tím dřív a líp reaguje.
  think(m) {
    if (m.finished || m.waiting || m.trapped || m.held || m.captured || m.tunnel || m.penHold || m.air || m.pit || m.onGrid || m.saucer) return;
    const b = m.body, p = b.position;
    const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
    const cd = courseDir(this.track, p.x, p.y);
    if (!cd) { m.wrongT = 0; return; } // svislé úseky: tam rozhoduje gravitace
    if (m.lastKey !== cd.key || p.y > (m.keyY ?? -1e9) + 2500) { m.lastKey = cd.key; m.keyY = p.y; m.seen[cd.key] = (m.seen[cd.key] || 0) + 1; }
    // znalost: zkušenost celkově + kolikrát už kulička jela právě tuhle trať + opakovaný úsek v závodě
    const know = Math.min(1, 0.35 * m.exp + 0.4 * m.tk + 0.25 * Math.min(1, ((m.seen[cd.key] || 1) - 1) / 2));
    const ai = (m.ai = 0.6 * m.iq + 0.4 * know);
    const dt = AI_EVERY * STEP_MS / 1000;
    const push = (ax, ay) => { b.positionPrev.x -= ax; b.positionPrev.y -= ay; };
    const along = vx * cd.tx + vy * cd.ty;
    // 1) protisměr: po reakční době zabere zpátky po směru trati
    if (along < -0.25) {
      m.wrongT += dt;
      if (m.wrongT > 0.9 - 0.6 * ai) {
        // kulička se „opře" do správného směru silou zhruba čtvrtiny gravitace – otočí se během chvilky, ne skokem
        const a = G4 * (0.15 + 0.2 * ai);
        push(cd.tx * a, Math.min(0, cd.ty * a));
        if (!m.wrongFx) { m.wrongFx = true; this.aiFx(m, '↻', '#7fd4ff', true); }
      }
      return;
    }
    m.wrongT = 0; m.wrongFx = false;
    if (along < 0.2) return;
    const s = Math.sign(cd.tx) || 1, v = Math.hypot(vx, vy);
    // 2) překážky před sebou
    const look = 90 + 230 * ai;
    let brake = 0, dash = 0;
    for (const h of this.haz) {
      const bb = h.bounds, rel = ((bb.min.x + bb.max.x) / 2 - p.x) * s;
      if (rel < m.r || rel > look + 40) continue;
      if (bb.max.y < p.y - m.r - 150 || bb.min.y > p.y + m.r) continue;
      if (bb.max.y > p.y - m.r * 0.5) { if (v > 0.7) brake = Math.max(brake, 1 - rel / (look + 40)); }
      else if (rel < 200) dash = 1;
    }
    // ostrá otočka před sebou: přibrzdit, ať kuličku nevynese
    if (v > 3.2) for (const z of this.track.noHop || []) {
      const cx = (z.x0 + z.x1) / 2, rel = (cx - p.x) * s;
      if (rel > 0 && rel < 160 && p.y > z.y0 - 20 && p.y < z.y1) { brake = Math.max(brake, 0.35); break; }
    }
    const vs = V_SOFT * sizeCap(m.r) * Math.sqrt(m.gk || 1);
    if (brake > 0) {
      const k = 1 - (0.003 + 0.007 * ai) * brake;
      b.positionPrev.x = p.x - vx * k; b.positionPrev.y = p.y - vy * k;
      if (brake > 0.3) this.aiFx(m, '!', '#ffcf5a');
    } else if (dash && v < vs * 0.85) {
      const a = G4 * (0.06 + 0.1 * ai);
      push(cd.tx * a, 0);
      this.aiFx(m, '»', '#8dff9a');
    }
    if (this.ghost || this.qual) return;
    // 3) soupeřky: pomalejší přede mnou přeskočit, vedle mě souboj
    for (const o of this.marbles) {
      if (o === m || o.finished || o.air || o.held) continue;
      const q = o.body.position, dx = q.x - p.x, dy = q.y - p.y;
      const rr = m.r + o.r;
      if (Math.abs(dx) > rr * 2.6 || Math.abs(dy) > rr) continue;
      const ra = dx * cd.tx + dy * cd.ty, rp = Math.abs(-dx * cd.ty + dy * cd.tx);
      const ov = (q.x - o.body.positionPrev.x) * cd.tx + (q.y - o.body.positionPrev.y) * cd.ty;
      if (ra > rr * 0.6 && ra < rr * 2.4 && rp < rr * 0.7 && ov < along - 0.6 && this.time - m.aiHopT > 6 && this.rng.chance(0.15 + 0.35 * ai)) {
        m.aiHopT = this.time;
        if (this.hop(m, vx, vy, v)) this.aiFx(m, '⤴', '#ffffff', true);
      } else if (Math.abs(ra) < rr * 0.9 && rp < rr * 1.15 && Math.abs(ov - along) < 0.8 && this.time - m.duelT > 1.6 && this.rng.chance(m.aggr * 0.6)) {
        // souboj bok po boku: odvážnější se opře do soupeřky a vyrazí
        m.duelT = this.time;
        const f = (0.035 + 0.04 * ai) * (0.5 + m.aggr);
        push(cd.tx * f, 0);
        const ob = o.body, ok = 1 - 0.025 * (1 - (o.ai ?? 0.5) * 0.6);
        ob.positionPrev.x = q.x - (q.x - ob.positionPrev.x) * ok;
        this.aiFx(m, '⚔', '#ff8a7a', true);
        if (this.time - this.duelFeedT > 14 && m.rank == null && this.order.indexOf(m) < 6) { this.duelFeedT = this.time; this.feed.push({ type: 'duel', a: m, b: o }); }
        break;
      }
    }
  }
  // díly z editoru: cíl platí jen v okně cíle a po projetí posledního dílu (trať se může vracet nahoru i dolů)
  finishOk(m) {
    const t = this.track;
    if (t.freeMode) return freeFinishOk(this, m);
    if (!t.pieceMode) return true;
    const x = m.body.position.x;
    if (x < t.finishX0 - 10 || x > t.finishX1 + 10) return false;
    const last = t.sections[t.sections.length - 1];
    if (!last || (m.lastCY ?? m.pv ?? -1e9) >= last.v0) return true;
    // pojistka: kulička, která do cíle spadla jinudy (z přeplněné koleje), dojede po chvíli čekání
    m.finWait = (m.finWait || 0) + STEP_MS / 1000;
    return m.finWait > 4;
  }
  // stroje dílů: výtah (čekání a jízda), sací tuba, katapult
  pieceMachines(m, vx, vy) {
    const t = this.track, b = m.body, p = b.position;
    m.mach = false;
    if (m.flyUntil > this.time) { m.mach = true; m.kickUntil = this.time + 0.05; return; }
    for (const L of t.lifts) {
      if (p.x < L.x0 || p.x > L.x1 || p.y < L.y0 || p.y > L.y1) continue;
      m.mach = true;
      // nahoře u výjezdu: kulička na polici se rozjede ven (police se zároveň naklání)
      if (p.y < L.exitY + 4 && p.y > L.exitY - 70 && Math.abs(p.x - L.xc) < L.W / 2 + 30 && vx * L.d < 2.2) b.positionPrev.x -= L.d * 0.035;
      return;
    }
    for (const tb of t.ptubes) {
      let best = 1e9, bi = 0, bu = 0;
      for (let i = 1; i < tb.pts.length; i++) {
        const a = tb.pts[i - 1], c = tb.pts[i], dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
        const u = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
        const d = Math.hypot(a.x + dx * u - p.x, a.y + dy * u - p.y);
        if (d < best) { best = d; bi = i; bu = u; }
      }
      if (best > 34) continue;
      const a = tb.pts[bi - 1], c = tb.pts[bi], l = Math.hypot(c.x - a.x, c.y - a.y) || 1, tx = (c.x - a.x) / l, ty = (c.y - a.y) / l;
      const sAlong = tb.cum[bi - 1] + bu * l;
      if (sAlong > tb.len - 4) continue;
      // tah po ose + jemné vystředění; gravitaci v tubě vyrovná sání
      const ax = a.x + (c.x - a.x) * bu, ay = a.y + (c.y - a.y) * bu;
      const spd = tb.spd * (0.96 + 0.08 * (m.ai || 0.5));
      const nvx = vx + (tx * spd - vx) * 0.18 + (ax - p.x) * 0.05, nvy = vy + (ty * spd - vy) * 0.18 + (ay - p.y) * 0.05 - 0.031;
      b.positionPrev.x = p.x - nvx; b.positionPrev.y = p.y - nvy;
      m.mach = true; m.kickUntil = this.time + 0.05;
      return;
    }
    for (const L of t.launchers) {
      if (p.x < L.x0 || p.x > L.x1 || Math.abs(p.y - L.y) > 60) continue;
      if (this.time - (m.launchT ?? -9) < 0.8) continue;
      // výstřel: rychlost spočítaná simulací letu (gravitace + odpor vzduchu této kuličky) – trefí dopadovou kolej
      const fa = b.frictionAir, g = 0.001 * STEP_MS * STEP_MS;
      const tx = L.tx, ty = L.ty, apexY = ty - L.apex;
      let lo = 0.5, hi = 12;
      for (let it = 0; it < 26; it++) { const v0 = (lo + hi) / 2; let y = p.y, v = -v0; while (v < 0) { v = v * (1 - fa) + g; y += v; } if (y > apexY) lo = v0; else hi = v0; }
      const vy0 = -(lo + hi) / 2;
      let y = p.y, v = vy0, n = 0;
      while (n < 2000 && !(v > 0 && y >= ty)) { v = v * (1 - fa) + g; y += v; n++; }
      let sum = 0, f = 1;
      for (let k = 0; k < n; k++) { f *= 1 - fa; sum += f; }
      const vx0 = (tx - p.x) / Math.max(1, sum);
      b.positionPrev.x = p.x - vx0; b.positionPrev.y = p.y - vy0;
      m.launchT = this.time; m.flyUntil = this.time + n * STEP_MS / 1000 * 0.92; m.mach = true; m.kickUntil = m.flyUntil;
      L.fireT = this.time;
      this.events.push({ type: 'launch', x: L.x, y: L.y + 20 });
      return;
    }
  }
  // proud na kolejnici (akvadukt, řeka, dopravník): kulička, která se ho dotýká, dostane mírný tah po směru (~0,4 g)
  currentPush(m, vx) {
    const b = m.body, p = b.position;
    for (const c of this.track.currents) {
      if (p.x < c.x0 || p.x > c.x1) continue;
      const top = c.y0 + ((c.y1 - c.y0) * (p.x - c.x0)) / (c.x1 - c.x0);
      if (Math.abs(p.y - (top - m.r)) > 7) continue;
      if (vx * c.d < 3.4 * Math.sqrt(c.pow ?? 1)) b.positionPrev.x -= c.d * 0.012 * (c.pow ?? 1);
      return;
    }
  }
  aiFx(m, sym, color, force = false) {
    if (!force && this.time - m.fxT < 2.5) return;
    if (this.time - m.fxT < 1) return;
    m.fxT = this.time;
    this.events.push({ type: 'ai', x: m.body.position.x, y: m.body.position.y - m.r - 14, sym, color });
  }

  // Skok s boostem: zhruba jednou za 5 s se kulička, která se valí po rampě, odrazí a vystřelí dopředu
  hop(m, vx, vy, v) {
    const b = m.body;
    if (m.finished || m.dnf || m.waiting || m.trapped || m.held || m.captured || m.tunnel || m.penHold || m.onGrid || m.pit || m.air || m.saucer) { m.hopAt = this.time + 0.5; return; }
    // jen na zemi: valí se a skoro nepadá
    if (Math.abs(vy) > 0.55 || v < 0.45) { m.hopAt = this.time + 0.1; return; }
    // ne ve frontách, úzkých trubkách, akváriu a sítech (skok by kuličku vyhodil mimo dráhu)
    const y = b.position.y;
    const sec = this.track.sections.find((q) => y >= q.y0 && y < q.y1);
    const bx = b.position.x;
    if (!sec || NO_HOP.has(sec.key) || sec.narrow || this.track.noHop?.some((z) => bx > z.x0 && bx < z.x1 && y > z.y0 && y < z.y1) || this.track.pens.some((p) => y > p.y0 - 120 && y < p.y1 + 260)) { m.hopAt = this.time + 0.4; return; }
    const acc = m.perf ? m.perf.accel : 0.6;
    const dir = Math.abs(vx) > 0.05 ? Math.sign(vx) : this.rng.chance(0.5) ? 1 : -1;
    // skok odpovídá kuličce: malé odrazení (výška ~ půl průměru), dopředu jen lehce
    const boost = 0.12 + 0.22 * acc + this.rng.range(0, 0.1);
    const jump = 0.85 + this.rng.range(0, 0.25);
    b.positionPrev.x = b.position.x - (vx + dir * boost);
    b.positionPrev.y = b.position.y - (vy - jump);
    m.kickUntil = this.time + 0.25;
    m.hopFx = this.time; m.hopDir = dir; m.hops++;
    m.hopAt = this.time + this.rng.range(8, 12) - 1.5 * acc;
    this.events.push({ type: 'hop', x: b.position.x, y: b.position.y + m.r, dir, color: m.team.color });
    return true;
  }

  // Výkon kuličky: zrychlení (tah ve směru pohybu) slábne s únavou podle výdrže
  // Výkon: lepší kulička má o pár procent „silnější gravitaci" – jede po stejných drahách, jen rychleji
  // (tah ve směru pohybu jen zvyšoval odrazy a chaos). Únava podle výdrže výkon v závěru snižuje.
  perfK(m) {
    const p = m.perf;
    if (!p) return 1;
    const fatigue = Math.max(0, Math.min(1, (this.time - (m.legStart || 0)) / (70 + 140 * p.stamina)));
    const eff = (0.5 * p.speed + 0.3 * p.accel + 0.2 * p.stamina) * (1 - 0.12 * fatigue);
    return 1 + (eff - 0.6) * PERF_G;
  }
  propel(m) {
    const k = (m.gk = this.perfK(m)) * sizePush(m.r) - 1;
    Body.applyForce(m.body, m.body.position, { x: 0, y: m.body.mass * 0.001 * k });
  }

  // Váhy: plošina se otevře, jen když na ní leží dost těžká kulička
  updateScales(dt) {
    for (const sc of this.track.scales || []) {
      const st = sc.state;
      if (st.amt < 0.05) {
        for (const m of this.marbles) {
          if (m.finished) continue;
          const p = m.body.position;
          if ((p.x - sc.x0) * (p.x - sc.x1) > 0) continue;
          const py = sc.py + Math.abs(p.x - sc.xa) * sc.slope;
          if (p.y < py - m.r - 16 || p.y > py) continue;
          if (m.weight >= sc.thr) { st.openUntil = this.time + 0.9; sc.flash = 1; break; }
        }
      }
      const target = this.time < st.openUntil ? 1 : 0;
      st.amt += Math.max(-dt * 2.5, Math.min(dt * 5, target - st.amt));
    }
  }

  // ---------------------------------------------------------------- fronty
  // Každá fronta má vlastní pravidlo startu. Po startu se brána zvedne a kuličky se vykutálí
  // v pořadí, v jakém stojí – nebo je dělo vystřelí jednu po druhé. Opozdilci projedou otevřenou branou.
  updatePens() {
    for (const m of this.marbles) m.waiting = false;
    const racing = this.racing().filter((m) => !m.trapped && !m.captured && !m.tunnel);
    const dt = STEP_MS / 1000;
    this.track.pens.forEach((pen, i) => {
      if (pen.released) {
        pen.open = Math.min(1, pen.open + dt * 3);
        // opozdilci projíždějí otevřenou frontou – i tak se v ní předává štafeta
        for (const m of racing) {
          if (m.pens.has(i)) continue;
          const p = m.body.position;
          if (p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1) { m.pens.add(i); this.onPenArrival(m, i); }
        }
        // za bránou stočená tuba: kulička, která projede bránou, do ní vjede
        if (pen.coil) {
          const sn = { x0: Math.min(pen.gx + pen.s * 2, pen.gx + pen.s * 46), x1: Math.max(pen.gx + pen.s * 2, pen.gx + pen.s * 46), y0: pen.gy - 46, y1: pen.gy + 40 };
          for (const m of racing) {
            if (m.penHold || m.coilOf === pen) continue;
            const p = m.body.position;
            if (p.x >= sn.x0 && p.x <= sn.x1 && p.y >= sn.y0 && p.y <= sn.y1 && this.tunnelFree(pen.coil, m)) { m.coilOf = pen; this.enterTunnel(m, pen.coil); }
          }
        }
        // „po jedné": držené kuličky pouští brána jednu po druhé
        if (pen.stream && pen.stream.length) {
          for (const m of pen.stream) { Body.setPosition(m.body, m.penHold); Body.setVelocity(m.body, { x: 0, y: 0 }); m.lastProgress = this.time; }
          if (this.time >= pen.nextShot && pen.open >= 1) {
            const m = pen.stream.shift();
            m.penHold = null;
            m.body.positionPrev.x = m.body.position.x - pen.s * 1.6;
            m.kickUntil = this.time + 0.4;
            pen.lastOut = this.time; pen.outCount = (pen.outCount || 0) + 1;
            this.events.push({ type: 'streamOut', x: pen.gx, y: pen.gy, s: pen.s, marble: m });
            pen.nextShot = this.time + this.rng.range(0.2, 0.3);
          }
        }
        if (pen.shots && pen.shots.length && this.time >= pen.nextShot) {
          const m = pen.shots.shift();
          const p = m.body.position;
          if (p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1 + 10) {
            const v = this.rng.range(5, 6.4);
            m.body.positionPrev.x = p.x - pen.s * v;
            m.body.positionPrev.y = p.y + this.rng.range(1.2, 2.6);
            m.kickUntil = this.time + 0.8;
            this.events.push({ type: 'shot', x: pen.gx, y: pen.gy, s: pen.s });
          }
          pen.nextShot = this.time + this.rng.range(0.28, 0.45);
        }
        return;
      }
      const inside = racing.filter((m) => {
        const p = m.body.position;
        return p.x >= pen.x0 - 5 && p.x <= pen.x1 + 5 && p.y >= pen.y0 && p.y <= pen.y1;
      });
      for (const m of inside) {
        m.waiting = true;
        if (!m.pens.has(i)) {
          m.pens.add(i);
          pen.arrivals.push(m);
          this.onPenArrival(m, i);
          if (pen.arrivals.length === 1) this.feed.push({ type: 'queueFirst', marble: m, pen: i + 1, rule: pen.rule });
        }
      }
      if (inside.length && pen.firstT === null) { pen.firstT = this.time; pen.lastCountT = this.time; }
      // proti zácpě ve vstupu: když se dlouho nikdo nepřidal, postrč kuličky u vstupu
      const inLane = inside.filter((m) => m.body.position.x < pen.entryX0 || m.body.position.x > pen.entryX1).length;
      if (inLane !== pen.lastCount) { pen.lastCount = inLane; pen.lastCountT = this.time; }
      if (pen.firstT !== null && inside.length < racing.length && this.time - pen.lastCountT > 6) {
        pen.lastCountT = this.time;
        for (const m of racing) {
          const p = m.body.position;
          if (p.x >= pen.entryX0 - 10 && p.x <= pen.entryX1 + 10 && p.y > pen.y0 - 400 && p.y < pen.y1) {
            m.body.positionPrev.x = p.x - this.rng.range(-2.5, 2.5);
            m.body.positionPrev.y = p.y + this.rng.range(1, 2);
            this.events.push({ type: 'nudge', x: p.x, y: p.y });
          }
        }
      }
      if (pen.firstT !== null) {
        const n = inside.length, all = racing.length, R = pen.rule, since = this.time - pen.firstT;
        let at = null;
        if (R.type === 'timer') at = pen.firstT + R.t;
        else if (R.type === 'count' && n >= Math.min(R.n, all)) at = this.time + 1;
        else if (R.type === 'countTimer' && n >= Math.min(R.n, all)) at = this.time + R.t;
        else if (R.type === 'final' && n >= Math.min(R.minN, all)) at = Math.max(pen.firstT + R.minT, this.time + 1);
        if (n >= all && all > 0) at = Math.min(at ?? 1e9, this.time + 1.5);
        if (since > 45) at = Math.min(at ?? 1e9, this.time);
        if (at !== null && pen.releaseAt === null) {
          pen.releaseAt = at;
          this.feed.push({ type: 'queueGo', pen: i + 1, wait: Math.max(0, at - this.time), missing: all - n, launch: pen.launch });
        } else if (at !== null && at < pen.releaseAt) pen.releaseAt = at;
      }
      if (pen.releaseAt !== null && this.time >= pen.releaseAt) {
        pen.released = true;
        // pořadí ve frontě = vzdálenost od brány
        const lane = inside.slice().sort((a, b) => Math.abs(a.body.position.x - pen.gx) - Math.abs(b.body.position.x - pen.gx));
        if (pen.launch === 'cannon') { pen.shots = lane; pen.nextShot = this.time + 0.35; }
        else if (pen.launch === 'stream') {
          pen.stream = lane;
          for (const m of lane) m.penHold = { x: m.body.position.x, y: m.body.position.y };
          pen.nextShot = this.time + 0.3;
        }
        else if (lane[0]) lane[0].body.positionPrev.x = lane[0].body.position.x - pen.s * 0.6;
        this.updateOrder();
        this.stageStartRank = new Map(this.order.map((m, k) => [m, k]));
        this.feed.push({ type: 'release', pen: i + 1, leader: lane[0] || this.order[0], last: lane[lane.length - 1] || this.order[this.order.length - 1], n: lane.length, launch: pen.launch });
      }
    });
  }

  // ---------------------------------------------------------------- aktivní prvky
  // Válce: povrch válce strhává kuličku ve směru otáčení
  updateRollers() {
    const R = this.track.rollers;
    if (!R.length) return;
    for (const ro of R) ro.a += ro.w;
    for (const m of this.marbles) {
      if (m.finished || m.trapped) continue;
      const b = m.body, p = b.position;
      const touch = [];
      for (const ro of R) {
        const dx = p.x - ro.x, dy = p.y - ro.y;
        if (Math.abs(dx) > ro.r + m.r + 4 || Math.abs(dy) > ro.r + m.r + 4) continue;
        const d = Math.hypot(dx, dy);
        if (d > ro.r + m.r + 3) continue;
        touch.push(ro);
        const nx = dx / d, ny = dy / d, tx = -ny, ty = nx;
        const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
        const vt = vx * tx + vy * ty, vs = ro.w * ro.r;
        const dv = (vs - vt) * 0.1;
        b.positionPrev.x -= tx * dv; b.positionPrev.y -= ty * dv;
        // tah podél řady válců – kulička nezůstane zaklíněná v mezeře
        const vu = vx * ro.ux + vy * ro.uy;
        const du = Math.max(0, (ro.v - vu) * 0.05);
        b.positionPrev.x -= ro.ux * du; b.positionPrev.y -= ro.uy * du;
      }
      // zaklíněná v mezeře mezi dvěma válci (stojí na místě): malá propadne, velká se přehoupne
      if (touch.length) {
        const an = m.rollAnchor;
        if (!an || Math.hypot(p.x - an.x, p.y - an.y) > 10) m.rollAnchor = { x: p.x, y: p.y, t: this.time };
        else if (this.time - an.t > 1.5) {
          const two = R.slice().sort((q1, q2) => Math.hypot(q1.x - p.x, q1.y - p.y) - Math.hypot(q2.x - p.x, q2.y - p.y)).slice(0, 2);
          const [a1, a2] = two;
          const mx = (a1.x + a2.x) / 2, my = (a1.y + a2.y) / 2;
          if (m.r * 2 < a1.gap + 6) Body.setPosition(b, { x: mx, y: my + a1.r + m.r + 4 });
          else Body.setPosition(b, { x: mx + a1.ux * 8, y: my - a1.r - m.r - 4 });
          Body.setVelocity(b, { x: a1.ux * 1.5, y: 0.5 });
          m.rollAnchor = null;
        }
      }
    }
  }

  // Vítr a magnety: síly nezávislé na hmotnosti → lehké kuličky ovlivní víc. Voda: odpor + vztlak.
  updateFields() {
    const t = this.time;
    if (this.track.waters.length) {
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const b = m.body, p = b.position;
        const wa = this.track.waters.find((q) => p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1);
        if (!wa) { m.inWater = null; continue; }
        if (m.inWater !== wa) {
          m.inWater = wa;
          const vy = p.y - b.positionPrev.y;
          if (vy > 0.5) this.events.push({ type: 'splash', x: p.x, y: wa.y0, f: Math.min(1, vy / 3), color: m.team.color });
        }
        // hustota vůči vodě: těžká a malá kulička klesá rychleji
        const rel = m.weight / (m.r / MARBLE_R) ** 3;
        const buoy = Math.min(0.8, 0.36 / rel);
        Body.applyForce(b, p, { x: 0, y: -b.mass * 0.001 * buoy });
        const d = 0.015;
        b.positionPrev.x = p.x - (p.x - b.positionPrev.x) * (1 - d);
        b.positionPrev.y = p.y - (p.y - b.positionPrev.y) * (1 - d);
      }
    }
    for (const wd of this.track.winds) {
      wd.active = (t + wd.off) % wd.P < wd.on;
      if (!wd.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const p = m.body.position;
        if (p.y < wd.y0 || p.y > wd.y1) continue;
        const f = 0.0019 * wd.str * (m.r / MARBLE_R) ** 2;
        Body.applyForce(m.body, p, { x: wd.dir * f, y: 0 });
      }
    }
    for (const mg of this.track.magnets) {
      mg.active = (t + mg.off) % mg.P < mg.on;
      if (!mg.active) continue;
      for (const m of this.marbles) {
        if (m.finished || m.trapped) continue;
        const p = m.body.position;
        const dx = mg.x - p.x, dy = mg.y - p.y, d = Math.hypot(dx, dy);
        if (d > mg.R || d < 1) continue;
        const f = 0.0105 * mg.str * Math.min(1, (mg.R - d) / (mg.R - 70));
        Body.applyForce(m.body, p, { x: (dx / d) * f, y: (dy / d) * f });
      }
    }
  }

  // Tajné zóny: tajná chodba (propadne na další frontu), past (zdržení), zrychlovač
  updateZones() {
    for (const m of this.marbles) {
      const b = m.body;
      if (m.trapped) {
        Body.setPosition(b, m.trapped.pos); Body.setVelocity(b, { x: 0, y: 0 });
        m.lastProgress = this.time;
        if (this.time >= m.trapped.until && !m.trapped.zone) {
          // trest odpykán – pustí se, až kolem nebude jiná kulička
          const p = m.trapped.pos;
          if (this.marbles.some((o) => o !== m && Math.hypot(o.body.position.x - p.x, o.body.position.y - p.y) < o.r + m.r + 4)) continue;
          b.collisionFilter.mask = 0xFFFFFFFF;
          m.trapped = null;
          this.feed.push({ type: 'penaltyOut', marble: m });
          continue;
        }
        if (this.time >= m.trapped.until) {
          const z = m.trapped.zone;
          b.collisionFilter.mask = 0xFFFFFFFF;
          Body.setPosition(b, { x: z.x + z.nx * (m.r + 4), y: z.y + z.ny * (m.r + 4) });
          Body.setVelocity(b, { x: z.dx * 1.5, y: z.dy * 1.5 });
          m.trapped = null;
          this.feed.push({ type: 'trapOut', marble: m });
        }
        continue;
      }
      if (m.finished || m.tunnel) continue;
      const p = b.position;
      for (const z of this.track.zones) {
        const dx = p.x - z.x, dy = p.y - z.y;
        const near = dx * dx + dy * dy < (m.r + 14) ** 2;
        if (!near) { if (m.inZone === z) m.inZone = null; continue; }
        if (m.inZone === z) continue;
        m.inZone = z;
        if (z.kind === 'boost') {
          const vx = p.x - b.positionPrev.x, vy = p.y - b.positionPrev.y;
          const along = vx * z.dx + vy * z.dy;
          const add = Math.max(0, 4.6 - along);
          b.positionPrev.x -= z.dx * add; b.positionPrev.y -= z.dy * add;
          z.flash = 1;
          continue;
        }
        if (z.tunnel && !this.tunnelFree(z.tunnel, m)) continue;
        if (!this.rng.chance(z.p)) continue;
        z.hits++; z.revealed = true; z.flash = 1;
        if (z.kind === 'secret') {
          z.revealT = z.revealT ?? this.time;
          this.enterTunnel(m, z.tunnel);
          this.feed.push({ type: 'secret', marble: m });
        } else if (z.kind === 'launch') {
          z.revealT = z.revealT ?? this.time;
          this.enterTunnel(m, z.tunnel);
          m.tunnel.wait = this.time + 1.1;
          m.tunnel.v = 8;
          this.feed.push({ type: 'launch', marble: m });
        } else if (z.kind === 'trap') {
          b.collisionFilter.mask = 0;
          m.trapped = { until: this.time + z.hold, zone: z, pos: { x: z.x - z.nx * 2, y: z.y - z.ny * 2 }, hold: z.hold, t0: this.time };
          this.feed.push({ type: 'trap', marble: m, hold: z.hold });
        }
        break;
      }
    }
  }

  // ---------------------------------------------------------------- pořadí
  // Pořadí se počítá z postupu dráhou s hysterezí – předjetí se projeví až o kus vpředu.
  // Na roštu rozhoduje startovní pozice, jinak vyhlazená výška (pořadí se nemění zběsile každou vteřinu).
  updateOrder() {
    const prevLeader = this.order[0];
    const done = this.finishOrder.slice();
    const rest = this.order.filter((m) => !m.finished);
    for (const m of rest) {
      const y = this.courseOf(m);
      if (y !== y) continue; // díly: mimo trasu (pád mezi díly) – pořadí drží
      m.pv = m.pv == null ? y : m.pv + (y - m.pv) * 0.12;
    }
    const gx = this.track.grid.exitY;
    const key = (m) => (m.pit ? gx - 3e6 - m.kslot : m.air ? (m.onGrid ? gx - 1e5 - m.kslot * 1e3 : m.pv) : m.onGrid ? gx - 1e5 - m.kslot * 1e3 + (m.body.position.x - m.holdPos.x) : m.pv);
    for (let pass = 0; pass < rest.length; pass++) {
      let swapped = false;
      for (let i = 0; i < rest.length - 1; i++) {
        const a = rest[i], b = rest[i + 1];
        const ka = key(a), kb = key(b);
        const margin = a.onGrid || b.onGrid ? 0 : SWAP_MARGIN;
        if (kb > ka + margin) { rest[i] = b; rest[i + 1] = a; swapped = true; }
      }
      if (!swapped) break;
    }
    this.order = done.concat(rest);
    const leader = this.order[0];
    if (this.state === 'running' && leader !== prevLeader && !leader.finished && this.time > 2 && !this.qual) {
      this.feed.push({ type: 'lead', marble: leader, prev: prevLeader });
    }
  }

  standings() { return this.order; }

  courseOf(m) { return this.track.freeMode ? freeCourseOf(this, m) : courseY(this.track, m.body.position.x, m.body.position.y); }

  progress(m) {
    if (m.finished) return 1;
    const t = this.track;
    if (t.freeMode) { const c = this.courseOf(m), D = t.free.D0 * t.free.field.C; return Math.max(0, Math.min(1, 1 + (c === c ? c : m.pv ?? -D) / D)); }
    if (t.pieceMode) { const c = courseY(t, m.body.position.x, m.body.position.y); return Math.max(0, Math.min(1, ((c === c ? c : m.pv) - t.grid.exitY) / ((this.qualEndV ?? t.vEnd) - t.grid.exitY))); }
    return Math.max(0, Math.min(1, (courseY(t, m.body.position.x, m.body.position.y) - t.grid.exitY) / ((this.qualEndY ?? t.finishY) - t.grid.exitY)));
  }

  // Dramatické zpomalení: souboj o vedení těsně před cílem
  isDramatic() {
    if (this.state !== 'running' || this.finishOrder.length) return false;
    const r = this.order.filter((m) => !m.finished);
    if (r.length < 2) return false;
    const a = r[0].body.position, b = r[1].body.position;
    return this.track.finishY - a.y < 380 && Math.abs(a.y - b.y) < 90;
  }

  activePen() {
    return this.track.pens.find((p) => !p.released && p.firstT !== null) || null;
  }
}

return { STEP_MS, Race };
})();

__m['cartoon'] = (function () {
// Kreslená grafika dílkových map (styl plošinovky): hroudy hlíny z oblých kamenů s tlustým zvlněným travnatým lemem
// a tmavým obrysem, sníh s rampouchy, písek, skála, dřevěné mosty; obloha s mraky, modré hory a jehličnatý les v paralaxe,
// stromy, keře a kytky na trati, cedule START a CÍL, stroje (páternoster, tuba, katapult, semafor, dveře, šipky).
// Všechno závisí jen na poloze ve světě – dlaždice na sebe navazují a při překreslení se nic nehýbe.
const TAU = Math.PI * 2;
const hash = (x, y) => { let h = (Math.round(x) * 374761393 + Math.round(y) * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const OUT = '#2a1a0c'; // hlavní tmavý obrys

// ---------------------------------------------------------------- textury: oblé kameny v maltě
const TEX = new Map();
const PAL = {
  soil: { base: '#7a3f18', st: ['#c27838', '#b56c30', '#cc8443', '#bb7334'], edge: '#5e2f10' },
  rock: { base: '#555a68', st: ['#9ea4b2', '#9298a7', '#aab0bd', '#8d93a2'], edge: '#40434f' },
  sand: { base: '#a87b38', st: ['#e4bb6c', '#d9ae5f', '#edc77e', '#d4a758'], edge: '#8c6427' },
  ice: { base: '#4f8fbd', st: ['#acdcf4', '#9dd2ee', '#bfe6f9', '#94cbea'], edge: '#3f78a3' },
  wall: { base: '#353845', st: ['#6c7180', '#636877', '#777c8b', '#5d6271'], edge: '#2a2c37' },
  mud: { base: '#2e1a0b', st: ['#5a3a1e', '#4f3219', '#654324', '#553620'], edge: '#24140a' },
  metal: { base: '#3c4150', st: ['#8d95a6', '#838b9c', '#99a1b1', '#7d8596'], edge: '#2c303b' },
};
function makeTex(kind) {
  const N = 240, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d'), P = PAL[kind];
  g.fillStyle = P.base; g.fillRect(0, 0, N, N);
  let h = kind.length * 7919 + 17;
  const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
  const rows = 8, rh = N / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 6, cw = N / cols, sh = (r % 2) * cw / 2;
    for (let k = 0; k < cols; k++) {
      const w = cw - 5 - rnd() * 6, hh = rh - 5 - rnd() * 5;
      const x = k * cw + sh + (cw - w) / 2 + (rnd() - 0.5) * 4, y = r * rh + (rh - hh) / 2 + (rnd() - 0.5) * 3;
      const col = P.st[Math.floor(rnd() * 4)];
      for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
        g.beginPath(); g.roundRect(x + dx, y + dy, w, hh, Math.min(w, hh) * 0.42);
        g.fillStyle = col; g.fill();
        g.lineWidth = 2.5; g.strokeStyle = P.edge; g.stroke();
        g.beginPath(); g.roundRect(x + dx + 4, y + dy + 3, w * 0.45, 4, 2); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fill();
      }
    }
  }
  return c;
}
function pattern(ctx, kind) {
  if (!TEX.has(kind)) TEX.set(kind, makeTex(kind));
  return ctx.createPattern(TEX.get(kind), 'repeat');
}

// ---------------------------------------------------------------- materiály kolejí
const MAT = {
  grass: { tex: 'soil', depth: 58, edge: '#3a1d08', cap: 'grass' },
  ramp: { tex: 'rock', depth: 44, edge: '#2c2e38', cap: 'stone' },
  sand: { tex: 'sand', depth: 46, edge: '#5a3d14', cap: 'sand' },
  ice: { tex: 'ice', depth: 34, edge: '#1d4f72', cap: 'snow' },
  wood: { tex: null, depth: 6, edge: '#3a1d08', cap: 'wood' },
  wall: { tex: 'wall', depth: 10, edge: '#1c1d25', cap: null },
  mud: { tex: 'mud', depth: 44, edge: '#1e1006', cap: 'mud' },
  boost: { tex: 'metal', depth: 24, edge: '#22252e', cap: 'boost' },
};
const CAP = {
  grass: { fill: '#72c52c', hi: '#b2ea5c', line: '#2c5e12', h: 15, lobe: 7 },
  snow: { fill: '#f3fbff', hi: '#ffffff', line: '#6e9fc0', h: 13, lobe: 6 },
  sand: { fill: '#efcd82', hi: '#fff0c4', line: '#a27530', h: 9, lobe: 4 },
  stone: { fill: '#b8bcc8', hi: '#e2e5ee', line: '#4f5362', h: 7, lobe: 3 },
  mud: { fill: '#6b4423', hi: '#9a6a3c', line: '#2a170a', h: 12, lobe: 6 },
  boost: { fill: '#3a3f4c', hi: '#6c7384', line: '#15171d', h: 9, lobe: 0 },
};
const isCartoonRail = (rl) => !!rl.pc;
// rovné těleso (rošt, trychtýř cíle, stěny startu, dno výtahu) jako kus krajiny
const AS_RAIL = { ramp: 'ramp', wall: 'wall', grid: 'wood', ice: 'ice', sand: 'sand', liftfloor: 'ramp' };
function bodyAsRail(b) {
  if (b.len == null || !AS_RAIL[b.kind] || b.hide) return null;
  const c = Math.cos(b.angle), s = Math.sin(b.angle), h = b.len / 2, p = b.position;
  return { pts: [{ x: p.x - c * h, y: p.y - s * h }, { x: p.x + c * h, y: p.y + s * h }], t: b.th * 2, kind: AS_RAIL[b.kind], pc: true, over: 0.3, noProps: true };
}

// vzorky podél polyline: bod, normála „nahoru" (pro svislé kusy do strany), vzdálenost
function samples(pts, step) {
  const out = [];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 0.5) continue;
    const tx = (b.x - a.x) / len, ty = (b.y - a.y) / len;
    let nx = ty, ny = -tx;
    if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx > 0)) { nx = -nx; ny = -ny; }
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = out.length ? 1 : 0; k <= n; k++) {
      const u = k / n;
      out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, nx, ny, tx, ty, s: acc + len * u });
    }
    acc += len;
  }
  for (let i = 0; i < out.length; i++) {
    const q = out[Math.max(0, i - 1)], p = out[i], r = out[Math.min(out.length - 1, i + 1)];
    const nx = q.nx + 2 * p.nx + r.nx, ny = q.ny + 2 * p.ny + r.ny, l = Math.hypot(nx, ny) || 1;
    p.snx = nx / l; p.sny = ny / l;
  }
  return out;
}
const off = (p, d) => ({ x: p.x + p.snx * d, y: p.y + p.sny * d });
function path(ctx, pts) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); }

// hrouda krajiny pod kolejnicí – vrch přesně na fyzikální ploše, spodek oblý
function drawTerrainRail(ctx, rail, opt = {}) {
  const M = MAT[rail.kind] || MAT.ramp, half = rail.t / 2;
  const S = samples(rail.pts, 6);
  if (S.length < 2) return;
  const L = S[S.length - 1].s, seed = hash(S[0].x, S[0].y) * 9;
  const top = S.map((p) => off(p, half));
  const bot = S.map((p) => {
    const e = Math.min(1, Math.min(p.s, L - p.s) / 46);
    const d = half + M.depth * (0.86 + 0.14 * Math.sin(p.s / 70 + seed)) * Math.sqrt(e) * (0.55 + 0.45 * Math.min(1, L / 160));
    return off(p, -Math.max(half, d));
  });
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(top[0].x, top[0].y);
    for (const q of top) ctx.lineTo(q.x, q.y);
    const e = S[S.length - 1];
    ctx.quadraticCurveTo(e.x + e.tx * (half + 8), e.y + e.ty * (half + 8), bot[bot.length - 1].x, bot[bot.length - 1].y);
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
    const s0 = S[0];
    ctx.quadraticCurveTo(s0.x - s0.tx * (half + 8), s0.y - s0.ty * (half + 8), top[0].x, top[0].y);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (!opt.noShadow) { ctx.save(); ctx.translate(6, 9); shape(); ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.fill(); ctx.restore(); }
  shape();
  ctx.fillStyle = M.tex ? pattern(ctx, M.tex) : '#b9773a';
  ctx.fill();
  // stínování: tmavší spodek
  ctx.save(); shape(); ctx.clip();
  ctx.strokeStyle = 'rgba(30,10,0,0.28)'; ctx.lineWidth = 14; path(ctx, bot); ctx.stroke();
  if (M.cap === 'wood') {
    let last = -99;
    ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2.5;
    for (const p of S) {
      if (p.s - last < 30) continue;
      last = p.s;
      const a = off(p, half + 2), b = off(p, -half - 8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = '#e6dccb';
      for (const k of [0.45, -0.45]) { const q = off(p, half * k); ctx.beginPath(); ctx.arc(q.x + p.tx * 7, q.y + p.ty * 7, 1.8, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,220,170,0.4)'; ctx.lineWidth = 2; path(ctx, S.map((p) => off(p, half - 3))); ctx.stroke();
  }
  ctx.restore();
  // předměty na trávě (stromy, keře, kytky) – za lemem, aby „rostly" z trávy
  if (M.cap === 'grass' && !rail.noProps && !opt.noProps) props(ctx, S, top, L);
  shape(); ctx.strokeStyle = M.edge; ctx.lineWidth = 4; ctx.stroke();
  if (CAP[M.cap]) cap(ctx, S, top, CAP[M.cap], M.cap);
  if (M.cap === 'snow') icicles(ctx, S, bot);
  if (M.cap === 'mud') mudBubbles(ctx, S, top);
  if (M.cap === 'boost') chevrons(ctx, S, top, rail.dir || 1);
  if ((M.cap === 'grass' || M.cap === 'stone') && (rail.over ?? 0.6) > 0.05) vines(ctx, S, bot, rail.over ?? 0.6);
  ctx.restore();
}

// zvlněný lem (tráva / sníh / písek / skála): pás přes horní hranu, dole oblé laloky, tmavý obrys
function cap(ctx, S, top, C, kind) {
  const upper = S.map((p, i) => ({ x: top[i].x + p.snx * 3, y: top[i].y + p.sny * 3 }));
  const lower = S.map((p, i) => {
    const u = ((p.s % 22) + 22) % 22 / 22, lobe = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));
    const d = C.h + C.lobe * lobe * (0.7 + 0.3 * hash(Math.floor(p.s / 22), 5));
    return { x: top[i].x - p.snx * d, y: top[i].y - p.sny * d };
  });
  ctx.beginPath();
  upper.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(lower[i].x, lower[i].y);
  ctx.closePath();
  ctx.fillStyle = C.fill; ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = C.hi; ctx.lineWidth = 3; path(ctx, S.map((p, i) => ({ x: top[i].x - p.snx * 1.5, y: top[i].y - p.sny * 1.5 }))); ctx.stroke();
  if (kind === 'grass') {
    // trsy trávy nad hranou
    for (const p of S) {
      const h = hash(p.x / 6, p.y / 6 + 3);
      if (h < 0.86) continue;
      const q = off(p, 0), b = { x: q.x + p.snx * 2, y: q.y + p.sny * 2 }, sz = 5 + (h - 0.86) * 40;
      ctx.beginPath();
      ctx.moveTo(b.x - 6, b.y); ctx.lineTo(b.x - 4, b.y - sz * 0.8); ctx.lineTo(b.x - 1, b.y - 2); ctx.lineTo(b.x + 1, b.y - sz); ctx.lineTo(b.x + 3, b.y - 2); ctx.lineTo(b.x + 6, b.y - sz * 0.7); ctx.lineTo(b.x + 7, b.y);
      ctx.fillStyle = '#86d63a'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.8; ctx.stroke();
    }
  }
}
function mudBubbles(ctx, S, top) {
  for (let i = 0; i < S.length; i++) {
    const p = S[i], h = hash(p.x / 7 + 2, p.y / 7);
    if (h < 0.8) continue;
    const q = top[i], r = 2.5 + (h - 0.8) * 25, x = q.x - p.snx * 6, y = q.y - p.sny * 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#7d5230'; ctx.fill(); ctx.strokeStyle = '#2a170a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); ctx.fillStyle = 'rgba(255,230,190,0.5)'; ctx.fill();
  }
}
// šipky zrychlovače (směr od začátku kolejnice ke konci)
function chevrons(ctx, S, top, dir) {
  let last = -99;
  for (let i = 0; i < S.length; i++) {
    const p = S[i];
    if (p.s - last < 34 || p.s < 14 || p.s > S[S.length - 1].s - 14) continue;
    last = p.s;
    const q = top[i], cx = q.x - p.snx * 4.5, cy = q.y - p.sny * 4.5, tx = p.tx * dir, ty = p.ty * dir, nx = p.snx, ny = p.sny;
    ctx.beginPath();
    ctx.moveTo(cx - tx * 7 + nx * 4, cy - ty * 7 + ny * 4); ctx.lineTo(cx + tx * 3, cy + ty * 3); ctx.lineTo(cx - tx * 7 - nx * 4, cy - ty * 7 - ny * 4);
    ctx.lineTo(cx - tx * 2 - nx * 4, cy - ty * 2 - ny * 4); ctx.lineTo(cx + tx * 8, cy + ty * 8); ctx.lineTo(cx - tx * 2 + nx * 4, cy - ty * 2 + ny * 4); ctx.closePath();
    ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = '#6a4a00'; ctx.lineWidth = 1.2; ctx.stroke();
  }
}
function icicles(ctx, S, bot) {
  for (let i = 0; i < bot.length; i++) {
    const p = S[i], q = bot[i], h = hash(p.x / 9 + 5, p.y / 9);
    if (h < 0.7) continue;
    const len = 10 + (h - 0.7) * 70, w = 4 + (h - 0.7) * 10;
    ctx.beginPath(); ctx.moveTo(q.x - w, q.y - 3); ctx.lineTo(q.x + w, q.y - 3); ctx.lineTo(q.x + 0.5, q.y + len); ctx.closePath();
    ctx.fillStyle = '#dff4ff'; ctx.fill(); ctx.strokeStyle = '#4f86ad'; ctx.lineWidth = 2; ctx.stroke();
  }
}
function vines(ctx, S, bot, over) {
  ctx.lineCap = 'round';
  for (let i = 0; i < bot.length; i += 3) {
    const p = S[i], q = bot[i], h = hash(p.x / 13 + 1, p.y / 13 - 3);
    if (h < 1 - over * 0.07) continue;
    const len = 24 + hash(p.x, 31) * (30 + over * 60);
    const pts = [];
    for (let y = 0; y <= len; y += 6) pts.push({ x: q.x + Math.sin(y * 0.15 + p.x) * 3, y: q.y - 4 + y });
    ctx.strokeStyle = '#1f4a0c'; ctx.lineWidth = 5; path(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#4fa622'; ctx.lineWidth = 2.5; path(ctx, pts); ctx.stroke();
    for (let k = 2; k < pts.length; k += 2) {
      const s = k % 4 ? 1 : -1, c = pts[k];
      ctx.beginPath(); ctx.ellipse(c.x + s * 6, c.y, 6, 3.2, s * 0.6, 0, TAU);
      ctx.fillStyle = '#6cc22c'; ctx.fill(); ctx.strokeStyle = '#1f4a0c'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- stromy, keře, kytky, kameny
function outlined(ctx, fn, fill, line = OUT, w = 3) { fn(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = w; ctx.stroke(); }
function drawTree(ctx, x, y, s = 1) {
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 6 * s, y + 2); ctx.lineTo(x - 4 * s, y - 34 * s); ctx.lineTo(x + 4 * s, y - 34 * s); ctx.lineTo(x + 6 * s, y + 2); ctx.closePath(); }, '#8a4f22');
  const blobs = [[0, -62, 24], [-17, -48, 17], [17, -48, 17], [-9, -76, 15], [11, -74, 15]];
  ctx.fillStyle = OUT;
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s + 3, 0, TAU); ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fillStyle = '#4fae24'; ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s - r * s * 0.25, y + dy * s - r * s * 0.3, r * s * 0.55, 0, TAU); ctx.fillStyle = '#7fd33c'; ctx.fill(); }
}
function drawShrub(ctx, x, y, s = 1) {
  const blobs = [[-14, -9, 11], [0, -14, 14], [14, -9, 11]];
  ctx.fillStyle = OUT;
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s + 3, 0, TAU); ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fillStyle = '#4fae24'; ctx.fill(); }
  for (const [dx, dy, r] of blobs) { ctx.beginPath(); ctx.arc(x + dx * s - 3, y + dy * s - 4, r * s * 0.5, 0, TAU); ctx.fillStyle = '#86d84a'; ctx.fill(); }
}
function flowers(ctx, x, y, h) {
  for (let k = 0; k < 3; k++) {
    const fx = x + (k - 1) * 9, fy = y - 9 - (k % 2) * 5;
    ctx.strokeStyle = '#2c6e12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, y); ctx.lineTo(fx, fy); ctx.stroke();
    const col = ['#ffffff', '#ff4a4a', '#ffd23a'][Math.floor(hash(x + k, h * 10) * 3)];
    for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(fx + Math.cos(a * 1.26) * 3.2, fy + Math.sin(a * 1.26) * 3.2, 2.6, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(fx, fy, 2, 0, TAU); ctx.fillStyle = '#ffb000'; ctx.fill();
  }
}
function rock(ctx, x, y) {
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 14, y + 2); ctx.lineTo(x - 10, y - 10); ctx.lineTo(x - 2, y - 16); ctx.lineTo(x + 8, y - 12); ctx.lineTo(x + 14, y + 2); ctx.closePath(); }, '#9aa0ae', '#3d404c', 2.5);
  ctx.strokeStyle = '#c8ccd6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x - 2, y - 13); ctx.stroke();
}
function props(ctx, S, top, L) {
  if (L < 260) return;
  const step = 150;
  for (let s = 90; s < L - 90; s += step) {
    let i = 0; while (i < S.length - 1 && S[i].s < s) i++;
    const p = S[i], q = top[i];
    if (Math.abs(p.ty) > 0.3 || p.sny > -0.8) continue;
    const h = hash(Math.round(q.x / step), Math.round(q.y / 40) + 11);
    const x = q.x + (hash(q.x, 2) - 0.5) * 50, y = q.y + 6;
    if (h < 0.1) drawTree(ctx, x, y, 0.8 + hash(x, 3) * 0.35);
    else if (h < 0.3) drawShrub(ctx, x, y, 0.8 + hash(x, 4) * 0.4);
    else if (h < 0.46) flowers(ctx, x, y - 4, h);
    else if (h < 0.53) rock(ctx, x, y - 4);
  }
}

// spoj kusů: keřík
function drawBush(ctx, j) { ctx.save(); drawShrub(ctx, j.x, j.y + 6, 0.8 + (j.over ?? 0.6) * 0.4); ctx.restore(); }

// ---------------------------------------------------------------- obloha, hory, les, mraky, voda
const SKY = {
  def: { sky: ['#3d97e3', '#86c9f3', '#cdeefc'], far: '#7aafdc', mid: '#5f9fd2', near: '#3f80b8', cloud: '#ffffff', cl: '#a9cfe8' },
  forest: { sky: ['#3d97e3', '#8fd0f0', '#d8f2d0'], far: '#a4d0c8', mid: '#5fa58a', near: '#3d7d60', cloud: '#ffffff', cl: '#a9d8c8' },
  jungle: { sky: ['#2a9ab8', '#7fd6c8', '#eaf4b8'], far: '#8fcfa8', mid: '#3f9a64', near: '#246a40', cloud: '#f4fff6', cl: '#a9e0c0' },
  ice: { sky: ['#5a8fd6', '#bfe2fa', '#ffffff'], far: '#e0f0fb', mid: '#a9cdea', near: '#7aa5cc', cloud: '#ffffff', cl: '#bcd8ee' },
  volcano: { sky: ['#3a1424', '#9a3a2a', '#ffa04a'], far: '#8a4a3a', mid: '#5a2a26', near: '#3a1616', cloud: '#e0a080', cl: '#9a5a4a' },
  desert: { sky: ['#3f8ad8', '#a3d2f0', '#ffe6b0'], far: '#f2cd92', mid: '#d6a060', near: '#ad7840', cloud: '#ffffff', cl: '#e0c8a0' },
  egypt: { sky: ['#3a7ad0', '#a8d4f0', '#ffdc9e'], far: '#eec482', mid: '#cc9450', near: '#956030', cloud: '#fff8ec', cl: '#e0c8a0' },
  space: { sky: ['#06051a', '#1d1650', '#4a2a7a'], far: '#3a2f7a', mid: '#271f58', near: '#151036', cloud: '#8a7ac8', cl: '#5a4a98' },
  ocean: { sky: ['#1f78c8', '#6fc8ea', '#d8f6ff'], far: '#94d6ea', mid: '#4fa2c8', near: '#2a70a0', cloud: '#ffffff', cl: '#a9d8ee' },
  water: { sky: ['#1f78c8', '#6fc8ea', '#d8f6ff'], far: '#94d6ea', mid: '#4fa2c8', near: '#2a70a0', cloud: '#ffffff', cl: '#a9d8ee' },
  mine: { sky: ['#2a2018', '#4a3826', '#7a5a36'], far: '#6a5236', mid: '#4a3a26', near: '#2e2418', cloud: '#8a7a6a', cl: '#5a4a3a' },
  japan: { sky: ['#5a86d8', '#f0bcd4', '#fff2e4'], far: '#e0b4cc', mid: '#a07eac', near: '#6a5482', cloud: '#ffffff', cl: '#e0c0d8' },
  rome: { sky: ['#3a7ad0', '#a8d4f0', '#fff0d0'], far: '#dccca4', mid: '#aa9c72', near: '#707048', cloud: '#ffffff', cl: '#d8d0b8' },
  castle: { sky: ['#2f4a80', '#7f92c0', '#ecd0a8'], far: '#8a98b4', mid: '#56667e', near: '#323c52', cloud: '#eeeef6', cl: '#a8b0c8' },
};
function skyOf(theme) { return SKY[theme?.ambient] || SKY[theme?.id] || SKY.def; }
function cloud(ctx, x, y, w, P) {
  const puffs = [[-0.32, 0.02, 0.2], [-0.12, -0.12, 0.26], [0.12, -0.08, 0.24], [0.32, 0.03, 0.18], [0, 0.06, 0.22]];
  ctx.fillStyle = P.cl;
  for (const [dx, dy, r] of puffs) { ctx.beginPath(); ctx.arc(x + dx * w, y + dy * w + 3, r * w + 2.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = P.cloud;
  for (const [dx, dy, r] of puffs) { ctx.beginPath(); ctx.arc(x + dx * w, y + dy * w, r * w, 0, TAU); ctx.fill(); }
}
// kreslí se v souřadnicích obrazovky (W×H), kamera (cx, cy) dává paralaxu
function drawSky(ctx, W, H, cx, cy, theme, time = 0) {
  const P = skyOf(theme);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky[0]); g.addColorStop(0.55, P.sky[1]); g.addColorStop(1, P.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if ((theme?.ambient || theme?.id) === 'space') {
    for (let i = 0; i < 160; i++) {
      const x = ((hash(i, 1) * W * 3 - cx * 0.05) % W + W) % W, y = ((hash(i, 2) * H * 3 - cy * 0.05) % H + H) % H;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + hash(i, 3) * 0.7})`; ctx.fillRect(x, y, 2, 2);
    }
  }
  const sc = Math.max(0.7, Math.min(1.6, H / 700));
  for (let i = 0; i < 8; i++) {
    const f = 0.03 + hash(i, 7) * 0.05, w = (110 + hash(i, 8) * 130) * sc;
    const x = (((hash(i, 9) * (W + 500) - cx * f + time * (5 + i * 1.5)) % (W + 500)) + W + 500) % (W + 500) - 250;
    const y = H * (0.07 + hash(i, 10) * 0.32);
    cloud(ctx, x, y, w, P);
  }
  const vy = Math.max(-H * 0.2, Math.min(H * 0.2, -cy * 0.03));
  // hory se zasněženými vrcholky
  const mw = 300 * sc, sh = (cx * 0.05) % mw, k0 = Math.floor((cx * 0.05) / mw);
  for (let i = -1; i < W / mw + 2; i++) {
    const k = k0 + i, x = i * mw - sh + (hash(k, 22) - 0.5) * mw * 0.4, ph = H * (0.2 + hash(k, 21) * 0.13) * Math.min(1.4, sc);
    const base = H * 0.66 + vy * 0.5, top = base - ph * 1.6, w = mw * (0.75 + hash(k, 23) * 0.3);
    ctx.fillStyle = P.far; ctx.beginPath(); ctx.moveTo(x - w, base); ctx.lineTo(x, top); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(x - w * 0.22, top + ph * 0.35); ctx.lineTo(x, top); ctx.lineTo(x + w * 0.22, top + ph * 0.35);
    ctx.lineTo(x + w * 0.08, top + ph * 0.28); ctx.lineTo(x, top + ph * 0.38); ctx.lineTo(x - w * 0.1, top + ph * 0.27); ctx.closePath(); ctx.fill();
  }
  // jehličnatý les ve dvou vrstvách
  for (const [f, col, base, sz] of [[0.12, P.mid, 0.66, 1], [0.22, P.near, 0.78, 1.35]]) {
    const yb = H * base + vy * (f * 4);
    ctx.fillStyle = col;
    ctx.fillRect(0, yb, W, H - yb);
    const stepX = 26 * sz * sc, shift = (cx * f) % stepX, k0 = Math.floor((cx * f) / stepX);
    for (let i = -1; i < W / stepX + 2; i++) {
      const x = i * stepX - shift, k = k0 + i, h = (40 + hash(k, f * 100) * 46) * sz * sc, w = h * 0.42;
      ctx.beginPath(); ctx.moveTo(x - w, yb + 4); ctx.lineTo(x, yb - h); ctx.lineTo(x + w, yb + 4); ctx.closePath(); ctx.fill();
    }
  }
}
// hladina vody: pod nejnižším místem trati
function waterLevel(tr) {
  let y = tr.bottom;
  for (const s of tr.sections) y = Math.max(y, s.wy ? s.wy[1] : s.y1);
  return y + 140;
}
const wave = (x, y, time) => y + Math.sin(x * 0.02 + time * 2) * 6 + Math.sin(x * 0.051 - time * 1.3) * 3;
function drawWaterLine(ctx, x0, x1, y, time) {
  const g = ctx.createLinearGradient(0, y - 10, 0, y + 500);
  g.addColorStop(0, '#3f9ae0'); g.addColorStop(1, '#13457e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x0, y + 900);
  for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, wave(x, y, time));
  ctx.lineTo(x1, y + 900); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e6f6ff'; ctx.lineWidth = 4;
  ctx.beginPath(); for (let x = x0; x <= x1; x += 16) (x === x0 ? ctx.moveTo(x, wave(x, y, time)) : ctx.lineTo(x, wave(x, y, time))); ctx.stroke();
}

// ---------------------------------------------------------------- cedule START a CÍL
function board(ctx, x, y, text, col = '#c27a3a') {
  ctx.save();
  ctx.font = '900 28px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 34, h = 46;
  for (const px of [x - w / 2 + 16, x + w / 2 - 16]) outlined(ctx, () => { ctx.beginPath(); ctx.rect(px - 5, y - 6, 10, 70); }, '#8a4f22');
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 8); }, col, OUT, 4);
  ctx.strokeStyle = 'rgba(90,40,10,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, y); ctx.lineTo(x + w / 2 - 6, y); ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.strokeText(text, x, y + 1);
  ctx.fillStyle = '#ffffff'; ctx.fillText(text, x, y + 1);
  ctx.restore();
}
function flag(ctx, x, y) {
  outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 4, y - 120, 8, 122); }, '#c9a06a');
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 4, y - 118, 66, 44); ctx.clip();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { ctx.fillStyle = (r + c) % 2 ? '#1a1a1a' : '#ffffff'; ctx.fillRect(x + 4 + c * 11, y - 118 + r * 11, 11, 11); }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y - 118, 66, 44);
  ctx.beginPath(); ctx.arc(x, y - 122, 6, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.stroke();
}
function drawSigns(ctx, tr, WORLD_W, WALL) {
  const top = tr.grid.lanes[tr.grid.lanes.length - 1], gL = (tr.grid.pit?.x ?? 300) - 92;
  board(ctx, gL + 90, top.y0 - 110, 'START', '#c27a3a');
  const fx = tr.finishX0 ?? 0, fy = tr.finishY;
  flag(ctx, fx + WALL + 30, fy - 22);
  flag(ctx, fx + WORLD_W - WALL - 100, fy - 22);
  board(ctx, fx + WORLD_W / 2, fy - 120, 'CÍL', '#c27a3a');
}

// ---------------------------------------------------------------- styl ostatních překážek (kladiva, mlýnky…)
function cartoonStyle(base) {
  const m = (fill, hi, lo, stroke = OUT) => ({ fill, hi, lo, stroke });
  return {
    ...base,
    wall: m('#6c7180', '#a9aebb', '#3f424f'), ramp: m('#8a8f9c', '#c8ccd6', '#4a4e5a'),
    peg: m('#e8e8e8', '#ffffff', '#8a8a8a'), hub: m('#ffcc1a', '#fff3b0', '#b07a00'),
    bumper: m('#ff3a3a', '#ffc0c0', '#9a1010'), kicker: m('#ff3a3a', '#ffc0c0', '#9a1010'),
    spinner: m('#ff9a1a', '#ffe0a0', '#a85a00'), pendulum: m('#a9aebb', '#ffffff', '#5a5f6c'),
    drum: m('#3a9ae8', '#cfe9ff', '#14508e'), door: { ...m('#e8262e', '#ffc0c0', '#8a1010'), hazard: true },
    gate: { ...m('#ffcc1a', '#ffffff', '#a87a00'), hazard: true }, flap: m('#c27a3a', '#f0c080', '#7a4218'),
    block: m('#9aa0ae', '#d6dae2', '#5a5f6c'), grate: m('#a9aebb', '#ffffff', '#5a5f6c'), switchflap: m('#c27a3a', '#f0c080', '#7a4218'),
  };
}

// ---------------------------------------------------------------- stroje a tělesa dílů
const CART_KINDS = new Set(['liftcab', 'semabar', 'pdoor', 'pblock']);
const isCartoonBody = (b) => CART_KINDS.has(b.kind);
function bodyPath(ctx, b) {
  const v = b.vertices;
  ctx.beginPath(); ctx.moveTo(v[0].x, v[0].y);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
  ctx.closePath();
}
function drawCartoonBody(ctx, b) {
  if (b.lhide) return;
  ctx.save();
  ctx.lineJoin = 'round';
  if (b.kind === 'liftcab') {
    // police páternosteru: kovová deska s červenou hranou
    bodyPath(ctx, b); ctx.fillStyle = '#c9ced9'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#e8262e'; ctx.fillRect(b.bounds.min.x - 5, b.position.y + 1, b.bounds.max.x - b.bounds.min.x + 10, 12);
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'semabar') {
    bodyPath(ctx, b); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    ctx.fillStyle = '#e8262e';
    for (let y = b.bounds.min.y - 20; y < b.bounds.max.y + 20; y += 20) { ctx.beginPath(); ctx.moveTo(b.bounds.min.x - 2, y); ctx.lineTo(b.bounds.max.x + 2, y + 6); ctx.lineTo(b.bounds.max.x + 2, y + 16); ctx.lineTo(b.bounds.min.x - 2, y + 10); ctx.fill(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'pdoor') {
    bodyPath(ctx, b); ctx.fillStyle = '#c27a3a'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    const d = b.door, a = b.angle, c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2;
    for (let k = 1; k < 4; k++) { const u = (k / 4) * d.h; ctx.beginPath(); ctx.moveTo(d.hx - s * u - c * 10, d.hy + c * u - s * 10); ctx.lineTo(d.hx - s * u + c * 10, d.hy + c * u + s * 10); ctx.stroke(); }
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  } else if (b.kind === 'pblock') {
    // dřevěná bedna (nad kolejí)
    bodyPath(ctx, b); ctx.fillStyle = '#d08a3e'; ctx.fill();
    ctx.save(); bodyPath(ctx, b); ctx.clip();
    const bb = b.bounds;
    ctx.strokeStyle = '#7a4218'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bb.min.x, bb.min.y); ctx.lineTo(bb.max.x, bb.max.y); ctx.moveTo(bb.max.x, bb.min.y); ctx.lineTo(bb.min.x, bb.max.y); ctx.stroke();
    ctx.strokeStyle = '#a0602a'; ctx.lineWidth = 8; bodyPath(ctx, b); ctx.stroke();
    ctx.restore();
    bodyPath(ctx, b); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
function gear(ctx, x, y, r, a) {
  ctx.beginPath();
  for (let k = 0; k < 20; k++) { const an = a + (k / 20) * TAU, rr = k % 2 ? r : r + 5; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  ctx.closePath(); ctx.fillStyle = '#9aa0ae'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, TAU); ctx.fillStyle = '#ffcc1a'; ctx.fill(); ctx.stroke();
}

// stroje: layer 'back' (za kuličkami) / 'front' (před nimi)
function drawMachines(ctx, tr, time, layer, view = null) {
  const vis = (x0, y0, x1, y1) => !view || (x1 > view.x0 - 100 && x0 < view.x1 + 100 && y1 > view.y0 - 100 && y0 < view.y1 + 100);
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const L of tr.lifts || []) {
    const P = L.pat; if (!P) continue;
    const xa = P.xc - P.W / 2 - 14, xb = P.xc + P.W / 2 + 14;
    if (!vis(xa, P.yCeil, xb, P.yFloor)) continue;
    if (layer !== 'back') continue;
    // šachta: tmavé pozadí, nýty, řetězy a ozubená kola (páternoster)
    ctx.fillStyle = 'rgba(30,40,60,0.82)'; ctx.fillRect(xa, P.yCeil, xb - xa, P.yFloor - P.yCeil);
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.strokeRect(xa, P.yCeil, xb - xa, P.yFloor - P.yCeil);
    const yt = P.yCeil + 40, yb = P.yFloor - 10, ph = (P.t * P.spd) % 24;
    for (const cxl of [P.xc - P.W / 2 + 6, P.xc + P.W / 2 - 6]) {
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cxl, yt); ctx.lineTo(cxl, yb); ctx.stroke();
      ctx.strokeStyle = '#c9ced9'; ctx.lineWidth = 3; ctx.setLineDash([8, 4]); ctx.lineDashOffset = ph;
      ctx.beginPath(); ctx.moveTo(cxl, yb); ctx.lineTo(cxl, yt); ctx.stroke(); ctx.setLineDash([]);
    }
    // vracející se police (vzadu, dolů)
    ctx.globalAlpha = 0.35;
    for (let k = 0; k < P.shelves.length; k++) {
      const y = P.yCeil + 50 + ((((P.t * P.spd + k * P.gap + P.gap / 2) % P.span) + P.span) % P.span) * ((P.yFloor - P.yCeil - 60) / P.span);
      ctx.fillStyle = '#c9ced9'; ctx.fillRect(P.xc - P.W / 2 + 12, y, P.W - 24, 6);
    }
    ctx.globalAlpha = 1;
    const ang = (P.t * P.spd) / 26 * P.d;
    gear(ctx, P.xc, yt, 22, -ang);
    gear(ctx, P.xc, P.yFloor - 18, 16, ang);
  }
  for (const T of tr.ptubes || []) {
    let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    for (const p of T.pts) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); e = Math.max(e, p.y); }
    if (!vis(a - 40, c - 40, b + 40, e + 40)) continue;
    if (layer === 'back') {
      ctx.strokeStyle = OUT; ctx.lineWidth = 92; path(ctx, T.pts); ctx.stroke();
      ctx.strokeStyle = '#2f5f8f'; ctx.lineWidth = 84; path(ctx, T.pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(140,210,255,0.35)'; ctx.lineWidth = 60; path(ctx, T.pts); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,90,0.85)';
      const step = 70, ph = (time * T.spd * 60) % step;
      for (let s = ph; s < T.len; s += step) {
        let i = 1; while (i < T.cum.length - 1 && T.cum[i] < s) i++;
        const p0 = T.pts[i - 1], p1 = T.pts[i], u = (s - T.cum[i - 1]) / ((T.cum[i] - T.cum[i - 1]) || 1);
        const x = p0.x + (p1.x - p0.x) * u, y = p0.y + (p1.y - p0.y) * u, an = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(an);
        ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -8); ctx.lineTo(-2, 0); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; path(ctx, offsetPts(T.pts, -30)); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 80; path(ctx, T.pts); ctx.stroke();
      // kamenné obruče na koncích
      for (const k of [0, T.pts.length - 1]) {
        const p = T.pts[k], q = T.pts[k ? k - 1 : 1], l = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / l, ny = (q.x - p.x) / l;
        ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(p.x + nx * 48, p.y + ny * 48); ctx.lineTo(p.x - nx * 48, p.y - ny * 48); ctx.stroke();
        ctx.strokeStyle = '#a9aebb'; ctx.lineWidth = 10; ctx.stroke();
      }
    }
  }
  for (const L of tr.launchers || []) {
    if (!vis(L.x - 60, L.y - 40, L.x + 60, L.y + 60) || layer !== 'front') continue;
    const k = Math.max(0, 1 - (time - L.fireT) / 0.35), comp = time - L.fireT < 0.08 ? -1 : k;
    const by = L.y + 29 - 9, pad = by - 14 - comp * 10;
    ctx.strokeStyle = OUT; ctx.lineWidth = 6;
    const coil = () => { ctx.beginPath(); ctx.moveTo(L.x - 16, by); for (let i = 0; i <= 6; i++) ctx.lineTo(L.x + (i % 2 ? 16 : -16), by - ((by - pad) * i) / 6); };
    coil(); ctx.stroke(); ctx.strokeStyle = '#c9ced9'; ctx.lineWidth = 3; coil(); ctx.stroke();
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(L.x - 30, pad - 10, 60, 12, 5); }, '#e8262e');
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(L.x - 24, by - 2, 48, 8, 3); }, '#8a8f9c');
  }
  if (layer === 'back') {
    // proud = žluté šipky zrychlení na koleji
    for (const C of tr.currents || []) {
      if (!vis(C.x0, Math.min(C.y0, C.y1) - 30, C.x1, Math.max(C.y0, C.y1))) continue;
      const step = 56, ph = (time * 90 * (C.pow ?? 1)) % step;
      for (let x = C.x0 + (C.d > 0 ? ph : step - ph); x < C.x1 - 10; x += step) {
        const y = C.y0 + ((C.y1 - C.y0) * (x - C.x0)) / (C.x1 - C.x0) - 12;
        ctx.save(); ctx.translate(x, y); ctx.scale(C.d, 1);
        ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(2, 0); ctx.lineTo(-10, 9); ctx.lineTo(-3, 9); ctx.lineTo(9, 0); ctx.lineTo(-3, -9); ctx.closePath();
        ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
    }
  }
  if (layer === 'front') {
    for (const S of tr.semas || []) {
      if (!vis(S.x - 30, S.y - 150, S.x + 30, S.y)) continue;
      const st = S.st, moving = st.cur > -st.up + 1 && st.cur < -1;
      const red = st.want > 0.5 && !moving, green = st.want < 0.5 && !moving;
      const x = S.x, y0 = S.y - 128;
      outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 3, y0 + 60, 6, S.y - y0 - 60); }, '#6c7180');
      outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 14, y0, 28, 66, 8); }, '#2a2d36');
      const lamp = (yy, on, col) => {
        ctx.beginPath(); ctx.arc(x, yy, 7, 0, TAU); ctx.fillStyle = on ? col : '#4a4a4a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
        if (on) { const g = ctx.createRadialGradient(x, yy, 0, x, yy, 22); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, 22, 0, TAU); ctx.fill(); }
      };
      lamp(y0 + 13, red, '#ff3030'); lamp(y0 + 33, moving, '#ffb020'); lamp(y0 + 53, green, '#40e060');
    }
  }
  ctx.restore();
}
function offsetPts(pts, dist) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(c.x - a.x, c.y - a.y) || 1;
    return { x: p.x - ((c.y - a.y) / l) * dist, y: p.y + ((c.x - a.x) / l) * dist };
  });
}

return { pattern, isCartoonRail, bodyAsRail, drawTerrainRail, outlined, drawTree, drawShrub, flowers, drawBush, skyOf, drawSky, waterLevel, drawWaterLine, board, flag, drawSigns, cartoonStyle, isCartoonBody, drawCartoonBody, drawMachines };
})();

__m['free-draw'] = (function () {
// Kreslení volné stavebnice – kreslený pinballový styl s tmavým obrysem. Stejné funkce používá editor i závod.
// Statická vrstva (koleje, schody, kolíky, tuby, šachty, start, cíl) jde do dlaždic; pohyblivé prvky se kreslí každý snímek.
const { drawTerrainRail, pattern, outlined, board, flag } = __m['cartoon'];
const { railPts, tubePts, tf, tfAng, liftOff, aimShot, shotPath, startLayout } = __m['free'];
const TAU = Math.PI * 2, D2R = Math.PI / 180, OUT = '#2a1a0c';
const KIND = { grass: 'grass', stone: 'ramp', wood: 'wood', ice: 'ice', sand: 'sand', mud: 'mud', boost: 'boost', wall: 'wall' };
const DYN = new Set(['spinner', 'grinder', 'hammer', 'flipper', 'seesaw', 'switch', 'trapdoor', 'gate', 'wait', 'cannon', 'lift', 'bumper', 'tube', 'loop', 'plinko']);
const isDynamic = (it) => DYN.has(it.type);

// obdélník prvku (pro ořez a výběr)
function itemBox(it) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (p, r = 0) => { x0 = Math.min(x0, p.x - r); y0 = Math.min(y0, p.y - r); x1 = Math.max(x1, p.x + r); y1 = Math.max(y1, p.y + r); };
  if (it.type === 'rail') { for (const p of railPts(it)) add(p, it.t / 2 + 4); if (it.surf !== 'wall') { y1 += 50; } return { x0, y0, x1, y1 }; }
  if (it.type === 'tube' || it.type === 'loop') { for (const p of tubePts(it)) add(p, 34); return { x0, y0, x1, y1 }; }
  const T = tf(it);
  for (const [lx, ly] of localCorners(it)) add(T(lx, ly));
  if (it.type === 'cannon') add({ x: it.tx, y: it.ty }, 30);
  return { x0, y0, x1, y1 };
}
function localCorners(it) {
  const b = localRect(it);
  return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
}
// místní obdélník prvku [x0, y0, x1, y1]
function localRect(it) {
  switch (it.type) {
    case 'stairs': return [0, -14, it.n * it.sw, (it.n - 1) * it.sh + it.sh + 26];
    case 'funnel': return [-it.w / 2 - 10, -it.h - 12, it.w / 2 + 10, 14];
    case 'crate': return [-it.w / 2, -it.h / 2, it.w / 2, it.h / 2];
    case 'bumper': case 'peg': return [-it.r - 4, -it.r - 4, it.r + 4, it.r + 4];
    case 'plinko': { const wx = (it.cols - 1) / 2 * it.sp + it.sp * 0.55 + 10; return [-wx, -it.sp * 0.8 - 6, wx, (it.rows - 1) * it.sp * 0.86 + it.sp * 0.45]; }
    case 'spinner': return [-it.r - 6, -it.r - 6, it.r + 6, it.r + 6];
    case 'grinder': { const o = it.r * 2 + it.gap / 2 + 4; return [-o, -it.r - 4, o, it.r + 4]; }
    case 'hammer': return [-it.len * Math.sin(it.amp * D2R) - 34, -16, it.len * Math.sin(it.amp * D2R) + 34, it.len + 34];
    case 'flipper': return [-16, -it.len * 0.55 - 10, it.len + 10, it.len * 0.5 + 10];
    case 'seesaw': return [-it.len / 2 - 4, -24, it.len / 2 + 4, 40];
    case 'switch': { const s = Math.sin(it.ang * D2R) * it.len; return [-s - 14, -14, s + 14, it.len + 10]; }
    case 'trapdoor': return [-12, -14, it.w + 8, it.w * 0.9];
    case 'gate': return [-16, -it.h - 6, 16, 20];
    case 'wait': return [-it.w / 2 - 16, -90, it.w / 2 + 6, 22 + it.w * 0.05];
    case 'cannon': return [-40, -34, 46, 50];
    case 'lift': return [-it.W / 2 - 24, -it.H - 80, it.W / 2 + 26, 34];
  }
  return [-30, -30, 30, 30];
}

// ---------------------------------------------------------------- statická vrstva
function drawFreeStatic(ctx, map, view = null, opt = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const vis = (it) => { if (!view) return true; const b = it._box || (it._box = itemBox(it)); return !(b.x1 < view.x0 - 80 || b.x0 > view.x1 + 80 || b.y1 < view.y0 - 120 || b.y0 > view.y1 + 80); };
  // pozadí strojů (šachty, desky plinka) pod kolejemi
  for (const it of map.items) {
    if (!vis(it)) continue;
    if (it.type === 'lift') liftBack(ctx, it);
    else if (it.type === 'plinko') plinkoBack(ctx, it);
  }
  // tuby vzadu (sklo)
  for (const it of map.items) if ((it.type === 'tube' || it.type === 'loop') && vis(it)) tubeBack(ctx, it);
  if (!opt.noStart) drawStartDeck(ctx, map.start, opt.count || 8);
  // koleje (zdi nakonec, ať je hrouda hlíny nepřekryje)
  for (const pass of [0, 1]) for (const it of map.items) {
    if (it.type !== 'rail' || (it.surf === 'wall') !== !!pass || !vis(it)) continue;
    drawTerrainRail(ctx, { pts: railPts(it), t: it.t, kind: KIND[it.surf] || 'grass', pc: true, over: 0.35, noProps: !!opt.edit && false });
  }
  for (const it of map.items) {
    if (!vis(it)) continue;
    const T = tf(it);
    switch (it.type) {
      case 'stairs': stairs(ctx, it, T); break;
      case 'funnel': {
        const g = it.gap / 2 + 8;
        for (const sg of [-1, 1]) drawTerrainRail(ctx, { pts: [T(sg * it.w / 2, -it.h), T(sg * g, 0)], t: 16, kind: KIND[it.surf] || 'wood', pc: true, over: 0.2, noProps: true });
        break;
      }
      case 'crate': crate(ctx, it); break;
      case 'peg': peg(ctx, it.x, it.y, it.r); break;
      case 'plinko': plinkoPegs(ctx, it, T); break;
      case 'bumper': bumper(ctx, it.x, it.y, it.r, 0); break;
      case 'gate': gateBase(ctx, it, T); break;
      case 'trapdoor': trapBase(ctx, it, T); break;
      case 'wait': waitBase(ctx, it, T); break;
      case 'lift': liftFrame(ctx, it, T); break;
      case 'seesaw': seesawBase(ctx, it, T); break;
    }
  }
  if (!opt.noStart) drawFinish(ctx, map.finish);
  ctx.restore();
}

// ---------------------------------------------------------------- pohyblivá vrstva
// S: stav prvků ze závodu (track.free.st) nebo null (editor – stav z času), F: běh strojů (track.free) nebo null
function drawFreeDynamic(ctx, map, S, time, view = null, layer = 'back', F = null, opt = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const vis = (it) => { if (!view) return true; const b = it._box || (it._box = itemBox(it)); return !(b.x1 < view.x0 - 60 || b.x0 > view.x1 + 60 || b.y1 < view.y0 - 60 || b.y0 > view.y1 + 60); };
  for (const it of map.items) {
    if (!DYN.has(it.type) || !vis(it)) continue;
    const st = (S && S[it.id]) || {}, T = tf(it);
    if (layer === 'front') {
      if (it.type === 'tube' || it.type === 'loop') tubeFront(ctx, it, time);
      else if (it.type === 'lift') liftFront(ctx, it, T, time);
      else if (it.type === 'wait') waitSign(ctx, it, T, st, time, !S);
      continue;
    }
    switch (it.type) {
      case 'spinner': spinner(ctx, it, st.ang ?? (it.rot * D2R + it.spd * D2R * (it.fl ? -1 : 1) * time)); break;
      case 'grinder': grinder(ctx, it, T, st, time); break;
      case 'hammer': hammer(ctx, it, st.ang ?? (Math.PI / 2 + (it.fl ? -1 : 1) * it.amp * D2R * Math.sin(time / it.per * TAU) + it.rot * D2R)); break;
      case 'flipper': {
        let a = st.ang;
        if (a == null) { const u = ((time % it.per) + it.per) % it.per, k = u < 0.08 ? u / 0.08 : u < 0.22 ? 1 : u < 0.55 ? 1 - (u - 0.22) / 0.33 : 0; a = tfAng(it, (28 + (-58) * k) * D2R); }
        flipper(ctx, it.x, it.y, it.len, a);
        break;
      }
      case 'seesaw': {
        const b = st.body, p = b ? b.position : T(0, -8), a = b ? b.angle : tfAng(it, 0);
        seesawPlank(ctx, p.x, p.y, it.len, a);
        break;
      }
      case 'switch': {
        const a0 = it.ang * D2R, states = [tfAng(it, Math.PI / 2 - a0), tfAng(it, Math.PI / 2 + a0)];
        const a = st.ang ?? states[it.mode === 2 ? Math.floor(time / it.per) % 2 : 0];
        switchFlap(ctx, it, a, st.flip ? st.flip.i : null);
        break;
      }
      case 'trapdoor': trapPlank(ctx, it, tfAng(it, (st.open ?? 0) * 80 * D2R)); break;
      case 'gate': {
        const open = st.open ?? (S ? 0 : (((time % it.per) + it.per) % it.per < it.per * it.open ? 1 : 0));
        const c = T(0, -it.h / 2 + 2 + open * (it.h + 6));
        gateBar(ctx, it, c, tfAng(it, 0), T, open);
        break;
      }
      case 'wait': {
        const open = st.open ?? 0, sl = 0.05, gx = it.w / 2 - 10, gh = 64;
        const c = T(gx, gx * sl - gh / 2 + open * (gh + 8));
        waitGate(ctx, it, c, tfAng(it, 0), gh, T, gx, sl);
        break;
      }
      case 'cannon': cannon(ctx, it, st, time, !S); break;
      case 'lift': liftShelves(ctx, it, T, time, F); break;
      case 'bumper': if (st.body && st.body.flash > 0) { bumperGlow(ctx, it, st.body.flash); st.body.flash = Math.max(0, st.body.flash - 0.07); } break;
      case 'tube': case 'loop': tubeFlow(ctx, it, time); break;
      case 'plinko': break;
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- start a cíl
function drawStartDeck(ctx, st, count) {
  const lay = startLayout(st, Math.max(2, count));
  for (const ln of lay.lanes) {
    const a = { x: ln.xb - ln.d * 10, y: ln.yb + 9 - 10 * st.sl }, b = { x: ln.xf, y: ln.yf + 9 };
    // nohy
    for (let k = 0; k <= 3; k++) {
      const u = k / 3, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
      outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 5, y, 10, 70); }, '#8a4f22', OUT, 2.5);
    }
    drawTerrainRail(ctx, { pts: [a, b], t: 18, kind: 'wood', pc: true, noProps: true }, { noShadow: false });
    // zarážka vzadu a brána vpředu
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(ln.xb - ln.d * 16 - 6, ln.yb - 44, 12, 52, 4); }, '#c27a3a', OUT, 2.5);
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(ln.xf - 5, ln.yf - 62, 10, 62, 4); }, '#e8452c', OUT, 2.5);
    ctx.fillStyle = '#fff'; for (let y = ln.yf - 52; y < ln.yf - 6; y += 18) ctx.fillRect(ln.xf - 4, y, 8, 8);
  }
  const top = lay.lanes[lay.lanes.length - 1];
  board(ctx, (top.xb + top.xf) / 2, top.yb - 64 - (top.yf - top.yb) * 0.0, 'START', '#c27a3a');
}
// semafor startu (kreslí se každý snímek): n rozsvícených z 5
function drawStartLights(ctx, st, count, on, go) {
  const lay = startLayout(st, Math.max(2, count)), top = lay.lanes[lay.lanes.length - 1];
  const x = top.xf - top.d * 70, y = Math.min(top.yf, top.yb) - 150;
  ctx.save();
  outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 4, y + 18, 8, Math.max(20, top.yf - y - 70)); }, '#55596a', OUT, 2.5);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 78, y - 20, 156, 40, 12); }, '#20232c', OUT, 3);
  for (let k = 0; k < 5; k++) {
    const cx = x - 60 + k * 30;
    ctx.beginPath(); ctx.arc(cx, y, 11, 0, TAU);
    ctx.fillStyle = go ? '#3ddc5a' : k < on ? '#ff3b2f' : '#4a1612'; ctx.fill();
    ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 2; ctx.stroke();
    if (go || k < on) { ctx.beginPath(); ctx.arc(cx - 3, y - 3, 3.5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); }
  }
  ctx.restore();
}
function drawFinish(ctx, f) {
  const x0 = f.x - f.w / 2, x1 = f.x + f.w / 2, y = f.y;
  // zadní stěna koše (lehce průhledná) a šachovnice na dně
  ctx.fillStyle = 'rgba(255,214,90,0.18)'; ctx.fillRect(x0, y - 110, f.w, 110);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y, f.w, 18); ctx.clip();
  for (let x = x0, k = 0; x < x1; x += 12, k++) for (let r = 0; r < 2; r++) { ctx.fillStyle = (k + r) % 2 ? '#1a1a1a' : '#ffffff'; ctx.fillRect(x, y + r * 9, 12, 9); }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.strokeRect(x0, y, f.w, 18);
  for (const [x, d] of [[x0, -1], [x1, 1]]) outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 7, y + 18); ctx.lineTo(x + d * 6 - 7, y - 112); ctx.lineTo(x + d * 6 + 7, y - 112); ctx.lineTo(x + 7, y + 18); ctx.closePath(); }, '#c27a3a', OUT, 3);
  flag(ctx, x0 - 16, y + 18);
  flag(ctx, x1 + 16, y + 18);
  board(ctx, f.x, y - 150, 'CÍL', '#3aa845');
}

// ---------------------------------------------------------------- prvky
function bumper(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x + 4, y + 6, r + 3, 0, TAU); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ff8a7a'); g.addColorStop(1, '#c81e3c');
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, TAU); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = Math.max(2, r * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.48, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  // hvězda
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.16 : r * 0.36; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.5, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
}
function bumperGlow(ctx, it, f) {
  const r = it.r * (1.2 + (1 - f) * 0.7);
  const g = ctx.createRadialGradient(it.x, it.y, it.r * 0.5, it.x, it.y, r * 1.5);
  g.addColorStop(0, `rgba(255,240,140,${0.75 * f})`); g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, it.y, r * 1.5, 0, TAU); ctx.fill();
}
function peg(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x + 2, y + 3, r + 1, 0, TAU); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
  g.addColorStop(0, '#fff2b8'); g.addColorStop(0.5, '#f0bf45'); g.addColorStop(1, '#b07a1a');
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
}
function plinkoBack(ctx, it) {
  const T = tf(it), b = localRect(it);
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R);
  const x0 = b[0] + 4, y0 = b[1] - 10, w = b[2] - b[0] - 8, h = b[3] - b[1] + 14;
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 18);
  ctx.fillStyle = 'rgba(255,236,196,0.55)'; ctx.fill();
  ctx.strokeStyle = 'rgba(138,79,34,0.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '900 18px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(138,79,34,0.75)';
  ctx.fillText('PLINKO', 0, y0 + 20);
  ctx.restore();
  void T;
}
function plinkoPegs(ctx, it, T) {
  const dy = it.sp * 0.86;
  for (let i = 0; i < it.rows; i++) {
    const n = i % 2 ? it.cols - 1 : it.cols;
    for (let j = 0; j < n; j++) { const p = T((j - (n - 1) / 2) * it.sp, i * dy); peg(ctx, p.x, p.y, 8); }
  }
  if (it.walls) {
    const wx = (it.cols - 1) / 2 * it.sp + it.sp * 0.55;
    for (const sg of [-1, 1]) drawTerrainRail(ctx, { pts: [T(sg * wx, -it.sp * 0.8), T(sg * wx, (it.rows - 1) * dy + it.sp * 0.4)], t: 14, kind: 'wood', pc: true, noProps: true });
  }
}
function crate(ctx, it) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R);
  const w = it.w, h = it.h;
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 6, w, h, 5); ctx.fill();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 5); }, '#c98a45', OUT, 3);
  ctx.strokeStyle = '#8a4f22'; ctx.lineWidth = 3;
  const m = Math.min(7, w * 0.15, h * 0.15);
  ctx.strokeRect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m);
  ctx.beginPath(); ctx.moveTo(-w / 2 + m, h / 2 - m); ctx.lineTo(w / 2 - m, -h / 2 + m); ctx.stroke();
  ctx.fillStyle = '#e6dccb';
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.arc(x * (w / 2 - m / 2 - 1), y * (h / 2 - m / 2 - 1), 1.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function stairs(ctx, it, T) {
  for (let k = 0; k < it.n; k++) {
    ctx.save();
    const c = T(k * it.sw, k * it.sh);
    ctx.translate(c.x, c.y); ctx.rotate(tfAng(it, 0)); if (it.fl) ctx.scale(-1, 1);
    const h = it.sh + 26;
    ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.beginPath(); ctx.roundRect(5, 8, it.sw, h, 8); ctx.fill();
    ctx.beginPath(); ctx.roundRect(0, 0, it.sw, h, 8);
    ctx.fillStyle = pattern(ctx, 'rock'); ctx.fill(); ctx.strokeStyle = '#2c2e38'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-2, -3, it.sw + 4, 12, 6);
    ctx.fillStyle = '#72c52c'; ctx.fill(); ctx.strokeStyle = '#2c5e12'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#b2ea5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(it.sw - 4, -1); ctx.stroke();
    ctx.restore();
  }
}
function spinner(ctx, it, ang) {
  const n = it.arms;
  ctx.save(); ctx.translate(it.x, it.y);
  ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.beginPath(); ctx.arc(5, 7, it.r * 0.25, 0, TAU); ctx.fill();
  for (let k = 0; k < n; k++) {
    const a = ang + (k / n) * TAU;
    ctx.save(); ctx.rotate(a);
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(6, -7, it.r - 6, 14, 7); }, k % 2 ? '#ffcf33' : '#e8452c', OUT, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(12, -4, it.r - 22, 3);
    ctx.restore();
  }
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); }, '#8d95a6', OUT, 3);
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#3c4150'; ctx.fill();
  ctx.restore();
}
function gear(ctx, x, y, r, teeth, ang, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath();
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * TAU, w = TAU / teeth;
    for (const [da, rr] of [[-0.5, r - 12], [-0.3, r + 4], [0.3, r + 4], [0.5, r - 12]]) ctx.lineTo(Math.cos(a + da * w * 0.9) * rr, Math.sin(a + da * w * 0.9) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#1d2028'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(29,32,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.33, Math.sin(a) * r * 0.33, r * 0.1, 0, TAU); ctx.fillStyle = '#2c303b'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function grinder(ctx, it, T, st, time) {
  const off = it.r + it.gap / 2, teeth = Math.max(6, Math.round(it.r / 7)), w = it.spd * D2R;
  [-1, 1].forEach((sg, i) => {
    const c = T(sg * off, 0), g = st.gears?.[i];
    const ang = g ? g.ang : -sg * w * time * (it.fl ? -1 : 1) + it.rot * D2R;
    ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.arc(c.x + 5, c.y + 8, it.r, 0, TAU); ctx.fill();
    gear(ctx, c.x, c.y, it.r, teeth, ang, i ? '#9aa2b3' : '#8790a2');
  });
}
function hammer(ctx, it, a) {
  const hx = it.x + Math.cos(a) * it.len, hy = it.y + Math.sin(a) * it.len;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(a);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(0, -6, it.len, 12, 5); }, '#a8672c', OUT, 3);
  ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-17 + 4, -29 + 6, 34, 58, 8); ctx.fill();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-17, -29, 34, 58, 8); }, '#d8262f', OUT, 3.5);
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-17, -6, 34, 12);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(-17, -6, 34, 12);
  for (const s of [-1, 1]) { ctx.fillStyle = '#c8ccd6'; ctx.beginPath(); ctx.roundRect(-17, s > 0 ? 21 : -29, 34, 8, 3); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 10, 0, TAU); }, '#8d95a6', OUT, 3);
  ctx.beginPath(); ctx.arc(it.x, it.y, 4, 0, TAU); ctx.fillStyle = '#3c4150'; ctx.fill();
}
function flipper(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const hull = () => { ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI / 2, -Math.PI / 2); ctx.lineTo(len, -7); ctx.arc(len, 0, 7, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 13); ctx.closePath(); };
  ctx.save(); ctx.translate(3, 6); hull(); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill(); ctx.restore();
  hull(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#d8262f'; ctx.lineWidth = 5; ctx.stroke();
  hull(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function seesawBase(ctx, it, T) {
  const p = T(0, -8), b1 = T(-18, 34), b2 = T(18, 34);
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.closePath(); }, '#8d95a6', OUT, 3);
  for (const sg of [-1, 1]) { const q = T(sg * (it.len / 2 - 22), 30); peg(ctx, q.x, q.y, 8); }
}
function seesawPlank(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-len / 2 + 3, -7 + 6, len, 14, 6); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-len / 2, -7, len, 14, 6); ctx.clip();
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(-len / 2, -7, len, 14);
  ctx.fillStyle = '#2a2a2a';
  for (let x0 = -len / 2 - 20; x0 < len / 2 + 20; x0 += 26) { ctx.beginPath(); ctx.moveTo(x0, 7); ctx.lineTo(x0 + 12, -7); ctx.lineTo(x0 + 22, -7); ctx.lineTo(x0 + 10, 7); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(-len / 2, -7, len, 14, 6); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#e8452c'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function switchFlap(ctx, it, a, i) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(a);
  const L = it.len;
  const hull = () => { ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(L, -4); ctx.arc(L, 0, 4, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 8); ctx.closePath(); };
  ctx.save(); ctx.translate(3, 5); hull(); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill(); ctx.restore();
  ctx.save(); hull(); ctx.clip();
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(0, -9, L + 6, 18);
  ctx.fillStyle = '#2a2a2a';
  for (let x = 8; x < L; x += 22) { ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x + 10, -9); ctx.lineTo(x + 2, 9); ctx.lineTo(x - 8, 9); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  hull(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 12, 0, TAU); }, '#e8452c', OUT, 3);
  ctx.beginPath(); ctx.arc(it.x, it.y, 4, 0, TAU); ctx.fillStyle = '#fff3d6'; ctx.fill();
  // značka režimu
  const icon = it.mode === 1 ? '🎲' : it.mode === 2 ? '⏱' : '⇄';
  ctx.font = '16px Segoe UI Emoji, Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const T = tf(it), p = T(0, -26);
  ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2a1a0c'; ctx.fillText(icon, p.x, p.y + 1);
  void i;
}
function trapBase(ctx, it, T) {
  // otvor pod deskou a závěs
  const a = T(0, 2), b = T(it.w, 2), c = T(it.w, 24), d = T(0, 24);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
  ctx.fillStyle = 'rgba(25,15,8,0.55)'; ctx.fill();
}
function trapPlank(ctx, it, a) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(3, -8 + 6, it.w, 16, 6); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, -8, it.w, 16, 6); ctx.clip();
  ctx.fillStyle = '#b9773a'; ctx.fillRect(0, -8, it.w, 16);
  ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2;
  for (let x = 28; x < it.w - 20; x += 28) { ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x, 8); ctx.stroke(); }
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(it.w - 18, -8, 18, 16);
  ctx.fillStyle = '#2a2a2a'; for (let x = it.w - 18; x < it.w; x += 8) { ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + 4, -8); ctx.lineTo(x + 8, -8); ctx.lineTo(x + 4, 8); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(0, -8, it.w, 16, 6); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 8, 0, TAU); }, '#8d95a6', OUT, 2.5);
}
function gateBase(ctx, it, T) {
  ctx.save(); const p = T(0, 0); ctx.translate(p.x, p.y); ctx.rotate(tfAng(it, 0));
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-14, 6, 28, 16, 4); }, '#3c4150', OUT, 2.5);
  ctx.restore();
}
function gateBar(ctx, it, c, a, T, open) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(a);
  const h = it.h;
  // pod kolejí není vidět – ořez nad povrchem
  ctx.save();
  ctx.beginPath(); ctx.rect(-10, -h / 2 - 10, 20, h / 2 + 10 - (open * (h + 6)) + h / 2 - 2); ctx.clip();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-6, -h / 2, 12, h, 5); }, '#ffffff', OUT, 3);
  ctx.fillStyle = '#e8452c'; for (let y = -h / 2 + 6; y < h / 2; y += 18) ctx.fillRect(-4.5, y, 9, 9);
  ctx.restore();
  ctx.restore();
  const lp = T(0, 14);
  ctx.beginPath(); ctx.arc(lp.x, lp.y, 4.5, 0, TAU); ctx.fillStyle = open > 0.5 ? '#3ddc5a' : '#ff3b2f'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
}
function waitBase(ctx, it, T) {
  const sl = 0.05;
  drawTerrainRail(ctx, { pts: [T(-it.w / 2, 9), T(it.w / 2, 9 + it.w * sl)], t: 18, kind: 'ramp', pc: true, noProps: true });
  const a = T(-it.w / 2 - 8, 12), b = T(-it.w / 2 - 8, -46);
  ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = '#8d95a6'; ctx.lineWidth = 10; ctx.stroke();
}
function waitGate(ctx, it, c, a, gh, T, gx, sl) {
  const surf = T(gx, gx * sl);
  ctx.save();
  // ořez: brána zajíždí pod plošinu
  ctx.translate(surf.x, surf.y); ctx.rotate(a);
  ctx.beginPath(); ctx.rect(-12, -gh - 20, 24, gh + 20); ctx.clip();
  ctx.rotate(-a); ctx.translate(c.x - surf.x, c.y - surf.y); ctx.rotate(a);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-6, -gh / 2, 12, gh, 5); }, '#ffcf33', OUT, 3);
  ctx.fillStyle = '#2a2a2a'; for (let y = -gh / 2 + 4; y < gh / 2; y += 16) ctx.fillRect(-4.5, y, 9, 7);
  ctx.restore();
}
function waitSign(ctx, it, T, st, time, edit) {
  const p = T(0, -78), n = it.n, cnt = st.cnt ?? 0;
  ctx.save();
  ctx.font = '900 15px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const txt = edit ? `⏳ čeká na ${n}` : st.open > 0.5 ? 'JEĎ!' : `⏳ ${cnt}/${n}${cnt ? ' · ' + Math.ceil(st.left ?? it.t) + ' s' : ''}`;
  const w = ctx.measureText(txt).width + 22;
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 13, w, 26, 13); }, st.open > 0.5 ? '#3aa845' : '#20232c', OUT, 2.5);
  ctx.fillStyle = '#fff'; ctx.fillText(txt, p.x, p.y + 1);
  ctx.restore();
  void time;
}
function tubePath(ctx, pts) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); }
function tubeBack(ctx, it) {
  const pts = tubePts(it), loop = it.type === 'loop';
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  tubePath(ctx, pts); ctx.strokeStyle = 'rgba(20,40,70,0.16)'; ctx.lineWidth = 62; ctx.save(); ctx.translate(5, 8); ctx.stroke(); ctx.restore();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? '#7a3a10' : '#1f4a6e'; ctx.lineWidth = 60; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? 'rgba(255,214,160,0.92)' : 'rgba(196,236,255,0.92)'; ctx.lineWidth = 53; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? 'rgba(255,190,110,0.5)' : 'rgba(140,200,240,0.45)'; ctx.lineWidth = 30; ctx.stroke();
  // obruče
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    acc += l;
    if (acc < 90) continue;
    acc = 0;
    const nx = -(b.y - a.y) / (l || 1), ny = (b.x - a.x) / (l || 1);
    ctx.strokeStyle = loop ? '#7a3a10' : '#1f4a6e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(b.x - nx * 30, b.y - ny * 30); ctx.lineTo(b.x + nx * 30, b.y + ny * 30); ctx.stroke();
    ctx.strokeStyle = loop ? '#f0a040' : '#8fc4e8'; ctx.lineWidth = 4; ctx.stroke();
  }
  // ústí (trychtýř) a výstup
  const a = pts[0], b = pts[1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / l, ty = (b.y - a.y) / l, nx = -ty, ny = tx;
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(a.x + nx * 30, a.y + ny * 30); ctx.lineTo(a.x - tx * 22 + nx * 44, a.y - ty * 22 + ny * 44); ctx.lineTo(a.x - tx * 22 - nx * 44, a.y - ty * 22 - ny * 44); ctx.lineTo(a.x - nx * 30, a.y - ny * 30); ctx.closePath(); }, loop ? '#f0a040' : '#c9ced8', OUT, 3.5);
  const e = pts[pts.length - 1], f = pts[pts.length - 2], le = Math.hypot(e.x - f.x, e.y - f.y) || 1, ex = -(e.y - f.y) / le, ey = (e.x - f.x) / le;
  ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(e.x - ex * 32, e.y - ey * 32); ctx.lineTo(e.x + ex * 32, e.y + ey * 32); ctx.stroke();
  ctx.strokeStyle = loop ? '#f0a040' : '#c9ced8'; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}
function tubeFlow(ctx, it, time) {
  const pts = tubePts(it), spd = it.spd || 600;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  const ph = (time * spd * 0.25) % 70;
  let acc = 0, next = ph;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    while (acc + l >= next) {
      const u = (next - acc) / (l || 1), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, tx = (b.x - a.x) / (l || 1), ty = (b.y - a.y) / (l || 1);
      ctx.beginPath(); ctx.moveTo(x + tx * 7, y + ty * 7); ctx.lineTo(x - tx * 5 - ty * 7, y - ty * 5 + tx * 7); ctx.lineTo(x - tx * 5 + ty * 7, y - ty * 5 - tx * 7); ctx.closePath(); ctx.fill();
      next += 70;
    }
    acc += l;
  }
  ctx.restore();
}
function tubeFront(ctx, it) {
  const pts = tubePts(it);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // odlesk skla přes kuličky
  const P = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; if (ny > 0) { nx = -nx; ny = -ny; }
    return { x: p.x + nx * 17, y: p.y + ny * 17 };
  });
  tubePath(ctx, P); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = 'rgba(190,230,255,0.16)'; ctx.lineWidth = 50; ctx.stroke();
  ctx.restore();
}
function cannon(ctx, it, st, time, edit) {
  const ang = st.ang ?? Math.atan2(aimShot(it.x, it.y, it.tx, it.ty, it.arc).vy, aimShot(it.x, it.y, it.tx, it.ty, it.arc).vx);
  if (edit) {
    const s = aimShot(it.x, it.y, it.tx, it.ty, it.arc), P = shotPath(it.x, it.y, s);
    ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    tubePath(ctx, P); ctx.stroke(); ctx.setLineDash([]);
    for (const [r, c] of [[22, '#e8452c'], [15, '#fff'], [8, '#e8452c']]) { ctx.beginPath(); ctx.arc(it.tx, it.ty, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
    ctx.beginPath(); ctx.arc(it.tx, it.ty, 22, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  const rec = st.fireT != null ? Math.max(0, 1 - (time - st.fireT) / 0.25) : 0;
  ctx.save(); ctx.translate(it.x, it.y);
  // hlaveň
  ctx.save(); ctx.rotate(ang); ctx.translate(-rec * 10, 0);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-24, -17, 90, 34, 14); }, '#3a3f4c', OUT, 3.5);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-14, -12, 70, 5);
  for (const x of [-6, 26, 54]) { ctx.fillStyle = '#6c7384'; ctx.fillRect(x, -17, 8, 34); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(x, -17, 8, 34); }
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(62, -20, 12, 40, 5); }, '#6c7384', OUT, 3);
  if (rec > 0.6) { ctx.beginPath(); ctx.arc(86, 0, 22 * rec, 0, TAU); ctx.fillStyle = 'rgba(255,210,80,0.85)'; ctx.fill(); ctx.beginPath(); ctx.arc(86, 0, 12 * rec, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
  // lafeta a kola
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, 34); ctx.lineTo(-22, 2); ctx.lineTo(22, 2); ctx.lineTo(34, 34); ctx.closePath(); }, '#a8492c', OUT, 3);
  for (const x of [-22, 22]) {
    outlined(ctx, () => { ctx.beginPath(); ctx.arc(x, 34, 14, 0, TAU); }, '#8a4f22', OUT, 3);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 12, 34 - Math.sin(a) * 12); ctx.lineTo(x + Math.cos(a) * 12, 34 + Math.sin(a) * 12); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, 34, 4, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill();
  }
  ctx.restore();
}
// výtah: šachta (zadní stěna, nosníky, řetězy, kola) a police
function liftBack(ctx, it) {
  const T = tf(it), W = it.W, H = it.H;
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(40,28,18,0.38)'; ctx.fillRect(-W / 2 - 6, -H - 60, W + 12, H + 70);
  ctx.strokeStyle = 'rgba(138,79,34,0.55)'; ctx.lineWidth = 5;
  for (let y = 0; y > -H - 40; y -= 120) { ctx.beginPath(); ctx.moveTo(-W / 2 - 4, y); ctx.lineTo(W / 2 + 4, y - 110); ctx.stroke(); }
  // řetězy
  ctx.strokeStyle = '#2c303b'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
  for (const x of [-W / 2 + 8, W / 2 - 8]) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, -H - 40); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
  void T;
}
function liftFrame(ctx, it, T) {
  const W = it.W, H = it.H;
  // dno a horní polička jako kovové plošiny
  drawTerrainRail(ctx, { pts: [T(-W / 2 - 20, 9), T(W / 2 + 6, 9)], t: 18, kind: 'ramp', pc: true, noProps: true });
  drawTerrainRail(ctx, { pts: [T(-W / 2 + 4, -H + 7), T(W / 2 + 16, -H + 11)], t: 14, kind: 'ramp', pc: true, noProps: true }, { noShadow: true });
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  // sloupky
  for (const [x, y0, y1] of [[-W / 2 - 14, -90, -H - 70], [W / 2 + 14, 30, -H + 4], [W / 2 + 14, -H - 20, -H - 70]]) outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 6, y1, 12, y0 - y1, 4); }, '#a8672c', OUT, 3);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-W / 2 - 22, -H - 82, W + 44, 14, 5); }, '#a8672c', OUT, 3);
  ctx.restore();
  for (const [lx, ly] of [[0, -H - 44], [0, 22]]) { const p = T(lx, ly); gear(ctx, p.x, p.y, 18, 8, ly < 0 ? 0.3 : 0, '#8d95a6'); }
}
function liftShelves(ctx, it, T, time, F) {
  const L = { spd: it.spd, gap: it.gap, span: it.H + 100 }, n = Math.max(2, Math.ceil(L.span / L.gap));
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.rect(-it.W / 2 - 4, -it.H - 66, it.W + 8, it.H + 66); ctx.clip();
  for (let k = 0; k < n; k++) {
    const off = liftOff(L, k, time);
    if (off < -6 || off > it.H + 50) continue;
    const y = -off;
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-it.W / 2 + 2, y, it.W - 4, 10, 4); }, '#ffcf33', OUT, 3);
    ctx.fillStyle = '#e8452c'; ctx.fillRect(-it.W / 2 + 4, y + 6, it.W - 8, 3);
  }
  ctx.restore();
  void F; void T;
}
function liftFront(ctx, it, T) {
  // přední nosník šachty přes kuličky
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.strokeStyle = 'rgba(168,103,44,0.45)'; ctx.lineWidth = 6;
  for (let y = -60; y > -it.H; y -= 160) { ctx.beginPath(); ctx.moveTo(-it.W / 2 - 8, y); ctx.lineTo(it.W / 2 + 8, y); ctx.stroke(); }
  ctx.restore();
  void T;
}
function previewMarble(ctx, x, y, r, col) {
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, shade(col));
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgb(${r * 0.5 | 0},${g * 0.5 | 0},${b * 0.5 | 0})`;
}


return { isDynamic, itemBox, localCorners, localRect, drawFreeStatic, drawFreeDynamic, drawStartDeck, drawStartLights, drawFinish, previewMarble };
})();

__m['render'] = (function () {
// Vykreslování na canvas: kamera, trať, kuličky, efekty, minimapa.
// Statická část tratě se kreslí jednou do dlaždic (stíny, přechody, lesky) – za běhu se jen kopíruje.
const { WORLD_W, MARBLE_R, WALL } = __m['track'];
const { makeMarbleTexture } = __m['teams'];
const { ruleText } = __m['track'];
const { drawTerrainRail, bodyAsRail, waterLevel, drawSigns, cartoonStyle, drawBush, drawSky, drawWaterLine, drawMachines, drawCartoonBody, isCartoonBody } = __m['cartoon'];
const { themeStyle, shade } = __m['themes'];
const { drawFreeStatic, drawFreeDynamic, drawStartLights } = __m['free-draw'];
const { TUNNEL_R, tunnelAt } = __m['track'];
// materiály: [světlá hrana, tělo, tmavá hrana, obrys]
const STYLE = {
  side:    { fill: '#141a2b', hi: '#2a3554', lo: '#0c101b', stroke: '#2f3b57' },
  wall:    { fill: '#36446a', hi: '#6f84bb', lo: '#1f2840', stroke: '#16203a' },
  ramp:    { fill: '#4b5f93', hi: '#a9c0f2', lo: '#28345a', stroke: '#1a2442' },
  peg:     { fill: '#c9d3e8', hi: '#ffffff', lo: '#5b6787', stroke: '#2a3350' },
  hub:     { fill: '#ffb627', hi: '#fff2c4', lo: '#a86a00', stroke: '#5a3a00' },
  bumper:  { fill: '#ff2f7d', hi: '#ffd0e3', lo: '#8a0f3e', stroke: '#ff9cc4' },
  spinner: { fill: '#ff8a1f', hi: '#ffd29e', lo: '#a34c00', stroke: '#5c2b00' },
  piston:  { fill: '#1fc39a', hi: '#a6ffe6', lo: '#0b6b52', stroke: '#063d2f' },
  droptarget: { fill: '#ffd24a', hi: '#fff6cc', lo: '#9a6a00', stroke: '#3a2600' },
  seesaw:  { fill: '#a46cff', hi: '#e6d6ff', lo: '#5a2fb0', stroke: '#2f1666' },
  gate:    { fill: '#ffb627', hi: '#fff', lo: '#a86a00', stroke: '#3a2600', hazard: true },
  kicker:  { fill: '#ff2f7d', hi: '#ffd0e3', lo: '#8a0f3e', stroke: '#ff9cc4' },
  pendulum:{ fill: '#b9c3d8', hi: '#ffffff', lo: '#59647f', stroke: '#2a3350' },
  drum:    { fill: '#3aa0ff', hi: '#d5ecff', lo: '#145a9e', stroke: '#0b3363' },
  door:    { fill: '#ff5a5a', hi: '#ffc2c2', lo: '#8f1d1d', stroke: '#3d0a0a', hazard: true },
  scale:   { fill: '#c98a2b', hi: '#ffe0a3', lo: '#6b4410', stroke: '#3a2405' },
  grate:   { fill: '#9fb1d6', hi: '#f2f6ff', lo: '#55658a', stroke: '#2a3350' },
  floor:   { fill: '#9a6a2a', hi: '#f0c27a', lo: '#5a3a12', stroke: '#2e1d06' },
  roller:  { fill: '#2b3145', hi: '#8b97b8', lo: '#11141f', stroke: '#0a0c14' },
  flipper: { fill: '#f2f2f2', hi: '#ffffff', lo: '#9aa3b5', stroke: '#c8102e' },
  magnet:  { fill: '#d22f3b', hi: '#ffb3b8', lo: '#6d0d14', stroke: '#2b0306' },
  rail:    { fill: '#b9c4da', hi: '#ffffff', lo: '#4e5872', stroke: '#1d2333' },
  glass:   { fill: '#6fb4ea', hi: '#eaf7ff', lo: '#21507c', stroke: '#0f3050' },
  grid:    { fill: '#2e323d', hi: '#7c8394', lo: '#111318', stroke: '#e9e9e9' },
  ice:     { fill: '#9fe6ff', hi: '#ffffff', lo: '#3f8fb8', stroke: '#1b4f6e', glow: '#d8f6ff', ice: true },
  sand:    { fill: '#d9a95b', hi: '#ffe7b3', lo: '#8a6125', stroke: '#4a3210', sand: true },
  grass:   { fill: '#6e4a2a', hi: '#a77c4c', lo: '#3a2414', stroke: '#1f130a', grass: true },
  wood:    { fill: '#9a6a3a', hi: '#e0b07a', lo: '#56361a', stroke: '#2a1a0a', wood: true },
  flap:    { fill: '#ff8a5a', hi: '#ffd6c2', lo: '#8f3a1d', stroke: '#3d140a' },
  block:   { fill: '#a08a6a', hi: '#f0dcb0', lo: '#5a4a32', stroke: '#2a2012' },
};

const TILE_H = 640;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- pixelartový podklad
// Nízké rozlišení (1 herní pixel = PX bodů světa), Bayerův dithering přechodu, cihlová/kamenná zeď a pixelové
// motivy prostředí (hvězdy, listí, bubliny, jiskry, vločky). Kreslí se jednou do dlaždice, zvětšené bez vyhlazení.
const PX = 6;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const hslRgb = (h, s, l) => {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
};
const hash2 = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const AMB_PIX = {
  space: [[255, 255, 255], [190, 170, 255], [140, 220, 255]],
  forest: [[120, 200, 90], [70, 150, 60], [200, 230, 120]],
  ocean: [[150, 230, 255], [90, 180, 230], [220, 250, 255]],
  volcano: [[255, 120, 40], [255, 200, 60], [190, 50, 20]],
  ice: [[230, 248, 255], [170, 220, 250], [255, 255, 255]],
  rome: [[255, 230, 170], [240, 240, 228], [200, 80, 60]],
  egypt: [[255, 220, 120], [60, 210, 200], [200, 60, 40]],
  jungle: [[120, 220, 80], [255, 210, 60], [255, 90, 140]],
  desert: [[255, 200, 110], [255, 240, 200], [120, 200, 120]],
  water: [[170, 240, 255], [255, 255, 255], [120, 255, 200]],
  mine: [[255, 210, 70], [120, 220, 255], [255, 90, 120]],
  japan: [[255, 190, 210], [255, 255, 255], [255, 120, 150]],
  castle: [[255, 170, 80], [220, 220, 230], [200, 60, 60]],
};
// spáry zdiva podle prostředí (mramorové kvádry, pískovec, listí, duny, vlny, skála, šódži…)
const MORTAR = {
  rome: (x, y) => (y & 7) === 0 || ((x + ((y >> 3) & 1) * 8) & 15) === 0,
  castle: (x, y) => y % 5 === 0 || ((x + (Math.floor(y / 5) & 1) * 5) % 10) === 0,
  egypt: (x, y) => y % 6 === 0 || ((x + (Math.floor(y / 6) & 1) * 6) % 12) === 0,
  jungle: (x, y) => hash2(x >> 1, y >> 1) < 0.22,
  desert: (x, y) => ((y + Math.round(2.2 * Math.sin(x * 0.12 + (y >> 4)))) % 7) === 0,
  water: (x, y) => ((y + Math.round(1.6 * Math.sin(x * 0.45 + y * 0.2))) % 6) === 0,
  mine: (x, y) => { const cx = Math.floor(x / 6), cy = Math.floor(y / 5); return hash2(cx, cy) > 0.5 ? x % 6 === 0 || y % 5 === 0 : (x + y) % 9 === 0; },
  japan: (x, y) => x % 10 === 0 || y % 14 === 0,
};
// pixelové motivy na pozadí ('#' světlá, '+' doplňková barva)
const SPR = {
  column: ['#######', '.+++++.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.#.#.#.', '.+++++.', '#######'],
  arch: ['###############', '#.....###.....#', '#.....###.....#', '+.....+#+.....+', '#.....###.....#', '#.....###.....#', '#.....###.....#'],
  pyramid: ['......#......', '.....###.....', '....##+##....', '...#######...', '..###+#+###..', '.###########.', '#############'],
  eye: ['..#####..', '.#.....#.', '#..+++..#', '.#.....#.', '..#####..', '....#....', '...#.#...'],
  palm: ['.++...++.', '+..+.+..+', '...+#+...', '....#....', '....#....', '...#.....', '...#.....', '...#.....', '....#....', '....#....'],
  leaf: ['...##', '..#+#', '.#+#.', '#+#..', '##...'],
  cactus: ['...#...', '.#.#...', '.#.#.#.', '.###.#.', '...###.', '...#...', '...#...', '...#...'],
  sun: ['.#.#.#.', '#.+++.#', '.+++++.', '#+++++#', '.+++++.', '#.+++.#', '.#.#.#.'],
  fish: ['..###...#', '.#####.##', '#+#####.#', '.#####.##', '..###...#'],
  wave: ['..###.....', '.#...#....', '#.....#..#', '.......##.'],
  pick: ['.#####.', '#..#..#', '...#...', '...+...', '...+...', '...+...', '...+...'],
  lantern: ['..#..', '.###.', '#+++#', '#+++#', '#+++#', '.###.'],
  gem: ['.###.', '#+++#', '.#+#.', '..#..'],
  torii: ['#############', '.###########.', '..+.......+..', '.#########...', '..+.......+..', '..+.......+..', '..+.......+..', '..+.......+..'],
  blossom: ['.+.+.', '++#++', '.+#+.', '++.++'],
  tower: ['#.#.#.#', '#######', '.#####.', '.##.##.', '.#####.', '.##+##.', '.#####.', '.#####.', '.##.##.', '.#####.'],
  torch: ['.+.', '+#+', '.#.', '.#.', '.#.'],
  banner: ['#####', '#+++#', '#+#+#', '#+++#', '#.#.#', '#...#'],
};
const SPR_OF = {
  rome: ['column', 'arch', 'column'], egypt: ['pyramid', 'eye', 'pyramid'], jungle: ['palm', 'leaf', 'leaf'], desert: ['cactus', 'sun', 'cactus'],
  water: ['fish', 'wave', 'fish'], mine: ['pick', 'lantern', 'gem'], japan: ['torii', 'blossom', 'blossom'], castle: ['tower', 'banner', 'torch'],
};
function pixelBackdrop(ctx, x0, y0, w, h, tr, th, hues) {
  const gx0 = Math.floor(x0 / PX), gy0 = Math.floor(y0 / PX);
  const cw = Math.ceil(w / PX) + 2, chh = Math.ceil(h / PX) + 2;
  const c = document.createElement('canvas'); c.width = cw; c.height = chh;
  const g = c.getContext('2d'), img = g.createImageData(cw, chh), d = img.data;
  const base = th ? hexRgb(th.bg[0]) : [18, 26, 44];
  const amb = AMB_PIX[th?.ambient] || AMB_PIX.space;
  const mfn = MORTAR[th?.ambient] || null;
  const secs = tr.sections;
  let si = 0;
  for (let j = 0; j < chh; j++) {
    const gy = gy0 + j, wy = gy * PX;
    while (si < secs.length - 1 && secs[si].y1 < wy) si++;
    const s = secs[si];
    const inS = s && wy >= s.y0 && wy < s.y1;
    const f = inS ? (wy - s.y0) / Math.max(1, s.y1 - s.y0) : 0.5;
    // paleta úseku: 4 odstíny od tmavého k o něco světlejšímu, jemně obarvené odstínem úseku
    const tint = inS ? hslRgb(hues[si] ?? 220, 45, 30) : base;
    const pal = [0.55, 0.75, 0.95, 1.15].map((k) => base.map((v, q) => Math.min(255, Math.round(v * k * 1.35 + tint[q] * 0.18 * k))));
    const brickRow = Math.floor(gy / 4);
    for (let i = 0; i < cw; i++) {
      const gx = gx0 + i, o = (j * cw + i) * 4;
      // přechod shora (světlejší) dolů (tmavší) přes Bayerovu matici
      const lv = (1 - f) * 2.6 + BAYER[(gy & 3) * 4 + (gx & 3)] / 16;
      let col = pal[Math.min(3, Math.max(0, Math.floor(lv)))];
      // cihly 8×4 s posunem v lichých řadách: spára o odstín tmavší
      const mortar = mfn ? mfn(gx, gy) : (gy & 3) === 0 || ((gx + (brickRow & 1) * 4) & 7) === 0;
      if (mortar) col = pal[Math.max(0, Math.min(3, Math.floor(lv)) - 1)];
      let r = col[0], gg = col[1], bb = col[2];
      const hsh = hash2(gx, gy);
      if (!mortar && hsh < 0.035) { r = Math.min(255, r + 10); gg = Math.min(255, gg + 10); bb = Math.min(255, bb + 12); }
      // pixelové motivy prostředí (řídké)
      if (hsh > 0.9965) { const a = amb[Math.floor(hash2(gy, gx) * amb.length)]; r = a[0]; gg = a[1]; bb = a[2]; }
      d[o] = r; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
    }
  }
  // hvězdičky do kříže (jen pár na dlaždici)
  for (let k = 0; k < 6; k++) {
    const hx = hash2(gx0 * 7 + k, gy0 * 13 + k), hy = hash2(gy0 * 3 + k, gx0 * 5 - k);
    const i = 2 + Math.floor(hx * (cw - 4)), j = 2 + Math.floor(hy * (chh - 4)), a = amb[k % amb.length];
    for (const [di, dj, al] of [[0, 0, 1], [1, 0, 0.55], [-1, 0, 0.55], [0, 1, 0.55], [0, -1, 0.55]]) {
      const o = ((j + dj) * cw + i + di) * 4;
      for (let q = 0; q < 3; q++) d[o + q] = Math.round(d[o + q] * (1 - al) + a[q] * al);
    }
  }
  // velké pixelové motivy prostředí (1–2 na dlaždici, poloprůhledné)
  const spr = SPR_OF[th?.ambient];
  if (spr) {
    for (let k = 0; k < 2; k++) {
      const hs = hash2(gx0 * 11 + k * 7, gy0 * 17 + k * 3);
      if (k === 1 && hs < 0.45) continue;
      const S = SPR[spr[Math.floor(hash2(gy0 + k, gx0 - k) * spr.length)]], sh = S.length, sw = S[0].length;
      const sc = hs > 0.7 ? 2 : 1;
      const i0 = 2 + Math.floor(hash2(gx0 + k * 5, gy0 * 3 + 1) * Math.max(1, cw - sw * sc - 4)), j0 = 2 + Math.floor(hs * Math.max(1, chh - sh * sc - 4));
      for (let y = 0; y < sh * sc; y++) for (let x = 0; x < sw * sc; x++) {
        const ch = S[Math.floor(y / sc)][Math.floor(x / sc)];
        if (ch === '.') continue;
        const a = ch === '#' ? amb[0] : amb[2], al = 0.3;
        const o = ((j0 + y) * cw + i0 + x) * 4;
        for (let q = 0; q < 3; q++) d[o + q] = Math.round(d[o + q] * (1 - al) + a[q] * al);
      }
    }
  }
  g.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, gx0 * PX, gy0 * PX, cw * PX, chh * PX);
  ctx.restore();
}

let hazardPat = null;
function hazard(ctx, color) {
  if (!hazardPat) {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d');
    x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, 24, 24);
    x.fillStyle = color;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(12, 0); x.lineTo(0, 12); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(24, 0); x.lineTo(24, 12); x.lineTo(12, 24); x.lineTo(0, 24); x.closePath(); x.fill();
    hazardPat = ctx.createPattern(c, 'repeat');
  }
  return hazardPat;
}

function partPath(ctx, part) {
  ctx.beginPath();
  if (part.circleRadius) ctx.arc(part.position.x, part.position.y, part.circleRadius, 0, TAU);
  else {
    const v = part.vertices;
    ctx.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y);
    ctx.closePath();
  }
}

// přechod přes těleso kolmo k jeho ose (světlo shora)
function partGradient(ctx, part, st, body) {
  if (part.circleRadius) {
    const r = part.circleRadius, x = part.position.x, y = part.position.y;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    g.addColorStop(0, st.hi); g.addColorStop(0.45, st.fill); g.addColorStop(1, st.lo);
    return g;
  }
  const a = body.angle + (part.angle - body.angle);
  let nx = -Math.sin(a), ny = Math.cos(a);
  if (ny > 0) { nx = -nx; ny = -ny; }
  let h = 1;
  for (const v of part.vertices) h = Math.max(h, Math.abs((v.x - part.position.x) * nx + (v.y - part.position.y) * ny));
  if (h > 40) { nx = -1; ny = 0; h = 40; } // svislé / široké díly: světlo zleva
  const x = part.position.x, y = part.position.y;
  const g = ctx.createLinearGradient(x + nx * h, y + ny * h, x - nx * h, y - ny * h);
  g.addColorStop(0, st.hi); g.addColorStop(0.28, st.fill); g.addColorStop(0.8, st.fill); g.addColorStop(1, st.lo);
  return g;
}

// hloubka „vytlačení" (3D bok tělesa) podle druhu
const DEPTH = { ice: 15, sand: 15, ramp: 15, wall: 16, floor: 15, grid: 11, rail: 8, glass: 7, peg: 9, bumper: 15, kicker: 12, hub: 8, spinner: 11, piston: 12,
  seesaw: 11, gate: 12, door: 11, pendulum: 10, drum: 12, scale: 11, grate: 8, flipper: 11, magnet: 13 };
const EX = 0.38; // směr hloubky: dolů a trochu doprava (světlo zleva shora)

// bok tělesa: spojí horní tvar s jeho posunutou kopií
function extrude(ctx, part, st, depth) {
  const ex = depth * EX, ey = depth;
  const g = ctx.createLinearGradient(0, part.bounds.min.y, 0, part.bounds.max.y + ey);
  g.addColorStop(0, st.sideHi || shade3(st.fill, 0.18)); g.addColorStop(0.5, shade3(st.fill, -0.18)); g.addColorStop(1, st.sideLo || shade3(st.lo, -0.35));
  ctx.fillStyle = g;
  if (part.circleRadius) {
    const r = part.circleRadius, x = part.position.x, y = part.position.y;
    const L = Math.hypot(ex, ey), px = -ey / L * r, py = ex / L * r;
    ctx.beginPath(); ctx.arc(x + ex, y + ey, r, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + px, y + py); ctx.lineTo(x - px, y - py); ctx.lineTo(x - px + ex, y - py + ey); ctx.lineTo(x + px + ex, y + py + ey); ctx.closePath(); ctx.fill();
    return;
  }
  const v = part.vertices;
  ctx.beginPath();
  for (let i = 0; i < v.length; i++) {
    const a = v[i], b = v[(i + 1) % v.length];
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + ex, b.y + ey); ctx.lineTo(a.x + ex, a.y + ey); ctx.closePath();
  }
  ctx.moveTo(v[0].x + ex, v[0].y + ey);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x + ex, v[i].y + ey);
  ctx.closePath();
  ctx.fill();
  // spodní hrana boku (u neonových světů svítí)
  ctx.strokeStyle = st.glow ? st.glow : 'rgba(0,0,0,0.35)'; ctx.globalAlpha = st.glow ? 0.45 : 1; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(v[0].x + ex, v[0].y + ey);
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x + ex, v[i].y + ey);
  ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
}
const shadeCache = new Map();
function shade3(hex, amt) {
  if (typeof hex !== 'string' || hex[0] !== '#' || hex.length !== 7) return 'rgba(0,0,0,0.5)';
  const k = hex + amt;
  if (!shadeCache.has(k)) shadeCache.set(k, shade(hex, amt));
  return shadeCache.get(k);
}

// Plynulá kolejnice / oblouk: jeden profil po celé délce (stín, 3D bok, vrch, lesk) – bez švů mezi díly
function railPath(ctx, pts, dx = 0, dy = 0) {
  ctx.beginPath(); ctx.moveTo(pts[0].x + dx, pts[0].y + dy);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x + dx, pts[i].y + dy);
}
function drawRail(ctx, rail, shadow = null, res = 1, style = STYLE, theme = null) {
  const st = style[rail.kind] || style.ramp || STYLE.ramp, pts = rail.pts, t = rail.t;
  const depth = DEPTH[rail.kind] ?? 14;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // stín
  ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = t;
  if (shadow === 'blur') ctx.filter = `blur(${Math.max(1, 5 * res)}px)`;
  railPath(ctx, pts, depth * 0.9, depth * 1.6); ctx.stroke();
  ctx.filter = 'none';
  // bok (3D): vrstvy posunuté do hloubky
  for (let k = depth; k > 0; k -= 2) {
    ctx.strokeStyle = shade3(st.fill, -0.18 - 0.25 * (k / depth)); ctx.lineWidth = t;
    railPath(ctx, pts, k * EX, k); ctx.stroke();
  }
  // obrys + vrch
  ctx.strokeStyle = st.stroke; ctx.lineWidth = t + 3; railPath(ctx, pts); ctx.stroke();
  ctx.strokeStyle = st.fill; ctx.lineWidth = t; railPath(ctx, pts); ctx.stroke();
  // tmavší spodní polovina a světlý lesk nahoře (světlo zleva shora)
  ctx.strokeStyle = shade3(st.lo, 0.05); ctx.globalAlpha = 0.45; ctx.lineWidth = t * 0.42; railPath(ctx, pts, 0.8, t * 0.24); ctx.stroke();
  ctx.strokeStyle = st.hi; ctx.globalAlpha = st.ice ? 0.85 : 0.55; ctx.lineWidth = Math.max(2, t * 0.22); railPath(ctx, pts, -0.6, -t * 0.24); ctx.stroke();
  ctx.globalAlpha = 1;
  if (st.sand || st.ice) {
    // pixelový povrch: čtverečky na mřížce 3 px – písek zrnka a duny ve třech odstínech, led krystalky a třpyt
    const P3 = 3;
    const cols = st.sand ? ['#f6d38c', '#c08a3e', '#8a5a1e', '#ffefc2'] : ['#ffffff', '#c8f2ff', '#5fb6e0', '#e8fbff'];
    let h = st.sand ? 7 : 11;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len < 1) continue;
      const nx = (b.y - a.y) / len, ny = -(b.x - a.x) / len; // normála nahoru
      const step = st.sand ? 4 : 7;
      for (let dd = 0; dd < len; dd += step) {
        h = (h * 1103515245 + 12345) >>> 0;
        const u = dd / len, r1 = ((h >>> 8) % 1000) / 1000, r2 = ((h >>> 18) % 1000) / 1000;
        const off = (r1 - 0.15) * t * 0.85;
        const x = a.x + (b.x - a.x) * u + nx * off, y = a.y + (b.y - a.y) * u + ny * off;
        const ci = st.sand ? (r2 < 0.45 ? 0 : r2 < 0.8 ? 1 : r2 < 0.95 ? 2 : 3) : (r2 < 0.12 ? 0 : r2 < 0.6 ? 1 : r2 < 0.85 ? 2 : 3);
        ctx.fillStyle = cols[ci];
        ctx.globalAlpha = st.sand ? 0.85 : 0.75;
        ctx.fillRect(Math.round(x / P3) * P3, Math.round(y / P3) * P3, P3, P3);
      }
      if (st.ice) {
        // pixelové krystalky (křížky) po ~90 px
        for (let dd = 40; dd < len; dd += 90) {
          const u = dd / len, x = Math.round((a.x + (b.x - a.x) * u + nx * t * 0.25) / P3) * P3, y = Math.round((a.y + (b.y - a.y) * u + ny * t * 0.25) / P3) * P3;
          ctx.globalAlpha = 0.95; ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, y - P3, P3, P3 * 3); ctx.fillRect(x - P3, y, P3 * 3, P3);
        }
      } else {
        // duny: tmavší pixelové vlnky
        ctx.fillStyle = '#9a6a2a'; ctx.globalAlpha = 0.6;
        for (let dd = 0; dd < len; dd += P3) {
          const u = dd / len, wv = Math.sin(dd * 0.07) * t * 0.18;
          const x = a.x + (b.x - a.x) * u + nx * wv, y = a.y + (b.y - a.y) * u + ny * wv;
          if (Math.sin(dd * 0.07) > 0.6) ctx.fillRect(Math.round(x / P3) * P3, Math.round(y / P3) * P3, P3, P3);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  railDecor(ctx, rail, st, depth);
  if (st.glow && theme) {
    if (shadow === 'blur') { ctx.shadowColor = st.glow; ctx.shadowBlur = 12 * res; }
    ctx.globalAlpha = 0.55; ctx.strokeStyle = st.glow; ctx.lineWidth = 2;
    railPath(ctx, pts, 0, -t / 2); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- pixelartová výzdoba kolejí
// Vše na mřížce 3 px a podle polohy ve světě (hash) – dlaždice na sebe navazují a nic se při překreslení nehýbe.
const PG = 3;
const GRASS = ['#3f8f2f', '#5fb83a', '#8fdc4a', '#2c6b22'];
const FLOWERS = ['#ffffff', '#ffe066', '#ff8fb8', '#9fd8ff'];
const cell = (ctx, x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x / PG) * PG, Math.round(y / PG) * PG, PG, PG); };
function walkRail(pts, step, fn) {
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 1) continue;
    const tx = (b.x - a.x) / len, ty = (b.y - a.y) / len;
    let nx = ty, ny = -tx; if (ny > 0) { nx = -nx; ny = -ny; } // normála nahoru
    for (let s = 0; s < len; s += step) fn(a.x + tx * s, a.y + ty * s, nx, ny, tx, ty);
  }
}
function railDecor(ctx, rail, st, depth) {
  const t = rail.t, over = rail.over ?? 0, pts = rail.pts;
  ctx.save(); ctx.globalAlpha = 1;
  if (st.grass) {
    // tráva: stébla na horní hraně (rostou svisle), sem tam květina; boky hlína s kamínky
    walkRail(pts, PG, (x, y, nx, ny) => {
      const tx = x + nx * t * 0.5, ty = y + ny * t * 0.5, gx = Math.round(tx / PG), h = hash2(gx, 7);
      // drn: souvislý pás trávy přes horní hranu, převis dolů do boku koleje
      cell(ctx, tx, ty + PG * 3, hash2(gx, 31) > 0.5 ? GRASS[3] : '#4a3018');
      cell(ctx, tx, ty + PG * 2, GRASS[3]);
      cell(ctx, tx, ty + PG, GRASS[0]);
      cell(ctx, tx, ty, GRASS[1]);
      if (hash2(gx, 37) > 0.7) cell(ctx, tx + depth * EX * 0.5, ty + PG * 4 + Math.floor(hash2(gx, 41) * 3) * PG, GRASS[3]);
      // stébla
      const n = Math.floor(h * h * 5.5);
      for (let k = 1; k <= n; k++) cell(ctx, tx + (k > 2 && h > 0.5 ? PG : 0), ty - k * PG, GRASS[k === n ? 2 : 1]);
      if (h > 0.955 && n) cell(ctx, tx, ty - n * PG - PG, FLOWERS[Math.floor(hash2(gx, 3) * 4)]);
      const hs = hash2(gx, 11);
      if (hs > 0.88) cell(ctx, x + (hs - 0.9) * 40, y + t * 0.1 + depth * 0.5, hs > 0.95 ? '#8a7a66' : '#2a1a0e');
    });
  } else if (st.wood) {
    // prkna: spáry a hřebíky
    let acc = 0;
    walkRail(pts, PG, (x, y, nx, ny) => {
      acc += PG;
      if (acc % 30 < PG) for (let k = -2; k <= 2; k++) cell(ctx, x + nx * k * PG, y + ny * k * PG, '#3a220e');
      if (acc % 30 === 6) { cell(ctx, x + nx * t * 0.25, y + ny * t * 0.25, '#d8d8d8'); }
    });
  }
  if (st.ice) {
    // led: sněhová čepička nahoře a rampouchy dole
    walkRail(pts, PG, (x, y, nx, ny) => {
      const gx = Math.round(x / PG);
      cell(ctx, x + nx * t * 0.5, y + ny * t * 0.5 + PG, '#d6f3ff');
      cell(ctx, x + nx * t * 0.5, y + ny * t * 0.5, hash2(gx, 5) > 0.3 ? '#ffffff' : '#e3f6ff');
      const sn = Math.floor(hash2(gx >> 2, 9) * 3);
      for (let k = 1; k <= sn; k++) cell(ctx, x + nx * t * 0.5, y + ny * t * 0.5 - k * PG, k === sn ? '#f4fcff' : '#ffffff');
      const h = hash2(gx, 13);
      if (h > 0.86) {
        const len = 2 + Math.floor(hash2(gx, 17) * 7), bx = x + depth * EX, by = y + t * 0.5 + depth - 2;
        for (let k = 0; k < len; k++) {
          const c = k < 1 ? '#bfeaff' : k < len - 2 ? '#e6f8ff' : '#ffffff';
          cell(ctx, bx, by + k * PG, c);
          if (k < len / 2 - 1) cell(ctx, bx + PG, by + k * PG, '#9fd8f5');
        }
      }
    });
  }
  if (over > 0 && !st.ice) {
    // zarostlé díly: mech na hraně a visící liány s lístky (hustota podle „zarostlosti")
    walkRail(pts, PG, (x, y, nx, ny) => {
      const gx = Math.round(x / PG), h = hash2(gx, 23);
      if (!st.grass && h < over * 0.35) cell(ctx, x + nx * t * 0.5, y + ny * t * 0.5, GRASS[h < over * 0.12 ? 2 : 0]);
      if (h > 1 - over * 0.05) {
        const len = 2 + Math.floor(hash2(gx, 29) * (4 + over * 8)), bx = x + depth * EX, by = y + t * 0.5 + depth - 3;
        for (let k = 0; k < len; k++) {
          const sw = Math.round(Math.sin(k * 0.9 + gx) * 0.6);
          cell(ctx, bx + sw * PG, by + k * PG, GRASS[k % 3 === 2 ? 1 : 3]);
          if (k % 3 === 1) cell(ctx, bx + (sw + (k % 2 ? 1 : -1)) * PG, by + k * PG, GRASS[1]);
        }
      }
    });
  }
  ctx.restore();
}
// spoj dvou kusů zakrytý trsem trávy (keřík s lístky a květy)
function drawJoint(ctx, j) {
  const o = j.over ?? 0.6, R0 = 5 + Math.round(o * 4);
  const cx = Math.round(j.x / PG), cy = Math.round(j.y / PG);
  ctx.save();
  for (let dy = -R0 - 2; dy <= R0; dy++) {
    for (let dx = -R0 - 3; dx <= R0 + 3; dx++) {
      const e = (dx * dx) / ((R0 + 3) * (R0 + 3)) + (dy * dy) / (R0 * R0), h = hash2(cx + dx, cy + dy);
      if (e > 1 - h * 0.35) continue;
      const c = e > 0.7 ? GRASS[3] : h > 0.8 ? GRASS[2] : h > 0.35 ? GRASS[1] : GRASS[0];
      ctx.fillStyle = c; ctx.fillRect((cx + dx) * PG, (cy + dy) * PG, PG, PG);
      if (h > 0.97 && e < 0.6) { ctx.fillStyle = FLOWERS[Math.floor(hash2(cy + dy, cx + dx) * 4)]; ctx.fillRect((cx + dx) * PG, (cy + dy) * PG, PG, PG); }
    }
  }
  // stébla nahoře
  for (let dx = -R0 - 1; dx <= R0 + 1; dx++) {
    const h = hash2(cx + dx, cy - 99);
    const n = Math.floor(h * 3);
    for (let k = 1; k <= n; k++) { ctx.fillStyle = GRASS[k === n ? 2 : 1]; ctx.fillRect((cx + dx) * PG, (cy - R0 - 2 - k) * PG, PG, PG); }
  }
  ctx.restore();
}

// Kreslení tělesa. shadow: 'blur' (dlaždice) | 'cheap' (pohyblivé) | null (editor)
function drawBody(ctx, body, shadow = null, res = 1, style = STYLE, theme = null) {
  const st = style[body.kind] || style.wall || STYLE.wall;
  const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
  if (body.kind === 'side') {
    for (const part of parts) {
      partPath(ctx, part);
      ctx.fillStyle = '#0e1320'; ctx.fill();
    }
    return;
  }
  const depth = DEPTH[body.kind] ?? 8;
  // stín na podkladu dráhy
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  if (shadow === 'blur') { ctx.filter = `blur(${Math.max(1, 5 * res)}px)`; }
  ctx.translate(depth * 0.9, depth * 1.6);
  for (const part of parts) { partPath(ctx, part); ctx.fill(); }
  ctx.restore();
  // boky (3D)
  for (const part of parts) extrude(ctx, part, st, depth);
  for (const part of parts) {
    partPath(ctx, part);
    ctx.fillStyle = st.hazard ? hazard(ctx, st.fill) : partGradient(ctx, part, st, body);
    ctx.fill();
    if (st.hazard) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(); }
    // zkosená hrana: světlý lem nahoře vlevo, tmavý dole vpravo
    ctx.save();
    ctx.clip();
    ctx.lineWidth = 4;
    ctx.translate(1.6, 2.4); ctx.strokeStyle = 'rgba(255,255,255,0.38)'; partPath(ctx, part); ctx.stroke();
    ctx.translate(-3.2, -4.8); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; partPath(ctx, part); ctx.stroke();
    ctx.restore();
    partPath(ctx, part);
    ctx.lineWidth = 1.6; ctx.strokeStyle = st.stroke; ctx.stroke();
    // neonová hrana (pinballový automat)
    if (st.glow && theme) {
      ctx.save();
      if (shadow === 'blur') { ctx.shadowColor = st.glow; ctx.shadowBlur = 12 * res; }
      ctx.globalAlpha = shadow === 'blur' ? 0.9 : 0.7; ctx.strokeStyle = st.glow; ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
  if (theme && (body.kind === 'bumper' || body.kind === 'kicker')) { if (body.kind === 'bumper') decoBumper(ctx, body, theme); return; }
  if (body.kind === 'bumper' || body.kind === 'peg' || body.kind === 'hub') {
    const r = body.circleRadius, x = body.position.x, y = body.position.y;
    if (body.kind === 'bumper') {
      ctx.lineWidth = Math.max(3, r * 0.22); ctx.strokeStyle = '#ffd0e3';
      ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.36, Math.max(1.5, r * 0.22), 0, TAU); ctx.fill();
    }
  }
  if (body.kind === 'magnet') {
    const r = body.circleRadius, x = body.position.x, y = body.position.y;
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 3;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(x, y, r * (0.3 + k * 0.17), 0, TAU); ctx.stroke(); }
  }
}

class Renderer {
  constructor(canvas, minimap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mini = minimap;
    this.mctx = minimap.getContext('2d');
    this.cam = { x: WORLD_W / 2, y: 0, scale: 1 };
    this.mode = 'auto';
    this.followTeam = null;
    this.freeY = null;
    this.textures = new Map();
    this.particles = [];
    this.flashes = [];
    this.tiles = new Map();
    this.tileRes = 0;
    this.shake = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    for (const c of [this.canvas, this.mini]) {
      const r = c.getBoundingClientRect();
      c.width = Math.max(1, r.width * dpr);
      c.height = Math.max(1, r.height * dpr);
    }
    this.dpr = dpr;
    this.miniCache = null;
  }

  setRace(race) {
    this.race = race;
    this.miniCache = null;
    this.particles = [];
    this.flashes = [];
    this.tiles = new Map();
    this.cam.y = race.track.top + 300;
    this.freeY = null;
    const t = race.track;
    this.theme = race.theme || null;
    this.style = this.theme ? themeStyle(this.theme) : STYLE;
    if (t.pieceMode) this.style = cartoonStyle(this.style);
    this.moving = new Set([...t.kinematic.map((k) => k.body), ...t.dynamic, ...t.rollers.map((r) => r.body), ...t.crystals]);
    this.chase = t.bodies.filter((b) => (b.kind === 'ramp' || b.kind === 'floor') && b.len > 140);
    this.staticBodies = t.bodies.filter((b) => !this.moving.has(b));
    this.movingBodies = t.bodies.filter((b) => this.moving.has(b)).concat(t.dynamic);
    this.bumpers = t.bodies.filter((b) => b.kind === 'bumper' || b.kind === 'kicker');
    // pozadí: světélka v různých hloubkách (deterministicky podle seedu)
    let h = 0; for (const ch of String(race.seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    this.bokeh = Array.from({ length: 46 }, () => ({ x: rnd(), y: rnd(), r: 8 + rnd() * 50, d: 0.15 + rnd() * 0.5, hue: [210, 260, 30, 190][Math.floor(rnd() * 4)], a: 0.04 + rnd() * 0.08 }));
    this.sectionHue = t.sections.map((_, i) => (220 + i * 37) % 360);
    this.amb = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), s: rnd(), p: rnd() * 6.28, d: 0.1 + rnd() * 0.6, k: rnd() }));
    for (const m of race.marbles) { this.ensureTexture(m.team); for (const l of m.team.legs || []) this.ensureTexture(l); }
  }

  ensureTexture(team) {
    if (!this.textures.has(team.id)) this.textures.set(team.id, makeMarbleTexture(team));
    return this.textures.get(team.id);
  }

  // ------------------------------------------------------------- kamera
  updateCamera(realDt) {
    const race = this.race;
    if (!race) return;
    const W = this.canvas.width, H = this.canvas.height;
    if (race.track.freeMode) { this.freeCamera(realDt, W, H); return; }
    let targetY, wantH = 850, focusY = null;

    const running = race.marbles.filter((m) => !m.finished);
    const pool = running.length ? running : race.marbles;
    const wide = (race.track.xMax ?? WORLD_W) - (race.track.xMin ?? 0) > WORLD_W + 10;
    // na široké trati rozhoduje pořadí podle ujeté dráhy, ne výška
    const sorted = wide ? race.standings().filter((m) => pool.includes(m)) : pool.slice().sort((a, b) => b.body.position.y - a.body.position.y);
    let focusM = null;

    if (this.mode === 'free' && this.freeY !== null) {
      targetY = this.freeY;
    } else if (this.mode === 'team' && this.followTeam) {
      const m = race.marbles.find((q) => q.team.id === this.followTeam || q.teamKey === this.followTeam) || sorted[0];
      targetY = m.body.position.y + 60;
      wantH = 700; focusY = m.body.position.y; focusM = m;
    } else if (this.mode === 'pack') {
      const ys = pool.map((m) => m.body.position.y);
      const min = Math.min(...ys), max = Math.max(...ys);
      targetY = (min + max) / 2;
      wantH = Math.min(Math.max(max - min + 500, 900), 4000);
    } else {
      const lead = sorted[0];
      const third = sorted[Math.min(2, sorted.length - 1)];
      const span = lead.body.position.y - third.body.position.y;
      const pen = race.activePen();
      focusY = lead.body.position.y; focusM = lead;
      if (pen && lead.waiting) {
        const minY = Math.min(...pool.map((m) => m.body.position.y));
        targetY = (Math.max(minY, pen.y1 - 1500) + pen.y1) / 2 + 40;
        wantH = Math.min(Math.max(pen.y1 - minY + 300, 800), 1600);
        focusY = null; focusM = null;
      } else if (span < 650) {
        targetY = (lead.body.position.y + third.body.position.y) / 2 + 90;
        wantH = Math.max(760, span + 420);
      } else {
        targetY = lead.body.position.y + 120;
        wantH = 780;
      }
      if (race.state === 'ready' || race.time < 0.6) { targetY = race.track.grid.cy + 20; wantH = 640; focusY = null; }
    }
    if (race.state === 'finished' && this.mode !== 'free' && this.mode !== 'team') {
      targetY = (race.qualEndY ?? race.track.finishY) + 120; wantH = 800; focusY = null;
    }
    // úzké sekce (věž, akvárium): kamera se posune a přiblíží
    let targetX = WORLD_W / 2, spanX = WORLD_W + 60;
    if (focusY !== null) {
      const sec = race.track.sections.find((q) => focusY >= q.y0 && focusY < q.y1);
      if (sec && sec.narrow && focusY > sec.narrow.y) {
        targetX = (sec.narrow.x0 + sec.narrow.x1) / 2;
        spanX = sec.narrow.x1 - sec.narrow.x0 + 80;
        wantH = Math.min(wantH, 640);
      }
    }
    const targetScale = Math.min(W / spanX, H / wantH);
    const k = Math.min(1, Math.max(0, 1 - Math.pow(0.03, realDt || 0)));
    if (!(this.cam.scale > 0) || !isFinite(this.cam.scale + this.cam.x + this.cam.y)) { this.cam.scale = targetScale; this.cam.x = WORLD_W / 2; this.cam.y = targetY; }
    this.cam.y += (targetY - this.cam.y) * k;
    this.cam.scale += (targetScale - this.cam.scale) * k;
    // nevyjet mimo trať
    const halfW = W / 2 / this.cam.scale;
    let tx;
    if (wide) {
      // široká trať: kamera jede s kuličkami i do stran, drží se okna úseku
      const fy = focusM ? focusM.body.position.y : this.cam.y;
      const wn = race.winAt(fy);
      const fx = this.mode === 'free' ? (this.freeX ?? this.cam.x) : focusM ? focusM.body.position.x + Math.max(-160, Math.min(160, focusM.body.velocity.x * 40)) : (wn.x0 + wn.x1) / 2;
      tx = wn.x1 - wn.x0 <= halfW * 2 + 40 ? (wn.x0 + wn.x1) / 2 : Math.min(wn.x1 - halfW + 20, Math.max(wn.x0 + halfW - 20, fx));
    } else tx = halfW * 2 >= WORLD_W ? WORLD_W / 2 : Math.min(WORLD_W - halfW + 20, Math.max(halfW - 20, targetX));
    this.cam.x += (tx - this.cam.x) * k;
  }

  // volná trať: kamera jede s vedoucí skupinkou do všech stran
  freeCamera(realDt, W, H) {
    const race = this.race, tr = race.track, st = tr.free.map.start, fin = tr.fin;
    let cx, cy, sw = 900, sh = 640;
    const run = race.standings().filter((m) => !m.finished);
    const box = (ms) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const m of ms) { const p = m.body.position; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    };
    if (this.mode === 'free' && this.freeY !== null) { cx = this.freeX ?? this.cam.x; cy = this.freeY; sw = W / this.cam.scale; sh = H / this.cam.scale; }
    else if (race.state === 'ready' || race.time < 0.7) { const d = st.fl ? -1 : 1; cx = st.x - d * st.w / 2; cy = st.y - 90; sw = st.w + 380; sh = 560; }
    else if (race.state === 'finished' || !run.length) { cx = fin.x; cy = fin.y - 80; sw = fin.w + 600; sh = 600; }
    else if (this.mode === 'team' && this.followTeam) {
      const m = race.marbles.find((q) => q.team.id === this.followTeam || q.teamKey === this.followTeam) || run[0];
      cx = m.body.position.x; cy = m.body.position.y; sw = 760; sh = 560;
    } else if (this.mode === 'pack') { const b = box(run); cx = b.cx; cy = b.cy; sw = b.w + 500; sh = b.h + 420; }
    else {
      const lead = run[0], lp = lead.body.position;
      const grp = run.slice(0, 4).filter((m) => Math.hypot(m.body.position.x - lp.x, m.body.position.y - lp.y) < 620);
      const b = box(grp);
      const vx = lp.x - lead.body.positionPrev.x, vy = lp.y - lead.body.positionPrev.y;
      cx = b.cx + Math.max(-140, Math.min(140, vx * 40)); cy = b.cy + Math.max(-100, Math.min(120, vy * 30)) - 20;
      sw = Math.max(860, b.w + 460); sh = Math.max(620, b.h + 380);
    }
    const targetScale = Math.max(0.12, Math.min(W / sw, H / sh));
    const k = Math.min(1, Math.max(0, 1 - Math.pow(0.04, realDt || 0)));
    if (!(this.cam.scale > 0) || !isFinite(this.cam.scale + this.cam.x + this.cam.y)) { this.cam.scale = targetScale; this.cam.x = cx; this.cam.y = cy; }
    this.cam.x += (cx - this.cam.x) * k;
    this.cam.y += (cy - this.cam.y) * k;
    this.cam.scale += (targetScale - this.cam.scale) * k;
  }

  // volná trať: obloha, dlaždice se statickou tratí, pohyblivé prvky, kuličky
  drawFreeFrame(realDt, W, H) {
    const { ctx, race } = this, c = this.cam, tr = race.track, F = tr.free;
    const now = performance.now() / 1000;
    drawSky(ctx, W, H, c.x * c.scale, c.y * c.scale, this.theme, now);
    const res = this.tileResFor(c.scale);
    if (res !== this.tileRes) { this.tileRes = res; this.tiles = new Map(); }
    let sx = 0, sy = 0;
    if (this.shake > 0) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - realDt * 40); }
    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(c.scale, c.scale);
    ctx.translate(-c.x, -c.y);
    const view = { x0: c.x - W / 2 / c.scale, x1: c.x + W / 2 / c.scale, y0: c.y - H / 2 / c.scale, y1: c.y + H / 2 / c.scale };
    drawWaterLine(ctx, view.x0 - 50, view.x1 + 50, tr.waterY, now);
    const xm = tr.xMin, nJ = Math.ceil((tr.xMax - xm) / WORLD_W);
    const i0 = Math.max(0, Math.floor((view.y0 - tr.top) / TILE_H)), i1 = Math.floor((Math.min(view.y1, tr.bottom) - tr.top) / TILE_H);
    const j0 = Math.max(0, Math.floor((view.x0 - xm) / WORLD_W)), j1 = Math.min(nJ - 1, Math.floor((view.x1 - xm) / WORLD_W));
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const t = this.getTile(i, j);
      ctx.drawImage(t.c, xm + j * WORLD_W, tr.top + i * TILE_H, WORLD_W, TILE_H);
    }
    drawFreeDynamic(ctx, F.map, F.st, race.time, view, 'back', F);
    drawStartLights(ctx, F.map.start, F.count, race.lightsOn(), race.time >= 0 && race.time < 1.5);
    // stopy
    ctx.globalCompositeOperation = 'lighter';
    for (const m of race.marbles) {
      if (m.trail.length < 2 || m.ride) continue;
      ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        ctx.globalAlpha = (i / m.trail.length) * 0.2;
        ctx.lineWidth = (i / m.trail.length) * m.r * 1.2;
        ctx.beginPath(); ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); ctx.lineTo(m.trail[i].x, m.trail[i].y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const standings = race.standings();
    for (const m of race.marbles) this.drawMarble(m, standings.indexOf(m) + 1);
    drawFreeDynamic(ctx, F.map, F.st, race.time, view, 'front', F);
    this.handleEvents();
    this.drawParticles(realDt);
    ctx.restore();
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,20,40,0.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    this.drawMinimap();
  }

  worldToScreen(x, y) {
    const c = this.cam;
    return [(x - c.x) * c.scale + this.canvas.width / 2, (y - c.y) * c.scale + this.canvas.height / 2];
  }

  // ------------------------------------------------------------- dlaždice statické tratě
  tileResFor(scale) {
    const q = Math.pow(2, Math.round(Math.log2(scale) * 2) / 2);
    return Math.min(2.5, Math.max(0.35, q));
  }

  getTile(i, j = 0) {
    const key = i + ':' + j;
    let t = this.tiles.get(key);
    if (t) { t.used = performance.now(); return t; }
    const res = this.tileRes, race = this.race, tr = race.track;
    const c = document.createElement('canvas');
    c.width = Math.ceil(WORLD_W * res); c.height = Math.ceil(TILE_H * res);
    const ctx = c.getContext('2d');
    const y0 = tr.top + i * TILE_H, y1 = y0 + TILE_H;
    const x0 = (tr.xMin ?? 0) + j * WORLD_W, x1 = x0 + WORLD_W;
    ctx.scale(res, res);
    ctx.translate(-x0, -y0);
    if (tr.freeMode) {
      drawFreeStatic(ctx, tr.free.map, { x0, y0, x1, y1 }, { count: tr.free.count });
      t = { c, used: performance.now() };
      this.tiles.set(key, t);
      if (this.tiles.size > 24) { const old = [...this.tiles.entries()].sort((a, b) => a[1].used - b[1].used)[0]; this.tiles.delete(old[0]); }
      return t;
    }
    // podklad dráhy – jen v oknech trati (široká trať se posouvá do stran), mimo ně tma
    const th = this.theme;
    const wins = tr.wins || [{ x0: 0, x1: WORLD_W, y0: tr.top, y1: tr.bottom }];
    if (!tr.pieceMode) { ctx.fillStyle = 'rgba(4,6,12,0.92)'; ctx.fillRect(x0, y0, WORLD_W, TILE_H); }
    ctx.save();
    ctx.beginPath();
    for (const wn of wins) if (wn.y1 > y0 - 40 && wn.y0 < y1 + 40 && wn.x1 > x0 && wn.x0 < x1) ctx.rect(wn.x0, wn.y0 - 1, wn.x1 - wn.x0, wn.y1 - wn.y0 + 2);
    ctx.clip();
    if (!tr.pieceMode) pixelBackdrop(ctx, x0, y0, WORLD_W, TILE_H, tr, th, this.sectionHue);
    tr.sections.forEach((s, k) => {
      if (s.y1 < y0 || s.y0 > y1 || true) return;
      const hue = this.sectionHue[k];
      const g = ctx.createLinearGradient(0, s.y0, 0, s.y1);
      g.addColorStop(0, `hsla(${hue},45%,22%,0.55)`); g.addColorStop(1, `hsla(${hue},40%,12%,0.35)`);
      const sx0 = (s.x0 ?? 0) + WALL, sw = (s.x1 ?? WORLD_W) - (s.x0 ?? 0) - 2 * WALL;
      ctx.fillStyle = g; ctx.fillRect(sx0, s.y0, sw, s.y1 - s.y0);
      ctx.fillStyle = `hsla(${hue},70%,70%,0.08)`; ctx.fillRect(sx0, s.y0, sw, 3);
    });
    // jemná šestiúhelníková síť
    ctx.strokeStyle = 'rgba(255,255,255,0.028)'; ctx.lineWidth = 1;
    const hs = 46, hh = hs * Math.sqrt(3) / 2;
    if (false) for (let yy = Math.floor(y0 / hh) * hh; yy < y1 + hh; yy += hh) {
      const odd = Math.round(yy / hh) % 2;
      for (let xx = (odd ? hs * 1.5 : 0) + Math.floor(x0 / (hs * 3)) * hs * 3; xx < x1 + hs; xx += hs * 3) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.lineTo(xx + Math.cos(a) * hs * 0.5, yy + Math.sin(a) * hs * 0.5); }
        ctx.closePath(); ctx.stroke();
      }
    }
    // úzké sekce: mimo dráhu skála
    tr.sections.forEach((s, k) => {
      const n = s.narrow;
      if (!n || s.y1 < y0 || n.y > y1) return;
      const hue = this.sectionHue[k];
      for (const [a, b2] of [[s.x0 ?? 0, n.x0], [n.x1, s.x1 ?? WORLD_W]]) {
        if (b2 - a < 2) continue;
        const g = ctx.createLinearGradient(a < n.x0 ? n.x0 : n.x1, 0, a < n.x0 ? n.x0 - 160 : n.x1 + 160, 0);
        g.addColorStop(0, 'rgba(5,7,13,0.55)'); g.addColorStop(1, 'rgba(5,7,13,0.88)');
        ctx.fillStyle = g; ctx.fillRect(a, n.y, b2 - a, s.y1 - n.y);
      }
      ctx.strokeStyle = `hsla(${hue},80%,65%,0.22)`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(n.x0, n.y); ctx.lineTo(n.x0, s.y1); ctx.moveTo(n.x1, n.y); ctx.lineTo(n.x1, s.y1); ctx.stroke();
    });
    ctx.restore();
    // skleněné trubky (serpentiny)
    for (const tb of tr.tubes) {
      if (Math.max(tb.y1, tb.y2) + 60 < y0 || Math.min(tb.y1, tb.y2) - 60 > y1) continue;
      const h = tb.h;
      ctx.beginPath(); ctx.moveTo(tb.x1, tb.y1 - h); ctx.lineTo(tb.x2, tb.y2 - h); ctx.lineTo(tb.x2, tb.y2 + h); ctx.lineTo(tb.x1, tb.y1 + h); ctx.closePath();
      const my = (tb.y1 + tb.y2) / 2;
      const g = ctx.createLinearGradient(0, my - h, 0, my + h);
      g.addColorStop(0, 'rgba(190,230,255,0.16)'); g.addColorStop(0.45, 'rgba(120,180,255,0.04)'); g.addColorStop(1, 'rgba(150,200,255,0.12)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tb.x1, tb.y1 - h + 7); ctx.lineTo(tb.x2, tb.y2 - h + 7); ctx.stroke();
    }
    for (const bd of tr.bends) {
      if (bd.y + bd.r + 60 < y0 || bd.y - bd.r - 60 > y1) continue;
      ctx.beginPath();
      ctx.arc(bd.x, bd.y, bd.r + bd.h, -Math.PI / 2, Math.PI / 2, bd.s < 0);
      ctx.arc(bd.x, bd.y, bd.r - bd.h, Math.PI / 2, -Math.PI / 2, bd.s > 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(150,205,255,0.10)'; ctx.fill();
    }
    // názvy sekcí
    tr.sections.forEach((s, k) => {
      if (s.y0 + 60 < y0 - 60 || s.y0 > y1 + 60) return;
      ctx.font = '900 64px Segoe UI, sans-serif'; ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillText(s.name.toUpperCase(), (s.ox ?? 0) + WORLD_W - 40, s.y0 + 78);
      ctx.font = 'bold 15px Segoe UI, sans-serif'; ctx.textAlign = 'left';
      const label = `${k + 1}  ${s.name.toUpperCase()}`;
      const w = ctx.measureText(label).width + 22;
      ctx.fillStyle = th ? th.c.accent + '38' : `hsla(${this.sectionHue[k]},60%,55%,0.22)`;
      const lx = (s.x0 ?? 0) + WALL;
      roundRect(ctx, lx + 10, s.y0 + 10, w, 26, 13); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(label, lx + 21, s.y0 + 28);
    });
    // cíl
    const fy = this.race?.qualEndY ?? tr.finishY;
    if (fy > y0 - 80 && fy < y1 + 80) {
      const sq = 20;
      const fx0 = tr.finishX0 ?? 0;
      for (let x = fx0 + WALL, k = 0; x < fx0 + WORLD_W - WALL; x += sq, k++) {
        for (let r = 0; r < 2; r++) { ctx.fillStyle = (k + r) % 2 ? '#f4f4f4' : '#151515'; ctx.fillRect(x, fy - sq + r * sq, sq, sq); }
      }
      const g = ctx.createLinearGradient(0, fy - 90, 0, fy - 20);
      g.addColorStop(0, 'rgba(255,182,39,0)'); g.addColorStop(1, 'rgba(255,182,39,0.25)');
      ctx.fillStyle = g; ctx.fillRect(fx0 + WALL, fy - 90, WORLD_W - 2 * WALL, 70);
      ctx.font = '900 34px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb627';
      if (!tr.pieceMode) ctx.fillText(this.race?.qualEndY ? 'CÍL KVALIFIKACE' : 'CÍL', fx0 + WORLD_W / 2, fy - 36);
    }
    // dráhy oběžnic
    ctx.setLineDash([4, 10]); ctx.lineWidth = 2;
    for (const o of tr.orbits) {
      if (o.y + o.r < y0 - 20 || o.y - o.r > y1 + 20) continue;
      ctx.strokeStyle = th ? th.c.accent + '55' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
    // statická tělesa se stíny
    for (const rl of tr.rails || []) {
      let mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9;
      for (const p of rl.pts) { mnx = Math.min(mnx, p.x); mxx = Math.max(mxx, p.x); mny = Math.min(mny, p.y); mxy = Math.max(mxy, p.y); }
      if (mxy < y0 - 60 || mny > y1 + 60 || mxx < x0 - 60 || mnx > x1 + 60) continue;
      if (rl.pc) drawTerrainRail(ctx, rl); else drawRail(ctx, rl, 'blur', res, this.style, this.theme);
    }
    for (const j of tr.joints || []) if (j.y > y0 - 60 && j.y < y1 + 60 && j.x > x0 - 60 && j.x < x1 + 60) { if (tr.pieceMode) drawBush(ctx, j); else drawJoint(ctx, j); }
    for (const body of this.staticBodies) {
      if (body.hide || body.bounds.max.y < y0 - 40 || body.bounds.min.y > y1 + 40 || body.bounds.max.x < x0 - 40 || body.bounds.min.x > x1 + 40) continue;
      if (isCartoonBody(body)) { drawCartoonBody(ctx, body); continue; }
      const asR = tr.pieceMode ? bodyAsRail(body) : null;
      if (asR) { drawTerrainRail(ctx, asR); continue; }
      drawBody(ctx, body, 'blur', res, this.style, this.theme);
    }
    if (tr.pieceMode) drawSigns(ctx, tr, WORLD_W, WALL);
    // čísla startovních pozic na roštu
    const gr = tr.grid;
    if (gr.cy - 400 < y1 && gr.cy + 400 > y0) {
      ctx.font = 'bold 11px Segoe UI, sans-serif'; ctx.textAlign = 'center';
      gr.slots.forEach((sl, i) => {
        ctx.fillStyle = i === 0 ? '#ffb627' : 'rgba(255,255,255,0.8)';
        ctx.fillText(String(i + 1), sl.x, sl.surf + 13);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(sl.x + 26, sl.surf - 2, 2, 4);
      });
      ctx.font = '900 22px Segoe UI, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.textAlign = 'left';
      ctx.fillText('STARTOVNÍ ROŠT', WALL + 16, gr.lanes[0].yf + 60);
    }
    // popisky cest
    ctx.textAlign = 'center'; ctx.font = 'bold 15px Segoe UI, sans-serif';
    for (const d of tr.decor) {
      if (d.y < y0 - 40 || d.y > y1 + 40) continue;
      const w = ctx.measureText(d.text).width + 20;
      ctx.fillStyle = 'rgba(6,9,16,0.7)'; roundRect(ctx, d.x - w / 2, d.y - 17, w, 24, 12); ctx.fill();
      ctx.strokeStyle = d.color || 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = d.color || 'rgba(255,255,255,0.75)'; ctx.fillText(d.text, d.x, d.y + 1);
    }
    t = { c, used: performance.now() };
    this.tiles.set(key, t);
    if (this.tiles.size > 24) {
      const old = [...this.tiles.entries()].sort((a, b) => a[1].used - b[1].used)[0];
      this.tiles.delete(old[0]);
    }
    return t;
  }

  // ------------------------------------------------------------- kreslení
  draw(realDt) {
    const dpr = window.devicePixelRatio || 1;
    if (Math.abs(this.canvas.clientWidth * dpr - this.canvas.width) > 2 || Math.abs(this.canvas.clientHeight * dpr - this.canvas.height) > 2 ||
        Math.abs(this.mini.clientHeight * dpr - this.mini.height) > 2) this.resize();
    const { ctx, canvas, race } = this;
    const W = canvas.width, H = canvas.height;
    // pozadí plynule mění barvu podle sekce, ve které je kamera
    if (race) {
      const sk = race.track.sections.findIndex((q) => this.cam.y >= q.y0 && this.cam.y < q.y1);
      const want = sk >= 0 ? this.sectionHue[sk] : 225;
      let d = ((want - (this.bgHue ?? want)) % 360 + 540) % 360 - 180;
      this.bgHue = ((this.bgHue ?? want) + d * Math.min(1, realDt * 0.8) + 360) % 360;
    }
    const hue = this.bgHue ?? 225;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (race && this.theme) { g.addColorStop(0, this.theme.bg[0]); g.addColorStop(1, this.theme.bg[1]); }
    else { g.addColorStop(0, `hsl(${hue},42%,11%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360},45%,4%)`); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!race) return;
    this.updateCamera(realDt);
    this.time = race.time;
    if (race.track.freeMode) { this.drawFreeFrame(realDt, W, H); return; }

    const c = this.cam;
    const pm = race.track.pieceMode;
    if (pm) drawSky(ctx, W, H, c.x * c.scale, c.y * c.scale, this.theme, performance.now() / 1000);
    else if (this.theme) this.drawAmbient(W, H, dpr);
    // pomalé „polární záře“ v pozadí
    const tt = performance.now() / 1000;
    for (let k = 0; k < (this.theme || pm ? 0 : 3); k++) {
      const ax = W * (0.5 + 0.38 * Math.sin(tt * 0.07 + k * 2.1)), ay = H * (0.5 + 0.4 * Math.cos(tt * 0.05 + k * 1.3));
      const ar = Math.max(W, H) * 0.55;
      const ag = ctx.createRadialGradient(ax, ay, 0, ax, ay, ar);
      ag.addColorStop(0, `hsla(${(hue + 60 + k * 70) % 360},80%,55%,0.07)`); ag.addColorStop(1, 'hsla(0,0%,0%,0)');
      ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);
    }
    // světélka v pozadí (paralaxa)
    for (const b of this.theme || pm ? [] : this.bokeh) {
      const x = b.x * W, y = ((b.y * 3000 - c.y * b.d * 0.4) % H + H) % H;
      const r = b.r * dpr;
      const bh = (b.hue + hue - 225 + 360) % 360;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
      gg.addColorStop(0, `hsla(${bh},80%,65%,${b.a})`); gg.addColorStop(1, `hsla(${bh},80%,65%,0)`);
      ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    const res = this.tileResFor(c.scale);
    if (res !== this.tileRes) { this.tileRes = res; this.tiles = new Map(); }
    let sx = 0, sy = 0;
    if (this.shake > 0) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - realDt * 40); }

    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(c.scale, c.scale);
    ctx.translate(-c.x, -c.y);
    const viewTop = c.y - H / 2 / c.scale - 50, viewBot = c.y + H / 2 / c.scale + 50;
    const tr = race.track;

    // dlaždice
    const i0 = Math.max(0, Math.floor((viewTop - tr.top) / TILE_H)), i1 = Math.floor((Math.min(viewBot, tr.bottom) - tr.top) / TILE_H);
    const xm = tr.xMin ?? 0, nJ = Math.ceil(((tr.xMax ?? WORLD_W) - xm) / WORLD_W);
    const vl = c.x - W / 2 / c.scale, vr = c.x + W / 2 / c.scale;
    const j0 = Math.max(0, Math.floor((vl - xm) / WORLD_W)), j1 = Math.min(nJ - 1, Math.floor((vr - xm) / WORLD_W));
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const t = this.getTile(i, j);
        ctx.drawImage(t.c, xm + j * WORLD_W, tr.top + i * TILE_H, WORLD_W, TILE_H);
      }
    }

    this.drawFields(viewTop, viewBot);
    if (!pm) this.drawCurrents(viewTop, viewBot);
    this.drawZones(viewTop, viewBot);
    this.drawWater(viewTop, viewBot, false);
    this.drawStart(viewTop, viewBot);
    if (this.theme) this.drawChase(viewTop, viewBot);
    this.drawMagic(viewTop, viewBot, realDt);

    const view = { x0: c.x - W / 2 / c.scale, x1: c.x + W / 2 / c.scale, y0: viewTop, y1: viewBot };
    if (pm) {
      drawWaterLine(ctx, view.x0 - 50, view.x1 + 50, waterLevel(tr), performance.now() / 1000);
      drawMachines(ctx, tr, race.time, 'back', view);
    }
    // pohyblivá tělesa
    const all = this.movingBodies.slice();
    for (const body of all) {
      if (!body.mach || body.removed || body.bounds.max.y < viewTop - 120 || body.bounds.min.y > viewBot + 120) continue;
      this.drawMachinery(body, true);
    }
    this.drawPinball(viewTop, viewBot);
    for (const body of all) {
      if (body.removed || body.bounds.max.y < viewTop || body.bounds.min.y > viewBot) continue;
      if (body.kind === 'roller') continue;
      if (isCartoonBody(body)) { drawCartoonBody(ctx, body); continue; }
      if (body.kind === 'droptarget') { this.drawDropTarget(body); continue; }
      if (body.mach) { drawBody(ctx, body, 'cheap', 1, this.style, this.theme); this.drawMachinery(body, false); continue; }
      if (body.deco) { this.drawDeco(body, true); if (body.deco.type !== 'flipper') drawBody(ctx, body, 'cheap', 1, this.style, this.theme); this.drawDeco(body, false); continue; }
      if (body.kind === 'planet') { this.drawPlanet(body); continue; }
      if (body.kind === 'crystal') { if (!body.broken) this.drawCrystal(body); continue; }
      if (body.clipY) {
        // vyskakovací kámen: vidět je jen část nad kolejnicí
        const q = body.clipY;
        ctx.save(); ctx.beginPath();
        ctx.moveTo(q.x - 60, q.y - q.sl * 60 - 200); ctx.lineTo(q.x + 60, q.y + q.sl * 60 - 200); ctx.lineTo(q.x + 60, q.y + q.sl * 60); ctx.lineTo(q.x - 60, q.y - q.sl * 60); ctx.closePath(); ctx.clip();
        drawBody(ctx, body, 'cheap', 1, this.style, this.theme);
        ctx.restore();
        continue;
      }
      drawBody(ctx, body, 'cheap', 1, this.style, this.theme);
    }
    this.drawRollers(viewTop, viewBot);
    // záblesky odrážečů
    for (const b of this.bumpers) {
      if (!(b.flash > 0) || b.position.y < viewTop || b.position.y > viewBot) continue;
      const r = (b.circleRadius || 30) * (1.1 + (1 - b.flash) * 0.6);
      const gg = ctx.createRadialGradient(b.position.x, b.position.y, 0, b.position.x, b.position.y, r * 1.6);
      gg.addColorStop(0, `rgba(255,120,190,${0.6 * b.flash})`); gg.addColorStop(1, 'rgba(255,120,190,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(b.position.x, b.position.y, r * 1.6, 0, TAU); ctx.fill();
      b.flash = Math.max(0, b.flash - realDt * 4);
    }

    // stopy
    ctx.globalCompositeOperation = 'lighter';
    for (const m of race.marbles) {
      if (m.trail.length < 2) continue;
      ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        ctx.globalAlpha = (i / m.trail.length) * 0.22;
        ctx.lineWidth = (i / m.trail.length) * m.r * 1.3;
        ctx.beginPath(); ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y); ctx.lineTo(m.trail[i].x, m.trail[i].y); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    this.drawPenGlass(viewTop, viewBot, false);
    this.drawPens(viewTop, viewBot);

    // kuličky
    const standings = race.standings();
    // kuličky na zadní straně šroubovice jedou ZA předními závity
    const behind = (m) => m.tunnel && m.tunnel.tn.kind === 'coil' && (m.tunnel.dep ?? 0) < 0;
    for (const m of race.marbles) if (behind(m)) this.drawMarble(m, standings.indexOf(m) + 1);
    this.drawCoilFront(viewTop, viewBot);
    for (const m of race.marbles) if (!behind(m)) this.drawMarble(m, standings.indexOf(m) + 1);
    this.drawTunnels(viewTop, viewBot, true, realDt);
    if (pm) drawMachines(ctx, tr, race.time, 'front', view);
    this.drawPenGlass(viewTop, viewBot, true);
    this.drawWater(viewTop, viewBot, true);

    // částice
    this.handleEvents();
    this.drawParticles(realDt);

    ctx.restore();

    // vinětace
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    this.drawMinimap();
  }

  // vítr a magnety
  // proudy na kolejnicích: pixelová tekoucí voda / pás s šipkami ve směru jízdy
  drawCurrents(viewTop, viewBot) {
    const cs = this.race.track.currents;
    if (!cs?.length) return;
    const ctx = this.ctx, t = this.race.time, col = this.theme?.c.accent || '#9fe8ff';
    for (const c of cs) {
      if (Math.max(c.y0, c.y1) < viewTop - 40 || Math.min(c.y0, c.y1) > viewBot + 40) continue;
      const sl = (c.y1 - c.y0) / (c.x1 - c.x0), yAt = (x) => c.y0 + (x - c.x0) * sl;
      ctx.save();
      ctx.globalAlpha = 0.55; ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(c.x0, yAt(c.x0)); ctx.lineTo(c.x1, yAt(c.x1)); ctx.lineTo(c.x1, yAt(c.x1) - 7); ctx.lineTo(c.x0, yAt(c.x0) - 7); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff';
      const ph = ((t * 140) % 40 + 40) % 40;
      for (let x = c.x0 + (c.d > 0 ? ph : 40 - ph); x < c.x1 - 6; x += 40) {
        const y = yAt(x) - 5;
        for (let k = 0; k < 3; k++) ctx.fillRect(x + c.d * k * 3 - 1.5, y - 3 + k * 1.5 - (k === 2 ? 3 : 0) + (k === 1 ? 0 : 0), 3, 3);
      }
      ctx.restore();
    }
  }

  drawFields(viewTop, viewBot) {
    const ctx = this.ctx, tr = this.race.track, t = this.race.time;
    for (const wd of tr.winds) {
      if (wd.y1 < viewTop || wd.y0 > viewBot) continue;
      const on = wd.active;
      ctx.fillStyle = on ? 'rgba(140,220,255,0.07)' : 'rgba(140,220,255,0.025)';
      ctx.fillRect(WALL, wd.y0, WORLD_W - 2 * WALL, wd.y1 - wd.y0);
      // ventilátor u stěny
      const fx = wd.dir > 0 ? WALL + 8 : WORLD_W - WALL - 8, fy = (wd.y0 + wd.y1) / 2;
      ctx.fillStyle = '#26324f'; ctx.beginPath(); ctx.arc(fx, fy, 46, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8fb8ff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(on ? t * 18 : t * 1.5);
      ctx.fillStyle = on ? '#cfe9ff' : '#6b7fa8';
      for (let k = 0; k < 4; k++) { ctx.rotate(TAU / 4); ctx.beginPath(); ctx.ellipse(20, 0, 20, 8, 0.4, 0, TAU); ctx.fill(); }
      ctx.restore();
      if (on) {
        ctx.strokeStyle = 'rgba(200,240,255,0.35)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        const span = WORLD_W - 2 * WALL;
        for (let k = 0; k < 16; k++) {
          const base = ((k * 211.7 + t * 520 * wd.dir * wd.str) % span + span) % span;
          const x = WALL + base, y = wd.y0 + 12 + ((k * 53) % (wd.y1 - wd.y0 - 24));
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wd.dir * 46, y); ctx.stroke();
        }
      }
    }
    for (const mg of tr.magnets) {
      if (mg.y + mg.R < viewTop || mg.y - mg.R > viewBot) continue;
      if (mg.active) {
        const ph = (t * 1.6) % 1;
        for (let k = 0; k < 3; k++) {
          const rr = mg.R * (1 - ((ph + k / 3) % 1));
          ctx.strokeStyle = `rgba(120,190,255,${0.35 * (1 - rr / mg.R) + 0.05})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(mg.x, mg.y, rr, 0, TAU); ctx.stroke();
        }
        const gg = ctx.createRadialGradient(mg.x, mg.y, 10, mg.x, mg.y, 90);
        gg.addColorStop(0, 'rgba(120,190,255,0.5)'); gg.addColorStop(1, 'rgba(120,190,255,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(mg.x, mg.y, 90, 0, TAU); ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(120,190,255,0.08)'; ctx.lineWidth = 2; ctx.setLineDash([6, 10]);
        ctx.beginPath(); ctx.arc(mg.x, mg.y, mg.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }

  // tajné chodby, pasti, zrychlovače
  drawZones(viewTop, viewBot) {
    const ctx = this.ctx, t = this.race.time;
    for (const z of this.race.track.zones) {
      if (z.y < viewTop - 50 || z.y > viewBot + 50) continue;
      if (z.revealed && z.tunnel) { if (z.flash) z.flash = Math.max(0, z.flash - 0.02); continue; } // kreslí drawTunnels
      ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(Math.atan2(z.dy, z.dx));
      const fl = z.flash || 0;
      if (z.kind === 'boost') {
        // pinballové šipky: podložka + 3 svítící chevrony
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; roundRect(ctx, -34, -9, 72, 14, 7); ctx.fill();
        ctx.fillStyle = '#141826'; roundRect(ctx, -36, -11, 72, 13, 6); ctx.fill();
        for (let k = 0; k < 3; k++) {
          const a = 0.25 + 0.75 * Math.pow((Math.sin(t * 9 - k * 1.3) + 1) / 2, 2);
          const x = -24 + k * 17;
          ctx.globalAlpha = Math.min(1, a + fl);
          const g = ctx.createLinearGradient(x, -9, x + 12, 0);
          g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#2ee8ff');
          ctx.fillStyle = g; ctx.shadowColor = '#2ee8ff'; ctx.shadowBlur = 10 * a;
          ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x + 10, -3); ctx.lineTo(x, 3); ctx.lineTo(x + 5, 3); ctx.lineTo(x + 15, -3); ctx.lineTo(x + 5, -9); ctx.closePath(); ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
      } else if (!z.revealed) {
        // kovový poklop s otazníkem – nikdo neví, jestli je to chodba, past, nebo pružina
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; roundRect(ctx, -22, -5, 50, 12, 5); ctx.fill();
        ctx.fillStyle = '#1a1d27'; roundRect(ctx, -25, -6, 50, 11, 5); ctx.fill();
        const pg = ctx.createLinearGradient(0, -10, 0, 2);
        pg.addColorStop(0, '#c9cfdd'); pg.addColorStop(0.5, '#6b7287'); pg.addColorStop(1, '#2b2f3d');
        ctx.fillStyle = pg; roundRect(ctx, -25, -10, 50, 10, 5); ctx.fill();
        ctx.fillStyle = '#e8ecf5'; for (const xx of [-20, 20]) { ctx.beginPath(); ctx.arc(xx, -5, 1.6, 0, TAU); ctx.fill(); }
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + z.x);
        ctx.shadowColor = '#ffd666'; ctx.shadowBlur = 6 + 8 * pulse;
        ctx.fillStyle = `rgba(255,214,102,${0.65 + 0.35 * pulse})`; ctx.font = '900 11px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('?', 0, -1);
        ctx.shadowBlur = 0;
      } else {
        // odhalená past: červená klec na rampě
        ctx.rotate(-Math.atan2(z.dy, z.dx));
        const busy = this.race.marbles.some((m) => m.trapped && m.trapped.zone === z);
        if (!busy) this.drawCage(ctx, 0, -24, 26, 0.75 + 0.25 * Math.sin(t * 4), fl);
      }
      ctx.restore();
      if (z.flash) z.flash = Math.max(0, z.flash - 0.02);
    }
  }

  // 3D klec (past) – kolem bodu (x, y), poloměr r
  drawCage(ctx, x, y, r, glow = 1, flash = 0) {
    const t = this.race ? this.race.time : 0;
    ctx.save(); ctx.translate(x, y);
    const red = '#ff3b4f';
    // základna
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRect(ctx, -r - 4, r - 2, (r + 6) * 2, 10, 4); ctx.fill();
    const bg = ctx.createLinearGradient(0, r - 6, 0, r + 6);
    bg.addColorStop(0, '#ff9aa4'); bg.addColorStop(0.5, '#a3122a'); bg.addColorStop(1, '#3a0610');
    ctx.fillStyle = bg; roundRect(ctx, -r - 6, r - 5, (r + 6) * 2, 10, 4); ctx.fill();
    // tyče (zadní tmavší, přední světlejší → hloubka)
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI + (pass ? 0 : Math.PI / 12);
        const bx = Math.cos(a) * r;
        ctx.strokeStyle = pass ? '#e8ecf5' : '#5a6075'; ctx.lineWidth = pass ? 2.6 : 2;
        ctx.globalAlpha = pass ? 0.95 : 0.7;
        ctx.beginPath(); ctx.moveTo(bx, r - 4); ctx.lineTo(bx, -r * 0.2); ctx.quadraticCurveTo(bx * 0.7, -r * 1.05, 0, -r * 1.1); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // kroužek nahoře a výstražné světlo
    ctx.fillStyle = '#c9cfdd'; ctx.beginPath(); ctx.arc(0, -r * 1.12, 4, 0, TAU); ctx.fill();
    const on = Math.sin(t * 10) > 0;
    const lg = ctx.createRadialGradient(0, -r * 1.12 - 8, 1, 0, -r * 1.12 - 8, 16);
    lg.addColorStop(0, on ? '#ffffff' : '#ff8a95'); lg.addColorStop(0.4, red); lg.addColorStop(1, 'rgba(255,40,60,0)');
    ctx.globalAlpha = (on ? 1 : 0.4) * glow + flash;
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, -r * 1.12 - 8, 16, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // vodní nádrže: front = hladina a jemný závoj přes kuličky
  waterPath(wa, t) {
    const ctx = this.ctx;
    const wave = (x) => Math.sin(x * 0.03 + t * 2.2) * 4 + Math.sin(x * 0.011 - t * 1.4) * 3;
    ctx.beginPath();
    ctx.moveTo(wa.x0, wa.y0 + wave(wa.x0));
    for (let x = wa.x0 + 16; x < wa.x1; x += 16) ctx.lineTo(x, wa.y0 + wave(x));
    ctx.lineTo(wa.x1, wa.y0 + wave(wa.x1));
    ctx.lineTo(wa.x1, wa.yb);
    ctx.lineTo(wa.cx + wa.hole / 2, wa.y1);
    ctx.lineTo(wa.cx - wa.hole / 2, wa.y1);
    ctx.lineTo(wa.x0, wa.yb);
    ctx.closePath();
    return wave;
  }

  drawWater(viewTop, viewBot, front) {
    const ctx = this.ctx, t = performance.now() / 1000;
    for (const wa of this.race.track.waters) {
      if (wa.y1 < viewTop || wa.y0 > viewBot) continue;
      const wave = this.waterPath(wa, t);
      if (front) {
        const wc = this.theme?.water;
        ctx.fillStyle = wc ? wc.top.replace(/[\d.]+\)$/, '0.10)') : 'rgba(80,170,255,0.10)'; ctx.fill();
        ctx.strokeStyle = wc ? wc.line : 'rgba(210,240,255,0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(wa.x0, wa.y0 + wave(wa.x0));
        for (let x = wa.x0 + 16; x < wa.x1; x += 16) ctx.lineTo(x, wa.y0 + wave(x));
        ctx.stroke();
        continue;
      }
      const g = ctx.createLinearGradient(0, wa.y0, 0, wa.y1);
      const wc = this.theme?.water;
      g.addColorStop(0, wc ? wc.top : 'rgba(60,170,255,0.34)'); g.addColorStop(1, wc ? wc.bottom : 'rgba(8,40,120,0.55)');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      // světelné vlnky (kaustika)
      ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let k = 0; k < 9; k++) {
        const yy = wa.y0 + 40 + k * ((wa.y1 - wa.y0) / 9);
        ctx.strokeStyle = `rgba(170,230,255,${0.05 + 0.03 * Math.sin(t * 1.3 + k)})`;
        ctx.beginPath();
        for (let x = wa.x0; x <= wa.x1; x += 24) ctx.lineTo(x, yy + Math.sin(x * 0.02 + t * 1.6 + k * 1.7) * 12);
        ctx.stroke();
      }
      // bublinky
      const w = wa.x1 - wa.x0, hgt = wa.yb - wa.y0 - 10;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 28; k++) {
        const sp = 28 + ((k * 53) % 45);
        const by = wa.yb - ((t * sp + k * 97) % hgt);
        const bx = wa.x0 + 12 + ((k * 137.5) % (w - 24)) + Math.sin(t * 2 + k) * 6;
        ctx.strokeStyle = `rgba(220,245,255,${0.25 + 0.2 * ((k * 7) % 3) / 2})`;
        ctx.beginPath(); ctx.arc(bx, by, 2 + (k % 4), 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // startovní rošt: světla a kolíky
  drawStart(viewTop, viewBot) {
    const ctx = this.ctx, race = this.race, gr = race.track.grid;
    if (gr.lightsY > viewBot || gr.lanes[0].yf + 60 < viewTop) return;
    // kolíky před drženými kuličkami
    for (const m of race.marbles) {
      if (!m.held || m.pit) continue;
      const ln = gr.lanes[m.lane];
      const px = m.holdPos.x + m.r + 6, py = ln.yf - (ln.xf - px) * ln.slope - 9;
      ctx.fillStyle = '#ffb627'; roundRect(ctx, px - 3, py - 22, 6, 22, 3); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.fillRect(px - 1.5, py - 20, 1.5, 16);
    }
    // box: garáž nad začátkem plošiny
    if (gr.pit && !race.qual) this.drawGarage(gr, race);
    // světelná rampa
    const n = race.lights.n, on = race.lightsOn(), t = race.time;
    const cx = WORLD_W / 2, y = gr.lightsY, gap = 74;
    const x0 = cx - ((n - 1) * gap) / 2;
    ctx.fillStyle = '#14161c'; roundRect(ctx, x0 - 52, y - 40, (n - 1) * gap + 104, 80, 18); ctx.fill();
    ctx.strokeStyle = '#3b404d'; ctx.lineWidth = 3; ctx.stroke();
    const go = t >= 0 && t < 1.4;
    for (let k = 0; k < n; k++) {
      const x = x0 + k * gap;
      const lit = k < on;
      ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.arc(x, y, 25, 0, TAU); ctx.fill();
      if (lit || go) {
        const col = go ? '80,255,140' : '255,40,40';
        const gg = ctx.createRadialGradient(x, y, 2, x, y, 60);
        gg.addColorStop(0, `rgba(${col},0.95)`); gg.addColorStop(0.35, `rgba(${col},0.55)`); gg.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 60, 0, TAU); ctx.fill();
        ctx.fillStyle = go ? '#c8ffd9' : '#ffd0d0'; ctx.beginPath(); ctx.arc(x - 6, y - 7, 6, 0, TAU); ctx.fill();
      } else { ctx.fillStyle = '#2a1012'; ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill(); }
    }
  }

  // ------------------------------------------------------------- prostředí: motiv v dlaždicích
  tileMotif(ctx, th, y0, y1, x0 = 0) {
    let h = (Math.floor(y0) * 2654435761 + Math.floor(x0) * 97) >>> 0;
    const rnd = () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
    const n = 26;
    for (let i = 0; i < n; i++) {
      const x = x0 + WALL + rnd() * (WORLD_W - 2 * WALL), y = y0 + rnd() * (y1 - y0), s = rnd();
      switch (th.ambient) {
        case 'space': ctx.fillStyle = `rgba(255,255,255,${0.15 + s * 0.35})`; ctx.beginPath(); ctx.arc(x, y, 0.8 + s * 1.6, 0, TAU); ctx.fill(); break;
        case 'forest': ctx.fillStyle = `rgba(150,230,110,${0.04 + s * 0.05})`; ctx.beginPath(); ctx.ellipse(x, y, 10 + s * 10, 4 + s * 4, s * 6, 0, TAU); ctx.fill(); break;
        case 'ocean': ctx.strokeStyle = `rgba(150,240,255,${0.05 + s * 0.05})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x - 10, y - 6, x, y); ctx.quadraticCurveTo(x + 10, y + 6, x + 20, y); ctx.stroke(); break;
        case 'volcano': ctx.strokeStyle = `rgba(255,110,30,${0.06 + s * 0.08})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14 - s * 28, y + 12); ctx.lineTo(x + 6, y + 26); ctx.stroke(); break;
        case 'ice': ctx.strokeStyle = `rgba(220,245,255,${0.05 + s * 0.06})`; ctx.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8); ctx.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); ctx.stroke(); } break;
      }
    }
  }

  // ------------------------------------------------------------- prostředí: animované pozadí (v souřadnicích obrazovky)
  drawAmbient(W, H, dpr) {
    const ctx = this.ctx, th = this.theme, t = performance.now() / 1000, cy = this.cam.y;
    const wrapY = (base, d) => ((base * H * 3 - cy * d * 0.35) % H + H) % H;
    ctx.save();
    const amb = { jungle: 'forest', water: 'ocean' }[th.ambient] || th.ambient;
    switch (amb) {
      case 'rome': case 'egypt': case 'desert': {
        // teplé sluneční paprsky a zvířený prach / písek
        const col = th.ambient === 'rome' ? '255,235,190' : th.ambient === 'egypt' ? '255,225,150' : '255,200,130';
        for (let k = 0; k < 4; k++) {
          const x = W * (0.1 + k * 0.27) + Math.sin(t * 0.07 + k) * 30;
          const g = ctx.createLinearGradient(x, 0, x + W * 0.2, H);
          g.addColorStop(0, `rgba(${col},0.10)`); g.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30 * dpr, 0); ctx.lineTo(x + 50 * dpr, 0); ctx.lineTo(x + W * 0.25, H); ctx.lineTo(x + W * 0.08, H); ctx.closePath(); ctx.fill();
        }
        this.edgeSilhouettes(W, H, dpr, th.ambient === 'rome' ? '#1c130b' : '#241506', 'rock');
        const wind = th.ambient === 'desert' ? 90 : 25;
        for (const a of this.amb.slice(0, 90)) {
          const x = (((a.x * W + t * (wind + a.k * wind) * dpr) % W) + W) % W, y = wrapY(a.y, a.d) + Math.sin(t * 1.3 + a.p) * 8 * dpr;
          ctx.fillStyle = `rgba(${col},${0.15 + a.s * 0.35})`;
          ctx.fillRect(x, y, (1 + a.s * 2) * dpr, (1 + a.s * 2) * dpr);
        }
        break;
      }
      case 'mine': {
        const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        this.edgeSilhouettes(W, H, dpr, '#0c0906', 'rock');
        ctx.globalCompositeOperation = 'lighter';
        for (const a of this.amb.slice(0, 14)) {
          const x = a.x * W, y = wrapY(a.y, a.d * 0.6), fl = 0.6 + 0.4 * Math.sin(t * 7 + a.p);
          const r = (18 + a.s * 26) * dpr;
          const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
          gg.addColorStop(0, `rgba(255,200,90,${0.22 * fl})`); gg.addColorStop(1, 'rgba(255,200,90,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        for (const a of this.amb.slice(14, 90)) {
          const x = a.x * W + Math.sin(t + a.p) * 4 * dpr, y = ((a.y * H + t * (15 + a.k * 30) * dpr - cy * a.d * 0.35) % H + H) % H;
          ctx.fillStyle = `rgba(200,190,170,${0.2 + a.s * 0.3})`; ctx.fillRect(x, y, 1.5 * dpr, 1.5 * dpr);
        }
        break;
      }
      case 'japan': {
        this.edgeSilhouettes(W, H, dpr, '#1a0610', 'tree');
        for (const a of this.amb.slice(0, 80)) {
          const x = (((a.x * W + Math.sin(t * 0.6 + a.p) * 40 * dpr + t * 18 * dpr) % W) + W) % W, y = ((a.y * H + t * (20 + a.k * 30) * dpr - cy * a.d * 0.35) % H + H) % H;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + a.k) + a.p);
          ctx.fillStyle = `rgba(255,${170 + a.s * 50 | 0},${200 + a.s * 30 | 0},${0.45 + a.s * 0.4})`;
          ctx.beginPath(); ctx.ellipse(0, 0, (3 + a.s * 3) * dpr, (1.6 + a.s * 1.5) * dpr, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'castle': {
        this.edgeSilhouettes(W, H, dpr, '#07080c', 'rock');
        ctx.globalCompositeOperation = 'lighter';
        for (const a of this.amb.slice(0, 70)) {
          const x = a.x * W + Math.sin(t * 1.2 + a.p) * 10 * dpr, y = ((a.y * H - t * (25 + a.k * 50) * dpr - cy * a.d * 0.35) % H + H) % H;
          const fl = 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + a.p));
          ctx.fillStyle = `rgba(255,${130 + a.s * 80 | 0},50,${fl * 0.6})`;
          ctx.fillRect(x, y, (1.5 + a.s * 2) * dpr, (1.5 + a.s * 2) * dpr);
        }
        break;
      }
      case 'space': {
        for (let k = 0; k < 3; k++) {
          const x = W * (0.2 + 0.3 * k + 0.05 * Math.sin(t * 0.03 + k)), y = wrapY(0.13 + k * 0.29, 0.08);
          const r = Math.max(W, H) * 0.35;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `hsla(${[285, 200, 330][k]},90%,60%,0.13)`); g.addColorStop(1, 'hsla(0,0%,0%,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        for (const a of this.amb) {
          const x = a.x * W, y = wrapY(a.y, a.d);
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + a.k * 2) + a.p));
          ctx.fillStyle = `rgba(255,255,255,${tw * (0.35 + a.s * 0.6)})`;
          ctx.fillRect(x, y, (1 + a.s * 1.8) * dpr, (1 + a.s * 1.8) * dpr);
        }
        // vzdálené planety
        for (let k = 0; k < 2; k++) {
          const x = W * (k ? 0.88 : 0.1), y = wrapY(0.2 + k * 0.45, 0.05), r = (k ? 70 : 45) * dpr;
          const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
          g.addColorStop(0, k ? '#ffd6a0' : '#a0e4ff'); g.addColorStop(1, k ? '#5a2a10' : '#10305a');
          ctx.globalAlpha = 0.55; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          if (k) { ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.35, -0.3, 0, TAU); ctx.stroke(); }
          ctx.globalAlpha = 1;
        }
        // padající hvězda
        const ph = t % 7;
        if (ph < 0.8) {
          const sx = W * ((Math.floor(t / 7) * 0.37) % 1), sy = H * 0.15 + ph * H * 0.4;
          const g = ctx.createLinearGradient(sx, sy, sx - 160 * dpr, sy - 80 * dpr);
          g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(sx + ph * 300 * dpr, sy); ctx.lineTo(sx + ph * 300 * dpr - 160 * dpr, sy - 80 * dpr); ctx.stroke();
        }
        break;
      }
      case 'forest': {
        for (let k = 0; k < 4; k++) {
          const x = W * (0.15 + k * 0.25) + Math.sin(t * 0.1 + k) * 30;
          const g = ctx.createLinearGradient(x, 0, x + W * 0.15, H);
          g.addColorStop(0, 'rgba(255,250,190,0.09)'); g.addColorStop(1, 'rgba(255,250,190,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30 * dpr, 0); ctx.lineTo(x + 40 * dpr, 0); ctx.lineTo(x + W * 0.2, H); ctx.lineTo(x + W * 0.05, H); ctx.closePath(); ctx.fill();
        }
        this.edgeSilhouettes(W, H, dpr, '#03120a', 'tree');
        ctx.globalCompositeOperation = 'lighter';
        for (const a of this.amb.slice(0, 70)) {
          const x = a.x * W + Math.sin(t * (0.3 + a.k * 0.4) + a.p) * 40 * dpr, y = wrapY(a.y, a.d) + Math.cos(t * 0.5 + a.p) * 20 * dpr;
          const glow = 0.3 + 0.7 * Math.max(0, Math.sin(t * (1 + a.k) + a.p));
          const r = (3 + a.s * 5) * dpr;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
          g.addColorStop(0, `rgba(230,255,120,${0.8 * glow})`); g.addColorStop(1, 'rgba(230,255,120,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, TAU); ctx.fill();
        }
        break;
      }
      case 'ocean': {
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 6; k++) {
          const x = W * (k / 5) + Math.sin(t * 0.2 + k) * 60 * dpr;
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, 'rgba(140,230,255,0.10)'); g.addColorStop(1, 'rgba(140,230,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 20 * dpr, 0); ctx.lineTo(x + 30 * dpr, 0); ctx.lineTo(x + 140 * dpr, H); ctx.lineTo(x + 40 * dpr, H); ctx.closePath(); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        this.edgeSilhouettes(W, H, dpr, '#02182b', 'weed');
        ctx.strokeStyle = 'rgba(210,245,255,0.35)'; ctx.lineWidth = 1.2 * dpr;
        for (const a of this.amb.slice(0, 60)) {
          const x = a.x * W + Math.sin(t * 2 + a.p) * 5 * dpr, y = ((a.y * H - t * (20 + a.k * 50) * dpr - cy * a.d * 0.35) % H + H) % H;
          ctx.beginPath(); ctx.arc(x, y, (1.5 + a.s * 4) * dpr, 0, TAU); ctx.stroke();
        }
        // ryby
        ctx.fillStyle = 'rgba(0,20,40,0.55)';
        for (const a of this.amb.slice(60, 70)) {
          const dir = a.k > 0.5 ? 1 : -1;
          const x = (((a.x * W + dir * t * (30 + a.s * 40) * dpr) % (W + 200)) + W + 200) % (W + 200) - 100, y = wrapY(a.y, a.d * 0.5);
          const sz = (8 + a.s * 12) * dpr;
          ctx.beginPath(); ctx.ellipse(x, y, sz, sz * 0.45, 0, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x - dir * sz, y); ctx.lineTo(x - dir * sz * 1.7, y - sz * 0.5); ctx.lineTo(x - dir * sz * 1.7, y + sz * 0.5); ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'volcano': {
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.3);
        const g = ctx.createLinearGradient(0, H * 0.5, 0, H);
        g.addColorStop(0, 'rgba(255,60,0,0)'); g.addColorStop(1, `rgba(255,80,0,${0.18 + 0.1 * pulse})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        this.edgeSilhouettes(W, H, dpr, '#120302', 'rock');
        ctx.globalCompositeOperation = 'lighter';
        for (const a of this.amb.slice(0, 90)) {
          const x = a.x * W + Math.sin(t * 1.5 + a.p) * 12 * dpr, y = ((a.y * H - t * (40 + a.k * 90) * dpr - cy * a.d * 0.35) % H + H) % H;
          const fl = 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + a.p));
          ctx.fillStyle = `rgba(255,${120 + a.s * 100 | 0},40,${fl * 0.8})`;
          ctx.fillRect(x, y, (1.5 + a.s * 2.5) * dpr, (1.5 + a.s * 2.5) * dpr);
        }
        break;
      }
      case 'ice': {
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = `hsla(${[150, 190, 280][k]},90%,60%,0.10)`; ctx.lineWidth = (60 + k * 20) * dpr;
          ctx.beginPath();
          for (let x = -50; x <= W + 50; x += 40 * dpr) ctx.lineTo(x, H * (0.18 + k * 0.12) + Math.sin(x * 0.004 / dpr + t * 0.4 + k * 2) * 50 * dpr);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        this.edgeSilhouettes(W, H, dpr, '#0a1a33', 'ice');
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (const a of this.amb.slice(0, 120)) {
          const x = (a.x * W + Math.sin(t * 0.8 + a.p) * 25 * dpr) % W, y = ((a.y * H + t * (25 + a.k * 45) * dpr - cy * a.d * 0.35) % H + H) % H;
          ctx.beginPath(); ctx.arc(x, y, (0.8 + a.s * 2.2) * dpr, 0, TAU); ctx.fill();
        }
        break;
      }
    }
    ctx.restore();
  }

  // siluety po stranách mimo trať (stromy, řasy, skály, ledové špičáky)
  edgeSilhouettes(W, H, dpr, color, kind) {
    const ctx = this.ctx, t = performance.now() / 1000;
    const wn = this.race?.winAt ? this.race.winAt(this.cam.y) : { x0: 0, x1: WORLD_W };
    const [lx] = this.worldToScreen(wn.x0, 0), [rx] = this.worldToScreen(wn.x1, 0);
    ctx.fillStyle = color;
    for (const [x0, x1, side] of [[0, lx, -1], [rx, W, 1]]) {
      const w = x1 - x0;
      if (w < 30) continue;
      for (let k = 0; k < 3; k++) {
        const bx = side < 0 ? x1 - w * (0.25 + k * 0.3) : x0 + w * (0.25 + k * 0.3);
        const bw = Math.min(w * 0.22, 60 * dpr);
        if (kind === 'tree') {
          ctx.fillRect(bx - bw * 0.25, 0, bw * 0.5, H);
          for (let q = 0; q < 4; q++) { const yy = ((q * 0.27 + k * 0.13) * H - this.cam.y * 0.15 * this.cam.scale) % H; ctx.beginPath(); ctx.ellipse(bx, (yy + H) % H, bw * 1.3, bw * 0.8, 0, 0, TAU); ctx.fill(); }
        } else if (kind === 'weed') {
          ctx.beginPath(); ctx.moveTo(bx - bw * 0.3, H);
          for (let y = H; y > H * 0.25; y -= 20 * dpr) ctx.lineTo(bx + Math.sin(y * 0.01 + t * 1.2 + k) * bw * 0.6, y);
          for (let y = H * 0.25; y < H; y += 20 * dpr) ctx.lineTo(bx + bw * 0.3 + Math.sin(y * 0.01 + t * 1.2 + k) * bw * 0.6, y);
          ctx.closePath(); ctx.fill();
        } else if (kind === 'rock' || kind === 'ice') {
          ctx.beginPath(); ctx.moveTo(bx - bw, H);
          ctx.lineTo(bx - bw * 0.3, H * (0.35 + k * 0.12)); ctx.lineTo(bx + bw * 0.2, H * (0.45 + k * 0.1)); ctx.lineTo(bx + bw, H);
          ctx.closePath(); ctx.fill();
          if (kind === 'rock') { ctx.strokeStyle = 'rgba(255,90,20,0.35)'; ctx.lineWidth = 2 * dpr; ctx.stroke(); }
        }
      }
    }
  }

  // ------------------------------------------------------------- běžící světla po drahách (pinball)
  drawChase(viewTop, viewBot) {
    const ctx = this.ctx, t = performance.now() / 1000, col = this.theme.c.chase;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
    let gi = 0;
    for (const b of this.chase) {
      gi++;
      if (b.bounds.max.y < viewTop || b.bounds.min.y > viewBot) continue;
      const a = b.angle, ca = Math.cos(a), sa = Math.sin(a);
      let nx = -sa, ny = ca; if (ny > 0) { nx = -nx; ny = -ny; }
      const n = Math.floor(b.len / 32);
      for (let i = 0; i <= n; i++) {
        const d = -b.len / 2 + (i / n) * b.len;
        const ph = t * 5 - i * 0.7 + gi;
        const br = Math.pow((Math.sin(ph) + 1) / 2, 3);
        ctx.globalAlpha = 0.15 + 0.75 * br;
        const x = b.position.x + ca * d + nx * (b.th - 4), y = b.position.y + sa * d + ny * (b.th - 4);
        ctx.beginPath(); ctx.arc(x, y, 2.4 + br * 1.6, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------- kouzelné prvky
  drawMagic(viewTop, viewBot, realDt) {
    const ctx = this.ctx, race = this.race, tr = race.track, t = race.time, th = this.theme;
    const acc = th?.c.accent || '#b9a4ff', hot = th?.c.bumper || '#ff3fb4';
    // černé díry
    for (const wl of tr.wells) {
      if (wl.y + wl.R < viewTop || wl.y - wl.R > viewBot) continue;
      ctx.save(); ctx.translate(wl.x, wl.y);
      const halo = ctx.createRadialGradient(0, 0, wl.core, 0, 0, wl.R);
      halo.addColorStop(0, acc + '55'); halo.addColorStop(1, acc + '00');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, wl.R, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 4; arm++) {
        for (let sg = 0; sg < 14; sg++) {
          const s0 = sg / 14, s1 = (sg + 1) / 14;
          const pt = (s) => { const rr = wl.core + s * wl.R * 0.92, an = arm * Math.PI / 2 + wl.dir * (t * 1.4 + s * 4.2); return [Math.cos(an) * rr, Math.sin(an) * rr * 0.85]; };
          const [x0, y0] = pt(s0), [x1, y1] = pt(s1);
          ctx.strokeStyle = arm % 2 ? acc : hot; ctx.globalAlpha = 0.55 * (1 - s0); ctx.lineWidth = 7 * (1 - s0) + 1;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      const fl = wl.flash || 0;
      ctx.shadowColor = acc; ctx.shadowBlur = 25 + fl * 30;
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, wl.core + 6, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = acc; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 40 * wl.dir;
      ctx.beginPath(); ctx.arc(0, 0, wl.core + 12, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      wl.flash = Math.max(0, fl - realDt * 2);
    }
    // boční tunely (zadní vrstva: trubka, vstupy)
    this.drawTunnels(viewTop, viewBot, false, realDt);
    // gejzíry
    const jet = { space: ['255,220,120', '255,90,200'], forest: ['255,240,140', '190,255,120'], ocean: ['220,250,255', '120,220,255'], volcano: ['255,230,120', '255,70,10'], ice: ['255,255,255', '160,230,255'] }[th?.ambient] || ['255,240,180', '255,120,40'];
    for (const g of tr.geysers) {
      if (g.y < viewTop - g.h || g.y - g.h > viewBot) continue;
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a);
      ctx.fillStyle = '#0a0a0e'; ctx.beginPath(); ctx.ellipse(0, -2, g.w / 2 - 6, 7, 0, 0, TAU); ctx.fill();
      const warmth = g.active ? 1 : g.warn ? 0.5 + 0.5 * Math.sin(t * 30) : 0.2;
      ctx.strokeStyle = `rgba(${jet[1]},${warmth})`; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      if (g.warn && Math.random() < 0.3) this.particles.push({ k: 'dot', x: g.x + (Math.random() - 0.5) * 30, y: g.y - 6, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 60, life: 0.4, s: 3, color: `rgb(${jet[0]})`, nog: true });
      if (g.active) {
        const gg = ctx.createLinearGradient(0, g.y, 0, g.y - g.h);
        gg.addColorStop(0, `rgba(${jet[0]},0.85)`); gg.addColorStop(0.5, `rgba(${jet[1]},0.45)`); gg.addColorStop(1, `rgba(${jet[1]},0)`);
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.moveTo(g.x - g.w * 0.3, g.y);
        for (let y = 0; y <= g.h; y += 20) ctx.lineTo(g.x - g.w * (0.3 + y / g.h * 0.25) + Math.sin(t * 20 + y * 0.1) * 5, g.y - y);
        for (let y = g.h; y >= 0; y -= 20) ctx.lineTo(g.x + g.w * (0.3 + y / g.h * 0.25) + Math.sin(t * 22 + y * 0.1) * 5, g.y - y);
        ctx.closePath(); ctx.fill();
        for (let i = 0; i < 3; i++) this.particles.push({ k: th?.ambient === 'ocean' ? 'bubble' : 'dot', x: g.x + (Math.random() - 0.5) * g.w * 0.5, y: g.y - 10, vx: (Math.random() - 0.5) * 80, vy: -300 - Math.random() * 250, life: 0.7, s: 2 + Math.random() * 3, color: `rgb(${jet[Math.random() < 0.5 ? 0 : 1]})`, nog: th?.ambient === 'ocean' });
      }
    }
  }

  // ------------------------------------------------------------- boční tunely
  tunnelColor(tn) {
    if (!tn) return '#7dffc4';
    if (tn.kind === 'secret') return this.theme?.c.rampGlow || '#5dffb0';
    if (tn.kind === 'well') return this.theme?.c.accent || '#b9a4ff';
    if (tn.kind === 'launch') return this.theme?.c.bumper || '#ff3fb4';
    if (tn.kind === 'coil') return this.theme?.c.rampGlow || '#5fffa0';
    if (tn.kind === 'wire') return this.theme?.c.chase || '#9fe3ff';
    return `hsl(${tn.hue},95%,62%)`;
  }

  tunnelList() {
    const tr = this.race.track;
    if (!this._tunnels || this._tunnelsFor !== tr) {
      this._tunnelsFor = tr;
      const list = tr.portals.slice();
      for (const w of tr.wires || []) list.push(w);
      for (const pen of tr.pens) if (pen.coil) list.push(pen.coil);
      for (const z of tr.zones) if (z.tunnel) { z.tunnel.zone = z; list.push(z.tunnel); }
      // krátká trubka z černé díry k jejímu chrliči
      for (const wl of tr.wells) {
        const A = { x: wl.x, y: wl.y + wl.core + 10 }, B = wl.exit;
        const pts = [];
        for (let i = 0; i <= 16; i++) {
          const t = i / 16, u = 1 - t;
          const c1 = { x: wl.x, y: wl.y + 90 }, c2 = { x: B.x, y: B.y - 90 };
          pts.push({ x: u * u * u * A.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * B.x, y: u * u * u * A.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * B.y });
        }
        let len = 0; pts[0].s = 0;
        for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = len; }
        const tn = { kind: 'well', ax: A.x, ay: A.y, bx: B.x, by: B.y, pts, len, well: wl, noEntry: true };
        wl.tube = tn;
        list.push(tn);
      }
      for (const tn of list) this.prepTunnel(tn);
      this._tunnels = list;
    }
    return this._tunnels;
  }

  // předpočítá světlou/tmavou linku (válcové stínování) a kroužky na trubce
  prepTunnel(tn) {
    const R = TUNNEL_R, P = tn.pts, hi = [], lo = [];
    const L = { x: -0.6, y: -0.8 };
    const norm = (i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      let nx = -ty / l, ny = tx / l;
      if (nx * L.x + ny * L.y < 0) { nx = -nx; ny = -ny; }
      return { nx, ny };
    };
    P.forEach((p, i) => { const { nx, ny } = norm(i); hi.push({ x: p.x + nx * R * 0.52, y: p.y + ny * R * 0.52 }); lo.push({ x: p.x - nx * R * 0.62, y: p.y - ny * R * 0.62 }); });
    const bands = [];
    for (let sv = 70; sv < tn.len - 50; sv += 120) {
      const q = tunnelAt(tn, sv), q2 = tunnelAt(tn, sv + 2);
      const tx = q2.x - q.x, ty = q2.y - q.y, l = Math.hypot(tx, ty) || 1;
      bands.push({ x: q.x, y: q.y, nx: -ty / l, ny: tx / l });
    }
    let y0 = Infinity, y1 = -Infinity;
    for (const p of P) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    // drátěná rampa: dvě kolejnice a příčky (konzistentní normála, bez otáčení ke světlu)
    if (tn.kind === 'wire') {
      const ra = [], rb = [], ties = [];
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)], b2 = P[Math.min(P.length - 1, i + 1)];
        const tx = b2.x - a.x, ty = b2.y - a.y, l = Math.hypot(tx, ty) || 1;
        const nx = -ty / l, ny = tx / l;
        ra.push({ x: p.x + nx * R * 0.78, y: p.y + ny * R * 0.78 }); rb.push({ x: p.x - nx * R * 0.78, y: p.y - ny * R * 0.78 });
      });
      for (let sv = 10; sv < tn.len; sv += 24) {
        const q = tunnelAt(tn, sv), q2 = tunnelAt(tn, sv + 2);
        const tx = q2.x - q.x, ty = q2.y - q.y, l = Math.hypot(tx, ty) || 1;
        ties.push({ x: q.x, y: q.y, nx: -ty / l, ny: tx / l });
      }
      Object.assign(tn, { ra, rb, ties });
    }
    Object.assign(tn, { hi, lo, bands, y0: y0 - 80, y1: y1 + 80 });
  }

  drawTunnels(viewTop, viewBot, front, realDt) {
    const ctx = this.ctx, t = this.race.time, R = TUNNEL_R;
    const line = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const from = (arr, tn, s0) => { const i = tn.noEntry ? 0 : tn.pts.findIndex((p) => p.s >= s0); let j = tn.pts.length; while (j > i + 2 && tn.pts[j - 1].s > tn.len - 34) j--; return arr.slice(Math.max(0, i), j); };
    for (const tn of this.tunnelList()) {
      if (tn.y1 < viewTop || tn.y0 > viewBot) continue;
      const P = from(tn.pts, tn, 16), PF = from(tn.pts, tn, 40), HI = from(tn.hi, tn, 40), LO = from(tn.lo, tn, 40);
      let vis = 1;
      if (tn.zone) {
        if (!tn.zone.revealed) continue;
        vis = Math.min(1, (t - (tn.zone.revealT ?? t - 1)) * 1.5);
      }
      const col = this.tunnelColor(tn);
      ctx.globalAlpha = vis;
      if (tn.kind === 'wire') { this.drawWire(tn, col, t, front, viewTop, viewBot, realDt); continue; }
      if (!front) {
        // stín, okraj trubky a tmavé nitro
        ctx.save(); ctx.translate(9, 14); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = R * 2 + 10; line(P); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = 'rgba(10,14,26,0.95)'; ctx.lineWidth = R * 2 + 9; line(P); ctx.stroke();
        ctx.strokeStyle = col; ctx.globalAlpha = vis * 0.55; ctx.lineWidth = R * 2 + 5; line(P); ctx.stroke();
        ctx.globalAlpha = vis;
        ctx.strokeStyle = 'rgba(6,8,18,0.9)'; ctx.lineWidth = R * 2; line(P); ctx.stroke();
        ctx.strokeStyle = col; ctx.globalAlpha = vis * 0.13; ctx.lineWidth = R * 1.2; line(P); ctx.stroke();
        // proudící světélka (směr tunelu)
        ctx.globalAlpha = vis; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
        for (let sv = (t * 260) % 46; sv < tn.len; sv += 46) {
          const q = tunnelAt(tn, sv);
          if (q.y < viewTop || q.y > viewBot) continue;
          ctx.globalAlpha = vis * 0.55; ctx.beginPath(); ctx.arc(q.x, q.y, 3.2, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = vis;
        if (!tn.noEntry) this.drawGate(tn, col, t);
        else if (tn.kind === 'well') { /* vstup je jádro černé díry */ }
      } else {
        // skleněný lesk, stínová strana, kovové kroužky
        ctx.strokeStyle = col; ctx.globalAlpha = vis * 0.12; ctx.lineWidth = R * 2; line(PF); ctx.stroke();
        ctx.globalAlpha = vis * 0.28; ctx.strokeStyle = '#000'; ctx.lineWidth = 7; line(LO); ctx.stroke();
        ctx.globalAlpha = vis * 0.55; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; line(HI); ctx.stroke();
        ctx.globalAlpha = vis * 0.25; ctx.lineWidth = 9; line(HI); ctx.stroke();
        ctx.globalAlpha = vis;
        const metal = this.theme ? this.style.wall : STYLE.rail;
        for (const bd of tn.kind === 'coil' ? [] : tn.bands) {
          if (bd.y < viewTop - 40 || bd.y > viewBot + 40) continue;
          const e = R + 6;
          ctx.strokeStyle = metal.lo; ctx.lineWidth = 10; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(bd.x - bd.nx * e, bd.y - bd.ny * e); ctx.lineTo(bd.x + bd.nx * e, bd.y + bd.ny * e); ctx.stroke();
          ctx.strokeStyle = metal.hi; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(bd.x - bd.nx * e - 2, bd.y - bd.ny * e - 2.5); ctx.lineTo(bd.x + bd.nx * e - 2, bd.y + bd.ny * e - 2.5); ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bd.x + bd.nx * (e - 2), bd.y + bd.ny * (e - 2), 2.4, 0, TAU); ctx.fill();
          ctx.lineCap = 'round';
        }
        if (tn.apron) this.drawMouth(tn, col, t, tn.flash || 0);
        else this.drawSpout(tn.bx, tn.by, col, t, tn.flash || 0);
        tn.flash = Math.max(0, (tn.flash || 0) - realDt * 2.5);
      }
    }
    ctx.restore();
  }

  // hrdlo trubky nad výjezdovou lávkou: rozšířený chromový zvon ve směru jízdy, kulička plynule sjede na rampu
  drawMouth(tn, col, t, flash) {
    const ctx = this.ctx, R = TUNNEL_R, P = tn.pts, n = P.length;
    const a = P[Math.max(0, n - 4)], b = P[n - 1];
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
    const wire = tn.kind === 'wire';
    if (!wire) {
      // zvon: od průměru trubky k širšímu ústí
      const g = ctx.createLinearGradient(0, -R - 10, 0, R + 10);
      g.addColorStop(0, '#f4f7ff'); g.addColorStop(0.3, '#8f9ab3'); g.addColorStop(0.55, '#3b4358'); g.addColorStop(1, '#a7b1c8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-26, -R - 3); ctx.quadraticCurveTo(-4, -R - 3, 10, -R - 11); ctx.lineTo(10, R + 11); ctx.quadraticCurveTo(-4, R + 3, -26, R + 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      // tmavé nitro + barevný lem
      ctx.fillStyle = '#05070f'; ctx.beginPath(); ctx.ellipse(10, 0, 6, R + 8, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 8 + 14 * flash;
      ctx.beginPath(); ctx.ellipse(10, 0, 6, R + 9, 0, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-24, -R + 1); ctx.quadraticCurveTo(-4, -R + 1, 8, -R - 7); ctx.stroke();
    } else {
      // konce kolejnic: zahnuté chromové špičky s gumovými dorazy
      for (const o of [-1, 1]) {
        const y = o * R * 0.78;
        ctx.strokeStyle = '#2a3046'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-14, y); ctx.quadraticCurveTo(6, y, 12, y + o * 8); ctx.stroke();
        ctx.strokeStyle = '#e8eefa'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 6 + 10 * flash;
        ctx.beginPath(); ctx.arc(12, y + o * 8, 4.5, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
    // šipky na lávce ve směru jízdy
    const ap = tn.apron;
    if (ap) {
      const d = Math.sign(ap.x1 - ap.x0), k = (t * 1.6) % 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
      for (let i = 0; i < 3; i++) {
        const f = (i + k) / 3, x = ap.x0 + (ap.x1 - ap.x0) * (0.2 + f * 0.7), y = ap.y0 + (ap.y1 - ap.y0) * (0.2 + f * 0.7) - 15;
        ctx.globalAlpha = 0.55 * Math.sin(Math.PI * f);
        ctx.beginPath(); ctx.moveTo(x + d * 7, y); ctx.lineTo(x - d * 5, y - 6); ctx.lineTo(x - d * 5, y + 6); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // přední závity šroubovice přes kuličky na zadní straně (skutečná hloubka stočené tuby)
  drawCoilFront(viewTop, viewBot) {
    const ctx = this.ctx, R = TUNNEL_R;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    for (const pen of this.race.track.pens) {
      const tn = pen.coil;
      if (!tn || tn.y1 < viewTop || tn.y0 > viewBot) continue;
      const col = this.tunnelColor(tn);
      // souvislé úseky přední strany
      const runs = []; let cur = null;
      for (const p of tn.pts) {
        if (p.dep != null && p.dep > -0.05) { if (!cur) runs.push((cur = [])); cur.push(p); } else cur = null;
      }
      for (const P of runs) {
        if (P.length < 2) continue;
        const path = (off) => {
          ctx.beginPath();
          P.forEach((p, k) => {
            const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
            const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
            const x = p.x + nx * off, y = p.y + ny * off;
            if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
          });
        };
        // průsvitné tmavé sklo – kulička za ním je vidět, jen ztlumená
        path(0); ctx.strokeStyle = 'rgba(6,8,18,0.42)'; ctx.lineWidth = R * 2; ctx.stroke();
        ctx.strokeStyle = col; ctx.globalAlpha = 0.12; ctx.lineWidth = R * 1.4; ctx.stroke(); ctx.globalAlpha = 1;
        // okraje trubky
        for (const o of [-R - 1, R + 1]) {
          path(o); ctx.strokeStyle = 'rgba(8,12,22,0.95)'; ctx.lineWidth = 6; ctx.stroke();
          ctx.strokeStyle = col; ctx.globalAlpha = 0.85; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1;
        }
        // odlesk
        path(-R * 0.5); ctx.globalAlpha = 0.45; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  // drátěná pinballová rampa s loopingem: chromové kolejnice, příčky, běžící světla
  drawWire(tn, col, t, front, viewTop, viewBot, realDt) {
    const ctx = this.ctx;
    const line = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); };
    if (!front) {
      ctx.save(); ctx.translate(8, 13); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 5; line(tn.ra); ctx.stroke(); line(tn.rb); ctx.stroke(); ctx.restore();
      // podsvícená deska uvnitř loopingu + sloupek s patkou
      if (tn.loopC) {
        const c = tn.loopC;
        const bg = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.r + 10);
        bg.addColorStop(0, 'rgba(255,255,255,0.03)'); bg.addColorStop(0.75, col + '22'); bg.addColorStop(1, col + '55');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(c.x, c.y, c.r - 4, 0, TAU); ctx.fill();
        // paprsky z náboje k obruči (vzpěry)
        ctx.strokeStyle = 'rgba(160,175,205,0.35)'; ctx.lineWidth = 3;
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2; ctx.beginPath(); ctx.moveTo(c.x + Math.cos(a) * 14, c.y + Math.sin(a) * 14); ctx.lineTo(c.x + Math.cos(a) * (c.r - 6), c.y + Math.sin(a) * (c.r - 6)); ctx.stroke(); }
        const g = ctx.createLinearGradient(c.x - 9, 0, c.x + 9, 0); g.addColorStop(0, '#3e475e'); g.addColorStop(0.45, '#f0f3fa'); g.addColorStop(1, '#3e475e');
        ctx.fillStyle = g; ctx.fillRect(c.x - 7, c.y, 14, c.r + 8);
        const hub = ctx.createRadialGradient(c.x - 4, c.y - 4, 2, c.x, c.y, 16); hub.addColorStop(0, '#ffffff'); hub.addColorStop(1, '#4b5570');
        ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(c.x, c.y, 15, 0, TAU); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a3046'; roundRect(ctx, c.x - 30, c.y + c.r + 4, 60, 14, 6); ctx.fill();
        ctx.fillStyle = '#ffb627'; for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.arc(c.x + k * 20, c.y + c.r + 11, 2.5, 0, TAU); ctx.fill(); }
      }
      // zadní kolejnice (ve stínu) + příčky se šrouby
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1c2132'; ctx.lineWidth = 6; line(tn.rb); ctx.stroke();
      ctx.strokeStyle = '#7d89a6'; ctx.lineWidth = 3; line(tn.rb); ctx.stroke();
      for (const q of tn.ties) {
        if (q.y < viewTop - 30 || q.y > viewBot + 30) continue;
        const e = TUNNEL_R * 0.8;
        ctx.strokeStyle = '#2a3042'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(q.x - q.nx * e, q.y - q.ny * e); ctx.lineTo(q.x + q.nx * e, q.y + q.ny * e); ctx.stroke();
        ctx.strokeStyle = '#6f7a95'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // vjezd: chromová nálevka z hrdla trychtýře přímo do kolejnic
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      const ax = tn.ax, ay = tn.ay, top = ay - 34, e = TUNNEL_R * 0.78;
      const hg = ctx.createLinearGradient(ax - 50, 0, ax + 50, 0);
      hg.addColorStop(0, '#59647f'); hg.addColorStop(0.25, '#eef2fb'); hg.addColorStop(0.5, '#7d89a6'); hg.addColorStop(0.8, '#e3e8f4'); hg.addColorStop(1, '#4b556e');
      ctx.fillStyle = 'rgba(6,8,16,0.85)';
      ctx.beginPath(); ctx.moveTo(ax - 46, top); ctx.lineTo(ax + 46, top); ctx.quadraticCurveTo(ax + e + 4, top + 16, ax + e, ay + 10); ctx.lineTo(ax - e, ay + 10); ctx.quadraticCurveTo(ax - e - 4, top + 16, ax - 46, top); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hg; ctx.lineWidth = 6;
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ax + sg * 46, top); ctx.quadraticCurveTo(ax + sg * (e + 4), top + 16, ax + sg * e, ay + 12); ctx.stroke(); }
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 8 + 12 * (tn.flash || pulse);
      ctx.beginPath(); ctx.ellipse(ax, top, 46, 7, 0, 0, TAU); ctx.stroke(); ctx.shadowBlur = 0;
      return;
    }
    // přední kolejnice (chrom) a běžící světélka
    ctx.lineCap = 'round';
    ctx.save(); ctx.translate(3, 5); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 6; line(tn.ra); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = '#1e2333'; ctx.lineWidth = 8; line(tn.ra); ctx.stroke();
    ctx.strokeStyle = '#aab4ca'; ctx.lineWidth = 5; line(tn.ra); ctx.stroke();
    ctx.strokeStyle = '#f3f6fd'; ctx.lineWidth = 2.4; line(tn.ra); ctx.stroke();
    ctx.save(); ctx.translate(-0.8, -1.4); ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 1; line(tn.ra); ctx.stroke(); ctx.restore();
    // běžící světla po kolejnici (v loopingu hustěji)
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8;
    for (let sv = (t * 420) % 44; sv < tn.len; sv += 44) {
      const q = tunnelAt(tn, sv);
      if (q.y < viewTop || q.y > viewBot) continue;
      ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(q.x, q.y, 3.4, 0, TAU); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (tn.apron) this.drawMouth(tn, col, t, tn.flash || 0); else this.drawSpout(tn.bx, tn.by, col, t, tn.flash || 0);
    tn.flash = Math.max(0, (tn.flash || 0) - realDt * 2.5);
  }

  // hydraulika a světla u pohyblivých plošin (písty) a dvířek (semafory) – kreslí se pod tělesem
  drawMachinery(body, under) {
    const ctx = this.ctx, mc = body.mach, t = this.race.time;
    if (mc.type === 'piston') {
      const p = body.position, hl = mc.len / 2;
      const ca = Math.cos(body.angle), sa = Math.sin(body.angle);
      const vx = p.x - (body.lastX ?? p.x); body.lastX = p.x;
      if (under) {
        // vodicí kolejnice (drážka) celé dráhy plošiny
        const xa = mc.x0 - mc.amp - hl, xb = mc.x0 + mc.amp + hl, yy = mc.y + 22;
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRect(ctx, xa, yy - 4, xb - xa, 10, 5); ctx.fill();
        ctx.fillStyle = '#2a3046'; roundRect(ctx, xa, yy - 6, xb - xa, 8, 4); ctx.fill();
        ctx.fillStyle = '#7c8aab'; for (let x = xa + 14; x < xb - 8; x += 46) { ctx.beginPath(); ctx.arc(x, yy - 2, 2, 0, TAU); ctx.fill(); }
        // vozík pod plošinou
        ctx.fillStyle = '#3b4560'; roundRect(ctx, p.x - 26, yy - 16, 52, 12, 4); ctx.fill();
        for (const k of [-1, 1]) {
          const wx = p.x + k * 17, rot = p.x / 7;
          ctx.fillStyle = '#c9cfdd'; ctx.beginPath(); ctx.arc(wx, yy - 2, 6, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#4e5872'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + Math.cos(rot) * 5, yy - 2 + Math.sin(rot) * 5); ctx.lineTo(wx - Math.cos(rot) * 5, yy - 2 - Math.sin(rot) * 5); ctx.stroke();
        }
        // podpěra vozík → plošina
        ctx.fillStyle = '#59647f'; ctx.fillRect(p.x - 4, p.y, 8, yy - 16 - p.y);
        // hydraulický válec od stěny
        const wallX = mc.wall < 0 ? WALL : WORLD_W - WALL;
        const endX = p.x - mc.wall * (hl - 10) * ca, endY = p.y - mc.wall * (hl - 10) * sa + 4;
        const midX = wallX + (endX - wallX) * 0.45, midY = mc.y + (endY - mc.y) * 0.45;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#2a3046'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(wallX, mc.y); ctx.lineTo(midX, midY); ctx.stroke();
        const cg = ctx.createLinearGradient(0, mc.y - 7, 0, mc.y + 7); cg.addColorStop(0, '#9aa6c4'); cg.addColorStop(0.5, '#e0e6f4'); cg.addColorStop(1, '#4e5872');
        ctx.strokeStyle = cg; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(wallX, mc.y); ctx.lineTo(midX, midY); ctx.stroke();
        ctx.strokeStyle = '#f2f5fb'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(midX, midY); ctx.lineTo(endX, endY); ctx.stroke();
        ctx.fillStyle = '#ffb627'; ctx.beginPath(); ctx.arc(endX, endY, 4.5, 0, TAU); ctx.fill();
        // skříň s kontrolkou u stěny
        const hx = mc.wall < 0 ? WALL : WORLD_W - WALL - 26;
        ctx.fillStyle = '#1b2133'; roundRect(ctx, hx, mc.y - 20, 26, 40, 5); ctx.fill();
        ctx.strokeStyle = '#4e5872'; ctx.lineWidth = 1.5; ctx.stroke();
        const moving = Math.abs(vx) > 0.15;
        const lc = moving ? (Math.sin(t * 16) > 0 ? '#ffb627' : '#5a3a00') : '#3dff7a';
        ctx.fillStyle = lc; ctx.shadowColor = lc; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(hx + 13, mc.y - 9, 4.5, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
        return;
      }
      // přes plošinu: výstražné LED na koncích, šipka směru pohybu
      for (const k of [-1, 1]) {
        const ex = p.x + k * (hl - 12) * ca, ey = p.y + k * (hl - 12) * sa;
        const on = Math.sin(t * 8 + k) > 0;
        ctx.fillStyle = on ? '#fff3b0' : '#7a5a10'; ctx.shadowColor = '#ffb627'; ctx.shadowBlur = on ? 10 : 0;
        ctx.beginPath(); ctx.arc(ex, ey - 1, 3, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      }
      if (Math.abs(vx) > 0.2) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(body.angle); ctx.fillStyle = 'rgba(255,255,255,0.55)';
        const d = Math.sign(vx);
        for (let k = 0; k < 3; k++) { const x = -18 + k * 12; ctx.beginPath(); ctx.moveTo(x - d * 3, -4); ctx.lineTo(x + d * 3, 0); ctx.lineTo(x - d * 3, 4); ctx.closePath(); ctx.fill(); }
        ctx.restore();
      }
      return;
    }
    if (mc.type === 'door') {
      const p = body.position;
      const open = Math.max(0, Math.min(1, ((p.x - mc.x0) * mc.s) / mc.retract));
      if (!under) {
        // LED na špičce dvířek: červená zavřeno, zelená otevřeno, oranžová v pohybu
        const hl = Math.abs(mc.xEnd - mc.xWall) / 2 - 8;
        const tx = p.x - mc.s * Math.cos(body.angle) * hl, ty = p.y - mc.s * Math.sin(body.angle) * hl;
        const c = open > 0.95 ? '#3dff7a' : open < 0.05 ? '#ff3b3b' : '#ffb627';
        ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(tx, ty, 4, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
        return;
      }
      // semafor ve skříni: zelená = otevřeno, červená = zavřeno, oranžová bliká při pohybu
      const hx = mc.s < 0 ? WALL + 2 : WORLD_W - WALL - 30;
      const hy = mc.y0 - 64;
      ctx.fillStyle = '#12151f'; roundRect(ctx, hx, hy, 28, 56, 7); ctx.fill();
      ctx.strokeStyle = '#3b4560'; ctx.lineWidth = 2; ctx.stroke();
      const moving = open > 0.05 && open < 0.95;
      const lamps = [['#ff3b3b', open < 0.05], ['#ffb627', moving && Math.sin(t * 18) > 0], ['#3dff7a', open >= 0.95]];
      lamps.forEach(([c, on], k) => {
        ctx.fillStyle = on ? c : '#22252e'; ctx.shadowColor = c; ctx.shadowBlur = on ? 14 : 0;
        ctx.beginPath(); ctx.arc(hx + 14, hy + 11 + k * 17, 6, 0, TAU); ctx.fill();
      });
      ctx.shadowBlur = 0;
    }
  }

  // dekorace klasických překážek: mlýnky, kolo, lávka, kyvadla, plácačky
  drawDeco(body, under) {
    const ctx = this.ctx, d = body.deco, t = this.race.time, p = body.position, st = this.style;
    const av = body.angle - (body.lastA ?? body.angle);
    if (!under) body.lastA = body.angle;
    const steel = (x, y, r) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#c9d2e4'); g.addColorStop(1, '#3b4560');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    };
    if (d.type === 'spinner' || d.type === 'wheel') {
      const arms = d.type === 'wheel' ? d.n : d.cross ? 4 : 2;
      const len = d.type === 'wheel' ? d.r : d.r;
      if (under) {
        // rozmazání pohybu: slabé kopie ramen za směrem otáčení
        const col = (st.spinner || STYLE.spinner).fill;
        ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = col; ctx.lineCap = 'round';
        for (let k = 1; k <= 3; k++) {
          ctx.globalAlpha = 0.12 / k; ctx.lineWidth = 16;
          const a0 = body.angle - Math.sign(d.w) * k * 0.09;
          for (let i = 0; i < arms; i++) {
            const a = a0 + (i / arms) * TAU;
            const r0 = d.type === 'wheel' ? 0 : -len;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * (d.type === 'wheel' ? 20 : 0), Math.sin(a) * (d.type === 'wheel' ? 20 : 0)); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
            void r0;
          }
        }
        ctx.globalAlpha = 1;
        if (d.type === 'wheel') {
          // obruč kola s loukotěmi
          ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(8, 12, len + 4, 0, TAU); ctx.stroke();
          ctx.strokeStyle = (st.wall || STYLE.rail).lo || '#3b4560'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, len + 4, 0, TAU); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, len + 4, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
          ctx.rotate(body.angle);
          for (let i = 0; i < arms * 2; i++) { const a = (i / (arms * 2)) * TAU; ctx.strokeStyle = 'rgba(200,210,230,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * (len + 2), Math.sin(a) * (len + 2)); ctx.stroke(); }
        }
        ctx.restore();
        return;
      }
      // LED na koncích ramen a náboj se šroubem
      ctx.save(); ctx.translate(p.x, p.y);
      const ends = d.type === 'wheel' ? arms : arms;
      for (let i = 0; i < ends; i++) {
        const a = body.angle + (d.type === 'wheel' ? (i / arms) * TAU : (i / arms) * TAU);
        const ex = Math.cos(a) * (len - 10), ey = Math.sin(a) * (len - 10);
        const c = `hsl(${(i * 90 + t * 120) % 360},100%,65%)`;
        ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(ex, ey, 3.5, 0, TAU); ctx.fill();
      }
      ctx.shadowBlur = 0;
      steel(0, 0, 13);
      ctx.rotate(body.angle); ctx.strokeStyle = '#2a3046'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
      ctx.restore();
      return;
    }
    if (d.type === 'seesaw') {
      if (under) {
        // stojan ve tvaru A s patkou
        ctx.save(); ctx.translate(d.cx, d.cy);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(-24, 82); ctx.lineTo(40, 82); ctx.closePath(); ctx.fill();
        const g = ctx.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, '#3b4560'); g.addColorStop(0.5, '#aab4cc'); g.addColorStop(1, '#2a3046');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.lineTo(30, 70); ctx.lineTo(-30, 70); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#12151f'; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(15, 58); ctx.lineTo(-15, 58); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#59647f'; roundRect(ctx, -38, 68, 76, 9, 4); ctx.fill();
        ctx.restore();
        return;
      }
      // prkno: lišty a ukazatel náklonu
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(body.angle);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
      for (let x = -d.len / 2 + 30; x < d.len / 2 - 20; x += 40) { ctx.beginPath(); ctx.moveTo(x, -7); ctx.lineTo(x, 7); ctx.stroke(); }
      const tilt = Math.max(-1, Math.min(1, body.angle / 0.35));
      for (const k of [-1, 1]) {
        const on = tilt * k > 0.25;
        ctx.fillStyle = on ? '#3dff7a' : '#22402c'; ctx.shadowColor = '#3dff7a'; ctx.shadowBlur = on ? 10 : 0;
        ctx.beginPath(); ctx.arc(k * (d.len / 2 - 14), 0, 3.5, 0, TAU); ctx.fill();
      }
      ctx.shadowBlur = 0; steel(0, 0, 9);
      ctx.restore();
      return;
    }
    if (d.type === 'pendulum') {
      const hx = p.x + (body.lastHX != null ? 0 : 0);
      // hlava kyvadla = poloha kruhu (o Lp pod čepem, otočená s tělem)
      const a = body.angle, headX = d.px - Math.sin(a) * d.Lp, headY = d.py + Math.cos(a) * d.Lp;
      void hx;
      if (under) {
        // oblouk dráhy a stopa za koulí
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
        ctx.beginPath(); ctx.arc(d.px, d.py, d.Lp, Math.PI / 2 - 1.35, Math.PI / 2 + 1.35); ctx.stroke(); ctx.setLineDash([]);
        const sp = Math.abs(av) * 180;
        if (sp > 0.8) {
          ctx.globalCompositeOperation = 'lighter';
          for (let k = 1; k <= 4; k++) {
            const aa = a - av * k * 3, x = d.px - Math.sin(aa) * d.Lp, y = d.py + Math.cos(aa) * d.Lp;
            ctx.globalAlpha = 0.12 / k * Math.min(1, sp / 2); ctx.fillStyle = '#cfe0ff';
            ctx.beginPath(); ctx.arc(x, y, d.headR, 0, TAU); ctx.fill();
          }
        }
        ctx.restore();
        // závěs: deska se šrouby
        ctx.fillStyle = '#2a3046'; roundRect(ctx, d.px - 26, d.py - 18, 52, 14, 5); ctx.fill();
        ctx.fillStyle = '#9aa6c4'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(d.px + k * 18, d.py - 11, 3, 0, TAU); ctx.fill(); }
        return;
      }
      // řetěz přes tyč
      const n = Math.floor(d.Lp / 11);
      for (let i = 1; i < n; i++) {
        const f = i / n, x = d.px + (headX - d.px) * f, y = d.py + (headY - d.py) * f;
        ctx.strokeStyle = i % 2 ? '#e2e8f4' : '#8a95ae'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 3 : 5.5, i % 2 ? 6 : 3, a, 0, TAU); ctx.stroke();
      }
      // ocelová koule s výstražným pruhem
      steel(headX, headY, d.headR);
      ctx.save(); ctx.beginPath(); ctx.arc(headX, headY, d.headR, 0, TAU); ctx.clip();
      ctx.translate(headX, headY); ctx.rotate(a);
      for (let k = -3; k <= 3; k++) { ctx.fillStyle = k % 2 ? '#111' : '#ffb627'; ctx.globalAlpha = 0.85; ctx.fillRect(k * 8 - 4, -4, 8, 8); }
      ctx.restore(); ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(headX - d.headR * 0.35, headY - d.headR * 0.45, d.headR * 0.22, d.headR * 0.12, -0.6, 0, TAU); ctx.fill();
      return;
    }
    if (d.type === 'flipper') {
      if (under) return;
      // pinballová páka: zúžená, bílá s červenou gumou, zlatý čep; při úderu svítí
      const up = -d.s * av > 0.004;
      body.glow = Math.max(0, (body.glow || 0) - 0.05); if (up) body.glow = 1;
      const a = body.angle, dir = -d.s;
      ctx.save(); ctx.translate(d.px, d.py); ctx.rotate(a);
      const L2 = d.len, r0 = 13, r1 = 7;
      const shape = () => {
        ctx.beginPath();
        ctx.arc(0, 0, r0, Math.PI / 2, Math.PI * 1.5, dir < 0);
        ctx.lineTo(dir * L2, -r1); ctx.arc(dir * L2, 0, r1, -Math.PI / 2, Math.PI / 2, dir < 0); ctx.closePath();
      };
      ctx.save(); ctx.translate(6, 10); ctx.fillStyle = 'rgba(0,0,0,0.4)'; shape(); ctx.fill(); ctx.restore();
      if (body.glow > 0) { ctx.shadowColor = '#ff3b5a'; ctx.shadowBlur = 22 * body.glow; }
      const g = ctx.createLinearGradient(0, -r0, 0, r0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#e4e8f0'); g.addColorStop(1, '#9aa3b5');
      ctx.fillStyle = g; shape(); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#d0102e'; ctx.lineWidth = 4; shape(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(dir * 8, -r0 * 0.55); ctx.lineTo(dir * (L2 - 8), -r1 * 0.55); ctx.stroke();
      ctx.restore();
      const gg = ctx.createRadialGradient(d.px - 3, d.py - 3, 1, d.px, d.py, 9);
      gg.addColorStop(0, '#fff6cc'); gg.addColorStop(0.5, '#ffb627'); gg.addColorStop(1, '#7a4a00');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d.px, d.py, 8, 0, TAU); ctx.fill();
    }
  }

  // pinballové jamky a padací terče
  drawPinball(viewTop, viewBot) {
    const ctx = this.ctx, tr = this.race.track, t = this.race.time;
    for (const sc of tr.saucers || []) {
      if (sc.y < viewTop - 60 || sc.y > viewBot + 60) continue;
      const a = Math.atan2(sc.ny, sc.nx) + Math.PI / 2;
      ctx.save(); ctx.translate(sc.x, sc.y); ctx.rotate(a);
      // díra v rampě
      const hg = ctx.createRadialGradient(0, 2, 2, 0, 2, 30);
      hg.addColorStop(0, '#000'); hg.addColorStop(0.75, '#090b14'); hg.addColorStop(1, '#ffb627');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 1, 28, 8, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#e8ecf5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 28, 8, 0, Math.PI, TAU); ctx.stroke();
      // kupole za jamkou (kryt vykopávače) s věncem světel – v klidu pomalu běží, s kuličkou se roztočí
      const busy = !!sc.busy, n = 11;
      const dg = ctx.createRadialGradient(0, -14, 4, 0, -10, 46);
      dg.addColorStop(0, busy ? 'rgba(255,210,74,0.55)' : 'rgba(255,210,74,0.22)'); dg.addColorStop(0.7, 'rgba(40,30,10,0.85)'); dg.addColorStop(1, 'rgba(20,16,8,0.95)');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(0, -2, 44, Math.PI, TAU); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8ecf5'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -2, 44, Math.PI, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-3, -5, 36, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      ctx.font = '900 10px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = busy ? '#fff6cc' : '#ffd24a';
      ctx.fillText('KICK', 0, -26);
      for (let k = 0; k < n; k++) {
        const an = Math.PI + (k / (n - 1)) * Math.PI;
        const x = Math.cos(an) * 44, y = -2 + Math.sin(an) * 44;
        const ph = ((k - (busy ? sc.spin * 2 : t * 6)) % n + n) % n;
        const on = ph < (busy ? 3 : 2) || sc.flash > 0.3;
        const c = busy ? `hsl(${(k * 36 + t * 400) % 360},100%,65%)` : '#ffd24a';
        ctx.fillStyle = on ? c : '#3a3420'; ctx.shadowColor = c; ctx.shadowBlur = on ? 12 : 0;
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
      }
      ctx.shadowBlur = 0;
      // kopací páka (vyjede při vykopnutí)
      const kick = sc.flash;
      ctx.fillStyle = '#c9cfdd'; roundRect(ctx, -6, -2 - kick * 22, 12, 10 + kick * 22, 3); ctx.fill();
      if (busy) {
        ctx.font = '900 12px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        ctx.fillText(Math.max(0, sc.until - t).toFixed(1), 0, -58);
      }
      ctx.restore();
    }
    for (const bank of tr.drops || []) {
      const t1 = bank.targets[1];
      if (t1.base.y < viewTop - 80 || t1.base.y > viewBot + 80) continue;
      // řada kontrolek nad bankou
      const nDown = bank.targets.filter((q) => q.down).length;
      const fl = bank.flash || 0;
      for (let k = 0; k < 3; k++) {
        const q = bank.targets[k], lx = q.base.x, ly = q.base.y - 60;
        const on = q.down || (fl > 0 && Math.sin(t * 20) > 0);
        const c = `hsl(${bank.hue},100%,62%)`;
        ctx.fillStyle = on ? c : '#2a2d3a'; ctx.shadowColor = c; ctx.shadowBlur = on ? 12 : 0;
        ctx.beginPath(); ctx.arc(lx, ly, 5, 0, TAU); ctx.fill();
      }
      ctx.shadowBlur = 0;
      if (nDown === 3) {
        ctx.font = '900 13px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = `hsl(${bank.hue},100%,75%)`;
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 12); ctx.fillText('BANKA!', t1.base.x, t1.base.y - 76); ctx.globalAlpha = 1;
      }
    }
  }

  // padací terč: barevný štítek s číslem, při sražení zapadá do rampy
  drawDropTarget(body) {
    const ctx = this.ctx, bank = body.bank;
    if (body.sink > 0.97) return;
    ctx.save(); ctx.translate(body.position.x, body.position.y); ctx.rotate(body.angle);
    ctx.globalAlpha = 1 - body.sink * 0.7;
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; roundRect(ctx, -3, -19, 14, 44, 3); ctx.fill();
    // bok (3D) a čelo terče
    ctx.fillStyle = `hsl(${bank.hue},80%,22%)`; roundRect(ctx, -4, -20, 13, 44, 3); ctx.fill();
    const g = ctx.createLinearGradient(-7, 0, 7, 0);
    g.addColorStop(0, `hsl(${bank.hue},90%,38%)`); g.addColorStop(0.45, `hsl(${bank.hue},100%,72%)`); g.addColorStop(1, `hsl(${bank.hue},90%,32%)`);
    ctx.fillStyle = g; roundRect(ctx, -7, -22, 14, 44, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(ctx, -5, -16, 10, 11, 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.font = '900 9px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText(String(body.k + 1), 0, -7.5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 3; k++) ctx.fillRect(-5, 2 + k * 6, 10, 2);
    ctx.restore();
  }

  // box: garáž vlevo nad startovní plošinou, vyhazuje kuličky, které ulily start
  drawGarage(gr, race) {
    const ctx = this.ctx, pit = gr.pit, t = race.time;
    const inPit = race.marbles.filter((m) => m.pit);
    const thr = pit.throwT != null ? Math.max(0, 1 - (t - pit.throwT) / 0.6) : 0;
    const x0 = pit.x - 70, x1 = pit.x + 66, yF = pit.y + 24, yT = pit.y - 58;
    ctx.save();
    // stín a zadní stěna
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRect(ctx, x0 + 8, yT + 10, x1 - x0, yF - yT + 6, 8); ctx.fill();
    const wg = ctx.createLinearGradient(0, yT, 0, yF);
    wg.addColorStop(0, '#1c2233'); wg.addColorStop(1, '#0d1018');
    ctx.fillStyle = wg; roundRect(ctx, x0, yT, x1 - x0, yF - yT, 8); ctx.fill();
    // nářadí na zdi
    ctx.strokeStyle = 'rgba(200,210,230,0.25)'; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const x = x0 + 18 + k * 30; ctx.beginPath(); ctx.moveTo(x, yT + 16); ctx.lineTo(x, yT + 34); ctx.stroke(); ctx.beginPath(); ctx.arc(x, yT + 13, 4, 0, TAU); ctx.stroke(); }
    // podlaha s pružinovou rampou (při vyhození se vymrští)
    ctx.fillStyle = '#4e5872'; roundRect(ctx, x0, yF - 4, x1 - x0, 10, 4); ctx.fill();
    ctx.save(); ctx.translate(x1 - 12, yF - 2); ctx.rotate(-0.7 * thr);
    ctx.fillStyle = '#ffb627'; roundRect(ctx, -46, -6, 52, 8, 3); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#c9cfdd'; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 0; k <= 6; k++) { const x = x1 - 40 + k * 5; ctx.lineTo(x, yF + 2 - (k % 2 ? 6 : 0) - thr * 10 * (k / 6)); }
    ctx.stroke();
    // střecha – pruhovaná markýza
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = k % 2 ? '#f4f4f4' : '#e8253a';
      const w = (x1 - x0 + 20) / 8, x = x0 - 10 + k * w;
      ctx.beginPath(); ctx.moveTo(x, yT - 16); ctx.lineTo(x + w, yT - 16); ctx.lineTo(x + w - 3, yT + 2); ctx.quadraticCurveTo(x + w / 2, yT + 9, x + 3, yT + 2); ctx.closePath(); ctx.fill();
    }
    // nápis BOX se žárovkami
    const sx = (x0 + x1) / 2, sy = yT - 34;
    ctx.fillStyle = '#12151f'; roundRect(ctx, sx - 40, sy - 15, 80, 26, 7); ctx.fill();
    ctx.strokeStyle = inPit.length ? '#ff5a5a' : '#ffb627'; ctx.lineWidth = 2; ctx.stroke();
    for (let k = 0; k < 10; k++) {
      const on = Math.floor(t * 8 + k) % 2 === 0;
      const bx = sx - 36 + k * 8;
      ctx.fillStyle = on ? '#fff3b0' : '#5a4a20';
      ctx.beginPath(); ctx.arc(bx, sy - 15, 1.8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(bx, sy + 11, 1.8, 0, TAU); ctx.fill();
    }
    ctx.font = '900 16px Segoe UI'; ctx.textAlign = 'center';
    ctx.fillStyle = inPit.length ? '#ff8a8a' : '#ffd24a'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
    ctx.fillText('🔧 BOX', sx, sy + 5); ctx.shadowBlur = 0;
    // výjezdová vrata vpravo (zvednou se při vyhození)
    const doorUp = Math.max(thr, inPit.length && race.marbles.some((m) => m.pitClearT != null && m.pit) ? 0.2 : 0);
    const dh = (yF - yT - 6) * (1 - doorUp);
    for (let k = 0; k < Math.floor(dh / 7); k++) { ctx.fillStyle = k % 2 ? '#3b4560' : '#59647f'; ctx.fillRect(x1 - 6, yT + 4 + k * 7, 8, 7); }
    ctx.restore();
  }

  // vstup: kouzelná brána nad dírou v rampě (portál) / otevřený poklop (tajná chodba)
  drawGate(tn, col, t) {
    const ctx = this.ctx;
    ctx.save(); ctx.translate(tn.ax, tn.ay); ctx.rotate(tn.aa || 0);
    const open = tn.kind === 'secret' ? 1 : (tn.openAmt = (tn.openAmt ?? 0) + ((tn.open ? 1 : 0) - (tn.openAmt ?? 0)) * 0.2);
    // díra v rampě
    const hg = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    hg.addColorStop(0, '#000'); hg.addColorStop(0.7, '#05060c'); hg.addColorStop(1, col);
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0, 0, 30, 8, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = col; ctx.globalAlpha *= 0.25 + 0.55 * open;
    ctx.beginPath(); ctx.ellipse(0, 1, 22 * (0.4 + 0.6 * open), 4, 0, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // lem díry
    ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 30, 8, 0, Math.PI, TAU); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 30, 8, 0, 0, Math.PI); ctx.stroke();
    if (tn.kind === 'portal') {
      // zavírací lamely
      if (open < 0.98) {
        const w = 30 * (1 - open);
        ctx.fillStyle = '#9aa3b8';
        for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sgn * (30 - w / 2), 0, w / 2, 6, 0, 0, TAU); ctx.fill(); }
      }
      // oblouk brány nad dírou (stojí svisle, patky na rampě)
      ctx.restore(); ctx.save(); ctx.translate(tn.ax, tn.ay);
      const ca = Math.cos(tn.aa || 0), sa = Math.sin(tn.aa || 0);
      const F1 = { x: -36 * ca, y: -36 * sa }, F2 = { x: 36 * ca, y: 36 * sa };
      const top = Math.min(F1.y, F2.y) - 66;
      const arc = () => { ctx.beginPath(); ctx.moveTo(F1.x, F1.y); ctx.bezierCurveTo(F1.x - 4, top, F2.x + 4, top, F2.x, F2.y); };
      ctx.lineCap = 'round';
      if (open > 0.15) {
        ctx.save(); arc(); ctx.closePath(); ctx.clip();
        const sg = ctx.createRadialGradient(0, top * 0.45, 2, 0, top * 0.45, 60);
        sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.25, col); sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.55 * open; ctx.fillStyle = sg; ctx.fillRect(-60, top - 10, 120, 90);
        ctx.globalAlpha = 0.9 * open; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        for (let k = 0; k < 4; k++) { const r0 = 6 + k * 8, sp = (3 + k) * (k % 2 ? -1 : 1); ctx.beginPath(); ctx.ellipse(0, top * 0.45, r0 * 1.1, r0, 0, t * sp, t * sp + 2.4); ctx.stroke(); }
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 13; ctx.save(); ctx.translate(4, 6); arc(); ctx.stroke(); ctx.restore();
      const g = ctx.createLinearGradient(F1.x - 10, top, F2.x + 10, 0);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, col); g.addColorStop(1, '#151229');
      ctx.strokeStyle = g; ctx.lineWidth = 11; arc(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.save(); ctx.translate(-2, -3); arc(); ctx.stroke(); ctx.restore();
      if (open > 0.2) { ctx.shadowColor = col; ctx.shadowBlur = 22 * open; ctx.strokeStyle = col; ctx.globalAlpha = open; ctx.lineWidth = 3; arc(); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
      // runy po oblouku
      for (let k = 1; k < 8; k++) {
        const q = k / 8, u = 1 - q;
        const x = u * u * u * F1.x + 3 * u * u * q * (F1.x - 4) + 3 * u * q * q * (F2.x + 4) + q * q * q * F2.x;
        const y = u * u * u * F1.y + 3 * u * u * q * top + 3 * u * q * q * top + q * q * q * F2.y;
        const lit = open > 0.5 ? 1 : 0.3 + 0.25 * Math.sin(t * 4 + k);
        ctx.globalAlpha = lit; ctx.fillStyle = lit > 0.7 ? '#ffffff' : col;
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // patky brány
      for (const F of [F1, F2]) {
        const pg = ctx.createLinearGradient(F.x - 8, 0, F.x + 8, 0);
        pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.5, col); pg.addColorStop(1, '#141226');
        ctx.fillStyle = pg; roundRect(ctx, F.x - 9, F.y - 12, 18, 14, 4); ctx.fill();
      }
    } else if (tn.kind === 'launch') {
      // pinballová pružina pod dírou + výstražná šipka
      ctx.restore(); ctx.save(); ctx.translate(tn.ax, tn.ay);
      const ch = tn.charge || 0, fire = tn.fire || 0;
      ctx.strokeStyle = '#d9dde8'; ctx.lineWidth = 3;
      ctx.beginPath();
      const top = 8 + ch * 10, bot = 44;
      for (let k = 0; k <= 8; k++) { const yy = top + (bot - top) * (k / 8); ctx.lineTo(k % 2 ? 9 : -9, yy); }
      ctx.stroke();
      const pg = ctx.createRadialGradient(-4, top - 4, 1, 0, top, 12);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.4, col); pg.addColorStop(1, shade3('#7a1030', 0));
      ctx.fillStyle = pg; roundRect(ctx, -13, top - 6, 26, 9, 4); ctx.fill();
      // blikající šipka VÝSTŘEL
      const blink = 0.4 + 0.6 * Math.max(0, Math.sin(t * 8)), ay = -46;
      ctx.globalAlpha = Math.min(1, blink + fire);
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.moveTo(3, ay - 14); ctx.lineTo(19, ay + 6); ctx.lineTo(-13, ay + 6); ctx.closePath(); ctx.fill();
      const ag = ctx.createLinearGradient(0, ay - 18, 0, ay + 4);
      ag.addColorStop(0, '#ffffff'); ag.addColorStop(1, col);
      ctx.fillStyle = ag; ctx.beginPath(); ctx.moveTo(0, ay - 18); ctx.lineTo(16, ay + 2); ctx.lineTo(-16, ay + 2); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = '900 10px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.fillText('VÝSTŘEL', 0, ay + 16);
      if (fire > 0) {
        const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, 60);
        fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.3, col); fg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = fire; ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 60, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        tn.fire = Math.max(0, fire - 0.04);
      }
    } else {
      // tajná chodba: odklopený poklop
      ctx.fillStyle = '#3a4150';
      ctx.save(); ctx.translate(-30, 0); ctx.rotate(-1.1);
      roundRect(ctx, 0, -4, 40, 7, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,102,0.8)'; ctx.font = 'bold 9px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('?', 20, 2.5);
      ctx.restore();
    }
    ctx.restore();
  }

  // výstup: ozdobný chrlič (trubka shora), podle světa
  drawSpout(x, y, col, t, flash) {
    const ctx = this.ctx, R = TUNNEL_R, th = this.theme?.ambient || 'none';
    ctx.save(); ctx.translate(x, y);
    const W = R + 6, top = -40;
    // ozdoby za chrličem
    if (th === 'ocean') {
      // lastura
      const sg = ctx.createRadialGradient(0, top + 8, 4, 0, top + 8, R + 30);
      sg.addColorStop(0, '#ffe3ef'); sg.addColorStop(1, '#e86fa4');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, top + 8, R + 30, Math.PI, TAU); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,30,80,0.5)'; ctx.lineWidth = 2;
      for (let k = 1; k < 9; k++) { const a = Math.PI + k * Math.PI / 9; ctx.beginPath(); ctx.moveTo(0, top + 8); ctx.lineTo(Math.cos(a) * (R + 30), top + 8 + Math.sin(a) * (R + 30)); ctx.stroke(); }
    } else if (th === 'volcano') {
      // rohy
      ctx.fillStyle = '#e9dcc3'; ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1.5;
      for (const sgn of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sgn * (W - 4), top + 10); ctx.quadraticCurveTo(sgn * (W + 30), top + 6, sgn * (W + 22), top - 30);
        ctx.quadraticCurveTo(sgn * (W + 14), top - 4, sgn * (W - 4), top + 24); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else if (th === 'forest') {
      // listy
      for (const [sgn, a] of [[-1, -0.6], [1, 0.5], [1, 1.2]]) {
        ctx.save(); ctx.translate(sgn * (W - 2), top + 14); ctx.rotate(a + (sgn < 0 ? Math.PI : 0));
        ctx.fillStyle = '#5fbf3a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -10, 30, 0); ctx.quadraticCurveTo(14, 10, 0, 0); ctx.fill();
        ctx.strokeStyle = '#2f7a1c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, 0); ctx.stroke();
        ctx.restore();
      }
    }
    // válcový límec (3D)
    const body = { space: ['#e0e6ff', '#6b70a8', '#1b1d38'], forest: ['#c79a62', '#6b4526', '#2a170a'], ocean: ['#d8fff9', '#2aa39b', '#0b3c3e'],
      volcano: ['#8a6a5e', '#3a2622', '#120a08'], ice: ['#ffffff', '#9fd4f2', '#3d6f99'] }[th] || ['#f0f3ff', '#7d879f', '#262b3a'];
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(ctx, -W + 6, top + 8, W * 2, -top - 2, 6); ctx.fill();
    const cg = ctx.createLinearGradient(-W, 0, W, 0);
    cg.addColorStop(0, body[2]); cg.addColorStop(0.22, body[0]); cg.addColorStop(0.5, body[1]); cg.addColorStop(1, body[2]);
    ctx.fillStyle = cg; ctx.fillRect(-W, top, W * 2, -top - 4);
    if (th === 'forest') { ctx.strokeStyle = 'rgba(30,15,5,0.5)'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 8, top + 2); ctx.lineTo(k * 8 + 2, -6); ctx.stroke(); } }
    if (th === 'volcano') { ctx.strokeStyle = `rgba(255,${120 + 60 * Math.sin(t * 3)},20,0.9)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-W + 6, top + 6); ctx.lineTo(-4, top + 18); ctx.lineTo(4, top + 12); ctx.lineTo(W - 6, top + 28); ctx.stroke(); }
    // horní a dolní obruč
    for (const yy of [top, -6]) {
      const rg = ctx.createLinearGradient(-W - 4, 0, W + 4, 0);
      rg.addColorStop(0, body[2]); rg.addColorStop(0.25, '#ffffff'); rg.addColorStop(0.55, col); rg.addColorStop(1, body[2]);
      ctx.fillStyle = rg; roundRect(ctx, -W - 4, yy - 4, (W + 4) * 2, 9, 4); ctx.fill();
    }
    if (th === 'space') {
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, top + 18, W + 20, 7, -0.12, 0.15, Math.PI - 0.15); ctx.stroke();
      for (const sgn of [-1, 1]) { ctx.fillStyle = Math.sin(t * 5 + sgn) > 0 ? '#fff' : col; ctx.beginPath(); ctx.arc(sgn * (W - 7), top + 18, 3, 0, TAU); ctx.fill(); }
    }
    // rozšířené ústí
    const lg = ctx.createLinearGradient(-W - 10, 0, W + 10, 0);
    lg.addColorStop(0, body[2]); lg.addColorStop(0.3, body[0]); lg.addColorStop(0.7, body[1]); lg.addColorStop(1, body[2]);
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(0, 0, W + 9, 9, 0, 0, TAU); ctx.fill();
    // nitro se září
    const ig = ctx.createRadialGradient(0, 0, 1, 0, 0, W);
    ig.addColorStop(0, '#ffffff'); ig.addColorStop(0.25, col); ig.addColorStop(1, '#05060c');
    ctx.globalAlpha = 0.55 + 0.45 * flash + 0.15 * Math.sin(t * 4);
    ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(0, 1, W - 3, 5.5, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    if (flash > 0) {
      const fg = ctx.createRadialGradient(0, 8, 2, 0, 8, 70);
      fg.addColorStop(0, col); fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = flash * 0.7; ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 8, 70, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (th === 'ice') {
      ctx.fillStyle = 'rgba(235,250,255,0.95)';
      for (let k = -2; k <= 2; k++) { const L = 10 + ((k * 7 + 11) % 9); ctx.beginPath(); ctx.moveTo(k * 9 - 4, 6); ctx.lineTo(k * 9 + 4, 6); ctx.lineTo(k * 9, 6 + L); ctx.closePath(); ctx.fill(); }
    }
    if (th === 'forest') {
      // muchomůrka na límci
      ctx.fillStyle = '#f4ead8'; ctx.fillRect(-W + 2, top - 10, 5, 8);
      ctx.fillStyle = '#e0302a'; ctx.beginPath(); ctx.arc(-W + 4.5, top - 9, 9, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; for (const [dx, dy] of [[-4, -13], [3, -12], [0, -16]]) { ctx.beginPath(); ctx.arc(-W + 4.5 + dx, top + dy, 1.5, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }

  drawPlanet(body) {
    const ctx = this.ctx, r = body.circleRadius, x = body.position.x, y = body.position.y, th = this.theme, t = performance.now() / 1000;
    const deco = th?.deco || 'planet';
    ctx.save();
    if (deco === 'mushroom') {
      // světluška
      const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.4);
      g.addColorStop(0, 'rgba(240,255,150,0.95)'); g.addColorStop(0.35, 'rgba(200,255,90,0.6)'); g.addColorStop(1, 'rgba(200,255,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fbffd8'; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.fill();
    } else if (deco === 'anemone') {
      // medúza
      ctx.strokeStyle = 'rgba(255,190,240,0.7)'; ctx.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.35, y); for (let q = 1; q <= 4; q++) ctx.lineTo(x + k * r * 0.35 + Math.sin(t * 4 + q + k) * 4, y + q * r * 0.45); ctx.stroke(); }
      const g = ctx.createRadialGradient(x, y - r * 0.3, 2, x, y, r);
      g.addColorStop(0, '#ffe6fb'); g.addColorStop(1, 'rgba(220,120,255,0.55)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.quadraticCurveTo(x, y + r * 0.4, x - r, y); ctx.fill();
    } else if (deco === 'egg') {
      // ohnivá koule
      const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.2);
      g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.3, 'rgba(255,170,40,0.9)'); g.addColorStop(0.6, 'rgba(255,60,0,0.45)'); g.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fill();
      if (Math.random() < 0.4) this.particles.push({ k: 'dot', x, y, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 60, life: 0.5, s: 3, color: '#ffb23a', nog: true });
    } else if (deco === 'globe') {
      // sněhová koule
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a9cfee');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    } else {
      // planeta s prstencem
      const hue = (body.planetSeed || 0) % 360;
      const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
      g.addColorStop(0, `hsl(${hue},90%,80%)`); g.addColorStop(1, `hsl(${hue},70%,25%)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = `hsla(${(hue + 40) % 360},90%,80%,0.8)`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.45, -0.4, 0, TAU); ctx.stroke();
    }
    if (body.flash > 0) {
      ctx.globalAlpha = body.flash; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, TAU); ctx.stroke();
      body.flash = Math.max(0, body.flash - 0.06);
    }
    ctx.restore();
  }

  drawCrystal(body) {
    const ctx = this.ctx, v = body.vertices, x = body.position.x, y = body.position.y;
    const col = this.theme?.c.accent || '#bff6ff';
    const shake = body.press > 0.4 ? (Math.random() - 0.5) * body.press * 3 : 0;
    ctx.save(); ctx.translate(shake, 0);
    ctx.beginPath(); ctx.moveTo(v[0].x, v[0].y); for (const p of v) ctx.lineTo(p.x, p.y); ctx.closePath();
    const g = ctx.createLinearGradient(x, y - 30, x, y + 30);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col); g.addColorStop(1, '#1a2040');
    ctx.globalAlpha = 0.9; ctx.fillStyle = g; ctx.shadowColor = col; ctx.shadowBlur = 18 + (body.flash || 0) * 30; ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    // fasety
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
    for (let k = 0; k < v.length; k += 2) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(v[k].x, v[k].y); ctx.stroke(); }
    // praskliny podle zbývajících zásahů
    const dmg = body.hpMax - body.hp;
    ctx.strokeStyle = 'rgba(20,10,30,0.8)'; ctx.lineWidth = 2;
    for (let k = 0; k < dmg; k++) { ctx.beginPath(); ctx.moveTo(x - 12 + k * 10, y - 22); ctx.lineTo(x - 4 + k * 8, y - 4); ctx.lineTo(x - 14 + k * 12, y + 18); ctx.stroke(); }
    ctx.restore();
    body.flash = Math.max(0, (body.flash || 0) - 0.05);
  }

  drawRollers(viewTop, viewBot) {
    const ctx = this.ctx;
    for (const ro of this.race.track.rollers) {
      if (ro.y < viewTop - 40 || ro.y > viewBot + 40) continue;
      const k = ro.body.rollerKind;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(ro.x + 4, ro.y + 6, ro.r, 0, TAU); ctx.fill();
      const gg = ctx.createRadialGradient(ro.x - ro.r * 0.3, ro.y - ro.r * 0.35, 1, ro.x, ro.y, ro.r);
      const base = k === 'turbo' ? ['#ffb3a6', '#e0442b', '#5c1408'] : k === 'slow' ? ['#b3d4ff', '#3a74c9', '#0f2750'] : ['#9aa6c4', '#3a4260', '#141824'];
      gg.addColorStop(0, base[0]); gg.addColorStop(0.5, base[1]); gg.addColorStop(1, base[2]);
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ro.x, ro.y, ro.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(ro.x, ro.y); ctx.rotate(ro.a);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2.5;
      for (let q = 0; q < 3; q++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.moveTo(ro.r * 0.25, 0); ctx.lineTo(ro.r * 0.85, 0); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#d6dbe8'; ctx.beginPath(); ctx.arc(ro.x, ro.y, 4, 0, TAU); ctx.fill();
    }
  }

  // fronta: skleněný žlab (zadní / přední vrstva)
  drawPenGlass(viewTop, viewBot, front) {
    const ctx = this.ctx, t = this.race.time;
    const col = this.theme?.c.accent || '#7ef9ff';
    for (const pen of this.race.track.pens) {
      const tb = pen.tube;
      if (!tb || Math.max(tb.y1, tb.y2) + 80 < viewTop || Math.min(tb.y1, tb.y2) - 80 > viewBot) continue;
      const dx = tb.x2 - tb.x1, dy = tb.y2 - tb.y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }   // normála nahoru
      const h = tb.h;
      ctx.save(); ctx.lineCap = 'round';
      if (!front) {
        ctx.globalAlpha = 0.16; ctx.strokeStyle = col; ctx.lineWidth = h * 2;
        ctx.beginPath(); ctx.moveTo(tb.x1, tb.y1); ctx.lineTo(tb.x2, tb.y2); ctx.stroke();
        // světélka podél žlabu – běží k bráně, po startu zezelenají
        ctx.globalCompositeOperation = 'lighter';
        const go = pen.released, cnt = Math.floor(L / 34);
        for (let k = 0; k <= cnt; k++) {
          const f = k / cnt, br = Math.pow((Math.sin(t * (go ? 14 : 5) - k * 0.8) + 1) / 2, 3);
          ctx.globalAlpha = 0.15 + 0.7 * br; ctx.fillStyle = go ? '#5fffa0' : col;
          ctx.beginPath(); ctx.arc(tb.x1 + dx * f - nx * (h + 1), tb.y1 + dy * f - ny * (h + 1), 2.6, 0, TAU); ctx.fill();
        }
      } else {
        ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(tb.x1 + nx * h * 0.55, tb.y1 + ny * h * 0.55); ctx.lineTo(tb.x2 + nx * h * 0.55, tb.y2 + ny * h * 0.55); ctx.stroke();
        ctx.globalAlpha = 0.18; ctx.lineWidth = 10; ctx.stroke();
        ctx.globalAlpha = 0.9;
        const metal = this.style.wall;
        for (let d = 50; d < L - 20; d += 110) {
          const x = tb.x1 + ux * d, y = tb.y1 + uy * d, e = h + 8;
          ctx.lineCap = 'butt'; ctx.strokeStyle = metal.lo; ctx.lineWidth = 9;
          ctx.beginPath(); ctx.moveTo(x - nx * e, y - ny * e); ctx.lineTo(x + nx * e, y + ny * e); ctx.stroke();
          ctx.strokeStyle = metal.hi; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(x - nx * e - 2, y - ny * e - 2); ctx.lineTo(x + nx * e - 2, y + ny * e - 2); ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  drawPens(viewTop, viewBot) {
    const ctx = this.ctx, race = this.race, t = race.time;
    const racing = race.marbles.filter((m) => !m.finished && !m.trapped && !m.tunnel).length;
    const acc = this.theme?.c.accent || '#7ef9ff', gold = '#ffcf5a';
    for (const pen of race.track.pens) {
      if (pen.labelY < viewTop - 160 || pen.gy - 200 > viewBot) continue;
      // semafor na bráně: červená čeká, oranžová odpočet, zelená jede
      {
        const st = pen.released ? 2 : pen.releaseAt !== null ? 1 : 0;
        const hx = pen.gx - pen.s * 4, hy = pen.gy - 92;
        ctx.save(); ctx.translate(hx, hy);
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; roundRect(ctx, -11, -32, 30, 74, 9); ctx.fill();
        const cg = ctx.createLinearGradient(-15, 0, 15, 0);
        cg.addColorStop(0, '#0d0f16'); cg.addColorStop(0.3, '#4a5065'); cg.addColorStop(1, '#0d0f16');
        ctx.fillStyle = cg; roundRect(ctx, -15, -38, 30, 74, 9); ctx.fill();
        ctx.strokeStyle = gold; ctx.lineWidth = 1.5; ctx.stroke();
        [['#ff3b3b', 0], ['#ffb627', 1], ['#3dff86', 2]].forEach(([c, k]) => {
          const on = st === k && (k !== 1 || Math.sin(t * 12) > -0.3);
          const y = -24 + k * 23;
          if (on) { const g = ctx.createRadialGradient(0, y, 1, 0, y, 26); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, y, 26, 0, TAU); ctx.fill(); }
          const lg = ctx.createRadialGradient(-3, y - 3, 1, 0, y, 9);
          lg.addColorStop(0, on ? '#ffffff' : '#555'); lg.addColorStop(0.5, on ? c : '#2a2d38'); lg.addColorStop(1, on ? c : '#15171e');
          ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, y, 8.5, 0, TAU); ctx.fill();
        });
        ctx.restore();
      }
      // dělo u brány (3D)
      if (pen.launch === 'cannon') {
        const rec = pen.recoil || 0;
        ctx.save(); ctx.translate(pen.gx + pen.s * (30 - rec * 10), pen.gy + 14); ctx.scale(pen.s, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; roundRect(ctx, -30, -10, 66, 32, 12); ctx.fill();
        const bg = ctx.createLinearGradient(0, -16, 0, 16);
        bg.addColorStop(0, '#9aa3bd'); bg.addColorStop(0.35, '#3a4058'); bg.addColorStop(1, '#0d0f18');
        ctx.fillStyle = bg; roundRect(ctx, -34, -16, 64, 32, 14); ctx.fill();
        ctx.fillStyle = bg; roundRect(ctx, 22, -12, 24, 24, 6); ctx.fill();
        ctx.fillStyle = '#05060a'; ctx.beginPath(); ctx.ellipse(46, 0, 5, 10, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#ff8a1f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(18, -6); ctx.stroke();
        ctx.fillStyle = gold; for (const xx of [-24, -8, 8]) { ctx.beginPath(); ctx.arc(xx, 6, 2.5, 0, TAU); ctx.fill(); }
        ctx.restore();
        pen.recoil = Math.max(0, rec - 0.08);
      }
      const streaming = pen.stream && pen.stream.length;
      if (pen.released && pen.open >= 1 && !streaming && t - (pen.lastOut ?? -9) > 1.2) continue;
      const n = pen.arrivals.filter((m) => m.waiting).length;
      const need = Math.max(1, Math.min(pen.rule.n || n, racing));
      let big, color = '#ffb627', sub = ruleText(pen.rule);
      if (pen.released) {
        big = pen.launch === 'cannon' ? 'PAL!' : pen.launch === 'stream' ? `JEĎ! ${pen.outCount || 0}/${pen.arrivals.length}` : 'JEĎ!';
        color = '#5fe08a';
      } else if (pen.releaseAt !== null) {
        const left = Math.max(0, pen.releaseAt - t);
        big = left > 0.05 ? `START ZA ${Math.ceil(left)}` : 'START!';
        color = '#ff5a5a';
      } else big = `FRONTA ${n}/${need}`;
      // cedule jako ze zadního skla pinballu
      ctx.font = '900 30px Segoe UI, sans-serif';
      const w = Math.max(ctx.measureText(big).width, 250) + 54, H = 96;
      const x = pen.labelX, y = pen.labelY - 8;
      const x0 = x - w / 2, y0 = y - 44;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRect(ctx, x0 + 8, y0 + 12, w, H, 18); ctx.fill();
      ctx.fillStyle = shade(gold, -0.55); roundRect(ctx, x0 + 3, y0 + 6, w, H, 18); ctx.fill();          // bok
      const fg = ctx.createLinearGradient(0, y0, 0, y0 + H);
      fg.addColorStop(0, '#fff1b8'); fg.addColorStop(0.4, gold); fg.addColorStop(1, '#7a5512');
      ctx.fillStyle = fg; roundRect(ctx, x0, y0, w, H, 18); ctx.fill();                                   // rám
      const ig = ctx.createLinearGradient(0, y0 + 8, 0, y0 + H - 8);
      ig.addColorStop(0, '#2a1450'); ig.addColorStop(1, '#07040f');
      ctx.fillStyle = ig; roundRect(ctx, x0 + 8, y0 + 8, w - 16, H - 16, 12); ctx.fill();
      // běžící žárovky po obvodu
      const per = 2 * (w + H), nb = Math.floor(per / 20);
      for (let k = 0; k < nb; k++) {
        let d = (k / nb) * per, bx, by;
        if (d < w) { bx = x0 + d; by = y0 + 4; } else if ((d -= w) < H) { bx = x0 + w - 4; by = y0 + d; }
        else if ((d -= H) < w) { bx = x0 + w - d; by = y0 + H - 4; } else { d -= w; bx = x0 + 4; by = y0 + H - d; }
        const lit = ((k + Math.floor(t * (pen.released ? 14 : 6))) % 3) === 0;
        ctx.fillStyle = lit ? '#ffffff' : 'rgba(120,80,20,0.9)';
        ctx.beginPath(); ctx.arc(bx, by, lit ? 3 : 2.2, 0, TAU); ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.shadowColor = color; ctx.shadowBlur = 16;
      ctx.fillStyle = color; ctx.fillText(big, x, y + 4);
      ctx.shadowBlur = 0;
      ctx.font = 'bold 13px Segoe UI, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(sub + (pen.launch === 'cannon' ? ' · 💥 DĚLO' : pen.launch === 'stream' ? ' · 🎱 PO JEDNÉ' : ' · 🚪 BRÁNA'), x, y + 24);
      // žárovky počtu kuliček ve frontě
      const nn = Math.min(need, 20), sp = Math.min(16, (w - 60) / nn);
      for (let k = 0; k < nn; k++) {
        const bx = x - ((nn - 1) * sp) / 2 + k * sp, by = y + 38;
        const lit = k < n || pen.released;
        const c2 = n >= need || pen.released ? '#5fffa0' : acc;
        ctx.fillStyle = lit ? c2 : 'rgba(255,255,255,0.12)';
        if (lit) { ctx.shadowColor = c2; ctx.shadowBlur = 8; }
        ctx.beginPath(); ctx.arc(bx, by, 4.2, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
      }
      // odpočet jako prstenec
      if (pen.releaseAt !== null && !pen.released) {
        const total = Math.max(1, pen.releaseAt - (pen.goT ?? (pen.goT = t)));
        const f = Math.max(0, Math.min(1, (pen.releaseAt - t) / total));
        ctx.strokeStyle = color; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(x0 + 34, y - 6, 15, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawMarble(m, pos) {
    const ctx = this.ctx, b = m.body, r = m.r;
    const race = this.race;
    let hop = 0;
    if (m.held && race.state === 'running' && race.time < 0) {
      // nervózní poskakování na roštu – odvážní skáčou víc
      hop = (m.risky ? 7 : 2.5) * Math.max(0, Math.sin(race.time * 9 + m.hopPh)) ** 2;
    }
    const x = b.position.x, y = b.position.y - hop;
    if (m.air && m.air.gx != null) {
      // skok: stín na zemi a kulička „blíž ke kameře" (větší) podle výšky letu
      const f = m.air.f || 0, lift = Math.sin(Math.PI * f);
      ctx.save();
      ctx.globalAlpha = 0.35 * (1 - lift * 0.5);
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(m.air.gx, m.air.gy + r * 0.8, r * (1 - lift * 0.35), r * 0.3, 0, 0, TAU); ctx.fill();
      ctx.restore();
      if (Math.random() < 0.6) this.particles.push({ k: 'star', x: x + (Math.random() - 0.5) * r, y: y + r * 0.6, vx: (Math.random() - 0.5) * 40, vy: 20, life: 0.4, s: 2.2, color: m.team.color || '#fff', nog: true });
      const sc = 1 + lift * 0.55;
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
      this.drawMarbleBody(m, x, y, r, pos);
      ctx.restore();
      return;
    }
    if (m.tunnel) {
      const c = m.tunnel, tn = c.tn;
      // hloubka: na zadní straně šroubovice menší a tmavší
      const dep = c.dep ?? 0, sc = 1 + dep * 0.1;
      const dl = Math.hypot(c.dx || 0, c.dy || 0) || 1, ux = (c.dx || 0) / dl, uy = (c.dy || 1) / dl;
      // rychlostní šmouhy za kuličkou
      if (c.v > 2.6 && tn.kind !== 'launch') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = m.team.color; ctx.lineCap = 'round';
        for (let k = 1; k <= 3; k++) { ctx.globalAlpha = 0.18 / k; ctx.lineWidth = r * (1.2 - k * 0.25); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * c.v * 7 * k, y - uy * c.v * 7 * k); ctx.stroke(); }
        ctx.restore();
      }
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
      this.drawMarbleBody(m, x, y, r, pos);
      if (tn.kind !== 'wire') {
        // kulička je za sklem: tónování barvou trubky + odlesk skla přes ni
        const col = this.tunnelColor(tn);
        ctx.globalAlpha = dep < 0 ? 0.42 : 0.2; ctx.fillStyle = dep < 0 ? '#050814' : col;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x - uy * r * 0.55 - ux * r * 0.8, y + ux * r * 0.55 * -1 - uy * r * 0.8); ctx.lineTo(x - uy * r * 0.55 + ux * r * 0.8, y - ux * r * 0.55 + uy * r * 0.8); ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        // kontakt s kolejnicemi: jiskřičky při rychlé jízdě
        if (c.v > 3.6 && Math.random() < 0.35) this.particles.push({ k: 'spark', x: x + uy * r * 0.8, y: y - ux * r * 0.8, vx: -ux * 80 + (Math.random() - 0.5) * 40, vy: -uy * 80 + 30, life: 0.25, s: 1.8, color: '#e8f4ff' });
      }
      ctx.restore();
      return;
    }
    if (m.captured) {
      // v černé díře: zmenšená a roztočená
      ctx.save(); ctx.translate(x, y); ctx.scale(0.55, 0.55); ctx.translate(-x, -y);
      m.roll += 0.4;
      this.drawMarbleBody(m, x, y, r, pos);
      ctx.restore();
      return;
    }
    const hf = m.hopFx != null ? race.time - m.hopFx : 9;
    if (hf >= 0 && hf < 0.55) {
      // boost po odrazu: zářivá stopa za kuličkou
      const vx = b.position.x - b.positionPrev.x, vy = b.position.y - b.positionPrev.y, vl = Math.hypot(vx, vy) || 1;
      const k = 1 - hf / 0.55;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (let i = 1; i <= 3; i++) {
        ctx.globalAlpha = 0.32 * k / i; ctx.strokeStyle = i === 1 ? '#ffffff' : m.team.color; ctx.lineWidth = r * (1.3 - i * 0.28);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (vx / vl) * (18 + vl * 9) * i, y - (vy / vl) * (18 + vl * 9) * i); ctx.stroke();
      }
      ctx.restore();
    }
    this.drawMarbleBody(m, x, y, r, pos);
  }

  drawMarbleBody(m, x, y, r, pos) {
    const ctx = this.ctx, b = m.body, race = this.race;
    if (m.inWater && !m.finished && Math.random() < 0.25) {
      this.particles.push({ k: 'bubble', x: x + (Math.random() - 0.5) * r, y: y - r * 0.5, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 40, life: 1 + Math.random() * 0.6, s: 1.5 + Math.random() * 3, color: '#dff4ff', nog: true });
    }
    // barevná záře pod kuličkou
    ctx.globalCompositeOperation = 'lighter';
    const ug = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2);
    ug.addColorStop(0, m.team.color); ug.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.16; ctx.fillStyle = ug; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (m.trapped && m.trapped.penalty) ctx.globalAlpha = 0.55;
    // měkký stín
    const sg = ctx.createRadialGradient(x + r * 0.3, y + r * 0.45, r * 0.2, x + r * 0.3, y + r * 0.45, r * 1.25);
    sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.45, r * 1.25, 0, TAU); ctx.fill();
    // záře vedoucí / sledované kuličky
    const followed = this.followTeam === m.team.id;
    if ((pos === 1 && !m.finished) || followed) {
      const gg = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.2);
      gg.addColorStop(0, followed ? 'rgba(255,182,39,0.45)' : 'rgba(255,214,102,0.35)'); gg.addColorStop(1, 'rgba(255,182,39,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.translate(x, y); ctx.rotate(m.roll);
    ctx.drawImage(this.ensureTexture(m.leg || m.team), -r, -r, r * 2, r * 2);
    ctx.restore();
    // sklo: lesk, odraz, tmavý okraj
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.6)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.08)');
    g.addColorStop(0.75, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,20,0.5)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.16, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.82, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    ctx.lineWidth = followed ? 3.5 : 1.8; ctx.strokeStyle = followed ? '#ffb627' : 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();

    ctx.globalAlpha = 1;
    // past: klec a odpočet
    if (m.trapped) {
      const tt = this.race.time, T = m.trapped;
      const left = Math.max(0, T.until - tt);
      // klec spadne shora s odskokem, na konci se zvedne
      const k = Math.min(1, (tt - (T.t0 ?? tt - 1)) / 0.45);
      const bounce = k < 1 ? 1 - Math.abs(Math.cos(k * Math.PI * 1.5)) * (1 - k) : 1;
      const lift = left < 0.4 ? (0.4 - left) / 0.4 : 0;
      const off = -(1 - bounce) * 110 - lift * 120;
      if (T.zone) {
        // kužel výstražného světla
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const cg = ctx.createLinearGradient(x, y - 160, x, y + r);
        cg.addColorStop(0, 'rgba(255,60,80,0)'); cg.addColorStop(1, `rgba(255,60,80,${0.22 + 0.1 * Math.sin(tt * 10)})`);
        ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(x - 10, y - 160); ctx.lineTo(x + 10, y - 160); ctx.lineTo(x + r + 22, y + r); ctx.lineTo(x - r - 22, y + r); ctx.closePath(); ctx.fill();
        ctx.restore();
        // řetěz ke kleci
        ctx.strokeStyle = '#9aa3b8'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(x, y - 170); ctx.lineTo(x, y + off - r * 1.2 - 12); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1 - lift * 0.6;
      this.drawCage(ctx, x, y - 2 + off, r + 7, 1, k < 1 ? 1 - k : 0);
      ctx.globalAlpha = 1;
      if (k < 1 && k > 0.6 && !T.dust) { T.dust = true; for (let i = 0; i < 10; i++) { const a = Math.PI + Math.random() * Math.PI; this.particles.push({ k: 'smoke', x: x + Math.cos(a) * r, y: y + r, vx: Math.cos(a) * 60, vy: -10, life: 0.6, s: 5, color: 'rgba(220,220,230,0.5)' }); } this.shake = Math.max(this.shake, 2); }
      ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r + 16, -Math.PI / 2, -Math.PI / 2 + TAU * (left / m.trapped.hold)); ctx.stroke();
      ctx.font = 'bold 16px Segoe UI'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffdddd';
      ctx.fillText(m.trapped.penalty ? `TREST ${Math.ceil(left)} s` : `${Math.ceil(left)} s`, x, y + r + 34);
    }

    // jmenovka
    if (this.cam.scale > 0.28) {
      const fav = this.favs?.has(m.team.id);
      const label = `${fav ? '★ ' : ''}${pos}. ${m.team.short || m.team.id}${m.leg ? ` ${m.legIdx + 1}/${m.team.legs.length} ${m.leg.short}` : ''}`;
      const fs = Math.max(14, 13 / this.cam.scale);
      ctx.font = `bold ${fs}px Segoe UI, sans-serif`;
      const w = ctx.measureText(label).width + 16;
      const lx = x - w / 2, ly = y - r - fs - 10;
      ctx.fillStyle = pos === 1 ? 'rgba(255,182,39,0.95)' : 'rgba(8,10,18,0.78)';
      roundRect(ctx, lx, ly, w, fs + 6, (fs + 6) / 2); ctx.fill();
      if (fav) {
        ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2.5; ctx.shadowColor = '#ffb627'; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
        // zlatý prstenec kolem oblíbené kuličky
        ctx.strokeStyle = 'rgba(255,210,74,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -this.race.time * 20;
        ctx.beginPath(); ctx.arc(x, y, r + 6, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = m.team.color; ctx.beginPath(); ctx.arc(lx + 7, ly + (fs + 6) / 2, 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = pos === 1 ? '#111' : '#fff'; ctx.textAlign = 'center';
      ctx.fillText(label, x + 3, y - r - 9);
    }
  }

  handleEvents() {
    const race = this.race;
    while (race.events.length) {
      const e = race.events.shift();
      if (e.type === 'finish') {
        const n = e.rank === 1 ? 160 : 30;
        const p = e.marble.body.position;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, s = 150 + Math.random() * (e.rank === 1 ? 560 : 220);
          this.particles.push({
            k: 'conf', x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 320, life: 1.6 + Math.random(), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14,
            s: 5 + Math.random() * 6, color: Math.random() < 0.5 ? e.marble.team.color : ['#fff', '#ffb627', '#5fe08a'][i % 3],
          });
        }
        if (e.rank === 1) { this.ring(p.x, p.y, '#ffb627', 220); this.shake = 10; }
      } else if (e.type === 'hop') {
        // odraz: obláček pod kuličkou a jiskry dozadu
        for (let i = 0; i < 9; i++) {
          const a = Math.PI / 2 + (Math.random() - 0.5) * 2.4;
          this.particles.push({ k: 'smoke', x: e.x - e.dir * 6, y: e.y - 4, vx: Math.cos(a) * 90 - e.dir * 60, vy: -Math.abs(Math.sin(a)) * 50, life: 0.35 + Math.random() * 0.25, s: 4 + Math.random() * 5, color: 'rgba(220,230,255,0.75)' });
        }
        for (let i = 0; i < 6; i++) {
          const a = (e.dir > 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.9, sp = 180 + Math.random() * 220;
          this.particles.push({ k: 'spark', x: e.x, y: e.y - 14, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.2 + Math.random() * 0.2, s: 2, color: i % 2 ? '#ffffff' : e.color });
        }
      } else if (e.type === 'ai') {
        // „myšlenka" kuličky: brzdí (!), vyráží (»), otáčí se po směru (↻), skáče přes soupeřku (⤴), souboj (⚔)
        this.particles.push({ k: 'text', text: e.sym, x: e.x, y: e.y, vx: 0, vy: -45, life: 0.8, s: 17, color: e.color, nog: true });
      } else if (e.type === 'nudge') {
        for (let i = 0; i < 8; i++) {
          const a = Math.random() * TAU;
          this.particles.push({ k: 'dot', x: e.x, y: e.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.5, s: 3, color: '#9aa6bf' });
        }
      } else if (e.type === 'spark') {
        for (let i = 0; i < 6; i++) {
          const a = Math.atan2(e.ny, e.nx) + (Math.random() - 0.5) * 1.8, s = 200 + Math.random() * 300 * e.f;
          this.particles.push({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.25 + Math.random() * 0.25, s: 2, color: '#ffe7a3' });
        }
      } else if (e.type === 'shot') {
        for (let i = 0; i < 14; i++) {
          const a = (e.s > 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 0.9, s = 150 + Math.random() * 380;
          this.particles.push({ k: 'smoke', x: e.x + e.s * 40, y: e.y + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.6 + Math.random() * 0.5, s: 8 + Math.random() * 10, color: i < 4 ? '#ffd27a' : '#9aa1b3' });
        }
        const pen = this.race.track.pens.find((p) => Math.abs(p.gx - e.x) < 2 && Math.abs(p.gy - e.y) < 2);
        if (pen) pen.recoil = 1;
        this.shake = Math.max(this.shake, 5);
      } else if (e.type === 'splash') {
        for (let i = 0; i < 18; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, sp = 120 + Math.random() * 260 * e.f;
          this.particles.push({ k: 'dot', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.4, s: 3 + Math.random() * 3, color: i % 3 ? '#bfe6ff' : '#ffffff' });
        }
        this.ring(e.x, e.y, 'rgba(200,240,255,0.8)', 50);
      } else if (e.type === 'score') {
        this.particles.push({ k: 'text', text: '+' + e.pts, x: e.x, y: e.y, vx: 0, vy: -70, life: 1.1, s: e.pts >= 500 ? 26 : 18, color: e.pts >= 1000 ? '#ffe066' : e.pts >= 500 ? '#ffffff' : (this.theme?.c.chase || '#ffe7a3'), nog: true });
      } else if (e.type === 'shatter' || e.type === 'crack' || e.type === 'grow') {
        const col = this.theme?.c.accent || '#bff6ff';
        const n = e.type === 'shatter' ? 26 : e.type === 'grow' ? 12 : 6;
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, sp = (e.type === 'shatter' ? 120 : 50) + Math.random() * 260;
          this.particles.push({ k: e.type === 'grow' ? 'dot' : 'shard', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.7 + Math.random() * 0.5, s: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16, color: i % 3 ? col : '#ffffff', nog: e.type === 'grow' });
        }
        if (e.type === 'shatter') { this.ring(e.x, e.y, col, 80); this.shake = Math.max(this.shake, 3); }
      } else if (e.type === 'launchFire') {
        const col = this.tunnelColor(e.tn);
        this.ring(e.x, e.y, '#ffffff', 60); this.ring(e.x, e.y, col, 110);
        for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, sp = 120 + Math.random() * 320; this.particles.push({ k: i % 3 ? 'spark' : 'star', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6, s: 3, color: i % 2 ? col : '#fff', nog: i % 3 === 0 }); }
        this.shake = Math.max(this.shake, 5);
      } else if (e.type === 'streamOut') {
        this.ring(e.x, e.y, '#5fffa0', 45);
        for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, sp = 40 + Math.random() * 90; this.particles.push({ k: 'star', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, s: 2.4, color: i % 2 ? '#5fffa0' : '#fff', nog: true }); }
      } else if (e.type === 'tunnelIn' || e.type === 'tunnelOut') {
        const col = this.tunnelColor(e.tn);
        const out = e.type === 'tunnelOut';
        this.ring(e.x, e.y, col, out ? 70 : 55);
        for (let i = 0; i < (out ? 26 : 14); i++) {
          const a = out ? Math.PI / 2 + (Math.random() - 0.5) * 2.2 : Math.random() * TAU, sp = 60 + Math.random() * (out ? 240 : 140);
          this.particles.push({ k: i % 4 ? 'dot' : 'star', x: e.x, y: e.y + (out ? 4 : 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (out ? 0 : 60), life: 0.6 + Math.random() * 0.5, s: 2.5 + Math.random() * 2.5, color: i % 3 ? col : '#ffffff', nog: true });
        }
        if (out) this.shake = Math.max(this.shake, 2);
      } else if (e.type === 'swallow' || e.type === 'eject') {
        const col = this.theme?.c.accent || '#b9a4ff';
        this.ring(e.x, e.y, col, e.type === 'eject' ? 80 : 140);
        if (e.type === 'eject') this.shake = Math.max(this.shake, 4);
      } else if (e.type === 'kickout') {
        this.ring(e.x, e.y, '#ffd24a', 70);
        for (let i = 0; i < 16; i++) { const a = Math.atan2(e.ny, e.nx) + (Math.random() - 0.5) * 1.6, sp = 100 + Math.random() * 220; this.particles.push({ k: i % 2 ? 'star' : 'spark', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.55, s: 3, color: i % 3 ? '#ffd24a' : '#fff', nog: i % 2 === 1 }); }
        this.shake = Math.max(this.shake, 2.5);
      } else if (e.type === 'saucerIn') {
        this.ring(e.x, e.y, '#ffffff', 40);
      } else if (e.type === 'dropHit') {
        const c = `hsl(${e.hue},100%,65%)`;
        this.ring(e.x, e.y, c, 45);
        for (let i = 0; i < 8; i++) { const a = Math.random() * TAU, sp = 60 + Math.random() * 120; this.particles.push({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4, s: 2.5, color: c }); }
      } else if (e.type === 'bankDown' || e.type === 'bankUp') {
        const c = `hsl(${e.hue},100%,65%)`;
        this.ring(e.x, e.y, c, e.type === 'bankDown' ? 140 : 70);
        if (e.type === 'bankDown') { for (let i = 0; i < 30; i++) { const a = Math.random() * TAU, sp = 80 + Math.random() * 260; this.particles.push({ k: 'star', x: e.x, y: e.y - 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.8, s: 3, color: i % 2 ? c : '#fff', nog: true }); } this.shake = Math.max(this.shake, 3); }
      } else if (e.type === 'startShot') {
        // výstřel startovní pistole: záblesk a kouř nad roštem
        this.ring(e.x, e.y, '#ffffff', 120); this.ring(e.x, e.y, '#ffd24a', 200);
        for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, sp = 40 + Math.random() * 160; this.particles.push({ k: 'smoke', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1 + Math.random() * 0.6, s: 8 + Math.random() * 10, color: 'rgba(230,230,240,0.5)' }); }
        this.shake = Math.max(this.shake, 6);
      } else if (e.type === 'leap') {
        const p = e.marble.body.position, col = e.marble.team.color || '#ffe066';
        this.ring(p.x, p.y, '#ffffff', 50); this.ring(p.x, p.y, col, 80);
        for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2, sp = 60 + Math.random() * 160; this.particles.push({ k: 'dot', x: p.x, y: p.y + e.marble.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, s: 3, color: '#d9d4c4' }); }
      } else if (e.type === 'leapLand') {
        this.ring(e.x, e.y, '#ffe066', 70); this.ring(e.x, e.y, '#ffffff', 110);
        for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, sp = 60 + Math.random() * 200; this.particles.push({ k: 'star', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.6, s: 3, color: i % 2 ? '#ffe066' : '#fff', nog: true }); }
        this.shake = Math.max(this.shake, 3);
      } else if (e.type === 'leapFail') {
        this.ring(e.x, e.y, '#ff3b3b', 80);
        for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, sp = 80 + Math.random() * 220; this.particles.push({ k: 'spark', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, s: 3, color: i % 2 ? '#ff6a3b' : '#ffd24a' }); }
        this.shake = Math.max(this.shake, 3);
      } else if (e.type === 'pitIn' || e.type === 'pitOut') {
        this.ring(e.x, e.y, e.type === 'pitIn' ? '#ff5a5a' : '#5fe08a', 60);
        for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, sp = 20 + Math.random() * 60; this.particles.push({ k: 'smoke', x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.9, s: 6 + Math.random() * 6, color: 'rgba(200,200,210,0.45)' }); }
      } else if (e.type === 'jump') {
        const p = e.marble.body.position;
        this.ring(p.x, p.y, '#ff3b3b', 90);
        this.ring(p.x, p.y, '#ff3b3b', 150);
      } else if (e.type === 'warp') {
        this.ring(e.x, e.y, '#2bff9a', 90);
        this.ring(e.x2, e.y2, '#2bff9a', 120);
        for (let i = 0; i < 30; i++) {
          const a = Math.random() * TAU, s = 60 + Math.random() * 200;
          this.particles.push({ k: 'dot', x: e.x2, y: e.y2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.8, s: 4, color: '#7dffc4', nog: true });
        }
      }
    }
  }

  ring(x, y, color, R) { this.particles.push({ k: 'ring', x, y, vx: 0, vy: 0, life: 0.7, max: 0.7, R, color }); }

  drawParticles(realDt) {
    const ctx = this.ctx;
    for (const p of this.particles) {
      p.x += p.vx * realDt; p.y += p.vy * realDt; p.life -= realDt;
      if (p.k !== 'ring' && !p.nog) p.vy += (p.k === 'smoke' ? -60 : 650) * realDt;
      if (p.k === 'smoke') { p.vx *= 0.94; p.vy *= 0.94; p.s += realDt * 30; }
      const a = Math.max(0, Math.min(1, p.life * (p.k === 'spark' ? 3 : 1)));
      ctx.globalAlpha = a;
      if (p.k === 'ring') {
        const f = 1 - p.life / p.max;
        ctx.strokeStyle = p.color; ctx.lineWidth = 6 * (1 - f) + 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.R * f, 0, TAU); ctx.stroke();
      } else if (p.k === 'spark') {
        ctx.strokeStyle = p.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.k === 'smoke') {
        ctx.globalAlpha = a * 0.45; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill();
      } else if (p.k === 'text') {
        ctx.font = `900 ${p.s}px Segoe UI, sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
      } else if (p.k === 'shard') {
        p.rot += p.vr * realDt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * 0.5, 0); ctx.lineTo(0, p.s); ctx.lineTo(-p.s * 0.5, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (p.k === 'star') {
        const r = p.s * 1.8;
        ctx.fillStyle = p.color; ctx.beginPath();
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + p.life * 6, rr = k % 2 ? r * 0.3 : r; ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill();
      } else if (p.k === 'bubble') {
        p.vx += Math.sin(p.life * 9) * 6;
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.stroke();
      } else if (p.k === 'conf') {
        p.rot += p.vr * realDt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
    }
    ctx.globalAlpha = 1;
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
  }

  // ------------------------------------------------------------- minimapa
  miniTransform() {
    const t = this.race.track;
    const W = this.mini.width, H = this.mini.height;
    const h = t.bottom - t.top;
    const xm = t.xMin ?? 0, ww = (t.xMax ?? WORLD_W) - xm;
    const s = Math.min(W / ww, H / h);
    const ox = (W - ww * s) / 2 - xm * s;
    return { s, ox, top: t.top, xm, ww };
  }

  drawMinimap() {
    const { mctx: ctx, mini, race } = this;
    if (!race) return;
    const { s, ox, top, xm, ww } = this.miniTransform();
    if (!this.miniCache) {
      const c = document.createElement('canvas');
      c.width = mini.width; c.height = mini.height;
      const cx = c.getContext('2d');
      cx.fillStyle = '#080b12'; cx.fillRect(0, 0, c.width, c.height);
      cx.save(); cx.translate(ox, -top * s); cx.scale(s, s);
      race.track.sections.forEach((sec, k) => { cx.fillStyle = `hsla(${this.sectionHue[k]},40%,18%,1)`; cx.fillRect(sec.x0 ?? 0, sec.y0, (sec.x1 ?? WORLD_W) - (sec.x0 ?? 0), sec.y1 - sec.y0); });
      for (const body of race.track.bodies.concat(race.track.dynamic)) {
        if (body.kind === 'side') continue;
        cx.fillStyle = (STYLE[body.kind] || STYLE.wall).hi;
        const parts = body.parts.length > 1 ? body.parts.slice(1) : [body];
        for (const part of parts) {
          cx.beginPath();
          if (part.circleRadius) cx.arc(part.position.x, part.position.y, Math.max(part.circleRadius, 8), 0, TAU);
          else { const v = part.vertices; cx.moveTo(v[0].x, v[0].y); for (const p of v) cx.lineTo(p.x, p.y); }
          cx.fill();
        }
      }
      for (const wa of race.track.waters) { cx.fillStyle = 'rgba(60,160,255,0.55)'; cx.fillRect(wa.x0, wa.y0, wa.x1 - wa.x0, wa.yb - wa.y0); }
      for (const pen of race.track.pens) { cx.fillStyle = 'rgba(255,182,39,0.6)'; cx.fillRect(pen.x0 - 20, pen.y1 - 10, pen.x1 - pen.x0 + 40, 20); }
      cx.fillStyle = '#fff'; cx.fillRect(race.track.finishX0 ?? 0, race.track.finishY - 15, WORLD_W, 30);
      cx.restore();
      this.miniCache = c;
    }
    ctx.drawImage(this.miniCache, 0, 0);
    const c = this.cam, H = this.canvas.height;
    const vy0 = c.y - H / 2 / c.scale, vy1 = c.y + H / 2 / c.scale;
    const vx0 = c.x - this.canvas.width / 2 / c.scale, vw = this.canvas.width / c.scale;
    ctx.fillStyle = 'rgba(255,182,39,0.08)'; ctx.fillRect(ox + vx0 * s, (vy0 - top) * s, vw * s, (vy1 - vy0) * s);
    ctx.strokeStyle = 'rgba(255,182,39,0.85)'; ctx.lineWidth = 1.5 * this.dpr;
    ctx.strokeRect(ox + vx0 * s, (vy0 - top) * s, vw * s, (vy1 - vy0) * s);
    for (const m of race.marbles) {
      ctx.beginPath();
      ctx.arc(ox + m.body.position.x * s, (m.body.position.y - top) * s, 3.4 * this.dpr, 0, TAU);
      ctx.fillStyle = m.team.color; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    }
  }

  minimapToWorldY(clientY) {
    const r = this.mini.getBoundingClientRect();
    const { s, top } = this.miniTransform();
    return ((clientY - r.top) * this.dpr) / s + top;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}


// ---------------------------------------------------------------- ozdoby podle prostředí
function decoBumper(ctx, body, theme) {
  const r = body.circleRadius, x = body.position.x, y = body.position.y, c = theme.c;
  ctx.save();
  if (body.sun) {
    // slunce s paprsky
    const g = ctx.createRadialGradient(x, y, 2, x, y, r * 1.9);
    g.addColorStop(0, '#fff7d0'); g.addColorStop(0.4, theme.id === 'ice' ? '#bdf3ff' : '#ffc23a'); g.addColorStop(1, 'rgba(255,140,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 3;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05); ctx.lineTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); ctx.stroke(); }
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  switch (theme.deco) {
    case 'planet': {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let k = 0; k < 4; k++) ctx.fillRect(x - r, y - r * 0.7 + k * r * 0.42, r * 2, r * 0.14);
      ctx.restore(); ctx.save();
      ctx.strokeStyle = 'rgba(255,230,255,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.42, -0.35, 0.15 * Math.PI, 1.05 * Math.PI); ctx.stroke();
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = '#fff6e8';
      for (const [dx, dy, rr] of [[-0.4, -0.35, 0.2], [0.35, -0.4, 0.16], [0.05, 0.1, 0.22], [-0.45, 0.35, 0.13], [0.45, 0.3, 0.15]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); ctx.fill(); }
      break;
    }
    case 'anemone': {
      ctx.strokeStyle = '#ffd1ea'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.quadraticCurveTo(x + Math.cos(a + 0.25) * r * 1.3, y + Math.sin(a + 0.25) * r * 1.3, x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45); ctx.stroke(); }
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, TAU); ctx.fill();
      break;
    }
    case 'egg': {
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(255,220,120,0.35)';
      for (let k = 0; k < 9; k++) { const a = k * 2.4; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.22, 0, Math.PI); ctx.fill(); }
      ctx.restore(); ctx.save();
      ctx.strokeStyle = 'rgba(255,200,80,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - r * 0.9); ctx.lineTo(x - r * 0.05, y - r * 0.45); ctx.lineTo(x - r * 0.25, y - r * 0.1); ctx.stroke();
      break;
    }
    case 'globe': {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); ctx.lineTo(x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.15, -0.6, 0, TAU); ctx.fill();
      break;
    }
  }
  ctx.restore();
}

return { STYLE, drawRail, drawJoint, drawBody, Renderer };
})();

__m['custom-maps'] = (function () {
// Vlastní mapy z editoru – uložení v prohlížeči, export/import a sdílecí odkazy.
const { SEGMENTS, WORLD_W } = __m['track'];
const KEY = 'marble-cup-maps';
const MAX_ITEMS = 400;

function loadCustomMaps() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.map(sanitizeMap).filter(Boolean) : [];
  } catch { return []; }
}

function saveAll(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

function upsertMap(map) {
  const list = loadCustomMaps();
  const i = list.findIndex((m) => m.id === map.id);
  if (i >= 0) list[i] = map; else list.push(map);
  saveAll(list);
}

function deleteMap(id) { saveAll(loadCustomMaps().filter((m) => m.id !== id)); }

function newMapId() { return 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

// ---------------------------------------------------------------- validace
const num = (v, min, max, def) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

function sanitizeItem(it) {
  if (!it || typeof it !== 'object') return null;
  const X = (v) => num(v, 0, WORLD_W, WORLD_W / 2), Y = (v) => num(v, 0, 3000, 0);
  switch (it.t) {
    case 'ramp': return { t: 'ramp', x1: X(it.x1), y1: Y(it.y1), x2: X(it.x2), y2: Y(it.y2) };
    case 'peg': return { t: 'peg', x: X(it.x), y: Y(it.y), r: num(it.r, 4, 20, 8) };
    case 'bumper': return { t: 'bumper', x: X(it.x), y: Y(it.y), r: num(it.r, 12, 60, 26) };
    case 'spinner': return { t: 'spinner', x: X(it.x), y: Y(it.y), r: num(it.r, 40, 300, 120), cross: !!it.cross };
    case 'seesaw': return { t: 'seesaw', x: X(it.x), y: Y(it.y), len: num(it.len, 100, 600, 300) };
    default: return null;
  }
}

function sanitizeEntry(e) {
  if (typeof e === 'string') return e === 'random' || (SEGMENTS[e] && e !== 'custom') ? e : null;
  if (e && typeof e === 'object' && e.type === 'custom') {
    const items = Array.isArray(e.items) ? e.items.slice(0, MAX_ITEMS).map(sanitizeItem).filter(Boolean) : [];
    return { type: 'custom', height: num(e.height, 150, 3000, 600), items };
  }
  return null;
}

function sanitizeMap(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.sequence)) return null;
  const sequence = m.sequence.slice(0, 60).map(sanitizeEntry).filter(Boolean);
  const id = typeof m.id === 'string' && /^[\w-]{1,40}$/.test(m.id) ? m.id : newMapId();
  return {
    id, custom: true,
    name: String(m.name || 'Moje mapa').slice(0, 40),
    desc: String(m.desc || '').slice(0, 200),
    sequence,
  };
}

// ---------------------------------------------------------------- sdílení
function encodeMap(map) {
  const { id, name, desc, sequence } = map;
  const json = JSON.stringify({ id, name, desc, sequence });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeMap(code) {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return sanitizeMap(JSON.parse(new TextDecoder().decode(bytes)));
}

function shareUrl(map) {
  const url = new URL('index.html', location.href);
  url.search = '';
  url.hash = 'map=' + encodeMap(map);
  return url.toString();
}

// Pokud stránka přišla se sdílenou mapou v adrese, uloží ji a vrátí její id.
function importFromHash() {
  const m = location.hash.match(/^#map=([\w-]+)$/);
  if (!m) return null;
  try {
    const map = decodeMap(m[1]);
    if (!map) return null;
    const existing = loadCustomMaps().find((q) => q.id === map.id);
    if (existing && JSON.stringify(existing.sequence) !== JSON.stringify(map.sequence)) map.id = newMapId();
    upsertMap(map);
    history.replaceState(null, '', location.pathname + location.search);
    return map.id;
  } catch { return null; }
}

return { loadCustomMaps, upsertMap, deleteMap, newMapId, sanitizeMap, encodeMap, decodeMap, shareUrl, importFromHash };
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

__m['music'] = (function () {
// Hudba ve stylu Commodore 64 (čip SID): tři hlasy – pulzní melodie s vibratem, rychlé arpeggio akordů
// (typické „cvrlikání" C64), oktávová basa – a šumové bicí. Všechno generované ve Web Audio, lehce „bitcrush".
// Intenzita podle fáze: kvalifikace, rošt, závod, finále, vítěz.

const N = (m) => 440 * 2 ** ((m - 69) / 12);
const _ = -1;
// melodie: 8 taktů po 16 šestnáctinách, a moll (Am – F – C – G, pak Am – F – G – E)
const LEAD = [
  [69, _, 72, _, 76, _, 74, 72, 74, _, 76, _, 69, _, _, _],
  [77, _, 76, _, 74, _, 72, _, 74, 76, 77, _, 76, _, 72, _],
  [72, _, 76, _, 79, _, 84, _, 83, _, 79, _, 76, _, 79, _],
  [79, _, 78, _, 79, _, 81, _, 83, _, _, _, 74, 76, 79, _],
  [81, _, 81, 83, 84, _, 81, _, 76, _, 81, _, 84, _, 88, _],
  [89, _, 88, _, 84, _, 81, _, 77, _, 81, _, 84, _, 81, _],
  [79, _, 83, _, 86, _, 83, _, 79, _, 74, _, 79, 81, 83, _],
  [80, _, 83, _, 88, _, 86, 84, 83, _, _, _, 76, _, 80, 83],
];
const CHORDS = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62],
  [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62], [40, 56, 59, 64]]; // basa + tóny akordu
const FANFARE = [[72, 0, 0.1], [76, 0.1, 0.1], [79, 0.2, 0.1], [84, 0.3, 0.45], [79, 0.8, 0.1], [84, 0.9, 0.1], [88, 1.0, 0.9]];

const MODES = {
  off: { vol: 0 },
  qual: { bpm: 120, kick: 1, snare: 0, hat: 1, bass: 1, arp: 1, lead: 0, vol: 0.55 },
  grid: { bpm: 120, kick: 1, snare: 0, hat: 2, bass: 1, arp: 0, lead: 0, vol: 0.6 },
  race: { bpm: 140, kick: 1, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.8 },
  final: { bpm: 152, kick: 2, snare: 1, hat: 2, bass: 1, arp: 1, lead: 1, vol: 0.95 },
  win: { bpm: 128, kick: 1, snare: 1, hat: 1, bass: 1, arp: 1, lead: 1, vol: 0.7 },
};

class Music {
  constructor() {
    this.ctx = null;
    this.mode = 'off';
    this.want = 'off';
    this.enabled = localStorage.getItem('marble-music') !== '0';
    this.step = 0;
    this.nextT = 0;
  }

  // AudioContext jde vytvořit až po kliknutí uživatele
  ensure() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = (this.ctx = new AC());
      this.master = c.createGain(); this.master.gain.value = 0;
      // „bitcrush": hrubé kvantování amplitudy (zvuk osmibitového čipu)
      const crush = c.createWaveShaper(), curve = new Float32Array(1024), lv = 24;
      for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.round(x * lv) / lv; }
      crush.curve = curve;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; // filtr SIDu
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 4;
      this.master.connect(crush); crush.connect(lp); lp.connect(comp); comp.connect(c.destination);
      // šum pro bicí
      const len = c.sampleRate;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      // šum C64 je „zrnitý" – hodnota drží pár vzorků
      let v = 0;
      for (let i = 0; i < len; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
      // pulzní vlny s různou šířkou (25 %, 12,5 %) – SID je umí, Web Audio přes PeriodicWave
      this.pulse = [0.5, 0.25, 0.125].map((w) => {
        const n = 48, re = new Float32Array(n), im = new Float32Array(n);
        for (let k = 1; k < n; k++) { im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * w); re[k] = (2 / (k * Math.PI)) * (1 - Math.cos(k * Math.PI * w)) * 0; }
        return c.createPeriodicWave(re, im);
      });
      // ozvěna pro melodii
      this.delay = c.createDelay(1); this.delay.delayTime.value = 0.32;
      const fb = c.createGain(); fb.gain.value = 0.25;
      this.delay.connect(fb); fb.connect(this.delay); this.delay.connect(this.master);
      this.nextT = c.currentTime + 0.1;
      this.timer = setInterval(() => this.schedule(), 25);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.apply(this.want);
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('marble-music', this.enabled ? '1' : '0');
    if (this.enabled) this.ensure();
    else if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    return this.enabled;
  }

  setMode(m) {
    if (m === this.want) return;
    this.want = m;
    if (this.ctx && this.enabled) this.apply(m);
  }

  apply(m) {
    const prev = this.mode;
    this.mode = m;
    const cfg = MODES[m] || MODES.off;
    this.master.gain.setTargetAtTime(this.enabled ? 0.22 * cfg.vol : 0, this.ctx.currentTime, 0.4);
    if (m === 'win' && prev !== 'win') this.fanfare();
    if ((m === 'race' && prev !== 'final') || m === 'win') this.step = 0; // nová fáze začíná od začátku
  }

  schedule() {
    const c = this.ctx;
    if (!c || !this.enabled) return;
    const cfg = MODES[this.mode];
    if (!cfg || !cfg.bpm) { this.nextT = c.currentTime + 0.05; return; }
    const sixteenth = 60 / cfg.bpm / 4;
    while (this.nextT < c.currentTime + 0.12) {
      this.playStep(this.step, this.nextT, cfg, sixteenth);
      this.step = (this.step + 1) % 128;
      this.nextT += sixteenth;
    }
  }

  playStep(st, t, cfg, dur) {
    const bar = Math.floor(st / 16) % 8, s = st % 16;
    const ch = CHORDS[bar];
    // bicí: kopák = šum + rychle klesající puls, virbl = šum, hi-hat = krátký vysoký šum
    if (cfg.kick && (s % 4 === 0 || (cfg.kick > 1 && (s === 14 || s === 7)))) this.kick(t);
    if (cfg.snare && (s === 4 || s === 12 || (cfg.kick > 1 && s === 15))) this.snare(t);
    if (cfg.hat && (cfg.hat > 1 ? s % 2 === 1 : s % 4 === 2)) this.hat(t, s % 4 === 3 ? 0.16 : 0.1);
    // basa: oktávové skoky (typická C64 basa), pulz 25 %
    if (cfg.bass && s % 2 === 0) this.voice(this.pulse[1], [N(ch[0] + (s % 4 === 2 ? 12 : 0))], t, dur * 1.8, 0.3, 1400);
    // arpeggio: jeden hlas rychle střídá tóny akordu (50× za s) – zní jako akord
    if (cfg.arp && s % 4 === 0) this.voice(this.pulse[2], ch.slice(1).map((n) => N(n + 12)), t, dur * 3.6, 0.07, 5000);
    if (cfg.lead) {
      const n = LEAD[bar][s];
      if (n > 0) {
        let len = 1; while (s + len < 16 && LEAD[bar][s + len] === _ && len < 4) len++;
        this.voice(this.pulse[0], [N(n)], t, dur * len * 0.95, 0.11, 4200, true, len >= 2);
      }
    }
  }

  // hlas SIDu: pulzní vlna, obálka (rychlý nástup, pokles), volitelně arpeggio (více tónů) a vibrato
  voice(wave, freqs, t, d, v, cut, echo = false, vib = false) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.setPeriodicWave(wave);
    if (freqs.length > 1) {
      const sp = 1 / 50;
      let k = 0;
      for (let tt = t; tt < t + d; tt += sp, k++) o.frequency.setValueAtTime(freqs[k % freqs.length], tt);
    } else {
      o.frequency.setValueAtTime(freqs[0], t);
      if (vib) {
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freqs[0] * 0.012, t + Math.min(0.25, d * 0.6));
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + d + 0.05);
      }
    }
    fl.type = 'lowpass'; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(v * 0.6, t + Math.min(d * 0.5, 0.12));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.master);
    if (echo) { const eg = c.createGain(); eg.gain.value = 0.3; g.connect(eg); eg.connect(this.delay); }
    o.start(t); o.stop(t + d + 0.05);
  }

  tone(type, f, t, d, v, cut, echo = false) {
    if (type === 'square' && this.pulse) return this.voice(this.pulse[0], [f], t, d, v, cut, echo);
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f;
    fl.type = 'lowpass'; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(this.master);
    if (echo) { const eg = c.createGain(); eg.gain.value = 0.35; g.connect(eg); eg.connect(this.delay); }
    o.start(t); o.stop(t + d + 0.05);
  }

  kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.setPeriodicWave(this.pulse[0]);
    o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.09);
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.18);
    this.noiseHit(t, 0.02, 0.4, 'lowpass', 3000);
  }

  noiseHit(t, d, v, type, f) {
    const c = this.ctx, src = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    src.buffer = this.noise; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(fl); fl.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + d + 0.02);
  }
  snare(t) { this.noiseHit(t, 0.14, 0.5, 'bandpass', 2200); this.voice(this.pulse[1], [N(50)], t, 0.05, 0.15, 3000); }
  hat(t, v) { this.noiseHit(t, 0.03, v, 'highpass', 8000); }

  fanfare() {
    const t0 = this.ctx.currentTime + 0.05;
    for (const [n, at, d] of FANFARE) {
      this.voice(this.pulse[0], [N(n)], t0 + at, d, 0.15, 5000, true, d > 0.3);
      this.voice(this.pulse[2], [N(n - 12), N(n - 5), N(n)], t0 + at, d, 0.06, 5000);
    }
  }

  // krátké efekty: start, skok
  sfx(kind) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + 0.01;
    if (kind === 'beep') this.voice(this.pulse[0], [N(69)], t, 0.18, 0.15, 4000);
    else if (kind === 'go') { this.voice(this.pulse[0], [N(81)], t, 0.45, 0.18, 5000); this.noiseHit(t, 0.35, 0.6, 'lowpass', 900); }
    else if (kind === 'leap') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.setPeriodicWave(this.pulse[1]); o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(1200, t + 0.3); g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.4); }
    else if (kind === 'fail') { this.voice(this.pulse[1], [N(50)], t, 0.3, 0.15, 1500); this.voice(this.pulse[1], [N(45)], t + 0.15, 0.4, 0.15, 1500); }
  }
}

return { Music };
})();

__m['main'] = (function () {
// Hlavní smyčka a UI.
const { TEAMS, flagDataUrl } = __m['teams'];
const { MAPS, resolveSequence } = __m['maps'];
const { Race, STEP_MS } = __m['race'];
const { ruleText } = __m['track'];
const { Renderer } = __m['render'];
const { randomSeed, makeRng } = __m['rng'];
const { pickTheme } = __m['themes'];
const { loadCustomMaps, importFromHash } = __m['custom-maps'];
const { loadPieceMaps, pieceSequence } = __m['pieces'];
const { loadFreeMaps, freeSequence } = __m['free'];
const { Music } = __m['music'];
const $ = (id) => document.getElementById(id);
const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const CHAMP_KEY = 'marble-cup-championship';
const SIM_RATE = 0.8;      // závod běží o něco pomaleji než realita
const SLOWMO_RATE = 0.35;  // dramatické zpomalení před cílem

const renderer = new Renderer($('game'), $('minimap'));
// hudba: AudioContext se smí pustit až po kliknutí → zapne se při první interakci
const music = new Music();
document.addEventListener('pointerdown', () => music.ensure());
document.addEventListener('keydown', () => music.ensure());
const syncMusicBtn = () => { $('musicBtn').textContent = music.enabled ? '🎵 Hudba' : '🔇 Hudba'; $('musicBtn').classList.toggle('active', music.enabled); };
$('musicBtn').onclick = () => { music.toggle(); syncMusicBtn(); };
syncMusicBtn();
let lastLightsOn = -1;
function updateMusic() {
  if (!race) return;
  if (phase === 'qual') return music.setMode(Q.watch && !Q.skipping ? 'qual' : 'grid');
  if (phase === 'grid') return music.setMode('grid');
  if (race.state === 'finished') return music.setMode('win');
  if (race.time < 0) {
    const on = race.lightsOn();
    if (race.state === 'running' && on !== lastLightsOn && on > 0) music.sfx('beep');
    lastLightsOn = on;
    return music.setMode('grid');
  }
  if (lastLightsOn > 0) { music.sfx('go'); lastLightsOn = 0; }
  const lead = race.standings()[0];
  music.setMode(race.isDramatic() || (lead && race.progress(lead) > 0.82) ? 'final' : 'race');
}
let race = null;
let speed = 1;
let countdown = 0;
let acc = 0;
let resultsShown = false;
let phase = 'idle';   // qual (sólo jízdy) → grid (startovní rošt) → race
let Q = null;         // stav kvalifikace
// Živý závod ze Světa kuliček (world.html) – účastníci a trať přicházejí přes localStorage
const LIVE_KEY = 'marble-live-race', LIVE_RESULT_KEY = 'marble-live-result';
const live = new URLSearchParams(location.search).get('live') ? (() => { try { return JSON.parse(localStorage.getItem(LIVE_KEY)); } catch { return null; } })() : null;
const RACERS = live ? live.racers : TEAMS;
const flags = Object.fromEntries(RACERS.map((t) => [t.id, flagDataUrl(t)]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- UI setup
const sharedId = importFromHash(); // mapa ze sdíleného odkazu
const customMaps = loadCustomMaps();
// tratě z editoru dílů: start + díly (pevná podoba – trackSeed nezávislý na seedu závodu)
const pieceMaps = loadPieceMaps().map((m) => ({ id: m.id, name: m.name, desc: m.desc || 'Trať z editoru dílů.', theme: m.theme || undefined, sequence: pieceSequence(m), trackSeed: 'dil:' + m.id, pieces: true, wide: true, flow: false }));
// tratě z nové volné stavebnice
const freeMaps = loadFreeMaps().map((m) => ({ id: m.id, name: m.name, desc: m.desc || 'Trať ze stavebnice.', theme: m.theme || undefined, sequence: freeSequence(m), trackSeed: 'vol:' + m.id, freeMap: true, wide: true, flow: false }));
const allMaps = () => MAPS.concat(customMaps, pieceMaps, freeMaps);

function fillMapSelect() {
  const sel = $('mapSelect');
  const add = (parent, m) => { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; parent.appendChild(o); };
  const g0 = document.createElement('optgroup'); g0.label = 'Tratě světa (50)';
  MAPS.filter((m) => m.wide).forEach((m) => add(g0, m));
  sel.appendChild(g0);
  const g1 = document.createElement('optgroup'); g1.label = 'Staré tratě';
  MAPS.filter((m) => !m.wide).forEach((m) => add(g1, m));
  sel.appendChild(g1);
  if (pieceMaps.length) {
    const g3 = document.createElement('optgroup'); g3.label = 'Moje tratě z editoru dílů';
    pieceMaps.forEach((m) => add(g3, { ...m, name: '🧩 ' + m.name }));
    sel.insertBefore(g3, sel.firstChild);
  }
  if (freeMaps.length) {
    const g4 = document.createElement('optgroup'); g4.label = 'Moje tratě ze stavebnice';
    freeMaps.forEach((m) => add(g4, { ...m, name: '🎢 ' + m.name }));
    sel.insertBefore(g4, sel.firstChild);
  }
  if (customMaps.length) {
    const g2 = document.createElement('optgroup'); g2.label = 'Moje mapy';
    customMaps.forEach((m) => add(g2, { ...m, name: '★ ' + m.name }));
    sel.appendChild(g2);
  }
}
fillMapSelect();

const params = new URLSearchParams(location.search);
const wantedMap = sharedId || params.get('map');
if (wantedMap && allMaps().some((m) => m.id === wantedMap)) $('mapSelect').value = wantedMap;
$('editorLink').onclick = () => {
  const m = allMaps().find((q) => q.id === $('mapSelect').value);
  location.href = m?.custom ? 'editor-sekce.html?map=' + encodeURIComponent(m.id) : 'editor.html' + (m?.freeMap ? '?map=' + encodeURIComponent(m.id) : '');
};
if (params.get('seed')) $('seedInput').value = params.get('seed');

document.querySelectorAll('#speedGroup button').forEach((btn) => {
  btn.onclick = () => {
    speed = parseFloat(btn.dataset.speed);
    document.querySelectorAll('#speedGroup button').forEach((b) => b.classList.toggle('active', b === btn));
  };
});
$('cameraSelect').onchange = (e) => {
  renderer.mode = e.target.value;
  if (renderer.mode === 'team' && !renderer.followTeam && race) renderer.followTeam = race.standings()[0].team.id;
  if (renderer.mode === 'free') renderer.freeY = renderer.cam.y;
};
$('game').addEventListener('wheel', (e) => {
  e.preventDefault();
  setCamera('free');
  renderer.freeY = (renderer.freeY ?? renderer.cam.y) + e.deltaY * 1.5;
}, { passive: false });
$('minimap').addEventListener('click', (e) => {
  if (!race) return;
  setCamera('free');
  renderer.freeY = renderer.minimapToWorldY(e.clientY);
});

function setCamera(mode) {
  renderer.mode = mode;
  $('cameraSelect').value = mode;
  if (typeof renderFavBar === 'function' && favBar) renderFavBar();
}

$('startBtn').onclick = startRace;
$('introStart').onclick = startRace;
$('resetChamp').onclick = () => {
  if (confirm('Opravdu vynulovat šampionát?')) { localStorage.removeItem(CHAMP_KEY); renderChamp(); }
};

// ---------------------------------------------------------------- závod
// Každý závod začíná kvalifikací: kuličky jedou po jedné krátký okruh (první etapa trati).
// Podle časů se seřadí startovní rošt, pak hlavní závod se startovními světly.
function startRace(opts = {}) {
  const map = live ? { id: 'live', name: live.title, desc: `📍 ${live.venue} · živý přenos ze Světa kuliček`, sequence: live.seq, flow: false, trackSeed: live.trackSeed || null }
    : allMaps().find((m) => m.id === $('mapSelect').value) || MAPS[0];
  let seed = live ? live.seed : opts.seed ?? $('seedInput').value.trim();
  if (!seed) seed = randomSeed();
  // pevná trať (50 tratí světa): podoba trati nezávisí na seedu závodu – kuličky se ji můžou naučit
  const trackSeed = map.trackSeed || seed;
  const seq = resolveSequence(map, makeRng(trackSeed));
  const theme = pickTheme(live ? live.theme : $('themeSelect').value || map.theme, trackSeed);
  // kvalifikace jede po stejné trati jako závod (stejný seed a velikost pole); sledovat ji jde volitelně
  const watch = $('watchQual').checked;
  Q = { map, seed, order: makeRng(seed + ':poradi').shuffle(RACERS), idx: 0, times: new Map(), next: null, skipping: !watch, watch, theme, trackSeed };
  void seq;
  $('seedLabel').textContent = `${map.name.startsWith(theme.icon) ? '' : theme.icon + ' '}${map.name} · seed: ${seed}`;
  $('intro').classList.add('hidden');
  $('results').classList.add('hidden');
  $('banner').classList.add('hidden');
  $('feed').innerHTML = '';
  lastLeadMsg = -99; lastBanner = -99;
  if (!live) {
    const url = new URL(location.href);
    url.searchParams.set('map', map.id); url.searchParams.set('seed', seed);
    history.replaceState(null, '', url);
  }
  phase = 'qual';
  buildStandings(RACERS);
  qualBar.classList.remove('hidden');
  if (watch) startQualRun();
  else startGhostQual(RACERS);
}

// rychlá (nesledovaná) kvalifikace: všechny zbylé kuličky jedou naráz jako „duchové" – navzájem se nedotknou
function startGhostQual(teams) {
  Q.skipping = true; Q.ghost = true; Q.next = null;
  race = new Race({ map: Q.map, seed: `${Q.seed}:q`, teams, qual: true, ghost: true, trackSeed: Q.trackSeed, fieldSize: RACERS.length, theme: Q.theme });
  race.start();
  updateQualBar();
}

function startQualRun() {
  const team = Q.order[Q.idx];
  race = new Race({ map: Q.map, seed: `${Q.seed}:q:${team.id}`, teams: [team], qual: true, trackSeed: Q.trackSeed, fieldSize: RACERS.length, theme: Q.theme });
  race.start();
  resultsShown = false; acc = 0;
  if (!Q.skipping) {
    renderer.setRace(race);
    if (renderer.mode === 'free' || renderer.mode === 'team') setCamera('auto');
    if (Q.idx === 0) $('mapInfo').innerHTML = `<b>Kvalifikace</b><br>Každá kulička jede sama po trati závodu: ${race.qualSections} ${race.qualSections === 1 ? 'úsek' : race.qualSections < 5 ? 'úseky' : 'úseků'} první etapy. Podle času se seřadí startovní rošt.`;
    say(`⏱ Kvalifikace ${Q.idx + 1}/${Q.order.length}: jede ${nm(race.marbles[0])}.`);
  }
  updateQualBar();
}

// dokončená sólo jízda → zapsat čas, pak další
function qualDone() {
  const m = race.marbles[0];
  const t = m.finished ? m.finishTime : null;
  Q.times.set(m.team.id, t);
  if (!Q.skipping) {
    const best = Math.min(...[...Q.times.values()].filter((v) => v !== null));
    const pos = [...Q.times.values()].filter((v) => v !== null && t !== null && v < t).length + 1;
    if (t === null) banner(`${esc(m.team.name)}<small>bez času</small>`, 'hot', 1800);
    else if (t <= best) { banner(`⏱ ${fmtTime(t)}<small>${esc(m.team.name)} · NEJLEPŠÍ ČAS</small>`, 'gold', 1900); say(`⏱ ${nm(m)} zajela ${fmtTime(t)} – nejlepší čas!`, 'hot'); }
    else { banner(`⏱ ${fmtTime(t)}<small>${esc(m.team.name)} · +${(t - best).toFixed(2)} s · průběžně ${pos}.</small>`, '', 1700); say(`⏱ ${nm(m)}: ${fmtTime(t)} (+${(t - best).toFixed(2)} s), průběžně ${pos}.`); }
  }
  Q.idx++;
  if (Q.idx >= Q.order.length) return finishQual();
  if (Q.skipping) startQualRun();
  else Q.next = performance.now() + 1900;
}

function skipQual() {
  if (phase !== 'qual' || Q.skipping) return;
  // zbytek kvalifikace naráz (rozjetá jízda se zahodí a pojede znovu s ostatními)
  startGhostQual(Q.order.filter((t) => !Q.times.has(t.id)));
}

function gridOrder() {
  return Q.order.slice().sort((a, b) => {
    const ta = Q.times.get(a.id), tb = Q.times.get(b.id);
    return (ta ?? 1e9) - (tb ?? 1e9);
  });
}

function finishQual() {
  phase = 'grid';
  Q.skipping = false; Q.ghost = false;
  qualBar.classList.add('hidden');
  const list = gridOrder();
  const best = Q.times.get(list[0].id);
  // hlavní závod se postaví hned – za tabulkou je vidět startovní rošt
  race = new Race({ map: Q.map, seed: Q.seed, teams: RACERS, grid: list.map((t) => t.id), theme: Q.theme, trackSeed: Q.trackSeed });
  renderer.setRace(race);
  if (renderer.mode === 'free') setCamera('auto');
  const rows = list.map((t, i) => {
    const v = Q.times.get(t.id);
    return `<tr class="${isFav(t.id) ? 'fav' : ''}"><td>${i + 1}.</td><td><img class="flag" src="${flags[t.id]}"> ${esc(t.name)}${isFav(t.id) ? ' ★' : ''}</td><td class="num">${v === null ? 'bez času' : i === 0 ? fmtTime(v) : '+' + (v - best).toFixed(2) + ' s'}</td></tr>`;
  }).join('');
  showBox(`<h2>🚦 Startovní rošt</h2>
    <div class="podium">Kvalifikace${Q.watch ? '' : ' (simulovaná)'} · pole position: <b>${esc(list[0].name)}</b></div>
    <div class="tbl${list.length > 10 ? ' cols' : ''}"><table>${rows}</table></div>`,
    `<button class="primary" id="goRace">🏁 Na start!</button>`);
  $('goRace').onclick = startMain;
  $('goRace').focus();
  say(`🅿 Pole position: ${'<b>' + esc(list[0].name) + '</b>'}.`, 'big');
}

// overlay s výsledky: obsah se posouvá uvnitř, tlačítka jsou vždy vidět dole
function showBox(body, buttons) {
  $('results').innerHTML = `<div class="box"><div class="body">${body}</div><div class="buttons">${buttons}</div></div>`;
  $('results').classList.remove('hidden');
}

function startMain() {
  $('results').classList.add('hidden');
  if (!race || race.qual || race.state !== 'ready') {
    race = new Race({ map: Q.map, seed: Q.seed, teams: RACERS, grid: gridOrder().map((t) => t.id), theme: Q.theme, trackSeed: Q.trackSeed });
    renderer.setRace(race);
  }
  if (renderer.mode === 'free') setCamera('auto');
  race.start();
  phase = 'race';
  // oblíbený jezdec od startu
  const fav = favsInRace()[0];
  if (fav && $('favFromStart').checked) { renderer.followTeam = fav.id; setCamera('team'); }
  renderFavBar();
  $('mapInfo').innerHTML = `<b>${esc(Q.map.name)}</b><br>${Q.theme.icon} ${esc(Q.theme.name)}<br>${esc(Q.map.desc || '')}<br><br>Úseků: ${race.sequence.filter((s) => s !== 'queue').length}<br>Etap: ${race.track.pens.length + 1}`;
  buildStandings(race.marbles.map((m) => m.team));
  resultsShown = false;
  acc = 0;
}

// lišta kvalifikace nad tratí
const qualBar = document.createElement('div');
qualBar.id = 'qualBar'; qualBar.className = 'hidden';
$('stage').appendChild(qualBar);
function qualPct() {
  if (!Q.ghost || !race) return Math.round(100 * Q.idx / Q.order.length);
  const done = Q.times.size + race.finishOrder.length;
  const tp = Math.min(0.95, Math.max(0, race.time) / 30);
  return Math.round(100 * Math.max(done / Q.order.length, (Q.times.size + tp * race.marbles.length) / Q.order.length));
}
function updateQualBar() {
  if (!Q) return;
  const t = Q.order[Q.idx];
  qualBar.innerHTML = Q.skipping
    ? `⏱ ${Q.watch ? 'Kvalifikace se dojíždí' : 'Simuluje se kvalifikace'}… <span class="qprog"><i style="width:${qualPct()}%"></i></span>`
    : `⏱ KVALIFIKACE · jízda ${Q.idx + 1}/${Q.order.length}${t ? ` · <img class="flag" src="${flags[t.id]}"> <b>${esc(t.name)}</b>` : ''} <button id="skipQual">⏩ Přeskočit kvalifikaci</button>`;
  const b = document.getElementById('skipQual');
  if (b) b.onclick = skipQual;
}

// startovní světla (malá lišta nahoře)
const lightsEl = document.createElement('div');
lightsEl.id = 'lightsHud'; lightsEl.className = 'hidden';
$('stage').appendChild(lightsEl);
function updateLights() {
  if (!race || race.state !== 'running' || race.time > 0.9) { lightsEl.classList.add('hidden'); return; }
  lightsEl.classList.remove('hidden');
  const on = race.lightsOn(), go = race.time >= 0;
  lightsEl.innerHTML = Array.from({ length: race.lights.n }, (_, k) => `<i class="${go ? 'go' : k < on ? 'on' : ''}"></i>`).join('') + (go ? '<b>START!</b>' : '');
}

function fmtTime(t) {
  t = Math.max(0, t);
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, '0')}`;
}

// ---------------------------------------------------------------- živé pořadí
const ROW_H = 50;
let rows = new Map();      // team.id -> { el, rank, flashUntil, deltaUntil, delta }

function buildStandings(teams) {
  const box = $('standings');
  box.innerHTML = '';
  rows = new Map();
  teams.forEach((team) => {
    const el = document.createElement('div');
    el.className = 'row' + (isFav(team.id) ? ' fav' : '');
    el.dataset.team = team.id;
    el.innerHTML = `<span class="pos"></span><img class="flag" src="${flags[team.id]}"><span class="nm"><span class="name" title="${team.name}">${team.name}</span><span class="sub"><span class="info"></span><span class="delta"></span></span></span><button class="star${isFav(team.id) ? ' on' : ''}" title="Oblíbený jezdec">${isFav(team.id) ? '★' : '☆'}</button>`;
    box.appendChild(el);
    rows.set(team.id, { el, rank: null, flashUntil: 0, deltaUntil: 0, delta: 0 });
  });
  box.style.height = teams.length * ROW_H + 'px';
}

// pořadí kvalifikace: zajeté časy, pak právě jedoucí, pak čekající
function renderQualStandings() {
  const cur = Q.order[Q.idx];
  const done = Q.order.filter((t) => Q.times.has(t.id)).sort((a, b) => (Q.times.get(a.id) ?? 1e9) - (Q.times.get(b.id) ?? 1e9));
  const wait = Q.order.filter((t) => !Q.times.has(t.id) && t !== cur);
  const list = done.concat(cur ? [cur] : [], wait);
  const best = done.length ? Q.times.get(done[0].id) : null;
  list.forEach((t, i) => {
    const r = rows.get(t.id);
    if (!r) return;
    if (r.rank !== i) { r.el.style.transform = `translateY(${i * ROW_H}px)`; r.rank = i; }
    r.el.querySelector('.pos').textContent = i + 1 + '.';
    r.el.querySelector('.delta').textContent = '';
    const v = Q.times.get(t.id);
    let info = '—';
    if (Q.times.has(t.id)) info = v === null ? 'bez času' : v === best ? fmtTime(v) : `+${(v - best).toFixed(2)} s`;
    else if (t === cur && race && race.qual) info = Q.skipping ? '…' : `⏱ ${fmtTime(race.time)}`;
    r.el.querySelector('.info').textContent = info;
    r.el.classList.toggle('leader', t === cur);
    r.el.classList.toggle('finished', Q.times.has(t.id));
    r.el.classList.remove('waiting', 'up', 'down', 'followed');
  });
  $('stageInfo').textContent = 'kvalifikace';
}

function renderStandings(now) {
  if (!race) return;
  if (phase === 'qual' || phase === 'grid') return renderQualStandings();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  if (followPlace && renderer.mode === 'team') {
    const t = list[followPlace - 1]?.team.id;
    if (t && t !== renderer.followTeam) { if (fpCand !== t) { fpCand = t; fpSince = now; } else if (now - fpSince > 700) { renderer.followTeam = t; fpCand = null; } }
  }
  if (live?.table && now - (lgLiveAt || 0) > 400) { lgLiveAt = now; renderLiveTable(list); }
  list.forEach((m, i) => {
    const r = rows.get(m.team.id);
    if (!r) return;
    const el = r.el;
    if (r.rank !== null && r.rank !== i && race.state !== 'ready') {
      const d = r.rank - i;
      r.delta = d; r.deltaUntil = now + 3000; r.flashUntil = now + 900;
      el.classList.toggle('up', d > 0); el.classList.toggle('down', d < 0);
    }
    if (r.rank !== i) { el.style.transform = `translateY(${i * ROW_H}px)`; r.rank = i; el.style.zIndex = 20 - i; }
    if (now > r.flashUntil) { el.classList.remove('up'); el.classList.remove('down'); }
    el.querySelector('.pos').textContent = i + 1 + '.';
    const dEl = el.querySelector('.delta');
    if (now < r.deltaUntil) { dEl.textContent = (r.delta > 0 ? '▲' : '▼') + Math.abs(r.delta); dEl.className = 'delta ' + (r.delta > 0 ? 'pos-up' : 'pos-down'); }
    else dEl.textContent = '';
    let info;
    if (m.finished) info = i === 0 ? fmtTime(m.finishTime) : `+${(m.finishTime - winnerT).toFixed(2)} s`;
    else if (m.dnf) info = 'DNF';
    else if (m.trapped) info = `🪤 ${Math.max(0, m.trapped.until - race.time).toFixed(0)} s`;
    else if (m.waiting) info = '⏸ fronta';
    else if (m.pit) info = '🔧 box';
    else if (m.air) info = '🦘 skok';
    else if (m.onGrid && race.time < 0.5) info = `rošt ${m.slot + 1}.`;
    else info = `${Math.round(race.progress(m) * 100)} %`;
    el.querySelector('.info').textContent = info;
    el.classList.toggle('finished', m.finished);
    el.classList.toggle('waiting', !!m.waiting && !m.finished);
    el.classList.toggle('leader', i === 0);
    el.classList.toggle('followed', renderer.followTeam === m.team.id && renderer.mode === 'team');
  });
  const pens = race.track.pens;
  const stage = pens.filter((p) => p.released).length + 1;
  $('stageInfo').textContent = pens.length ? `etapa ${Math.min(stage, pens.length + 1)}/${pens.length + 1}` : '';
}

// ---------------------------------------------------------------- živá ligová tabulka (jak by vypadala, kdyby závod teď skončil)
function renderLiveTable(list) {
  const T = live.table;
  if (!lgLiveBox) {
    lgLiveBox = document.createElement('section');
    lgLiveBox.id = 'lgLive';
    document.querySelector('aside.right').insertBefore(lgLiveBox, $('camBox').nextSibling);
  }
  const pos = new Map(list.map((m, i) => [m.team.id, i]));
  const before = T.rows.map((r, i) => ({ ...r, was: i }));
  const proj = before.map((r) => { const i = pos.get(r.id); const gain = i == null ? 0 : T.pts[i] ?? 0; return { ...r, gain, tot: r.p + gain, racing: i != null }; })
    .sort((a, b) => b.tot - a.tot || b.w - a.w || a.was - b.was);
  const n = proj.length, leftAfter = Math.max(0, T.left - 1), maxGain = leftAfter * T.pts[0];
  const safeIdx = n - T.down - 1, safe = T.down && safeIdx >= 0 ? proj[safeIdx].tot : null, upLine = T.up ? proj[T.up - 1].tot : null;
  const hint = (r, i) => {
    if (T.champ && i === 0) return proj[1] && r.tot - proj[1].tot > maxGain ? `<b class="gold">🏆 ${T.champ}!</b>` : `náskok ${r.tot - (proj[1]?.tot ?? 0)}`;
    if (T.champ && i > 0) { const g = proj[0].tot - r.tot; if (g <= maxGain && i < 6) return `na 1. −${g}`; }
    if (T.up && i < T.up) return leftAfter ? '⬆ postupové místo' : '<b class="upz">⬆ postup!</b>';
    if (T.up && i >= T.up && i < T.up + 3 && upLine - r.tot <= maxGain) return `na postup −${upLine - r.tot}`;
    if (T.down && i > safeIdx) { const g = safe - r.tot; return !leftAfter || g > maxGain ? '<b class="dnz">⬇ sestup</b>' : `⬇ na záchranu −${g}`; }
    if (T.champ && i > 0 && proj[0].tot - r.tot > maxGain && i < 4) return '<span class="muted">✖ titul</span>';
    return '';
  };
  lgLiveBox.innerHTML = `<h3>📊 ${esc(T.name)} – kdyby teď dojeli</h3><div class="muted small">${leftAfter ? `po tomto kole zbývá ${leftAfter} ${leftAfter < 5 ? 'kola' : 'kol'} · max +${maxGain} b.` : '🏁 poslední kolo sezóny!'}</div>
    <table class="lgl">${proj.map((r, i) => {
      const d = r.was - i, zone = T.champ && i === 0 ? 'ch' : T.up && i < T.up ? 'up' : T.down && i > safeIdx ? 'dn' : '';
      return `<tr class="${zone}${isFav(r.id) ? ' fav' : ''}${renderer.followTeam === r.id ? ' fol' : ''}" data-team="${r.id}"><td class="n">${i + 1}.</td><td class="d">${d > 0 ? `<span class="pos-up">▲${d}</span>` : d < 0 ? `<span class="pos-down">▼${-d}</span>` : ''}</td>
        <td class="nm">${isFav(r.id) ? '★ ' : ''}${esc(r.name)}</td><td class="n g">${r.racing ? '+' + r.gain : ''}</td><td class="n"><b>${r.tot}</b></td><td class="h">${hint(r, i)}</td></tr>`;
    }).join('')}</table>`;
}
document.addEventListener('click', (e) => {
  const tr = e.target.closest('#lgLive tr[data-team]');
  if (!tr || !teamById(tr.dataset.team)) return;
  followPlace = 0; renderer.followTeam = tr.dataset.team; setCamera('team');
});

$('standings').addEventListener('click', (e) => {
  const row = e.target.closest('.row');
  if (!row) return;
  if (e.target.closest('.star')) { toggleFav(row.dataset.team); return; }
  followPlace = 0;
  renderer.followTeam = row.dataset.team;
  setCamera('team');
});

// ---------------------------------------------------------------- oblíbení jezdci (vpravo dole, rychlé přepínání kamery)
const FAV_KEY = 'marble-favs', FAV_AUTO_KEY = 'marble-fav-auto', WATCH_QUAL_KEY = 'marble-watch-qual';
let favs = (() => { try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch { return []; } })();
const isFav = (id) => favs.includes(id);
// oblíbení ze Světa kuliček (kulička id 123 → jezdec 'M123') platí i v živém přenosu a naopak
const WFAV_KEY = 'marble-world-favs';
const worldFavs = () => { try { return JSON.parse(localStorage.getItem(WFAV_KEY)) || []; } catch { return []; } };
if (live) for (const id of worldFavs()) if (!favs.includes('M' + id)) favs.push('M' + id);
renderer.favs = new Set(favs);
const teamById = (id) => RACERS.find((t) => t.id === id);
const favsInRace = () => favs.map(teamById).filter(Boolean);
function toggleFav(id) {
  favs = isFav(id) ? favs.filter((f) => f !== id) : favs.concat(id);
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  if (live && /^M\d+$/.test(id)) {
    const wid = +id.slice(1), wf = worldFavs().filter((x) => x !== wid);
    localStorage.setItem(WFAV_KEY, JSON.stringify(isFav(id) ? wf.concat(wid) : wf));
  }
  const r = rows.get(id);
  if (r) { const b = r.el.querySelector('.star'); b.classList.toggle('on', isFav(id)); b.textContent = isFav(id) ? '★' : '☆'; r.el.classList.toggle('fav', isFav(id)); }
  renderer.favs = new Set(favs);
  renderFavBar();
}
// vpravo nahoře (nad tratí a startovkou): kamera + oblíbení
const camBox = document.createElement('section');
camBox.id = 'camBox';
camBox.innerHTML = '<h3>🎥 Kamera</h3>';
camBox.appendChild($('cameraSelect').closest('label'));
let followPlace = 0, fpCand = null, fpSince = 0;
let lgLiveAt = 0, lgLiveBox = null;
const favBar = document.createElement('div');
favBar.id = 'favBar';
camBox.appendChild(favBar);
document.querySelector('aside.right').prepend(camBox);
function renderFavBar() {
  const list = favsInRace();
  const cur = renderer.mode === 'team' ? renderer.followTeam : null;
  favBar.innerHTML = `<div class="fh">★ Oblíbení <label title="Na startu závodu kamera rovnou sleduje prvního oblíbeného"><input type="checkbox" id="favFromStart"${localStorage.getItem(FAV_AUTO_KEY) !== '0' ? ' checked' : ''}> od startu</label></div>` +
    (list.length ? list.map((t, i) => `<button data-fav="${t.id}" class="${cur === t.id ? 'active' : ''}" title="Klávesa ${i + 1}"><kbd>${i + 1}</kbd><img class="flag" src="${flags[t.id]}"> ${esc(t.name)}</button>`).join('')
      : '<div class="muted">Přidej si jezdce hvězdičkou ☆ v pořadí vlevo.</div>') +
    `<button data-fav="" class="${renderer.mode === 'auto' ? 'active' : ''}" title="Klávesa 0"><kbd>0</kbd>🏁 Čelo závodu</button>` +
    `<div class="fplace"><span>Sledovat místo:</span>${[1, 2, 3, 4].map((p) => `<button data-place="${p}" class="${followPlace === p && renderer.mode === 'team' ? 'active' : ''}" title="Kamera drží toho, kdo je právě ${p}. (Shift+${p})">${p}.</button>`).join('')}</div>`;
  $('favFromStart').onchange = (e) => localStorage.setItem(FAV_AUTO_KEY, e.target.checked ? '1' : '0');
}
favBar.addEventListener('click', (e) => {
  const pl = e.target.closest('button[data-place]');
  if (pl) { followPlaceN(+pl.dataset.place); return; }
  const b = e.target.closest('button[data-fav]');
  if (!b) return;
  followFav(b.dataset.fav);
});
// rychlá volba „sleduj, kdo je právě N." – kamera přeskočí, jakmile se pořadí na chvíli ustálí
function followPlaceN(n) {
  followPlace = n; fpCand = null;
  const t = race?.standings()[n - 1];
  if (t) renderer.followTeam = t.team.id;
  setCamera('team');
}
function followFav(id) {
  followPlace = 0;
  if (id) { renderer.followTeam = id; setCamera('team'); } else setCamera('auto');
  renderFavBar();
}
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, select, textarea')) return;
  if (e.shiftKey && /^Digit[1-4]$/.test(e.code)) return followPlaceN(+e.code.slice(5));
  if (e.key === '0') return followFav('');
  const k = parseInt(e.key, 10);
  if (k >= 1 && k <= 9) { const t = favsInRace()[k - 1]; if (t) followFav(t.id); }
  if (e.key === 'Enter') { const b = document.querySelector('#results:not(.hidden) .buttons button.primary'); if (b) b.click(); }
});
$('watchQual').checked = localStorage.getItem(WATCH_QUAL_KEY) === '1';
$('watchQual').onchange = (e) => localStorage.setItem(WATCH_QUAL_KEY, e.target.checked ? '1' : '0');

// ---------------------------------------------------------------- komentář a bannery
let bannerTimer = null, lastLeadMsg = -99, lastBanner = -99;

function banner(html, cls = '', dur = 2200) {
  const b = $('banner');
  b.className = cls;
  b.innerHTML = html;
  void b.offsetWidth; // restart animace
  b.classList.remove('hidden');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.add('hidden'), dur);
  lastBanner = race.time;
}

function say(text, cls = '') {
  const li = document.createElement('li');
  li.className = cls;
  li.innerHTML = `<span class="t">${fmtTime(race.time)}</span>${text}`;
  const feed = $('feed');
  feed.prepend(li);
  while (feed.children.length > 8) feed.lastChild.remove();
}

const nm = (m) => `<b>${m.team.name}</b>`;

function processFeed() {
  while (race.feed.length) {
    const e = race.feed.shift();
    if (race.qual && !['secret', 'trap', 'trapOut'].includes(e.type)) continue;
    switch (e.type) {
      case 'lights':
        say('🚦 Kuličky na roštu, rozsvěcují se světla…');
        break;
      case 'start':
        say('🟢 Světla zhasla – závod odstartoval!', 'big');
        break;
      case 'jump':
        say(`🚨 Předčasný start! ${nm(e.marble)} vyrazila ${e.early.toFixed(2)} s před zhasnutím – jde do boxu a startuje poslední.`, 'hot');
        banner(`🚨 PŘEDČASNÝ START!<small>${esc(e.marble.team.name)} · start z boxu</small>`, 'hot', 2400);
        break;
      case 'duel':
        say(`⚔ Souboj! ${nm(e.a)} se opřela do ${nm(e.b)} a bere si stopu.`);
        break;
      case 'leapGo':
        music.sfx('leap');
        say(`🦘 ${nm(e.marble)} riskuje SKOK přes startovní pole!`, 'hot');
        break;
      case 'leapLand':
        say(`🚀 Skok vyšel! ${nm(e.marble)} přeskočila ${e.gained} ${e.gained === 1 ? 'soupeřku' : e.gained < 5 ? 'soupeřky' : 'soupeřek'}.`, 'big');
        banner(`🦘 SKOK VYŠEL!<small>${esc(e.marble.team.name)} · +${e.gained} ${e.gained < 5 ? 'místa' : 'míst'}</small>`, 'gold', 2200);
        break;
      case 'leapFail':
        music.sfx('fail');
        say(`💥 Skok se nepovedl! ${nm(e.marble)} zakopla a startuje z boxu na konci pole.`, 'hot');
        banner(`💥 ULITÝ START!<small>${esc(e.marble.team.name)} · start z boxu</small>`, 'hot', 2200);
        break;
      case 'pitOut':
        say(`🔧 ${nm(e.marble)} vyjíždí z boxu – teď to bude dohánět.`);
        break;
      case 'bestStart':
        say(`⚡ Bleskový start: ${nm(e.marble)} – reakce ${Math.round(e.react * 1000)} ms.`);
        break;
      case 'portal':
        say(`🌀 ${nm(e.marble)} propadla kouzelnou bránou do bočního tunelu!`);
        break;
      case 'swallow':
        say(`🕳 ${nm(e.marble)} spadla do víru – ${esc(race.theme?.names?.blackhole || 'černá díra')} ji chvíli nepustí!`, 'hot');
        if (race.time - lastBanner > 4) banner(`🕳 ${esc((race.theme?.names?.blackhole || 'Černá díra').toUpperCase())}!<small>${esc(e.marble.team.name)}</small>`, 'hot', 1800);
        break;
      case 'penaltyOut':
        say(`🔓 ${nm(e.marble)} si odpykala trest a jede dál.`);
        break;
      case 'lead':
        if (race.time - lastLeadMsg > 2.5) {
          lastLeadMsg = race.time;
          say(`🔥 ${nm(e.marble)} se dostává do vedení${e.prev ? ` před ${e.prev.team.name}` : ''}!`, 'hot');
          if (race.time - lastBanner > 6) banner(`🔥 ${esc(e.marble.team.name)} VEDE!`, 'hot', 1600);
        }
        break;
      case 'queueFirst':
        say(`⏸ ${nm(e.marble)} je první ve frontě ${e.pen} – ${ruleText(e.rule).toLowerCase()}.`);
        break;
      case 'queueGo': {
        const w = Math.ceil(e.wait);
        if (w >= 3) say(`⏳ Fronta ${e.pen}: start za ${w} s – kdo nestihne, jede pozadu!`, 'big');
        else say(`⏳ Fronta ${e.pen}: ${e.missing ? `${e.missing} ${e.missing === 1 ? 'kulička chybí' : e.missing < 5 ? 'kuličky chybí' : 'kuliček chybí'}, nečeká se` : 'všechny jsou tu'} – start ${w > 0 ? `za ${w} s` : 'hned'}!`, 'big');
        if (w > 0) banner(`START ZA ${w} s<small>Fronta ${e.pen}${e.missing ? ` · ${e.missing} chybí` : ''}</small>`, '', 1800);
        break;
      }
      case 'release':
        if (e.launch === 'stream') {
          say(`🎱 Fronta ${e.pen} pouští kuličky po jedné – první ${nm(e.leader)}.`, 'big');
          banner(`🎱 PO JEDNÉ!<small>první ${esc(e.leader.team.name)}</small>`, '', 1800);
        } else if (e.launch === 'cannon') {
          say(`💥 Dělo! Fronta ${e.pen} střílí kuličky ven – první ${nm(e.leader)}.`, 'big');
          banner(`💥 DĚLO STŘÍLÍ!<small>první ${esc(e.leader.team.name)}</small>`, '', 2000);
        } else {
          say(`🚪 Brána ${e.pen} se zvedá! Ven se kutálí ${nm(e.leader)}${e.n > 1 ? `, poslední ve frontě ${nm(e.last)}` : ''}.`, 'big');
          banner(`🚪 BRÁNA SE OTEVÍRÁ!<small>první ${esc(e.leader.team.name)}</small>`, '', 1800);
        }
        break;
      case 'handoff':
        say(`🏃 Předávka ${e.leg}/${e.of}: ${nm(e.marble)} – ${esc(e.from.name)} → <b>${esc(e.to.name)}</b>`, e.leg === e.of ? 'big' : '');
        break;
      case 'secret':
        say(`🕳 ${nm(e.marble)} propadla TAJNOU CHODBOU – tunel ji pustí o kus níž!`, 'hot');
        banner(`🕳 TAJNÁ CHODBA!<small>${esc(e.marble.team.name)} zkracuje trať</small>`, 'gold', 2600);
        break;
      case 'trap':
        say(`🪤 ${nm(e.marble)} uvízla v pasti na ${Math.round(e.hold)} s!`, 'hot');
        banner(`🪤 PAST!<small>${esc(e.marble.team.name)} stojí ${Math.round(e.hold)} s</small>`, 'hot', 2400);
        break;
      case 'launch':
        say(`🚀 ${nm(e.marble)} spadla do PINBALLOVÉ PASTI – pružina ji vystřelí zpátky nahoru!`, 'hot');
        banner(`🚀 VÝSTŘEL ZPÁTKY!<small>${esc(e.marble.team.name)} letí o pár pater výš</small>`, 'hot', 2400);
        break;
      case 'trapOut':
        say(`🔓 ${nm(e.marble)} se dostala z pasti.`);
        break;
      case 'finish':
        if (e.rank === 1) {
          if (e.from >= 5) {
            say(`🤯 ZÁZRAK! ${nm(e.marble)} vyhrává z ${e.from}. místa na roštu!`, 'big');
            banner(`🤯 ZÁZRAK!<small>${esc(e.marble.team.name)} vyhrává z ${e.from}. místa!</small>`, 'gold', 4000);
          } else {
            say(`🏆 ${nm(e.marble)} vyhrává závod!`, 'big');
            banner(`🏆 ${esc(e.marble.team.name).toUpperCase()} VÍTĚZÍ!`, 'gold', 3500);
          }
        } else say(`🏁 ${nm(e.marble)} v cíli na ${e.rank}. místě${e.from - e.rank >= 3 ? ` (z ${e.from}. místa!)` : ''}.`);
        break;
      case 'photo':
        say(`📸 Fotofiniš! ${nm(e.a)} o ${e.gap.toFixed(2)} s před ${nm(e.b)}.`, 'hot');
        setTimeout(() => banner(`📸 FOTOFINIŠ!<small>rozdíl ${e.gap.toFixed(2)} s</small>`, 'hot', 2500), 900);
        break;
    }
  }
}

// ---------------------------------------------------------------- šampionát
function loadChamp() {
  try { return JSON.parse(localStorage.getItem(CHAMP_KEY)) || { races: 0, teams: {} }; } catch { return { races: 0, teams: {} }; }
}

function awardPoints() {
  const champ = loadChamp();
  champ.races++;
  race.standings().forEach((m, i) => {
    const t = (champ.teams[m.team.id] ||= { points: 0, wins: 0, podiums: 0 });
    if (m.finished) {
      t.points += POINTS[i] || 0;
      if (i === 0) t.wins++;
      if (i < 3) t.podiums++;
    }
  });
  localStorage.setItem(CHAMP_KEY, JSON.stringify(champ));
  renderChamp();
}

function renderChamp() {
  const champ = loadChamp();
  const rows = TEAMS.map((t) => ({ team: t, ...(champ.teams[t.id] || { points: 0, wins: 0, podiums: 0 }) }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins);
  $('champ').innerHTML = `<tr><th></th><th>Tým</th><th class="num">🥇</th><th class="num">Body</th></tr>` +
    rows.map((r, i) => `<tr><td>${i + 1}.</td><td><img class="flag" style="width:14px;height:14px;vertical-align:-2px" src="${flags[r.team.id]}"> ${r.team.name}</td><td class="num">${r.wins}</td><td class="num"><b>${r.points}</b></td></tr>`).join('') +
    `<tr><td colspan="4" class="muted" style="text-align:left">Odjeto závodů: ${champ.races}</td></tr>`;
}

function showResults() {
  if (live) return showLiveResults();
  awardPoints();
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  const medals = ['🥇', '🥈', '🥉'];
  const rows = list.map((m, i) => `<tr class="${isFav(m.team.id) ? 'fav' : ''}"><td>${medals[i] || i + 1 + '.'}</td><td>${favMark(m)}<img class="flag" src="${flags[m.team.id]}"> ${esc(m.team.name)}</td>
    <td class="muted">z ${m.slot + 1}.${startTag(m)}</td><td class="muted" title="Pinballové body za styl – do šampionátu se nepočítají">🎯 ${m.score.toLocaleString('cs')}</td>
    <td class="num">${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td>
    <td class="num">${m.finished ? '+' + (POINTS[i] || 0) : '0'} b.</td></tr>`).join('');
  const star = list.slice().sort((a, b) => b.score - a.score)[0];
  showBox(`<h2>🏁 Vítěz: ${esc(list[0].team.name)}</h2>
    <div class="podium">${esc(race.map.name)} · seed ${esc(race.seed)} · <span class="muted">do šampionátu ${POINTS.join('-')}</span>${star && star.score ? `<br>🎯 Cena za styl: <b>${esc(star.team.name)}</b> – ${star.score.toLocaleString('cs')} 🎯` : ''}${favSummary(list)}</div>
    <div class="tbl"><table>${rows}</table></div>`,
    `<button class="primary" id="nextRace">▶ Další závod</button><button id="replayRace">↻ Stejný seed znovu</button><button id="closeResults">Zavřít</button>`);
  $('nextRace').focus();
  $('nextRace').onclick = () => { $('seedInput').value = ''; startRace(); };
  $('replayRace').onclick = () => startRace({ seed: Q.seed });
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// výsledek živého závodu → zpět do světa
function showLiveResults() {
  const list = race.standings();
  const winnerT = race.finishOrder[0]?.finishTime;
  localStorage.setItem(LIVE_RESULT_KEY, JSON.stringify({
    raceId: live.raceId, day: live.day, order: list.map((m) => m.team.wid), times: list.map((m) => (m.finished ? +m.finishTime.toFixed(2) : null)),
  }));
  const medals = ['🥇', '🥈', '🥉'];
  const sc = live.scoring || { kind: 'pts', pts: POINTS };
  // svět zapisuje pořadí včetně DNF (dojeté seřazené časem, pak ostatní) – body tedy patří i neodjetým pozicím
  const award = (i) => sc.kind === 'pts' ? `+${sc.pts[i] ?? 0} b.`
    : sc.kind === 'advance' ? (i < sc.n ? '<span class="adv">✅ postup</span>' : '<span class="out">vypadává</span>')
      : (medals[i] || '–');
  const rows = list.map((m, i) => `<tr class="${isFav(m.team.id) ? 'fav' : ''}"><td>${medals[i] || i + 1 + '.'}</td><td>${favMark(m)}<img class="flag" src="${flags[m.team.id]}"> ${esc(m.team.name)}</td>
    <td class="muted">z ${m.slot + 1}.${startTag(m)}</td>
    <td class="num">${m.finished ? (i === 0 ? fmtTime(m.finishTime) : '+' + (m.finishTime - winnerT).toFixed(2) + ' s') : 'DNF'}</td><td class="num">${award(i)}</td></tr>`).join('');
  showBox(`<h2>🏁 ${list[0].team.legs ? 'Štafetu vyhrává' : 'Vítězí'}: ${esc(list[0].team.name)}</h2>
    <div class="podium">${esc(live.title)} · 📍 ${esc(live.venue)}${sc.label ? ` · <span class="muted">${esc(sc.label)}</span>` : ''}${favSummary(list)}</div>
    <div class="tbl"><table>${rows}</table></div>`,
    `<button class="primary" id="backWorld">🌍 Zapsat výsledek a zpět do světa</button><button id="closeResults">Zavřít</button>`);
  $('backWorld').focus();
  $('backWorld').onclick = () => { location.href = 'world.html'; };
  $('closeResults').onclick = () => $('results').classList.add('hidden');
}

// po konci závodu už se komentují jen nové události v cíli (žádné další)
function processFeedDrop() { race.feed = race.feed.filter((e) => e.type === 'finish' || e.type === 'end'); }

const favMark = (m) => (isFav(m.team.id) ? '<span class="favstar">★</span>' : '');
const favSummary = (list) => {
  const f = list.map((m, i) => [m, i]).filter(([m]) => isFav(m.team.id));
  return f.length ? `<div class="favsum">★ Tvoji oblíbení: ${f.map(([m, i]) => `<b>${i + 1}. ${esc(m.team.name)}</b>`).join(' · ')}</div>` : '';
};
const startTag = (m) => (m.jumped ? ' 🚨' : m.leapFailed ? ' 💥' : m.leaped ? ' 🦘' : '');

// ---------------------------------------------------------------- smyčka
const slowTag = document.createElement('div');
slowTag.id = 'slowmoTag'; slowTag.className = 'hidden'; slowTag.textContent = '◉ ZPOMALENÍ';
$('stage').appendChild(slowTag);
let last = performance.now();
function frame(now) {
  const realDt = Math.max(0, Math.min((now - last) / 1000, 0.1));
  last = now;

  if (race && phase === 'qual' && Q.skipping) {
    // přeskočená kvalifikace: dojet zbylé jízdy bez vykreslování (po kouscích, ať se UI nezasekne)
    const t0 = performance.now();
    while (phase === 'qual' && performance.now() - t0 < 28) {
      if (race.state === 'finished') {
        if (Q.ghost) {
          for (const m of race.marbles) Q.times.set(m.team.id, m.finished ? m.finishTime : null);
          Q.idx = Q.order.length;
          finishQual();
        } else qualDone();
      } else for (let i = 0; i < 180 && race.state !== 'finished'; i++) race.step();
    }
    if (Q.ghost && race) race.feed.length = 0;
    updateQualBar();
  } else if (race) {
    if (phase === 'qual' && Q.next && now >= Q.next) { Q.next = null; startQualRun(); }
    // po skončení fyzika ještě chvíli běží – poslední kulička normálně dopadne do cílové jámy
    const settling = race.state === 'finished' && race.time - (race.endT ?? race.time) < 8;
    if (race.state === 'running' || settling) {
      const slow = $('slowmo').checked && !race.qual && race.state === 'running' && race.isDramatic();
      slowTag.classList.toggle('hidden', !slow);
      acc += realDt * 1000 * speed * SIM_RATE * (slow ? SLOWMO_RATE : 1);
      let n = 0;
      while (acc >= STEP_MS && n < 200) { race.step(); acc -= STEP_MS; n++; }
      if (n >= 200) acc = 0;
      if (settling) processFeedDrop();
    }
    if (race.state === 'finished') slowTag.classList.add('hidden');
    if (race.state === 'finished' && !resultsShown) {
      resultsShown = true;
      if (phase === 'qual') qualDone();
      else if (phase === 'race') setTimeout(showResults, 3500);
    }
    $('timer').textContent = fmtTime(race.time);
    processFeed();
  }
  if (race) renderStandings(now);
  updateLights();
  updateMusic();
  renderer.draw(realDt);
  requestAnimationFrame(frame);
}

if (live) {
  document.body.classList.add('live');
  $('intro').querySelector('h1').textContent = live.title;
  $('intro').querySelector('p').innerHTML = `📍 ${esc(live.venue)} · živý přenos ze Světa kuliček<br>Výsledek se zapíše do světa místo simulace.`;
  $('champ').innerHTML = `<tr><td style="text-align:left">${RACERS.map((r) => `<div style="padding:3px 0"><img class="flag" style="width:16px;height:16px;vertical-align:-3px" src="${flags[r.id]}"> ${esc(r.name)} ${r.legs ? `<div class="muted" style="font-size:11px;padding-left:20px">${r.legs.map((l) => esc(l.name)).join(' → ')}</div>` : `<span class="muted">⌀${(r.radius * 2).toFixed(0)} · ${(r.weight * 20).toFixed(1)} g</span>`}</div>`).join('')}<p><a href="world.html" style="color:#ffb627">← zpět do světa bez závodu</a></p></td></tr>`;
  [...document.querySelectorAll('aside.right h3')].find((h) => h.textContent.includes('Šampionát')).firstChild.textContent = 'Startovka ';
  startRace();
} else renderChamp();
renderFavBar();
requestAnimationFrame(frame);
if (!live && (params.get('seed') || params.get('autostart') || sharedId)) startRace();

// pro ladění v konzoli
window.marble = { get race() { return race; }, get phase() { return phase; }, get Q() { return Q; }, startRace, startMain, skipQual, renderer, showResults, music, tick: (ms) => frame(last + ms) };

return {  };
})();
})();
