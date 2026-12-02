// MAPY – tady si můžeš tvořit vlastní tratě.
//
// Každá mapa je buď pevná sekvence segmentů (`sequence`), nebo náhodný výběr
// z `pool` o délce `length` [min, max]. Rozměry, úhly, rychlosti a pozice
// překážek se VŽDY losují podle seedu, takže i pevná mapa je pokaždé jiná.
//
// Dostupné segmenty:
//   zigzag      – klikaté rampy ze strany na stranu
//   pegs        – plinko pole kolíků
//   spinners    – rotující vrtule (jednoduché i křížové)
//   funnel      – trychtýř s úzkým hrdlem
//   bumpers     – odrážeče, které kuličky vystřelí
//   pistons     – posuvné plošiny
//   paddleWheel – mlýnek s lopatkami
//   seesaw      – houpačky (skutečná fyzika, naklápí se pod váhou)
//   split       – rozdvojka: dvě různé dráhy vedle sebe
//   random      – při každém závodě jiný náhodný segment
//   { type: 'custom', height, items: [...] } – ručně nakreslená sekce (z editoru map)
//
// Vlastní mapy z editoru (editor.html) se ukládají v prohlížeči. Když se ti
// nějaká líbí, exportuj ji jako JSON a vlož sem do pole MAPS.

export const ALL = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split'];

export const MAPS = [
  {
    id: 'random', name: '🎲 Náhodná trať', desc: 'Každý závod úplně nová trať ze všech překážek.',
    pool: ALL, length: [8, 11],
  },
  {
    id: 'klikatice', name: 'Klikatice', desc: 'Dlouhé klikaté rampy, trychtýře a rozdvojky.',
    sequence: ['zigzag', 'funnel', 'zigzag', 'pegs', 'zigzag', 'split', 'zigzag', 'funnel', 'zigzag'],
  },
  {
    id: 'plinko', name: 'Plinko údolí', desc: 'Kolíky, odrážeče – čistá loterie.',
    sequence: ['pegs', 'funnel', 'pegs', 'bumpers', 'pegs', 'split', 'bumpers', 'pegs'],
  },
  {
    id: 'tovarna', name: 'Továrna', desc: 'Vrtule, písty, mlýnky a houpačky.',
    sequence: ['zigzag', 'spinners', 'pistons', 'paddleWheel', 'seesaw', 'spinners', 'funnel', 'pistons', 'paddleWheel', 'zigzag'],
  },
  {
    id: 'chaos', name: '🔥 Chaos', desc: 'Extra dlouhá náhodná trať. Dlouhý závod.',
    pool: ALL, length: [13, 16],
  },
];

export function resolveSequence(map, rng) {
  // 'random' v sekvenci = při každém závodě se vylosuje jiný segment
  if (map.sequence) return map.sequence.map((it) => (it === 'random' ? rng.pick(ALL) : it));
  const n = rng.int(map.length[0], map.length[1]);
  const seq = [];
  for (let i = 0; i < n; i++) {
    let s;
    do { s = rng.pick(map.pool); } while (seq.length && s === seq[seq.length - 1]);
    seq.push(s);
  }
  return seq;
}
