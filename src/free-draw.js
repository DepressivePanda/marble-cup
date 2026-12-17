// Kreslení volné stavebnice – kreslený pinballový styl s tmavým obrysem. Stejné funkce používá editor i závod.
// Statická vrstva (koleje, schody, kolíky, tuby, šachty, start, cíl) jde do dlaždic; pohyblivé prvky se kreslí každý snímek.
import { drawTerrainRail, pattern, outlined, board, flag } from './cartoon.js';
import { railPts, tubePts, tf, tfAng, liftOff, aimShot, shotPath, startLayout } from './free.js';

const TAU = Math.PI * 2, D2R = Math.PI / 180, OUT = '#2a1a0c';
const KIND = { grass: 'grass', stone: 'ramp', wood: 'wood', ice: 'ice', sand: 'sand', mud: 'mud', boost: 'boost', wall: 'wall' };
const DYN = new Set(['spinner', 'grinder', 'hammer', 'flipper', 'seesaw', 'switch', 'trapdoor', 'gate', 'wait', 'cannon', 'lift', 'bumper', 'tube', 'loop', 'plinko']);
export const isDynamic = (it) => DYN.has(it.type);

// obdélník prvku (pro ořez a výběr)
export function itemBox(it) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (p, r = 0) => { x0 = Math.min(x0, p.x - r); y0 = Math.min(y0, p.y - r); x1 = Math.max(x1, p.x + r); y1 = Math.max(y1, p.y + r); };
  if (it.type === 'rail') { for (const p of railPts(it)) add(p, it.t / 2 + 4); if (it.surf !== 'wall') { y1 += 50; } return { x0, y0, x1, y1 }; }
  if (it.type === 'tube' || it.type === 'loop') { for (const p of tubePts(it)) add(p, 34); return { x0, y0, x1, y1 }; }
  const T = tf(it);
  for (const [lx, ly] of localCorners(it)) add(T(lx, ly));
  if (it.type === 'cannon') add({ x: it.tx, y: it.ty }, 30);
  return { x0, y0, x1, y1 };
}
export function localCorners(it) {
  const b = localRect(it);
  return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
}
// místní obdélník prvku [x0, y0, x1, y1]
export function localRect(it) {
  switch (it.type) {
    case 'stairs': return [0, -14, it.n * it.sw, (it.n - 1) * it.sh + it.sh + 26];
    case 'funnel': return [-it.w / 2 - 10, -it.h - 12, it.w / 2 + 10, 14];
    case 'crate': return [-it.w / 2, -it.h / 2, it.w / 2, it.h / 2];
    case 'bumper': case 'peg': return [-it.r - 4, -it.r - 4, it.r + 4, it.r + 4];
    case 'plinko': { const wx = (it.cols - 1) / 2 * it.sp + it.sp * 0.55 + 10; return [-wx, -it.sp * 0.8 - 6, wx, (it.rows - 1) * it.sp * 0.86 + it.sp * 0.45]; }
    case 'spinner': return [-it.r - 6, -it.r - 6, it.r + 6, it.r + 6];
    case 'grinder': { const o = it.r * 2 + it.gap / 2 + 4; return [-o, -it.r - 4, o, it.r + 4]; }
    case 'hammer': return [-it.len * Math.sin(it.amp * D2R) - 34, -16, it.len * Math.sin(it.amp * D2R) + 34, it.len + 34];
    case 'flipper': return [-16, -it.len * 0.55 - 10, it.len + 10, it.len * 0.5 + 10];
    case 'seesaw': return [-it.len / 2 - 4, -24, it.len / 2 + 4, 40];
    case 'switch': { const s = Math.sin(it.ang * D2R) * it.len; return [-s - 14, -14, s + 14, it.len + 10]; }
    case 'trapdoor': return [-12, -14, it.w + 8, it.w * 0.9];
    case 'gate': return [-16, -it.h - 6, 16, 20];
    case 'wait': return [-it.w / 2 - 16, -90, it.w / 2 + 6, 22 + it.w * 0.05];
    case 'cannon': return [-40, -34, 46, 50];
    case 'lift': return [-it.W / 2 - 24, -it.H - 80, it.W / 2 + 26, 34];
  }
  return [-30, -30, 30, 30];
}

// ---------------------------------------------------------------- statická vrstva
export function drawFreeStatic(ctx, map, view = null, opt = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const vis = (it) => { if (!view) return true; const b = it._box || (it._box = itemBox(it)); return !(b.x1 < view.x0 - 80 || b.x0 > view.x1 + 80 || b.y1 < view.y0 - 120 || b.y0 > view.y1 + 80); };
  // pozadí strojů (šachty, desky plinka) pod kolejemi
  for (const it of map.items) {
    if (!vis(it)) continue;
    if (it.type === 'lift') liftBack(ctx, it);
    else if (it.type === 'plinko') plinkoBack(ctx, it);
  }
  // tuby vzadu (sklo)
  for (const it of map.items) if ((it.type === 'tube' || it.type === 'loop') && vis(it)) tubeBack(ctx, it);
  if (!opt.noStart) drawStartDeck(ctx, map.start, opt.count || 8);
  // koleje (zdi nakonec, ať je hrouda hlíny nepřekryje)
  for (const pass of [0, 1]) for (const it of map.items) {
    if (it.type !== 'rail' || (it.surf === 'wall') !== !!pass || !vis(it)) continue;
    drawTerrainRail(ctx, { pts: railPts(it), t: it.t, kind: KIND[it.surf] || 'grass', pc: true, over: 0.35, noProps: !!opt.edit && false });
  }
  for (const it of map.items) {
    if (!vis(it)) continue;
    const T = tf(it);
    switch (it.type) {
      case 'stairs': stairs(ctx, it, T); break;
      case 'funnel': {
        const g = it.gap / 2 + 8;
        for (const sg of [-1, 1]) drawTerrainRail(ctx, { pts: [T(sg * it.w / 2, -it.h), T(sg * g, 0)], t: 16, kind: KIND[it.surf] || 'wood', pc: true, over: 0.2, noProps: true });
        break;
      }
      case 'crate': crate(ctx, it); break;
      case 'peg': peg(ctx, it.x, it.y, it.r); break;
      case 'plinko': plinkoPegs(ctx, it, T); break;
      case 'bumper': bumper(ctx, it.x, it.y, it.r, 0); break;
      case 'gate': gateBase(ctx, it, T); break;
      case 'trapdoor': trapBase(ctx, it, T); break;
      case 'wait': waitBase(ctx, it, T); break;
      case 'lift': liftFrame(ctx, it, T); break;
      case 'seesaw': seesawBase(ctx, it, T); break;
    }
  }
  if (!opt.noStart) drawFinish(ctx, map.finish);
  ctx.restore();
}

// ---------------------------------------------------------------- pohyblivá vrstva
// S: stav prvků ze závodu (track.free.st) nebo null (editor – stav z času), F: běh strojů (track.free) nebo null
export function drawFreeDynamic(ctx, map, S, time, view = null, layer = 'back', F = null, opt = {}) {
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const vis = (it) => { if (!view) return true; const b = it._box || (it._box = itemBox(it)); return !(b.x1 < view.x0 - 60 || b.x0 > view.x1 + 60 || b.y1 < view.y0 - 60 || b.y0 > view.y1 + 60); };
  for (const it of map.items) {
    if (!DYN.has(it.type) || !vis(it)) continue;
    const st = (S && S[it.id]) || {}, T = tf(it);
    if (layer === 'front') {
      if (it.type === 'tube' || it.type === 'loop') tubeFront(ctx, it, time);
      else if (it.type === 'lift') liftFront(ctx, it, T, time);
      else if (it.type === 'wait') waitSign(ctx, it, T, st, time, !S);
      continue;
    }
    switch (it.type) {
      case 'spinner': spinner(ctx, it, st.ang ?? (it.rot * D2R + it.spd * D2R * (it.fl ? -1 : 1) * time)); break;
      case 'grinder': grinder(ctx, it, T, st, time); break;
      case 'hammer': hammer(ctx, it, st.ang ?? (Math.PI / 2 + (it.fl ? -1 : 1) * it.amp * D2R * Math.sin(time / it.per * TAU) + it.rot * D2R)); break;
      case 'flipper': {
        let a = st.ang;
        if (a == null) { const u = ((time % it.per) + it.per) % it.per, k = u < 0.08 ? u / 0.08 : u < 0.22 ? 1 : u < 0.55 ? 1 - (u - 0.22) / 0.33 : 0; a = tfAng(it, (28 + (-58) * k) * D2R); }
        flipper(ctx, it.x, it.y, it.len, a);
        break;
      }
      case 'seesaw': {
        const b = st.body, p = b ? b.position : T(0, -8), a = b ? b.angle : tfAng(it, 0);
        seesawPlank(ctx, p.x, p.y, it.len, a);
        break;
      }
      case 'switch': {
        const a0 = it.ang * D2R, states = [tfAng(it, Math.PI / 2 - a0), tfAng(it, Math.PI / 2 + a0)];
        const a = st.ang ?? states[it.mode === 2 ? Math.floor(time / it.per) % 2 : 0];
        switchFlap(ctx, it, a, st.flip ? st.flip.i : null);
        break;
      }
      case 'trapdoor': trapPlank(ctx, it, tfAng(it, (st.open ?? 0) * 80 * D2R)); break;
      case 'gate': {
        const open = st.open ?? (S ? 0 : (((time % it.per) + it.per) % it.per < it.per * it.open ? 1 : 0));
        const c = T(0, -it.h / 2 + 2 + open * (it.h + 6));
        gateBar(ctx, it, c, tfAng(it, 0), T, open);
        break;
      }
      case 'wait': {
        const open = st.open ?? 0, sl = 0.05, gx = it.w / 2 - 10, gh = 64;
        const c = T(gx, gx * sl - gh / 2 + open * (gh + 8));
        waitGate(ctx, it, c, tfAng(it, 0), gh, T, gx, sl);
        break;
      }
      case 'cannon': cannon(ctx, it, st, time, !S); break;
      case 'lift': liftShelves(ctx, it, T, time, F); break;
      case 'bumper': if (st.body && st.body.flash > 0) { bumperGlow(ctx, it, st.body.flash); st.body.flash = Math.max(0, st.body.flash - 0.07); } break;
      case 'tube': case 'loop': tubeFlow(ctx, it, time); break;
      case 'plinko': break;
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- start a cíl
export function drawStartDeck(ctx, st, count) {
  const lay = startLayout(st, Math.max(2, count));
  for (const ln of lay.lanes) {
    const a = { x: ln.xb - ln.d * 10, y: ln.yb + 9 - 10 * st.sl }, b = { x: ln.xf, y: ln.yf + 9 };
    // nohy
    for (let k = 0; k <= 3; k++) {
      const u = k / 3, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
      outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 5, y, 10, 70); }, '#8a4f22', OUT, 2.5);
    }
    drawTerrainRail(ctx, { pts: [a, b], t: 18, kind: 'wood', pc: true, noProps: true }, { noShadow: false });
    // zarážka vzadu a brána vpředu
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(ln.xb - ln.d * 16 - 6, ln.yb - 44, 12, 52, 4); }, '#c27a3a', OUT, 2.5);
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(ln.xf - 5, ln.yf - 62, 10, 62, 4); }, '#e8452c', OUT, 2.5);
    ctx.fillStyle = '#fff'; for (let y = ln.yf - 52; y < ln.yf - 6; y += 18) ctx.fillRect(ln.xf - 4, y, 8, 8);
  }
  const top = lay.lanes[lay.lanes.length - 1];
  board(ctx, (top.xb + top.xf) / 2, top.yb - 64 - (top.yf - top.yb) * 0.0, 'START', '#c27a3a');
}
// semafor startu (kreslí se každý snímek): n rozsvícených z 5
export function drawStartLights(ctx, st, count, on, go) {
  const lay = startLayout(st, Math.max(2, count)), top = lay.lanes[lay.lanes.length - 1];
  const x = top.xf - top.d * 70, y = Math.min(top.yf, top.yb) - 150;
  ctx.save();
  outlined(ctx, () => { ctx.beginPath(); ctx.rect(x - 4, y + 18, 8, Math.max(20, top.yf - y - 70)); }, '#55596a', OUT, 2.5);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 78, y - 20, 156, 40, 12); }, '#20232c', OUT, 3);
  for (let k = 0; k < 5; k++) {
    const cx = x - 60 + k * 30;
    ctx.beginPath(); ctx.arc(cx, y, 11, 0, TAU);
    ctx.fillStyle = go ? '#3ddc5a' : k < on ? '#ff3b2f' : '#4a1612'; ctx.fill();
    ctx.strokeStyle = '#0c0d10'; ctx.lineWidth = 2; ctx.stroke();
    if (go || k < on) { ctx.beginPath(); ctx.arc(cx - 3, y - 3, 3.5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); }
  }
  ctx.restore();
}
export function drawFinish(ctx, f) {
  const x0 = f.x - f.w / 2, x1 = f.x + f.w / 2, y = f.y;
  // zadní stěna koše (lehce průhledná) a šachovnice na dně
  ctx.fillStyle = 'rgba(255,214,90,0.18)'; ctx.fillRect(x0, y - 110, f.w, 110);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y, f.w, 18); ctx.clip();
  for (let x = x0, k = 0; x < x1; x += 12, k++) for (let r = 0; r < 2; r++) { ctx.fillStyle = (k + r) % 2 ? '#1a1a1a' : '#ffffff'; ctx.fillRect(x, y + r * 9, 12, 9); }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3.5; ctx.strokeRect(x0, y, f.w, 18);
  for (const [x, d] of [[x0, -1], [x1, 1]]) outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 7, y + 18); ctx.lineTo(x + d * 6 - 7, y - 112); ctx.lineTo(x + d * 6 + 7, y - 112); ctx.lineTo(x + 7, y + 18); ctx.closePath(); }, '#c27a3a', OUT, 3);
  flag(ctx, x0 - 16, y + 18);
  flag(ctx, x1 + 16, y + 18);
  board(ctx, f.x, y - 150, 'CÍL', '#3aa845');
}

// ---------------------------------------------------------------- prvky
function bumper(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x + 4, y + 6, r + 3, 0, TAU); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ff8a7a'); g.addColorStop(1, '#c81e3c');
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, TAU); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = Math.max(2, r * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.48, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  // hvězda
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.16 : r * 0.36; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.5, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
}
function bumperGlow(ctx, it, f) {
  const r = it.r * (1.2 + (1 - f) * 0.7);
  const g = ctx.createRadialGradient(it.x, it.y, it.r * 0.5, it.x, it.y, r * 1.5);
  g.addColorStop(0, `rgba(255,240,140,${0.75 * f})`); g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(it.x, it.y, r * 1.5, 0, TAU); ctx.fill();
}
function peg(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x + 2, y + 3, r + 1, 0, TAU); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 0, x, y, r);
  g.addColorStop(0, '#fff2b8'); g.addColorStop(0.5, '#f0bf45'); g.addColorStop(1, '#b07a1a');
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
}
function plinkoBack(ctx, it) {
  const T = tf(it), b = localRect(it);
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R);
  const x0 = b[0] + 4, y0 = b[1] - 10, w = b[2] - b[0] - 8, h = b[3] - b[1] + 14;
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 18);
  ctx.fillStyle = 'rgba(255,236,196,0.55)'; ctx.fill();
  ctx.strokeStyle = 'rgba(138,79,34,0.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '900 18px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(138,79,34,0.75)';
  ctx.fillText('PLINKO', 0, y0 + 20);
  ctx.restore();
  void T;
}
function plinkoPegs(ctx, it, T) {
  const dy = it.sp * 0.86;
  for (let i = 0; i < it.rows; i++) {
    const n = i % 2 ? it.cols - 1 : it.cols;
    for (let j = 0; j < n; j++) { const p = T((j - (n - 1) / 2) * it.sp, i * dy); peg(ctx, p.x, p.y, 8); }
  }
  if (it.walls) {
    const wx = (it.cols - 1) / 2 * it.sp + it.sp * 0.55;
    for (const sg of [-1, 1]) drawTerrainRail(ctx, { pts: [T(sg * wx, -it.sp * 0.8), T(sg * wx, (it.rows - 1) * dy + it.sp * 0.4)], t: 14, kind: 'wood', pc: true, noProps: true });
  }
}
function crate(ctx, it) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R);
  const w = it.w, h = it.h;
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 6, w, h, 5); ctx.fill();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 5); }, '#c98a45', OUT, 3);
  ctx.strokeStyle = '#8a4f22'; ctx.lineWidth = 3;
  const m = Math.min(7, w * 0.15, h * 0.15);
  ctx.strokeRect(-w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m);
  ctx.beginPath(); ctx.moveTo(-w / 2 + m, h / 2 - m); ctx.lineTo(w / 2 - m, -h / 2 + m); ctx.stroke();
  ctx.fillStyle = '#e6dccb';
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.arc(x * (w / 2 - m / 2 - 1), y * (h / 2 - m / 2 - 1), 1.8, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function stairs(ctx, it, T) {
  for (let k = 0; k < it.n; k++) {
    ctx.save();
    const c = T(k * it.sw, k * it.sh);
    ctx.translate(c.x, c.y); ctx.rotate(tfAng(it, 0)); if (it.fl) ctx.scale(-1, 1);
    const h = it.sh + 26;
    ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.beginPath(); ctx.roundRect(5, 8, it.sw, h, 8); ctx.fill();
    ctx.beginPath(); ctx.roundRect(0, 0, it.sw, h, 8);
    ctx.fillStyle = pattern(ctx, 'rock'); ctx.fill(); ctx.strokeStyle = '#2c2e38'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-2, -3, it.sw + 4, 12, 6);
    ctx.fillStyle = '#72c52c'; ctx.fill(); ctx.strokeStyle = '#2c5e12'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = '#b2ea5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(it.sw - 4, -1); ctx.stroke();
    ctx.restore();
  }
}
function spinner(ctx, it, ang) {
  const n = it.arms;
  ctx.save(); ctx.translate(it.x, it.y);
  ctx.fillStyle = 'rgba(20,40,70,0.18)'; ctx.beginPath(); ctx.arc(5, 7, it.r * 0.25, 0, TAU); ctx.fill();
  for (let k = 0; k < n; k++) {
    const a = ang + (k / n) * TAU;
    ctx.save(); ctx.rotate(a);
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(6, -7, it.r - 6, 14, 7); }, k % 2 ? '#ffcf33' : '#e8452c', OUT, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(12, -4, it.r - 22, 3);
    ctx.restore();
  }
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); }, '#8d95a6', OUT, 3);
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#3c4150'; ctx.fill();
  ctx.restore();
}
function gear(ctx, x, y, r, teeth, ang, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath();
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * TAU, w = TAU / teeth;
    for (const [da, rr] of [[-0.5, r - 12], [-0.3, r + 4], [0.3, r + 4], [0.5, r - 12]]) ctx.lineTo(Math.cos(a + da * w * 0.9) * rr, Math.sin(a + da * w * 0.9) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#1d2028'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(29,32,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.33, Math.sin(a) * r * 0.33, r * 0.1, 0, TAU); ctx.fillStyle = '#2c303b'; ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function grinder(ctx, it, T, st, time) {
  const off = it.r + it.gap / 2, teeth = Math.max(6, Math.round(it.r / 7)), w = it.spd * D2R;
  [-1, 1].forEach((sg, i) => {
    const c = T(sg * off, 0), g = st.gears?.[i];
    const ang = g ? g.ang : -sg * w * time * (it.fl ? -1 : 1) + it.rot * D2R;
    ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.arc(c.x + 5, c.y + 8, it.r, 0, TAU); ctx.fill();
    gear(ctx, c.x, c.y, it.r, teeth, ang, i ? '#9aa2b3' : '#8790a2');
  });
}
function hammer(ctx, it, a) {
  const hx = it.x + Math.cos(a) * it.len, hy = it.y + Math.sin(a) * it.len;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(a);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(0, -6, it.len, 12, 5); }, '#a8672c', OUT, 3);
  ctx.restore();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-17 + 4, -29 + 6, 34, 58, 8); ctx.fill();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-17, -29, 34, 58, 8); }, '#d8262f', OUT, 3.5);
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-17, -6, 34, 12);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(-17, -6, 34, 12);
  for (const s of [-1, 1]) { ctx.fillStyle = '#c8ccd6'; ctx.beginPath(); ctx.roundRect(-17, s > 0 ? 21 : -29, 34, 8, 3); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 10, 0, TAU); }, '#8d95a6', OUT, 3);
  ctx.beginPath(); ctx.arc(it.x, it.y, 4, 0, TAU); ctx.fillStyle = '#3c4150'; ctx.fill();
}
function flipper(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const hull = () => { ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI / 2, -Math.PI / 2); ctx.lineTo(len, -7); ctx.arc(len, 0, 7, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 13); ctx.closePath(); };
  ctx.save(); ctx.translate(3, 6); hull(); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill(); ctx.restore();
  hull(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#d8262f'; ctx.lineWidth = 5; ctx.stroke();
  hull(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function seesawBase(ctx, it, T) {
  const p = T(0, -8), b1 = T(-18, 34), b2 = T(18, 34);
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.closePath(); }, '#8d95a6', OUT, 3);
  for (const sg of [-1, 1]) { const q = T(sg * (it.len / 2 - 22), 30); peg(ctx, q.x, q.y, 8); }
}
function seesawPlank(ctx, x, y, len, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(-len / 2 + 3, -7 + 6, len, 14, 6); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-len / 2, -7, len, 14, 6); ctx.clip();
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(-len / 2, -7, len, 14);
  ctx.fillStyle = '#2a2a2a';
  for (let x0 = -len / 2 - 20; x0 < len / 2 + 20; x0 += 26) { ctx.beginPath(); ctx.moveTo(x0, 7); ctx.lineTo(x0 + 12, -7); ctx.lineTo(x0 + 22, -7); ctx.lineTo(x0 + 10, 7); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(-len / 2, -7, len, 14, 6); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fillStyle = '#e8452c'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
function switchFlap(ctx, it, a, i) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(a);
  const L = it.len;
  const hull = () => { ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(L, -4); ctx.arc(L, 0, 4, -Math.PI / 2, Math.PI / 2); ctx.lineTo(0, 8); ctx.closePath(); };
  ctx.save(); ctx.translate(3, 5); hull(); ctx.fillStyle = 'rgba(20,40,70,0.22)'; ctx.fill(); ctx.restore();
  ctx.save(); hull(); ctx.clip();
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(0, -9, L + 6, 18);
  ctx.fillStyle = '#2a2a2a';
  for (let x = 8; x < L; x += 22) { ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x + 10, -9); ctx.lineTo(x + 2, 9); ctx.lineTo(x - 8, 9); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  hull(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 12, 0, TAU); }, '#e8452c', OUT, 3);
  ctx.beginPath(); ctx.arc(it.x, it.y, 4, 0, TAU); ctx.fillStyle = '#fff3d6'; ctx.fill();
  // značka režimu
  const icon = it.mode === 1 ? '🎲' : it.mode === 2 ? '⏱' : '⇄';
  ctx.font = '16px Segoe UI Emoji, Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const T = tf(it), p = T(0, -26);
  ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2a1a0c'; ctx.fillText(icon, p.x, p.y + 1);
  void i;
}
function trapBase(ctx, it, T) {
  // otvor pod deskou a závěs
  const a = T(0, 2), b = T(it.w, 2), c = T(it.w, 24), d = T(0, 24);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
  ctx.fillStyle = 'rgba(25,15,8,0.55)'; ctx.fill();
}
function trapPlank(ctx, it, a) {
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(a);
  ctx.fillStyle = 'rgba(20,40,70,0.2)'; ctx.beginPath(); ctx.roundRect(3, -8 + 6, it.w, 16, 6); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, -8, it.w, 16, 6); ctx.clip();
  ctx.fillStyle = '#b9773a'; ctx.fillRect(0, -8, it.w, 16);
  ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2;
  for (let x = 28; x < it.w - 20; x += 28) { ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x, 8); ctx.stroke(); }
  ctx.fillStyle = '#ffcf33'; ctx.fillRect(it.w - 18, -8, 18, 16);
  ctx.fillStyle = '#2a2a2a'; for (let x = it.w - 18; x < it.w; x += 8) { ctx.beginPath(); ctx.moveTo(x, 8); ctx.lineTo(x + 4, -8); ctx.lineTo(x + 8, -8); ctx.lineTo(x + 4, 8); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(0, -8, it.w, 16, 6); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  outlined(ctx, () => { ctx.beginPath(); ctx.arc(it.x, it.y, 8, 0, TAU); }, '#8d95a6', OUT, 2.5);
}
function gateBase(ctx, it, T) {
  ctx.save(); const p = T(0, 0); ctx.translate(p.x, p.y); ctx.rotate(tfAng(it, 0));
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-14, 6, 28, 16, 4); }, '#3c4150', OUT, 2.5);
  ctx.restore();
}
function gateBar(ctx, it, c, a, T, open) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(a);
  const h = it.h;
  // pod kolejí není vidět – ořez nad povrchem
  ctx.save();
  ctx.beginPath(); ctx.rect(-10, -h / 2 - 10, 20, h / 2 + 10 - (open * (h + 6)) + h / 2 - 2); ctx.clip();
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-6, -h / 2, 12, h, 5); }, '#ffffff', OUT, 3);
  ctx.fillStyle = '#e8452c'; for (let y = -h / 2 + 6; y < h / 2; y += 18) ctx.fillRect(-4.5, y, 9, 9);
  ctx.restore();
  ctx.restore();
  const lp = T(0, 14);
  ctx.beginPath(); ctx.arc(lp.x, lp.y, 4.5, 0, TAU); ctx.fillStyle = open > 0.5 ? '#3ddc5a' : '#ff3b2f'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
}
function waitBase(ctx, it, T) {
  const sl = 0.05;
  drawTerrainRail(ctx, { pts: [T(-it.w / 2, 9), T(it.w / 2, 9 + it.w * sl)], t: 18, kind: 'ramp', pc: true, noProps: true });
  const a = T(-it.w / 2 - 8, 12), b = T(-it.w / 2 - 8, -46);
  ctx.strokeStyle = OUT; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.strokeStyle = '#8d95a6'; ctx.lineWidth = 10; ctx.stroke();
}
function waitGate(ctx, it, c, a, gh, T, gx, sl) {
  const surf = T(gx, gx * sl);
  ctx.save();
  // ořez: brána zajíždí pod plošinu
  ctx.translate(surf.x, surf.y); ctx.rotate(a);
  ctx.beginPath(); ctx.rect(-12, -gh - 20, 24, gh + 20); ctx.clip();
  ctx.rotate(-a); ctx.translate(c.x - surf.x, c.y - surf.y); ctx.rotate(a);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-6, -gh / 2, 12, gh, 5); }, '#ffcf33', OUT, 3);
  ctx.fillStyle = '#2a2a2a'; for (let y = -gh / 2 + 4; y < gh / 2; y += 16) ctx.fillRect(-4.5, y, 9, 7);
  ctx.restore();
}
function waitSign(ctx, it, T, st, time, edit) {
  const p = T(0, -78), n = it.n, cnt = st.cnt ?? 0;
  ctx.save();
  ctx.font = '900 15px Segoe UI, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const txt = edit ? `⏳ čeká na ${n}` : st.open > 0.5 ? 'JEĎ!' : `⏳ ${cnt}/${n}${cnt ? ' · ' + Math.ceil(st.left ?? it.t) + ' s' : ''}`;
  const w = ctx.measureText(txt).width + 22;
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 13, w, 26, 13); }, st.open > 0.5 ? '#3aa845' : '#20232c', OUT, 2.5);
  ctx.fillStyle = '#fff'; ctx.fillText(txt, p.x, p.y + 1);
  ctx.restore();
  void time;
}
function tubePath(ctx, pts) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); }
function tubeBack(ctx, it) {
  const pts = tubePts(it), loop = it.type === 'loop';
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  tubePath(ctx, pts); ctx.strokeStyle = 'rgba(20,40,70,0.16)'; ctx.lineWidth = 62; ctx.save(); ctx.translate(5, 8); ctx.stroke(); ctx.restore();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? '#7a3a10' : '#1f4a6e'; ctx.lineWidth = 60; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? 'rgba(255,214,160,0.92)' : 'rgba(196,236,255,0.92)'; ctx.lineWidth = 53; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = loop ? 'rgba(255,190,110,0.5)' : 'rgba(140,200,240,0.45)'; ctx.lineWidth = 30; ctx.stroke();
  // obruče
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    acc += l;
    if (acc < 90) continue;
    acc = 0;
    const nx = -(b.y - a.y) / (l || 1), ny = (b.x - a.x) / (l || 1);
    ctx.strokeStyle = loop ? '#7a3a10' : '#1f4a6e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(b.x - nx * 30, b.y - ny * 30); ctx.lineTo(b.x + nx * 30, b.y + ny * 30); ctx.stroke();
    ctx.strokeStyle = loop ? '#f0a040' : '#8fc4e8'; ctx.lineWidth = 4; ctx.stroke();
  }
  // ústí (trychtýř) a výstup
  const a = pts[0], b = pts[1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / l, ty = (b.y - a.y) / l, nx = -ty, ny = tx;
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(a.x + nx * 30, a.y + ny * 30); ctx.lineTo(a.x - tx * 22 + nx * 44, a.y - ty * 22 + ny * 44); ctx.lineTo(a.x - tx * 22 - nx * 44, a.y - ty * 22 - ny * 44); ctx.lineTo(a.x - nx * 30, a.y - ny * 30); ctx.closePath(); }, loop ? '#f0a040' : '#c9ced8', OUT, 3.5);
  const e = pts[pts.length - 1], f = pts[pts.length - 2], le = Math.hypot(e.x - f.x, e.y - f.y) || 1, ex = -(e.y - f.y) / le, ey = (e.x - f.x) / le;
  ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(e.x - ex * 32, e.y - ey * 32); ctx.lineTo(e.x + ex * 32, e.y + ey * 32); ctx.stroke();
  ctx.strokeStyle = loop ? '#f0a040' : '#c9ced8'; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}
function tubeFlow(ctx, it, time) {
  const pts = tubePts(it), spd = it.spd || 600;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  const ph = (time * spd * 0.25) % 70;
  let acc = 0, next = ph;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y);
    while (acc + l >= next) {
      const u = (next - acc) / (l || 1), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, tx = (b.x - a.x) / (l || 1), ty = (b.y - a.y) / (l || 1);
      ctx.beginPath(); ctx.moveTo(x + tx * 7, y + ty * 7); ctx.lineTo(x - tx * 5 - ty * 7, y - ty * 5 + tx * 7); ctx.lineTo(x - tx * 5 + ty * 7, y - ty * 5 - tx * 7); ctx.closePath(); ctx.fill();
      next += 70;
    }
    acc += l;
  }
  ctx.restore();
}
function tubeFront(ctx, it) {
  const pts = tubePts(it);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // odlesk skla přes kuličky
  const P = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; if (ny > 0) { nx = -nx; ny = -ny; }
    return { x: p.x + nx * 17, y: p.y + ny * 17 };
  });
  tubePath(ctx, P); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.stroke();
  tubePath(ctx, pts); ctx.strokeStyle = 'rgba(190,230,255,0.16)'; ctx.lineWidth = 50; ctx.stroke();
  ctx.restore();
}
function cannon(ctx, it, st, time, edit) {
  const ang = st.ang ?? Math.atan2(aimShot(it.x, it.y, it.tx, it.ty, it.arc).vy, aimShot(it.x, it.y, it.tx, it.ty, it.arc).vx);
  if (edit) {
    const s = aimShot(it.x, it.y, it.tx, it.ty, it.arc), P = shotPath(it.x, it.y, s);
    ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    tubePath(ctx, P); ctx.stroke(); ctx.setLineDash([]);
    for (const [r, c] of [[22, '#e8452c'], [15, '#fff'], [8, '#e8452c']]) { ctx.beginPath(); ctx.arc(it.tx, it.ty, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
    ctx.beginPath(); ctx.arc(it.tx, it.ty, 22, 0, TAU); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  const rec = st.fireT != null ? Math.max(0, 1 - (time - st.fireT) / 0.25) : 0;
  ctx.save(); ctx.translate(it.x, it.y);
  // hlaveň
  ctx.save(); ctx.rotate(ang); ctx.translate(-rec * 10, 0);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-24, -17, 90, 34, 14); }, '#3a3f4c', OUT, 3.5);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-14, -12, 70, 5);
  for (const x of [-6, 26, 54]) { ctx.fillStyle = '#6c7384'; ctx.fillRect(x, -17, 8, 34); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(x, -17, 8, 34); }
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(62, -20, 12, 40, 5); }, '#6c7384', OUT, 3);
  if (rec > 0.6) { ctx.beginPath(); ctx.arc(86, 0, 22 * rec, 0, TAU); ctx.fillStyle = 'rgba(255,210,80,0.85)'; ctx.fill(); ctx.beginPath(); ctx.arc(86, 0, 12 * rec, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
  // lafeta a kola
  outlined(ctx, () => { ctx.beginPath(); ctx.moveTo(-34, 34); ctx.lineTo(-22, 2); ctx.lineTo(22, 2); ctx.lineTo(34, 34); ctx.closePath(); }, '#a8492c', OUT, 3);
  for (const x of [-22, 22]) {
    outlined(ctx, () => { ctx.beginPath(); ctx.arc(x, 34, 14, 0, TAU); }, '#8a4f22', OUT, 3);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 12, 34 - Math.sin(a) * 12); ctx.lineTo(x + Math.cos(a) * 12, 34 + Math.sin(a) * 12); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, 34, 4, 0, TAU); ctx.fillStyle = '#ffd23a'; ctx.fill();
  }
  ctx.restore();
}
// výtah: šachta (zadní stěna, nosníky, řetězy, kola) a police
function liftBack(ctx, it) {
  const T = tf(it), W = it.W, H = it.H;
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(40,28,18,0.38)'; ctx.fillRect(-W / 2 - 6, -H - 60, W + 12, H + 70);
  ctx.strokeStyle = 'rgba(138,79,34,0.55)'; ctx.lineWidth = 5;
  for (let y = 0; y > -H - 40; y -= 120) { ctx.beginPath(); ctx.moveTo(-W / 2 - 4, y); ctx.lineTo(W / 2 + 4, y - 110); ctx.stroke(); }
  // řetězy
  ctx.strokeStyle = '#2c303b'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
  for (const x of [-W / 2 + 8, W / 2 - 8]) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, -H - 40); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
  void T;
}
function liftFrame(ctx, it, T) {
  const W = it.W, H = it.H;
  // dno a horní polička jako kovové plošiny
  drawTerrainRail(ctx, { pts: [T(-W / 2 - 20, 9), T(W / 2 + 6, 9)], t: 18, kind: 'ramp', pc: true, noProps: true });
  drawTerrainRail(ctx, { pts: [T(-W / 2 + 4, -H + 7), T(W / 2 + 16, -H + 11)], t: 14, kind: 'ramp', pc: true, noProps: true }, { noShadow: true });
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  // sloupky
  for (const [x, y0, y1] of [[-W / 2 - 14, -90, -H - 70], [W / 2 + 14, 30, -H + 4], [W / 2 + 14, -H - 20, -H - 70]]) outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 6, y1, 12, y0 - y1, 4); }, '#a8672c', OUT, 3);
  outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-W / 2 - 22, -H - 82, W + 44, 14, 5); }, '#a8672c', OUT, 3);
  ctx.restore();
  for (const [lx, ly] of [[0, -H - 44], [0, 22]]) { const p = T(lx, ly); gear(ctx, p.x, p.y, 18, 8, ly < 0 ? 0.3 : 0, '#8d95a6'); }
}
function liftShelves(ctx, it, T, time, F) {
  const L = { spd: it.spd, gap: it.gap, span: it.H + 100 }, n = Math.max(2, Math.ceil(L.span / L.gap));
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.rect(-it.W / 2 - 4, -it.H - 66, it.W + 8, it.H + 66); ctx.clip();
  for (let k = 0; k < n; k++) {
    const off = liftOff(L, k, time);
    if (off < -6 || off > it.H + 50) continue;
    const y = -off;
    outlined(ctx, () => { ctx.beginPath(); ctx.roundRect(-it.W / 2 + 2, y, it.W - 4, 10, 4); }, '#ffcf33', OUT, 3);
    ctx.fillStyle = '#e8452c'; ctx.fillRect(-it.W / 2 + 4, y + 6, it.W - 8, 3);
  }
  ctx.restore();
  void F; void T;
}
function liftFront(ctx, it, T) {
  // přední nosník šachty přes kuličky
  ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot * D2R); if (it.fl) ctx.scale(-1, 1);
  ctx.strokeStyle = 'rgba(168,103,44,0.45)'; ctx.lineWidth = 6;
  for (let y = -60; y > -it.H; y -= 160) { ctx.beginPath(); ctx.moveTo(-it.W / 2 - 8, y); ctx.lineTo(it.W / 2 + 8, y); ctx.stroke(); }
  ctx.restore();
  void T;
}
export function previewMarble(ctx, x, y, r, col) {
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.fillStyle = OUT; ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, col); g.addColorStop(1, shade(col));
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgb(${r * 0.5 | 0},${g * 0.5 | 0},${b * 0.5 | 0})`;
}

