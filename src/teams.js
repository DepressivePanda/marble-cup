import { drawLook } from './people.js';
import { NATIONS } from './nations.js';
// Týmy – nejlepší hokejové národy. Přidat další tým = přidat řádek + případně vlajku.
export const TEAMS = [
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

export function drawFlag(ctx, team, s) {
  const id = team.nat || team.id;
  const fn = FLAGS[id];
  if (fn) fn(ctx, s);
  else if (NATIONS[id]?.flag) specFlag(ctx, NATIONS[id].flag, s);
  else { ctx.fillStyle = team.color || '#888'; ctx.fillRect(0, 0, s, s); }
}

// Kruhová textura kuličky s vlajkou
export function makeMarbleTexture(team, size = 256) {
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

export function flagDataUrl(team) {
  return makeMarbleTexture(team, 44).toDataURL();
}
