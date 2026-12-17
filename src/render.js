// Vykreslování na canvas: kamera, trať, kuličky, efekty, minimapa.
// Statická část tratě se kreslí jednou do dlaždic (stíny, přechody, lesky) – za běhu se jen kopíruje.
import { WORLD_W, MARBLE_R, WALL } from './track.js';
import { makeMarbleTexture } from './teams.js';
import { ruleText } from './track.js';
import { drawTerrainRail, bodyAsRail, waterLevel, drawSigns, cartoonStyle, drawBush, drawSky, drawWaterLine, drawMachines, drawCartoonBody, isCartoonBody } from './cartoon.js';
import { themeStyle, shade } from './themes.js';
import { drawFreeStatic, drawFreeDynamic, drawStartLights } from './free-draw.js';
import { TUNNEL_R, tunnelAt } from './track.js';

// materiály: [světlá hrana, tělo, tmavá hrana, obrys]
export const STYLE = {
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
export function drawRail(ctx, rail, shadow = null, res = 1, style = STYLE, theme = null) {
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
export function drawJoint(ctx, j) {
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
export function drawBody(ctx, body, shadow = null, res = 1, style = STYLE, theme = null) {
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

export class Renderer {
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
