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

export const MAPS = [
  {
    id: 'velky-svah', name: '🛤 Velký svah', desc: 'Nová trať bez omezení šířky: start na dlouhé rovince s mlýnkem, vlnkami, kladivy a závorou, kamera jede i do stran, dlouhé přejezdy se dvěma trasami nad sebou (led / písek), kladiva a závory, mírné svahy s obloukovými otočkami a rozcestí – zkratka, vlnovka nebo serpentina. Výhybky se přehazují po kuličkách i samy.',
    sequence: [{ type: 'prologue', dx: 2700 }, 'slopes', { type: 'traverse', dx: 4600 }, { type: 'routes', n: 2 }, 'pendulums', 'queue', { type: 'traverse', dx: 4600 }, { type: 'slopes', count: 5 },
      'spinners', { type: 'routes', n: 3 }, { type: 'traverse', dx: -4600 }, 'queue', 'drum', 'slopes', { type: 'traverse', dx: -4600 }, { type: 'routes', n: 3 }], flow: false,
  },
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
