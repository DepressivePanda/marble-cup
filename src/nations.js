// Země světa kuliček: obyvatelstvo (mil.), sportovní kultura (0–1), jmenná skupina, města a vlajka.
// Kolik kuliček v zemi závodí, závisí na obyvatelstvu i sportovní kultuře; kultura navíc zvyšuje kvalitu tréninku.
// Vlajka: h = vodorovné pruhy, v = svislé, nordic = skandinávský kříž, + volitelné doplňky (disc, star, tri, sq).
export const NATIONS = {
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
  CZE: { name: 'Česko', pop: 10.5, sport: 0.82, ph: 'cz', cities: ['Praha', 'Brno', 'Ostrava'] },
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
export const NATION_IDS = Object.keys(NATIONS);

// podíl na populaci závodníků: obyvatelstvo (tlumeně) × sportovní kultura (silně)
const RAW = Object.fromEntries(NATION_IDS.map((n) => [n, NATIONS[n].pop ** 0.4 * NATIONS[n].sport ** 2.2]));
const SUM = Object.values(RAW).reduce((a, b) => a + b, 0);
export const NAT_SHARE = Object.fromEntries(NATION_IDS.map((n) => [n, RAW[n] / SUM]));
// kvalita tréninku (násobí potenciál): špičková kultura +2 %, nulová −10 %
export const natDev = (n) => 0.9 + 0.12 * (NATIONS[n]?.sport ?? 0.5);

// váhy pro výběr pořadatelských měst
export const hostWeight = (n) => NATIONS[n].sport ** 3 * NATIONS[n].pop ** 0.35;
