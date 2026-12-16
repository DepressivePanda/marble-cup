// Kuličky jako lidé: jména, pohlaví, geny, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 10 sezón po 100 dnech → 1 sezóna ≈ 1 lidský rok.

export const SEASON_DAYS = 100;
export const YEAR_DAYS = 1000;

import { NATIONS, natDev } from './nations.js';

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
export function genderLast(base, nat, sex) {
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
export const SEX_PHYS = { m: { r: 1, w: 1 }, f: { r: 0.95, w: 0.88 } };
export const SEX_ATTR = { m: {}, f: { speed: 0.86, accel: 0.87, stamina: 0.9 } };
export function derivePot(genes, sex = 'm', dev = 1) {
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
export function makeMarble(rng, { id, born, nat, sex, father = null, mother = null, used = {}, localName = false, school = false }) {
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
  if (age > ge.peakEnd) d *= Math.max(0.35, 1 - ge.decline * (age - ge.peakEnd) - 0.12 * (age - ge.peakEnd) ** 2);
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
