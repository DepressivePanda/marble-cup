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
  },
};
export const THEME_IDS = Object.keys(THEMES);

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
    planet:  mat(c.moving, c.moving),
    crystal: mat(c.accent, c.accent),
  };
}

// téma pro závod: daná mapa / volba hráče / náhodně podle seedu
export function pickTheme(id, seed) {
  if (id && THEMES[id]) return THEMES[id];
  let h = 7;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return THEMES[THEME_IDS[h % THEME_IDS.length]];
}
