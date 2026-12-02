// Kuličky jako lidé: jména, vzhled, vlastnosti, vývoj s věkem.
// Kulička žije zhruba desetinu lidského života (~8 let). 1 rok kuličky = 3 sezóny po 100 dnech.

export const SEASON_DAYS = 100;
export const YEAR_DAYS = 300;

export const NATIONS = {
  CAN: { name: 'Kanada', first: ['Connor', 'Sidney', 'Nathan', 'Mitch', 'Brayden', 'Cale', 'Ryan', 'Logan', 'Owen', 'Wyatt', 'Jordan', 'Tyler', 'Mason', 'Evan', 'Cole', 'Dylan', 'Shea', 'Brody'], last: ['McDavid', 'Crosby', 'Marner', 'Bedard', 'Point', 'Stone', 'Tavares', 'Bergeron', 'Giroux', 'Doughty', 'Pelletier', 'Tremblay', 'Gagnon', 'Roy', 'Fleury', 'Lafleur', 'Lemieux', 'Morin', 'Hall', 'Seguin'] },
  USA: { name: 'USA', first: ['Auston', 'Jack', 'Patrick', 'Brady', 'Cole', 'Matthew', 'Quinn', 'Jake', 'Adam', 'Kyle', 'Clayton', 'Chris', 'Zach', 'Trevor', 'Seth', 'Johnny', 'Luke', 'Noah'], last: ['Matthews', 'Eichel', 'Kane', 'Tkachuk', 'Caufield', 'Hughes', 'Guentzel', 'Fox', 'Keller', 'Larkin', 'Miller', 'Parise', 'Suter', 'Oshie', 'Werenski', 'Thompson', 'Connor', 'Hellebuyck', 'Gaudreau', 'Boldy'] },
  RUS: { name: 'Rusko', first: ['Alexandr', 'Nikita', 'Jevgenij', 'Artěmij', 'Kirill', 'Andrej', 'Vladimir', 'Igor', 'Pavel', 'Dmitrij', 'Ivan', 'Sergej', 'Michail', 'Valerij', 'Ilja', 'Jegor', 'Maxim', 'Vadim'], last: ['Ovečkin', 'Kučerov', 'Malkin', 'Panarin', 'Kaprizov', 'Vasilevskij', 'Šesťorkin', 'Tarasenko', 'Barabanov', 'Dacjuk', 'Fjodorov', 'Bure', 'Larionov', 'Makarov', 'Kovalčuk', 'Tretjak', 'Gusev', 'Michejev', 'Buchnevič', 'Orlov'] },
  CZE: { name: 'Česko', first: ['Jaromír', 'David', 'Tomáš', 'Jakub', 'Ondřej', 'Martin', 'Dominik', 'Lukáš', 'Filip', 'Radko', 'Roman', 'Patrik', 'Jiří', 'Matěj', 'Vojtěch', 'Petr', 'Adam', 'Michal'], last: ['Jágr', 'Pastrňák', 'Hertl', 'Voráček', 'Krejčí', 'Nečas', 'Hašek', 'Gudas', 'Zacha', 'Kubalík', 'Palát', 'Červenka', 'Sedlák', 'Kempný', 'Vrána', 'Novák', 'Dvořák', 'Svoboda', 'Procházka', 'Kulička'] },
  SWE: { name: 'Švédsko', first: ['Henrik', 'Erik', 'William', 'Elias', 'Mika', 'Victor', 'Gabriel', 'Rasmus', 'Filip', 'Adrian', 'Lucas', 'Oskar', 'Mattias', 'Nils', 'Jesper', 'Linus', 'Anton', 'Hugo'], last: ['Lundqvist', 'Karlsson', 'Nylander', 'Pettersson', 'Zibanejad', 'Hedman', 'Forsberg', 'Backström', 'Sedin', 'Andersson', 'Ekholm', 'Larsson', 'Lindholm', 'Bratt', 'Raymond', 'Johansson', 'Nilsson', 'Eriksson', 'Holm', 'Berg'] },
  FIN: { name: 'Finsko', first: ['Teemu', 'Saku', 'Mikko', 'Aleksander', 'Patrik', 'Sebastian', 'Kaapo', 'Juuso', 'Miro', 'Esa', 'Roope', 'Eetu', 'Valtteri', 'Joel', 'Kasperi', 'Lauri', 'Ville', 'Jani'], last: ['Selänne', 'Koivu', 'Rantanen', 'Barkov', 'Laine', 'Aho', 'Kakko', 'Heiskanen', 'Granlund', 'Saros', 'Rask', 'Tolvanen', 'Lehkonen', 'Kapanen', 'Hintz', 'Virtanen', 'Mäkinen', 'Nieminen', 'Korhonen', 'Lindell'] },
  SVK: { name: 'Slovensko', first: ['Marián', 'Zdeno', 'Peter', 'Miroslav', 'Juraj', 'Šimon', 'Martin', 'Tomáš', 'Richard', 'Pavol', 'Matej', 'Adam', 'Andrej', 'Ladislav', 'Ľubomír', 'Michal', 'Róbert', 'Dávid'], last: ['Hossa', 'Gáborík', 'Chára', 'Šatan', 'Slafkovský', 'Nemec', 'Tatar', 'Halák', 'Pálffy', 'Bondra', 'Šťastný', 'Višňovský', 'Demitra', 'Handzuš', 'Cehlárik', 'Jurčo', 'Kováč', 'Horváth', 'Varga', 'Tóth'] },
  SUI: { name: 'Švýcarsko', first: ['Roman', 'Nico', 'Kevin', 'Timo', 'Nino', 'Janis', 'Philipp', 'Denis', 'Gaëtan', 'Andres', 'Jonas', 'Luca', 'Dean', 'Yannick', 'Mark', 'Reto', 'Sven', 'Fabrice'], last: ['Josi', 'Hischier', 'Fiala', 'Meier', 'Niederreiter', 'Moser', 'Kurashev', 'Malgin', 'Haas', 'Ambühl', 'Genoni', 'Siegenthaler', 'Bärtschi', 'Andrighetto', 'Suter', 'Weber', 'Streit', 'Berra', 'Brunner', 'Müller'] },
};
export const NATION_IDS = Object.keys(NATIONS);

const NICKS = ['Blesk', 'Raketa', 'Kometa', 'Drak', 'Tank', 'Myška', 'Šíp', 'Hurikán', 'Kámen', 'Pírko', 'Duch', 'Kladivo', 'Rarášek', 'Profesor', 'Vlk', 'Orel', 'Želva', 'Bouře', 'Jiskra', 'Turbo'];

export const TRAITS = [
  { id: 'fighter', name: 'Bojovnice', desc: 'V soubojích se nevzdává.' },
  { id: 'calm', name: 'Ledový klid', desc: 'Velké závody ji nerozhodí.' },
  { id: 'showman', name: 'Hvězda show', desc: 'Miluje publikum, ve finále roste.' },
  { id: 'nervous', name: 'Nervózní', desc: 'Pod tlakem chybuje.' },
  { id: 'worker', name: 'Dříčka', desc: 'Pomalu, ale jistě se zlepšuje.' },
  { id: 'lazy', name: 'Talentovaná lenoška', desc: 'Má na víc, než předvádí.' },
  { id: 'lucky', name: 'Šťastlivkyně', desc: 'Pasti se jí nějak vyhýbají.' },
  { id: 'unlucky', name: 'Smolařka', desc: 'Kde je past, tam spadne.' },
  { id: 'veteran', name: 'Dlouhověká', desc: 'Pozdě stárne.' },
  { id: 'rocket', name: 'Startovní raketa', desc: 'Skvělé starty z fronty.' },
];

export const ATTRS = [
  { id: 'speed', name: 'Rychlost', short: 'RYC' },
  { id: 'accel', name: 'Zrychlení', short: 'ZRY' },
  { id: 'stamina', name: 'Výdrž', short: 'VÝD' },
  { id: 'technique', name: 'Technika', short: 'TEC' },
  { id: 'racecraft', name: 'Souboje', short: 'SOU' },
  { id: 'nerves', name: 'Psychika', short: 'PSY' },
];

// oblíbené překážky – kulička na nich jezdí o kus lépe
export const FAV_OBSTACLES = ['zigzag', 'pegs', 'spinners', 'funnel', 'bumpers', 'pistons', 'paddleWheel', 'seesaw', 'split', 'pendulums', 'drum', 'shelves', 'switcher', 'threeWay', 'gates', 'sieve', 'scale'];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function gauss(rng) { // Box–Muller
  const u = Math.max(1e-9, rng.next()), v = rng.next();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Vygeneruje novou kuličku. parents = [a, b] (volitelně) – dědí se geny.
export function makeMarble(rng, { id, born, nat, parents = null }) {
  const nation = NATIONS[nat];
  const pa = parents?.[0], pb = parents?.[1];
  const first = rng.pick(nation.first);
  const last = pa && rng.chance(0.85) ? pa.last : rng.pick(nation.last);

  // celkový talent: úzké rozpětí (dospělí jsou si blízko), vzácně zázračné dítě
  let budget = 66 + gauss(rng) * 5.5;
  if (pa && pb) budget = 0.45 * ((pa.genes.budget + pb.genes.budget) / 2) + 0.55 * budget;
  const prodigy = rng.chance(0.025);
  if (prodigy) budget += rng.range(8, 13);
  budget = clamp(budget, 48, 92);

  // rozdělení talentu mezi vlastnosti – co přidá jinde, to vezme
  const raw = ATTRS.map(() => Math.max(0.35, 1 + gauss(rng) * 0.3));
  const sum = raw.reduce((a, b) => a + b, 0);
  const pot = {};
  ATTRS.forEach((a, i) => { pot[a.id] = clamp(Math.round(budget * (raw[i] * ATTRS.length) / sum), 25, 99); });

  // fyzické vlastnosti (dospělé hodnoty)
  const inh = (k, mean, sd) => (pa && pb ? 0.5 * ((pa.phys[k] + pb.phys[k]) / 2) + 0.5 * (mean + gauss(rng) * sd) : mean + gauss(rng) * sd);
  const phys = {
    r: +clamp(inh('r', 20, 1.9), 16, 24).toFixed(1),        // poloměr v px (≈ mm)
    w: +clamp(inh('w', 1, 0.14), 0.7, 1.35).toFixed(2),     // hmotnost (1 = 20 g)
    b: +clamp(inh('b', 0.4, 0.08), 0.22, 0.62).toFixed(2),  // pružnost
  };
  // vyrovnání: velká a těžká kulička má méně zrychlení a techniky, malá a lehká naopak
  pot.accel = clamp(Math.round(pot.accel - (phys.w - 1) * 22 - (phys.r - 20) * 1.2), 20, 99);
  pot.technique = clamp(Math.round(pot.technique - (phys.r - 20) * 1.3 - (phys.b - 0.4) * 25), 20, 99);
  pot.speed = clamp(Math.round(pot.speed + (phys.w - 1) * 10 + (phys.r - 20) * 0.8), 20, 99);
  pot.racecraft = clamp(Math.round(pot.racecraft + (phys.w - 1) * 18 + (phys.r - 20) * 1.0), 20, 99);

  const trait = rng.pick(TRAITS).id;
  const life = clamp(8 + gauss(rng) * 1.1 + (trait === 'veteran' ? 0.8 : 0), 4.5, 11.5);
  const genes = {
    budget: +budget.toFixed(1),
    bloom: +clamp(1.25 + gauss(rng) * 0.25, 0.75, 1.9).toFixed(2),   // věk dozrání (roky)
    peakEnd: +clamp(3.2 + gauss(rng) * 0.25 + (trait === 'veteran' ? 0.4 : 0), 2.6, 4.2).toFixed(2),
    decline: +clamp(0.16 + gauss(rng) * 0.04, 0.06, 0.3).toFixed(3),
    consistency: Math.round(clamp(55 + gauss(rng) * 15, 15, 95)),
    life: +life.toFixed(2),
    prodigy,
  };

  const look = makeLook(rng, pa);
  return {
    id, first, last, nick: rng.chance(0.12) ? rng.pick(NICKS) : null, nat,
    born, died: null, status: 'kid', stable: null,
    parents: pa && pb ? [pa.id, pb.id] : null, children: [],
    phys, pot, genes, trait, fav: rng.pick(FAV_OBSTACLES), look,
    form: 0, ovrHist: [], seasons: [], titles: [], events: [],
    career: { races: 0, wins: 0, podiums: 0, points: 0 },
    junior: { races: 0, wins: 0, podiums: 0 },
    draft: null, retiredAt: null, peak: 0, lastRace: -99,
  };
}

const PATTERNS = ['solid', 'stripe', 'swirl', 'dots', 'half', 'ring', 'galaxy', 'cat', 'star', 'split4'];
export function makeLook(rng, parent) {
  const h = parent && rng.chance(0.6) ? (parent.look.h + rng.range(-25, 25) + 360) % 360 : rng.range(0, 360);
  return {
    p: parent && rng.chance(0.4) ? parent.look.p : rng.pick(PATTERNS),
    h: Math.round(h), s: Math.round(rng.range(45, 90)), l: Math.round(rng.range(38, 60)),
    h2: Math.round((h + rng.pick([30, 60, 120, 180, 200, 240])) % 360), l2: Math.round(rng.range(55, 85)),
    seed: rng.int(1, 1e9),
  };
}

// ---------------------------------------------------------------- vývoj s věkem
export const ageOf = (m, day) => ((m.died ?? day) - m.born) / YEAR_DAYS;

// 0..1 – jak moc je kulička „vyzrálá“ (děti se hodně liší, dospělí se srovnají)
export function maturity(m, age) {
  const g = m.genes;
  const grow = 1 / (1 + Math.exp(-(age - g.bloom) / 0.28));
  let d = 0.33 + 0.67 * grow;
  if (age > g.peakEnd) d *= Math.max(0.35, 1 - g.decline * (age - g.peakEnd) - 0.05 * (age - g.peakEnd) ** 2);
  return d;
}

// aktuální vlastnosti (s věkem a formou)
export function current(m, day) {
  const age = ageOf(m, day);
  const mat = maturity(m, age);
  const out = {};
  for (const a of ATTRS) out[a.id] = m.pot[a.id] * mat;
  // psychika s věkem roste i po vrcholu
  out.nerves = m.pot.nerves * Math.min(1, 0.45 + age * 0.22);
  if (m.trait === 'lazy') for (const a of ATTRS) out[a.id] *= 0.94;
  const grow = 1 / (1 + Math.exp(-(age - m.genes.bloom) / 0.28));
  const phys = {
    r: +(m.phys.r * (0.74 + 0.26 * grow)).toFixed(1),
    w: +(m.phys.w * (0.62 + 0.38 * grow)).toFixed(2),
    b: m.phys.b,
  };
  return { attrs: out, phys, age, mat };
}

// celkové hodnocení (jako ve sportovních hrách)
export function ovr(m, day) {
  const c = current(m, day).attrs;
  return Math.round((c.speed * 1.2 + c.accel * 1.1 + c.stamina * 0.9 + c.technique * 1.1 + c.racecraft * 0.9 + c.nerves * 0.8) / 6);
}

export const fullName = (m) => `${m.first}${m.nick ? ` „${m.nick}“` : ''} ${m.last}`;
export const shortName = (m) => `${m.first[0]}. ${m.last}`;
export const tag = (m) => m.last.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 3).toUpperCase();

export function humanAge(age) { return Math.round(age * 10); }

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
    case 'cat': { // kočičí oko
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
    default: { const g = ctx.createRadialGradient(c * 0.7, c * 0.7, 0, c, c, c); g.addColorStop(0, c2); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, s, s); }
  }
}
