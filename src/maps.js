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

import { FLOW, MAGIC, PINBALL } from './track.js';
import { THEMES } from './themes.js';
import { makeRng } from './rng.js';

export const ALL = [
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
export const LEN_INFO = { S: { name: 'sprint', blocks: 4, t: 50 }, M: { name: 'střední', blocks: 6, t: 90 }, L: { name: 'dlouhá', blocks: 8, t: 125 }, XL: { name: 'maraton', blocks: 10, t: 160 } };
// svislé překážky, které se dají vložit mezi koleje (fungují v posunutém okně trati)
const VERT_OK = ['pendulums', 'spinners', 'drum', 'bumpers', 'pegs', 'zigzag', 'funnel', 'seesaw', 'pistons', 'tank', 'paddleWheel', 'rollers', 'geysers', 'fans', 'crystals'];

// Plán trati: startovní rovinka, pak střídání svahů, přejezdů (led/písek nebo skok přes propast), rozcestí
// a svislých překážek prostředí. Deterministický podle id mapy. queues: počet front (štafeta = předávky).
export function mapSequence(map, queues = null) {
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
export const WORLD_MAPS = [
  { id: 'velky-svah', name: 'Velký svah', icon: '🛤', theme: null, len: 'XL', lg: 1, t: 205 },
  ...W_MAPS.map(([id, name, theme, len, lg]) => ({ id, name, icon: THEMES[theme].icon, theme, len, lg: lg || null, t: LEN_INFO[len].t })),
];
export const mapById = (id) => WORLD_MAPS.find((m) => m.id === id) || null;
const worldMenu = W_MAPS.map(([id, name, theme, len, lg]) => {
  const th = THEMES[theme];
  const m = { id, name: `${th.icon} ${name}`, theme, len, wide: true, flow: false, trackSeed: 'mapa:' + id,
    desc: `${th.name} · ${LEN_INFO[len].name}${lg ? ` · napevno v kalendáři ${lg}. ligy` : ' · střídá se v ligách'}. ${th.desc}` };
  m.sequence = mapSequence({ id, theme, len });
  return m;
});

export const MAPS = [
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

export function resolveSequence(map, rng) {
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
export function addFlow(seq, rng, share = 0.5) {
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
