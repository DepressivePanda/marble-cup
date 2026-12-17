// PROSTŘEDÍ (světy) – vzhled tratě, pozadí, materiály, názvy úseků a výběr překážek.
// Styl: kouzelný pinballový automat z herny – neonové hrany, běžící světla, záblesky, body za zásahy.

// barevná pomůcka: posun jasu hex barvy (-1 … 1)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  r = f(r); g = f(g); b = f(b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
const mat = (c, glow, stroke) => ({ fill: c, hi: shade(c, 0.55), lo: shade(c, -0.55), stroke: stroke || shade(c, -0.7), glow });

export const THEMES = {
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
export const THEME_IDS = Object.keys(THEMES);
// výbava pro staré tratě: obecné názvy prvků na kolejích
export const DEFAULT_KIT = { use: ['hammer', 'wheel', 'flaps', 'current', 'blocks', 'gate'], names: { hammer: 'KLADIVO', wheel: 'MLÝNEK', flaps: 'LÍTAČKY', current: 'PROUD', blocks: 'VYSKAKOVACÍ KAMENY', gate: 'ZÁVORA', fast: 'LED', slow: 'PÍSEK', jump: 'SKOK PŘES PROPAST' } };
export const kitOf = (t) => t?.kit || DEFAULT_KIT;

// materiály pro renderer (stejné klíče jako STYLE v render.js) + neonová záře
export function themeStyle(t) {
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
export function pickTheme(id, seed) {
  if (id && THEMES[id]) return THEMES[id];
  let h = 7;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return THEMES[THEME_IDS[h % THEME_IDS.length]];
}
