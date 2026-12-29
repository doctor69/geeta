import { Water, type Ctx } from './water';
import * as k from './cast';
import { TAU, at, dot, line, glow, noise } from './cast';

/**
 * Kurukshetra on the bank of the river, on the morning the Gita was spoken.
 * Chapter by chapter the night gives way to day, and what Krishna is speaking
 * of appears on the field, in the sky and in the water.
 */
interface Sky { top: string; mid: string; low: string; far: string; ground: string; water: [string, string]; foam: string; light: string }
const SKIES: Record<string, Sky> = {
  night: { top: '#c5d5ea', mid: '#e8dfe6', low: '#ffcfa3', far: '#b3bfc2', ground: '#8fac8c', water: ['178, 206, 218', '104, 170, 190'], foam: '255, 255, 255', light: '255, 206, 140' },
  dawn: { top: '#c4dff0', mid: '#eaeae6', low: '#ffd6a2', far: '#afc3bf', ground: '#8fb18b', water: ['176, 212, 220', '98, 174, 192'], foam: '255, 255, 255', light: '255, 216, 150' },
  morning: { top: '#b7def0', mid: '#def0ef', low: '#fff0c8', far: '#a8c8bd', ground: '#8dba86', water: ['170, 218, 224', '88, 178, 194'], foam: '255, 255, 255', light: '255, 230, 160' },
  day: { top: '#a6d8f1', mid: '#d6eff5', low: '#fff6d6', far: '#a4cdb9', ground: '#8cc083', water: ['164, 220, 230', '80, 178, 200'], foam: '255, 255, 255', light: '255, 236, 170' },
  blaze: { top: '#ffd99a', mid: '#ffc781', low: '#fff1c4', far: '#dba274', ground: '#c98f5b', water: ['252, 214, 154', '232, 150, 90'], foam: '255, 252, 236', light: '255, 244, 190' },
  storm: { top: '#bccad6', mid: '#dde4e4', low: '#ffdba8', far: '#a9babb', ground: '#8aa88a', water: ['170, 198, 208', '96, 156, 176'], foam: '255, 255, 255', light: '255, 220, 150' },
};
const SKY_OF: (keyof typeof SKIES)[] = ['night', 'night', 'dawn', 'dawn', 'dawn', 'dawn', 'dawn', 'night', 'morning', 'morning', 'blaze', 'morning', 'day', 'morning', 'morning', 'storm', 'morning', 'day'];
/** height of the sun above the horizon, chapter by chapter */
const SUN = [6, 14, 24, 40, 52, 64, 78, 0, 100, 112, 0, 134, 176, 154, 162, 120, 180, 210];

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const loop = (t: number, n: number) => ((t % n) + n) % n;

interface View {
  c: Ctx;
  /** scene edges and top in scene units; the chariot stands near x = 0, the bank is y = 0 */
  left: number; right: number; top: number;
  t: number;
  /** seconds since this chapter's scene began */
  age: number;
  wind: number;
  sky: Sky;
}

function cloud(c: Ctx, x: number, y: number, w: number, t: number, colour: string, seed: number, rows = 7) {
  c.strokeStyle = colour; c.lineCap = 'round';
  for (let i = 0; i < rows; i++) {
    const u = (i / (rows - 1)) * 2 - 1, half = (w / 2) * Math.sqrt(1 - u * u * 0.92) * (0.75 + noise(seed + i) * 0.35);
    c.lineWidth = 3.2; c.beginPath();
    for (let j = 0; j <= 12; j++) {
      const v = j / 12, px = x + (v * 2 - 1) * half + noise(seed * 3 + i) * 18;
      const py = y + u * w * 0.1 + Math.sin(v * 7 + t * 0.6 + i * 0.7 + seed) * 3.4;
      if (j) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.stroke();
  }
}

function flock(v: View, n: number, y: number, speed: number, size: number, colour: string, seed: number) {
  const width = v.right - v.left + 240;
  const lead = v.left - 120 + loop(v.t * speed + noise(seed) * width, width);
  for (let i = 0; i < n; i++) {
    const arm = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
    at(v.c, lead - Math.abs(arm) * size * 2.7 + Math.sin(v.t * 0.8 + i) * 4, y + arm * size * 1.25 + Math.sin(v.t * 1.1 + i * 2) * 4, 1, () => k.bird(v.c, v.t * 1.1 + i * 0.4, size, colour));
  }
}

function petals(v: View, n: number, from: number, wind: number) {
  for (let i = 0; i < n; i++) {
    const fall = 30 + noise(i) * 34, high = -v.top;
    const y = v.top + loop(noise(i + 9) * high + v.t * fall, high);
    const x = v.left + loop(noise(i + 40) * (v.right - v.left) + v.t * wind * 40 + Math.sin(v.t + i) * 18, v.right - v.left);
    if (y < from) continue;
    at(v.c, x, y, 1, () => { v.c.fillStyle = ['#f5a623', '#ef8a12', '#f7d9d0', '#e2572b'][i % 4]; v.c.beginPath(); v.c.ellipse(0, 0, 5.4, 2.8 * Math.abs(Math.cos(v.t * 2 + i)) + 0.6, 0, 0, TAU); v.c.fill(); }, false, v.t * 1.3 + i);
  }
}

/** One side's soldiers, standing in ranks. Drawn once, then only their banners move. */
function ranks(c: Ctx, width: number, seed: number, cloth: string[], metal: string) {
  for (const [row, scale, y, gap, alpha] of [[0, 0.34, -20, 11, 0.6], [1, 0.44, -10, 14, 0.8], [2, 0.56, 0, 19, 1]]) {
    c.globalAlpha = alpha;
    for (let x = 6 + row * 5, i = 0; x < width; x += gap * (0.8 + noise(seed + i * 3 + row * 90) * 0.4), i++) {
      const n = noise(seed + i + row * 50), kind = Math.floor(noise(seed * 2 + i + row * 31) * 5);
      if (row === 1 && i % 15 === 9) { at(c, x + 12, y, 0.62, () => k.elephant(c, n * 9, '#3d5458', '#2f4448')); x += 44; continue; }
      const col = cloth[i % cloth.length];
      at(c, x, y, scale, () => {
        line(c, [-4, -40, -6, 0], '#2a2420', 7); line(c, [5, -40, 7, 0], '#2a2420', 7);
        line(c, [0, -46, 0, -32], col, 15);
        line(c, [0, -70, 0, -50], kind === 2 ? metal : '#8a5a3c', 15);
        dot(c, 1, -86, 7.6, '#8a5a3c'); k.shape(c, 'M-8 -87Q-6 -98 1 -100L2 -106L4 -100Q10 -97 10 -88Z', metal);
        if (kind < 2) { line(c, [2, -68, 15, -62], '#8a5a3c', 5); at(c, 15, 0, 1, () => k.spear(c, 128), false, (n - 0.5) * 0.1); }
        else if (kind === 2) at(c, 13, -58, 1, () => k.bow(c, 74, '#7a4a28'));
        else if (kind === 3) { line(c, [2, -68, 16, -84], '#8a5a3c', 5); at(c, 16, -84, 1, () => k.sword(c, 46), false, 0.4); }
        else { line(c, [2, -68, 14, -58], '#8a5a3c', 5); at(c, 14, -58, 1, () => k.mace(c, 48, metal)); }
        if (kind === 0) at(c, 5, -54, 1, () => k.shield(c, 14, col));
      });
    }
  }
  c.globalAlpha = 1;
}

/** Named heroes near the water, with the weapons they are known for. */
const HEROES: { x: number; side: 1 | -1; look: k.Look; arm: 'mace' | 'bow' | 'sword' | 'spear' }[] = [
  { x: -268, side: 1, look: { skin: '#a86b45', cloth: '#7d2b22', sash: '#e0a53a', gold: '#e9bd5a', crown: 'king' }, arm: 'mace' },
  { x: -338, side: 1, look: { skin: '#c79470', cloth: '#eceade', sash: '#8fa8a6', gold: '#dfe6e3', crown: 'helmet' }, arm: 'bow' },
  { x: -412, side: 1, look: { skin: '#9b6240', cloth: '#41535c', sash: '#c5422b', gold: '#e0a53a', crown: 'helmet' }, arm: 'spear' },
  { x: 342, side: -1, look: { skin: '#b0724a', cloth: '#d9672b', sash: '#f5c04a', gold: '#f3c65a', crown: 'king' }, arm: 'mace' },
  { x: 412, side: -1, look: { skin: '#c98d5e', cloth: '#e9c36a', sash: '#2f8f8a', gold: '#f3c65a', crown: 'king' }, arm: 'sword' },
  { x: 482, side: -1, look: { skin: '#b47a50', cloth: '#2f8f8a', sash: '#f5a623', gold: '#f3c65a', crown: 'helmet' }, arm: 'bow' },
];

function hero(v: View, h: (typeof HEROES)[number], pose: k.Pose = 'stand') {
  const { c, t } = v;
  at(c, h.x, 4, 0.86, () => {
    const p = k.person(c, pose, h.look, t + h.x, v.wind);
    if (pose === 'conch') { conch(c, p.hand[0] + 2, p.hand[1]); return; }
    if (pose !== 'stand') return;
    const lift = Math.sin(t * 1.4 + h.x) * 0.05;
    at(c, p.hand[0], p.hand[1], 1, () => {
      if (h.arm === 'mace') k.mace(c, 58);
      if (h.arm === 'bow') k.bow(c, 82, '#c98a35');
      if (h.arm === 'sword') k.sword(c, 52);
      if (h.arm === 'spear') { c.translate(0, 54); k.spear(c, 140); }
    }, false, (h.arm === 'sword' ? 0.5 : h.arm === 'mace' ? 0.24 : 0) + lift);
    if (h.arm === 'spear' || h.arm === 'sword') at(c, p.back[0] - 1, p.back[1] - 8, 1, () => k.shield(c, 16, h.look.sash));
  }, h.side < 0);
}
function conch(c: Ctx, x: number, y: number) {
  k.shape(c, `M${x - 4} ${y}C${x} ${y - 10} ${x + 14} ${y - 10} ${x + 22} ${y - 3}C${x + 14} ${y + 6} ${x + 2} ${y + 6} ${x - 4} ${y}Z`, '#fffaf0');
  line(c, [x + 4, y - 4, x + 14, y - 5], '#e9b98c', 1.4);
}

function sun(v: View, x: number, h: number, r = 34, a = 1) {
  glow(v.c, x, -h, r * 9, v.sky.light, 0.55 * a);
  v.c.globalAlpha = a; dot(v.c, x, -h, r, '#fff0c4'); v.c.globalAlpha = 1;
}
function moon(c: Ctx, x: number, y: number, r: number) {
  glow(c, x, y, r * 5, '214, 236, 240', 0.35); dot(c, x, y, r, '#eef6f4'); dot(c, x - r * 0.3, y - r * 0.2, r * 0.2, '#d3e2e0'); dot(c, x + r * 0.25, y + r * 0.3, r * 0.14, '#d3e2e0');
}
function stars(v: View, a: number, turn = 0) {
  if (a <= 0) return;
  for (let i = 0; i < 90; i++) {
    const x = v.left + loop(noise(i) * (v.right - v.left) + turn * 40, v.right - v.left), y = v.top + noise(i + 200) * -v.top * 0.72;
    v.c.globalAlpha = a * (0.45 + 0.55 * Math.sin(v.t * (1 + noise(i) * 2) + i) ** 2);
    dot(v.c, x, y, 0.8 + noise(i + 70) * 1.4, '#f3fbf8');
  }
  v.c.globalAlpha = 1;
}
function gusts(v: View, strength: number, y0: number, y1: number, colour = '84, 128, 150') {
  const { c, t } = v;
  for (let i = 0; i < 13; i++) {
    const w = 190 + noise(i) * 160, x = v.right + 100 - loop(noise(i + 4) * 1400 + t * (90 + 170 * strength), v.right - v.left + w + 200), y = y0 + (y1 - y0) * noise(i + 20);
    c.strokeStyle = `rgba(${colour}, ${0.12 + 0.3 * strength})`; c.lineWidth = 2; c.beginPath();
    for (let j = 0; j <= 14; j++) { const q = j / 14; const py = y + Math.sin(q * 9 + t * 3 + i) * 24 * strength; if (j) c.lineTo(x + q * w, py); else c.moveTo(x + q * w, py); }
    c.stroke();
  }
}
function rain(v: View, x0: number, x1: number, y0: number, a: number) {
  v.c.strokeStyle = `rgba(70, 120, 150, ${0.6 * a})`; v.c.lineWidth = 1.7; v.c.beginPath();
  for (let i = 0; i < 110; i++) { const x = x0 + noise(i) * (x1 - x0), y = y0 + loop(noise(i + 3) * -y0 + v.t * 330, -y0); v.c.moveTo(x, y); v.c.lineTo(x - 3, y + 17); }
  v.c.stroke();
}
function grain(v: View, x0: number, x1: number, grow: number, step = 9, tall = 46) {
  const { c, t } = v;
  for (let x = x0, i = 0; x < x1; x += step, i++) {
    const h = tall * grow * (0.75 + noise(i) * 0.4), lean = Math.sin(t * 1.6 + x * 0.02) * 6 * grow;
    c.strokeStyle = i % 2 ? '#6f9a4a' : '#8db255'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, 4); c.quadraticCurveTo(x, -h * 0.6, x + lean, -h); c.stroke();
    if (grow > 0.6) for (let g = 0; g < 4; g++) dot(c, x + lean + (g % 2 ? 2 : -2), -h - g * 3.4, 2, '#f3c24b', 2.8);
  }
}
function fire(c: Ctx, t: number, s: number) {
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 5 * s, h = (26 + noise(i) * 26) * s * (0.8 + 0.3 * Math.sin(t * 7 + i * 2));
    c.fillStyle = ['rgba(226, 87, 43, .85)', 'rgba(245, 166, 35, .9)', 'rgba(255, 224, 130, .95)'][i % 3];
    c.beginPath(); c.moveTo(x - 6 * s, 0); c.quadraticCurveTo(x - 6 * s, -h * 0.5, x + Math.sin(t * 5 + i) * 4 * s, -h); c.quadraticCurveTo(x + 6 * s, -h * 0.5, x + 6 * s, 0); c.fill();
  }
}

/** Twisting boughs of the hanging fig, grown once. */
type Bough = { x: number; y: number; bx: number; by: number; w: number; d: number };
const boughs: Bough[] = [];
(function grow(x: number, y: number, a: number, len: number, w: number, d: number, seed: number) {
  const bx = x + Math.cos(a) * len, by = y + Math.sin(a) * len;
  boughs.push({ x, y, bx, by, w, d });
  if (d < 5) for (const s of [-1, 1]) grow(bx, by, a + s * (0.3 + noise(seed + s) * 0.32), len * (0.74 + noise(seed * 2 + s) * 0.12), w * 0.66, d + 1, seed * 2 + s + 1);
})(0, 0, Math.PI / 2, 44, 19, 0, 5);

function world(v: View, chapter: number) {
  const { c, t } = v;
  const sunX = 210, sunH = SUN[chapter - 1];

  // --- behind the armies ---
  if (chapter === 8) {
    const day = (t * TAU) / 16, up = Math.sin(day);
    stars(v, clamp(0.6 - up), t * 0.25);
    c.save(); c.globalAlpha = 1;
    if (up > -0.25) sun(v, Math.cos(day) * -330, up * 270, 34, clamp(up * 3 + 0.6));
    if (up < 0.25) moon(c, Math.cos(day) * 330, up * 270, 26);
    c.restore();
  } else if (chapter !== 11) {
    if (chapter === 7) { sun(v, 250, 190, 36); moon(c, -250, -210, 30); }
    else if (chapter === 10) { sun(v, sunX, sunH, 30); moon(c, -120, -236, 28); }
    else sun(v, chapter === 16 ? -230 : sunX, sunH, chapter === 13 ? 42 : 34);
  }
  const cloudy = chapter === 11 ? 'rgba(255, 246, 214, .6)' : 'rgba(255, 255, 255, .8)';
  for (let i = 0; i < 5; i++) cloud(c, v.left - 200 + loop(noise(i * 7) * 1800 + t * (9 + i * 3), v.right - v.left + 400), -190 - noise(i + 3) * 190, 190 + noise(i) * 120, t, cloudy, i);

  if (chapter === 11) universal(v);
  if (chapter === 15) hangingTree(v);
  if (chapter === 16) {
    for (let i = 0; i < 6; i++) cloud(c, 130 + i * 90 + Math.sin(t * 0.4 + i) * 16, -330 + noise(i) * 70, 260, t * 2, 'rgba(104, 124, 142, .6)', i + 20, 11);
    const strike = loop(t, 3.4);
    if (strike < 0.28) {
      const n = Math.floor(t / 3.4); let x = 190 + noise(n) * 240, y = -300; const pts = [x, y];
      for (let i = 0; i < 8; i++) { x += (noise(n * 9 + i) - 0.5) * 66; y += 34; pts.push(x, y); }
      c.globalAlpha = strike < 0.1 || strike > 0.16 ? 1 : 0.3; glow(c, pts[6], pts[7], 380, '220, 240, 255', 0.5); line(c, pts, '#f4fbff', 4); c.globalAlpha = 1;
    }
    rain(v, 110, v.right, -290, 0.9);
  }
  flock(v, 9, chapter === 11 ? -150 : -270, 34, 10, chapter === 11 ? '#4a1810' : 'rgba(12, 44, 52, .85)', 3 + chapter);
  flock(v, 5, -215, 52, 13, chapter === 11 ? '#ffd98a' : '#f6fbf7', 8 + chapter);
}

function universal(v: View) {
  const { c, t, age } = v, rise = span(age, 0.2, 2.6);
  const y = -262, gold = '#ffd98a';
  c.save(); c.globalAlpha = rise;
  glow(c, 0, y, 620, '255, 190, 80', 0.75);
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * TAU + t * 0.06, r0 = 150 + Math.sin(t * 2 + i) * 8, r1 = r0 + 110 + noise(i) * 300 + Math.sin(t * 3 + i * 1.7) * 30;
    c.strokeStyle = i % 3 ? 'rgba(255, 224, 150, .34)' : 'rgba(255, 150, 60, .5)'; c.lineWidth = i % 3 ? 2 : 3.6;
    c.beginPath(); c.moveTo(Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke();
  }
  c.translate(0, 60 * (1 - rise));
  // arms opening like a fan, each with its weapon or gift
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1, n = Math.floor(i / 2), a = -1.45 + n * 0.33 + Math.sin(t * 0.9 + n) * 0.05;
    const open = span(age, 0.8 + n * 0.16, 2.2 + n * 0.16);
    const ex = s * Math.cos(a) * 78 * open, ey = y + 10 + Math.sin(a) * 78 * open, hx = s * Math.cos(a - 0.3) * 165 * open, hy = y - 4 + Math.sin(a - 0.3) * 165 * open;
    line(c, [s * 24, y + 14, ex, ey, hx, hy], '#2c6f9c', 11); line(c, [ex * 0.9, ey, ex, ey], '#ffd877', 13);
    at(c, hx, hy, 1, () => {
      if (n === 0) { c.strokeStyle = '#fff3c8'; c.lineWidth = 5; c.beginPath(); c.arc(0, -14, 15, 0, TAU); c.stroke(); for (let q = 0; q < 10; q++) { const b = (q / 10) * TAU + t * 5; line(c, [Math.cos(b) * 16, -14 + Math.sin(b) * 16, Math.cos(b) * 23, -14 + Math.sin(b) * 23], '#fff3c8', 3); } }
      if (n === 1) k.sword(c, 58); if (n === 2) k.mace(c, 52, '#ffd877'); if (n === 3) k.bow(c, 74, '#ffd877'); if (n === 4) conch(c, 0, -4);
      if (n === 5) k.spear(c, 80); if (n === 6) k.marigold(c, 13, t); if (n === 7) fire(c, t, 0.5);
    }, s < 0, 0.12);
  }
  // body, garland
  k.shape(c, `M-42 ${y + 4}C-30 ${y - 14} 30 ${y - 14} 42 ${y + 4}C40 ${y + 60} 34 ${y + 96} 52 ${y + 190}L-52 ${y + 190}C-34 ${y + 96} -40 ${y + 60} -42 ${y + 4}Z`, '#2c6f9c');
  k.shape(c, `M-34 ${y + 84}L34 ${y + 84}C44 ${y + 130} 56 ${y + 170} 66 ${y + 262}L-66 ${y + 262}C-56 ${y + 170} -44 ${y + 130} -34 ${y + 84}Z`, '#f4b233');
  for (let i = -5; i <= 5; i++) line(c, [i * 5, y + 90, i * 11, y + 260], 'rgba(200, 90, 30, .5)', 2);
  for (let i = 0; i <= 14; i++) { const u = i / 14; at(c, (u * 2 - 1) * 32, y + 6 + Math.sin(u * Math.PI) * 74, 1, () => k.marigold(c, 7, i, i % 2)); }
  // faces side by side, looking everywhere
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
    const x = i * 27, hy = y - 40 + Math.abs(i) * 5, r = 24 - Math.abs(i) * 2.2;
    dot(c, x, hy, r * 0.86, i % 2 ? '#347bab' : '#2c6f9c', r);
    k.shape(c, `M${x - r * 0.9} ${hy - r * 0.5}L${x - r * 0.6} ${hy - r * 1.5}L${x - r * 0.25} ${hy - r * 1.15}L${x} ${hy - r * 2.3}L${x + r * 0.25} ${hy - r * 1.15}L${x + r * 0.6} ${hy - r * 1.5}L${x + r * 0.9} ${hy - r * 0.5}Z`, gold);
    const look = i * 1.6;
    for (const e of [-1, 1]) { dot(c, x + e * r * 0.36 + look, hy - r * 0.05, r * 0.19, '#fff8e6', r * 0.12); dot(c, x + e * r * 0.36 + look, hy - r * 0.05, r * 0.08, '#2a0f0c'); }
    line(c, [x + look, hy - r * 0.45, x + look, hy - r * 0.25], '#e2572b', 2.6);
    c.fillStyle = '#5c1410'; c.beginPath(); c.ellipse(x + look, hy + r * 0.48, r * 0.28, r * (0.1 + 0.1 * Math.sin(t * 1.4 + i) ** 2), 0, 0, TAU); c.fill();
  }
  c.restore();
  // warriors drawn in as streams of light
  if (rise > 0.5) for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1, u = loop(noise(i) + t * (0.11 + noise(i + 5) * 0.08), 1);
    const x0 = s * (240 + noise(i + 8) * 620), q = 1 - u, bend = -120 - noise(i + 2) * 130;
    const px = (w: number) => x0 * w * w + s * 160 * 2 * w * (1 - w), py = (w: number) => -46 * w * w + bend * 2 * w * (1 - w) + (y - 22) * (1 - w) ** 2;
    c.globalAlpha = Math.min(1, u * 6) * (1 - u * 0.4);
    line(c, [px(q), py(q), px(q + 0.05), py(q + 0.05)], i % 3 ? '#ffe9b0' : '#fff', 3 - u);
  }
  c.globalAlpha = 1;
}

function hangingTree(v: View) {
  const { c, t } = v, y = v.top - 6 < -430 ? -432 : v.top - 6;
  for (let i = 0; i < 23; i++) {
    const s = (i - 11) / 11;
    c.strokeStyle = i % 2 ? '#8a5a34' : '#6d4527'; c.lineWidth = 7 - Math.abs(s) * 4; c.beginPath(); c.moveTo(s * 9, y + 96);
    c.bezierCurveTo(s * 16, y + 50, s * 120, y + 52 + Math.sin(i * 3) * 10, s * 250 + Math.sin(t * 0.5 + i) * 6, y - 14); c.stroke();
  }
  c.save(); c.translate(0, y + 92);
  const sway = (b: Bough) => Math.sin(t * 0.9 + b.by * 0.01 + b.bx * 0.006) * b.d * 1.8;
  for (const b of boughs) line(c, [b.x * 1.25 + (b.d ? Math.sin(t * 0.9 + b.y * 0.01 + b.x * 0.006) * (b.d - 1) * 1.8 : 0), b.y, b.bx * 1.25 + sway(b), b.by], '#7a4e2b', b.w);
  for (const b of boughs) if (b.d > 2) for (let i = 0; i < 4; i++) {
    const n = noise(b.bx + i * 7);
    at(c, b.bx * 1.25 + sway(b) + (n - 0.5) * 34, b.by + (noise(b.by + i) - 0.4) * 32, 1, () => k.leaf(c, 8 + n * 4, ['#4f9a5b', '#7fbf6a', '#2f7d57', '#b9cf62'][i]), false, Math.PI / 2 + Math.sin(t * 2.2 + b.bx + i) * 0.5 + (n - 0.5));
  }
  c.restore();
}

/** What happens around the chariot. Returns how the chariot and its riders are. */
function moment(v: View, chapter: number, verse: number | null): { x: number; ride: k.ChariotState } {
  const { age, wind } = v;
  const ride: k.ChariotState = { roll: 0, pace: 0, arjuna: 'pray', wind, lookBack: true };
  let x = 0;
  if (chapter === 1) {
    // verses 1-20: the conches; 21-27: the chariot drives out; then grief
    const from = verse === null ? age : verse < 21 ? 2 : verse < 28 ? 3 + loop(age, 14) : 9 + age;
    const drive = span(from, 3, 7);
    x = -84 * (1 - drive); ride.pace = Math.sin(clamp((from - 3) / 4) * Math.PI); ride.roll = x / 27; ride.lookBack = from > 8;
    ride.arjuna = 'archer'; ride.to = 'slump'; ride.k = span(from, 9, 11); ride.bowHeld = 1 - span(from, 9, 9.4);
    if (from < 3 || (verse !== null && verse < 21)) { ride.arjuna = 'conch'; ride.to = 'archer'; ride.k = 0; ride.bowHeld = 0; ride.krishna = 'conch'; ride.lookBack = false; }
  } else if (chapter === 2 && verse !== null && verse < 10) {
    ride.arjuna = 'slump';
  } else if (chapter === 2) {
    ride.arjuna = 'slump'; ride.to = 'pray'; ride.k = span(age, 5, 7);
  } else if (chapter === 11) { ride.krishna = null; }
  else if (chapter === 18) {
    ride.arjuna = 'pray'; ride.to = 'archer'; ride.k = verse !== null && verse < 73 ? 0 : span(age, 2, 4); ride.bowHeld = ride.k > 0.9 ? 1 : 0; ride.lookBack = age < 5;
    ride.pace = 0;
  } else if (chapter === 12) ride.arjuna = 'offer';
  return { x, ride };
}

function foreground(v: View, chapter: number, verse: number | null, m: { x: number; ride: k.ChariotState }) {
  const { c, t, age } = v;
  const arjuna = [m.x - 26, -120], krishna = [m.x + 34, -110];

  if (chapter === 1) {
    const from = verse === null ? age : verse < 21 ? 2 : verse < 28 ? 3 + loop(age, 14) : 9 + age;
    if (from < 6) {
      const a = 1 - span(from, 4, 6);
      const blowers: [number, number][] = [[m.x + 8, -134], [m.x + 66, -124], ...HEROES.map(h => [h.x + h.side * 30, -78] as [number, number])];
      blowers.forEach(([bx, by], i) => { for (let r = 0; r < 4; r++) {
        const u = loop(t * 0.55 + r / 4 + i * 0.13, 1), dir = i > 4 ? Math.PI : 0;
        c.strokeStyle = `rgba(206, 116, 24, ${(1 - u) * 0.75 * a})`; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 12 + u * 110, dir - 0.62, dir + 0.62); c.stroke();
      } });
    }
    // the bow slips and falls
    const f = span(from, 9.2, 10.4) ** 1.6;
    if (from > 9.2) at(c, m.x + 6 + f * 26, -112 + f * 103, 1, () => k.bow(c, 74, '#d99b35'), false, f * 1.55);
  }
  if (chapter === 2) {
    // worn clothes blow away, the light that wore them stays
    glow(c, arjuna[0] - 130, -250, 95, '255, 238, 190', 0.75 + 0.15 * Math.sin(t * 2)); dot(c, arjuna[0] - 130, -250, 9, '#fffbe8');
    for (let i = 0; i < 6; i++) {
      const u = loop(t * 0.085 + i / 6, 1), px = arjuna[0] - 130 - u * 420, py = -250 + Math.sin(u * 5 + i) * 48 - u * 40;
      c.globalAlpha = Math.min(1, u * 7) * (1 - u) ** 0.6;
      at(c, px, py, 1 + u * 0.3, () => {
        c.fillStyle = ['#c5422b', '#f2efe2', '#2f8f8a', '#e0a53a', '#8a5a8a', '#f2efe2'][i]; c.beginPath();
        for (let j = 0; j <= 10; j++) { const q = j / 10; c.lineTo(-45 + q * 90, -22 + Math.sin(q * 6 + t * 4 + i) * 8); }
        for (let j = 10; j >= 0; j--) { const q = j / 10; c.lineTo(-38 + q * 80, 24 + Math.sin(q * 6 + t * 4 + i + 0.7) * 9); }
        c.fill();
      }, false, Math.sin(t + i) * 0.4 + u);
    }
    c.globalAlpha = 1;
  }
  if (chapter === 3) {
    const cyc = loop(t, 15), wet = Math.min(span(cyc, 4, 5.5), 1 - span(cyc, 10, 11.5)), grow = clamp(span(cyc, 5, 11) - span(cyc, 14, 15));
    const fx = -200, sky = -300;
    for (let i = 0; i < 26; i++) { const u = loop(noise(i) + t * 0.14, 1); c.globalAlpha = (1 - u) * 0.34; dot(c, fx + Math.sin(u * 5 + i) * 18 * u + u * 60, -36 + u * (sky + 36), 7 + u * 22, '#e9efe9'); }
    c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) cloud(c, fx - 30 + i * 74, sky - 6 + (i % 2) * 24, 240, t, 'rgba(130, 156, 176, .55)', i + 60, 10);
    rain(v, fx - 130, fx + 290, sky + 16, wet);
    grain(v, fx + 40, 330, 0.12 + grow * 0.88, 8, 44);
    k.shape(c, `M${fx - 34} 0L${fx + 34} 0L${fx + 26} -18L${fx - 26} -18Z`, '#8c4a20'); at(c, fx, -16, 1, () => fire(c, t, 1));
  }
  if (chapter === 6) gusts(v, 1 - span(loop(age, 16), 3, 10) + span(loop(age, 16), 14, 16), -340, -60);
  if (chapter === 7) for (let i = 0; i < 46; i++) { const x = v.left + noise(i) * (v.right - v.left), a = Math.sin(t * 2 + i * 3) ** 8; c.globalAlpha = a; line(c, [x - 5, -20 - noise(i + 4) * 280, x + 5, -20 - noise(i + 4) * 280], '#fff', 1.6); line(c, [x, -25 - noise(i + 4) * 280, x, -15 - noise(i + 4) * 280], '#fff', 1.6); c.globalAlpha = 1; }
  if (chapter === 9) {
    at(c, -214, 4, 0.92, () => { const p = k.person(c, 'offer', { skin: '#b9804f', cloth: '#2f8f8a', sash: '#f5a623', gold: '#f3c65a', crown: 'none' }, t, 0.5); at(c, p.hand[0] + 6, p.hand[1] - 5, 1, () => { k.leaf(c, 13, '#4f9a5b'); k.marigold(c, 8, t); }); });
    for (let i = 0; i < 16; i++) {
      const u = loop(i / 16 + t * 0.09, 1), px = -180 + u * (krishna[0] + 180), py = -64 - Math.sin(u * Math.PI) * 170 - u * 46;
      c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8);
      at(c, px, py, 1, () => { if (i % 4 === 0) k.leaf(c, 11, '#6fb85f'); else if (i % 4 === 2) dot(c, 0, 0, 5, '#bfe9f2', 7); else if (i % 4 === 3) { dot(c, 0, 0, 7, '#e2572b'); line(c, [0, -7, 2, -11], '#4f9a5b', 2); } else k.marigold(c, 10, t + i); }, false, t + i);
    }
    c.globalAlpha = 1;
  }
  if (chapter === 10) {
    at(c, -248, 2, 1.55, () => k.elephant(c, t, '#f3f4ee', '#d5dedb', false, '#ffe9a8'));
    at(c, 316, 4, 1.05, () => k.lion(c, t), true);
    // Garuda circles above the chariot
    const a = t * 0.5; at(c, Math.cos(a) * 190, -250 + Math.sin(a) * 34, 1, () => { k.bird(c, t * 0.5, 46, '#b86a2a'); dot(c, 17, -1, 6, '#fff6df'); line(c, [22, 0, 29, 3], '#f5a623', 3); dot(c, 0, 0, 9, '#8a4a22', 6); }, Math.sin(a) > 0);
  }
  if (chapter === 12) {
    at(c, -190, 6, 0.95, () => k.deer(c, t)); at(c, -262, 4, 0.72, () => k.deer(c, t + 4)); at(c, 330, 6, 0.95, () => k.lion(c, t), true);
    for (let i = 0; i < 9; i++) { const u = loop(i / 9 + t * 0.07, 1); c.globalAlpha = Math.sin(u * Math.PI); glow(c, arjuna[0] + 26 + (krishna[0] - arjuna[0]) * u, arjuna[1] + 10 - Math.sin(u * Math.PI) * 60, 20, '255, 226, 150', 0.9); }
    c.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const u = clamp(Math.sin(t * 0.3 + i) * 2 + 0.6), px = -150 - i * 34; at(c, px + (1 - u) * 90, -4 - (1 - u) * 150, 1, () => { if (u < 0.98) k.bird(c, t * 1.4 + i, 11, '#fff'); else { dot(c, 0, -5, 6, '#fff', 4); dot(c, 6, -9, 3, '#fff'); line(c, [9, -9, 13, -8], '#f0a22a', 1.6); } }); }
  }
  if (chapter === 13) {
    grain(v, v.left, -120, 1, 10, 48); grain(v, 150, v.right, 1, 10, 48);
    const sweep = v.left + loop(t * 190, v.right - v.left + 500) - 250;
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, sweep, -26, 250, '255, 214, 120', 0.5); c.restore();
  }
  if (chapter === 16) {
    at(c, 262, 6, 1.02, () => { const p = k.person(c, 'archer', { skin: '#7a3b2a', cloth: '#33232a', sash: '#c5422b', gold: '#a87a34', crown: 'king' }, t * 1.6, 1.2); at(c, p.hand[0], p.hand[1], 1, () => k.sword(c, 66), false, 0.6 + Math.sin(t * 3) * 0.2); }, true);
    at(c, -214, 6, 0.96, () => k.person(c, 'pray', { skin: '#c98d5e', cloth: '#fffaf0', sash: '#f5a623', gold: '#ffd877', crown: 'none' }, t, 0.3));
    glow(c, -210, -60, 130, '255, 236, 180', 0.5);
  }
  if (chapter === 18) {
    const up = span(age, 2, 4.5);
    if (up > 0) for (let i = 0; i < 40; i++) { const a = -Math.PI * (i / 39), r = 130 + Math.sin(t * 1.5 + i) * 12; c.globalAlpha = up * 0.5; line(c, [Math.cos(a) * r, -100 + Math.sin(a) * r, Math.cos(a) * (r + 60 + noise(i) * 120), -100 + Math.sin(a) * (r + 60 + noise(i) * 120)], '#ffeab0', 2.4); }
    c.globalAlpha = 1;
  }
  if (chapter === 11 || chapter === 18 || chapter === 9) petals(v, 46, v.top, 0.6);
}

/** Things that float on the river, in screen pixels. */
function afloat(c: Ctx, chapter: number, t: number, w: number, u: number, cx: number, surface: (x: number, d: number) => number) {
  const many = chapter === 9 ? 16 : 8;
  for (let i = 0; i < many; i++) {
    const d = 0.28 + ((i * 0.382) % 1) * 0.6, x = loop((i / many) * (w + 120) + t * (22 + d * 80), w + 120) - 60, y = surface(x, d);
    at(c, x, y - 2, u * (0.6 + d * 0.8), () => {
      if (i % 4 === 3) k.leaf(c, 13, '#5fa65a'); else { dot(c, 0, 5, 13, 'rgba(0, 30, 36, .3)', 4); k.marigold(c, 11, t * 0.3 + i, i % 3); }
    }, false, Math.sin(t * 1.4 + i) * 0.16);
  }
  if (chapter === 4) {
    const x = loop(t * 46 * u + cx * 0.4, w + 340 * u) - 170 * u, d = 0.34, y = surface(x, d);
    at(c, x, y + 4, u * 1.15, () => {
      glow(c, 0, -60, 170, '255, 226, 150', 0.5);
      line(c, [4, -8, 4, -146], '#7a4a28', 4.5);
      const b = Math.sin(t * 1.2) * 6;
      c.fillStyle = '#fbf3dc'; c.beginPath(); c.moveTo(4, -142); c.quadraticCurveTo(76 + b, -92, 62, -26); c.quadraticCurveTo(34, -34, 4, -28); c.fill();
      line(c, [4, -110, 54 + b * 0.7, -92], '#f5a623', 5); line(c, [4, -78, 66 + b * 0.6, -62], '#c5422b', 5);
      k.shape(c, 'M-92 -20C-60 -8 60 -8 100 -26C92 4 60 16 0 16C-56 16 -84 4 -92 -20Z', '#8c4a20'); line(c, [-92, -20, -50, -11, 56, -12, 100, -26], '#f5c04a', 3.4);
      at(c, -52, -10, 0.72, () => k.person(c, 'sit', { skin: '#c98d5e', cloth: '#fffaf0', sash: '#f5a623', gold: '#ffd877', crown: 'none' }, t, 0.6));
      at(c, -14, -8, 0.6, () => k.person(c, 'pray', { skin: '#9b6240', cloth: '#2f8f8a', sash: '#c5422b', gold: '#ffd877', crown: 'none' }, t + 2, 0.6));
    }, false, Math.sin(t * 1.1) * 0.045);
  }
  if (chapter === 5) for (let i = 0; i < 9; i++) {
    const d = 0.22 + ((i * 0.37) % 1) * 0.62, x = w * ((i + 0.5) / 9) + Math.sin(t * 0.5 + i) * 10, y = surface(x, d), r = u * (30 + d * 44);
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.2 + i) * 0.05); c.scale(1, 0.34);
    c.fillStyle = i % 2 ? '#3f8f63' : '#57a56c'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, 0.25, TAU - 0.05); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214, 240, 200, .5)'; c.lineWidth = 1.6; for (let q = 1; q < 11; q++) { const a = 0.25 + (q / 11) * 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); c.stroke(); }
    c.restore();
    // drops fall, roll off and leave the leaf dry
    for (let q = 0; q < 3; q++) {
      const f = loop(t * 0.36 + noise(i * 5 + q), 1), s = q % 2 ? 1 : -1;
      const px = f < 0.4 ? x + s * r * 0.2 : x + s * r * (0.2 + (f - 0.4) * 1.4), py = f < 0.4 ? y - 150 * u * (1 - f / 0.4) ** 1 : y + (f - 0.4) * r * 0.24 + Math.max(0, f - 0.92) * 90;
      dot(c, px, py, 4 * u + 1.4, '#eafcff', (f < 0.4 ? 6 : 3.4) * u + 1.4);
    }
  }
}

/** Which part of a chapter's story a verse belongs to, for the chapters whose story moves on. */
function part(chapter: number, verse: number | null) {
  const turns: Record<number, number[]> = { 1: [21, 28], 2: [10], 18: [73] };
  if (!turns[chapter]) return 0;
  return verse === null ? -1 : turns[chapter].filter(n => verse >= n).length;
}

export interface SceneOptions { chapter: number; verse?: number | null; /** where the chariot stands, as a share of the width */ focus: (chapter: number, verse: number | null) => number; /** lower edge of the card standing in the sky, in pixels */ clear?: (chapter: number, verse: number | null) => number; /** width left open between cards on both sides, in pixels; 0 when they are not on both sides */ gap?: (chapter: number, verse: number | null) => number; /** how much of the height is water */ waterShare?: (chapter: number, verse: number | null) => number }

/** Runs one canvas. The scene stands at its bottom and the sky fills whatever is above. */
export class Scene {
  chapter: number;
  verse: number | null;
  paused = false;
  private c: Ctx;
  private world = document.createElement('canvas');
  private armies = [document.createElement('canvas'), document.createElement('canvas')];
  private armyKey = '';
  private water = new Water();
  private raf = 0;
  private seen = false;
  private last = 0;
  private t = 40;
  private age = 0;
  private old: HTMLCanvasElement | null = null;
  private fade = 0;
  private w = 0;
  private h = 0;
  private g = 0;
  private u = 1;
  private cx = 0;
  private pan = 0;
  private clear = 0;
  private gap = 0;
  /** how far each army reaches, in scene units */
  private reach = [0, 0];
  private dpr = 1;
  private still = matchMedia('(prefers-reduced-motion: reduce)');

  constructor(private canvas: HTMLCanvasElement, private o: SceneOptions) {
    this.c = canvas.getContext('2d')!;
    this.chapter = o.chapter;
    this.verse = o.verse ?? null;
    if (this.still.matches) this.age = 30;
    new ResizeObserver(() => { this.size(); this.wake(); }).observe(canvas);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }, { rootMargin: '80px' }).observe(canvas);
    document.addEventListener('visibilitychange', () => this.wake());
    this.still.addEventListener('change', () => this.wake());
  }

  /** Goes to a chapter, or to a verse of it. Within a chapter the scene simply carries on. */
  show(chapter: number, verse: number | null = null) {
    const same = chapter === this.chapter, moved = (verse === null) !== (this.verse === null);
    if (same && !moved && part(chapter, verse) === part(chapter, this.verse)) { this.verse = verse; return; }
    this.old = document.createElement('canvas');
    this.old.width = this.canvas.width; this.old.height = this.canvas.height;
    if (this.canvas.width) this.old.getContext('2d')!.drawImage(this.canvas, 0, 0);
    this.fade = this.running() ? 1 : 0; this.chapter = chapter; this.verse = verse;
    if (this.w) this.place(); // the cards of the new page can stand elsewhere
    if (!same) this.age = this.still.matches ? 30 : 0;
    this.wake();
  }
  pause(on: boolean) { this.paused = on; this.wake(); }
  /** A sung syllable touches the water: a wide ring for a long one, a small ring for a short one. */
  ripple(share: number, long: boolean) {
    this.water.rings.push({ x: this.w * share, y: this.g + (this.h - this.g) * (0.34 + Math.random() * 0.3), age: 0, size: (long ? 130 : 58) * Math.max(0.6, this.u), colour: '206, 112, 16' });
  }

  private size() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (box.width === this.w && box.height === this.h && dpr === this.dpr) return;
    this.w = box.width; this.h = box.height; this.dpr = dpr;
    for (const cv of [this.canvas, this.world]) { cv.width = Math.round(this.w * this.dpr); cv.height = Math.round(this.h * this.dpr); }
    this.place();
  }

  /** Where the bank, the chariot and the edge of the cards are in this window. */
  private place() {
    const water = Math.min(this.h * (this.o.waterShare?.(this.chapter, this.verse) ?? 0.27), 230);
    this.g = Math.round(this.h - water);
    this.scale();
    this.cx = this.w * this.o.focus(this.chapter, this.verse);
    this.clear = this.o.clear?.(this.chapter, this.verse) ?? 0;
    this.gap = this.o.gap?.(this.chapter, this.verse) ?? 0;
    this.armyKey = '';
  }

  /** Closer to the characters, but further back when something tall is on stage. */
  private scale() {
    const tall = this.chapter === 11 ? 480 : this.chapter === 15 ? 375 : this.chapter === 10 || this.chapter === 8 ? 330 : 275;
    // narrow screens stay close and look slowly from one army to the other
    this.pan = this.w < 700 ? 150 : 22;
    this.u = Math.max(0.5, Math.min(2, Math.max(this.w / 820, Math.min(0.9, this.w / 500)), this.g / tall));
    // what fills the sky fits between the cards; the cosmic form also stays below the header, while the tree grows from above it
    if (this.gap) this.u = this.chapter === 11 ? Math.min(this.u, this.gap / 320, (this.g - 64) / tall) : Math.min(this.u, this.gap / 260);
    // the whole chariot stays below the first card
    if (this.clear) this.u = Math.max(0.58, Math.min(this.u, (this.g - this.clear) / 232));
  }

  private muster(sky: Sky) {
    this.scale();
    const key = `${this.w}|${this.u}|${this.cx}|${sky.top}`;
    if (key === this.armyKey) return;
    this.armyKey = key;
    this.reach = [this.cx / this.u + this.pan - 165, (this.w - this.cx) / this.u + this.pan - 225].map(n => Math.max(0, n));
    this.reach.forEach((len, i) => {
      const cv = this.armies[i], s = this.u * this.dpr;
      cv.width = Math.max(1, Math.ceil((len + 40) * s)); cv.height = Math.ceil(110 * s);
      if (len < 20) return;
      const c = cv.getContext('2d')!; c.scale(s, s); c.translate(0, 104);
      ranks(c, len, i * 77 + 5, i ? ['#d9822f', '#e9c36a', '#2f8f8a'] : ['#7d2b22', '#41535c', '#93703c'], i ? '#f0c15c' : '#b9c4c2');
      // sink the ranks into the morning haze
      c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.34; c.fillStyle = sky.far; c.fillRect(-20, -110, len + 60, 120);
    });
  }

  private frame(now: number) {
    const dt = this.still.matches ? 0 : Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.t += dt; this.age += dt;
    if (!this.w) return;
    const sky = SKIES[SKY_OF[this.chapter - 1]];
    this.muster(sky);
    const { w, h, g, u, cx, dpr, t, chapter, pan } = this;

    const c = this.world.getContext('2d')!;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
    let mid = sky.mid, low = sky.low, top = sky.top;
    if (chapter === 8) { const up = clamp(Math.sin((t * TAU) / 16) * 1.6 + 0.5); mid = mix('#c3c5e6', '#def0ef', up); low = mix('#ead6e6', '#fff0c8', up); top = mix('#98a5d8', '#b7def0', up); }
    const wash = c.createLinearGradient(0, 0, 0, g);
    wash.addColorStop(0, top); wash.addColorStop(0.58, mid); wash.addColorStop(1, low);
    c.fillStyle = wash; c.fillRect(0, 0, w, h);

    const calm = chapter === 6 ? 1 - span(loop(this.age, 16), 3, 10) + span(loop(this.age, 16), 14, 16) : 0;
    const wind = chapter === 6 ? 0.08 + calm * 1.25 : chapter === 2 || chapter === 16 ? 1.05 : 0.7 + Math.sin(t * 0.4) * 0.15;
    c.translate(cx, g); c.scale(u, u);
    c.translate(Math.sin(t * 0.17) * pan, 0);
    const v: View = { c, left: -cx / u - pan, right: (w - cx) / u + pan, top: -g / u, t, age: this.age, wind, sky };
    world(v, chapter);

    // far bank
    c.fillStyle = sky.far; c.beginPath(); c.moveTo(v.left, 0);
    for (let x = v.left; x <= v.right + 20; x += 20) c.lineTo(x, -13 - Math.sin(x * 0.011) * 5 - Math.sin(x * 0.037) * 3);
    c.lineTo(v.right, 0); c.fill();

    // the two armies and their moving banners
    const bob = Math.sin(t * 1.5) * 0.8;
    const field = chapter === 13;
    if (!field) {
      const [L, R] = this.armies, s = u * dpr;
      if (L.width > 1) c.drawImage(L, -165 - this.reach[0], -106 + bob, L.width / s, L.height / s);
      if (R.width > 1) { c.save(); c.translate(225 + this.reach[1], 0); c.scale(-1, 1); c.drawImage(R, 0, -106 - bob, R.width / s, R.height / s); c.restore(); }
    }
    for (let i = 0; i < 80; i++) {
      const left = i % 2 === 0, reach = this.reach[left ? 0 : 1];
      const away = 14 + Math.floor(i / 2) * 30 + noise(i + 11) * 14;
      if (away > reach) continue;
      const x = left ? -165 - away : 225 + away;
      const tall = 82 + noise(i) * 48;
      line(c, [x, -8, x, -tall], '#5a4030', 2.2);
      k.pennant(c, x, -tall + 9, 40 + noise(i + 5) * 18, 18, t + i, left ? ['#8d2f24', '#c9c1a4', '#46606a'][i % 3] : ['#f5a623', '#fff1cf', '#2f9a92'][i % 3], wind, i % 3 === 0);
    }

    c.fillStyle = sky.ground; c.beginPath(); c.moveTo(v.left, 60); c.lineTo(v.left, 0);
    for (let x = v.left; x <= v.right + 16; x += 16) c.lineTo(x, 1 + Math.sin(x * 0.02) * 2.2);
    c.lineTo(v.right, 60); c.fill();

    const m = moment(v, chapter, this.verse);
    const crowded = [9, 10, 12, 16].includes(chapter);
    const conches = chapter === 1 && (this.verse === null ? this.age < 3.4 : this.verse < 21);
    if (chapter === 3) foreground(v, chapter, this.verse, m);
    for (const hr of HEROES) if (!field && !(crowded && Math.abs(hr.x) < 380) && !(chapter === 3 && hr.x < 0)) hero(v, hr, conches ? 'conch' : 'stand');
    at(c, m.x, 4, 1, () => k.chariot(c, t, m.ride));
    if (chapter !== 3) foreground(v, chapter, this.verse, m);

    // flowers and egrets on the near bank
    for (let x = v.left + 10, i = 0; x < v.right; x += 34, i++) {
      const px = x + noise(i) * 26, tall = 10 + noise(i + 7) * 12, lean = Math.sin(t * 1.6 + px * 0.03) * 3 * (0.4 + wind);
      line(c, [px, 8, px + lean, 6 - tall], '#4f8f52', 2); line(c, [px + 7, 8, px + 9 + lean, 2 - tall * 0.4], '#6fae5c', 2);
      if (i % 3) at(c, px + lean, 4 - tall, 1, () => k.marigold(c, 5.6, i, i % 3));
    }
    for (const [x, s] of [[-122, 0.86], [-146, 0.7], [236, 0.8]]) if (x > v.left && x < v.right && chapter !== 3) at(c, x, 10, s, () => k.egret(c, t + x), x > 0);

    // --- the river ---
    const o = this.c;
    o.setTransform(dpr, 0, 0, dpr, 0, 0); o.globalAlpha = 1;
    o.drawImage(this.world, 0, 0, w, h);
    const edge = g + 7 * u, wh = h - edge;
    o.fillStyle = `rgb(${sky.water[0]})`; o.fillRect(0, edge, w, wh);
    // what stands on the bank, turned over in moving water
    const step = 3;
    for (let y = 0; y < wh; y += step) {
      const d = y / wh, from = edge - y * 1.25 - step;
      if (from < 0) break;
      const push = Math.sin(y * 0.19 - t * 3.1) * (1 + d * 13) + Math.sin(y * 0.07 + t * 1.7) * d * 8;
      o.globalAlpha = 0.72 - d * 0.42;
      o.drawImage(this.world, 0, from * dpr, w * dpr, step * dpr, push, edge + y, w, step + 0.6);
    }
    o.globalAlpha = 1;
    this.water.draw(o, w, edge, h, t, dt, { far: sky.water[0], near: sky.water[1], foam: sky.foam, rough: chapter === 6 ? 0.05 + calm * 1.1 : chapter === 16 ? 0.85 : 0.5, cover: 0.62 });
    if (chapter === 14) currents(o, t, w, edge, wh);
    if (chapter === 17) words(o, t, w, edge, wh, cx, u);
    afloat(o, chapter, t, w, u, cx, (x, d) => edge + wh * (0.03 + 0.97 * d ** 1.5) + Math.sin(x * 0.03 - t * 2) * 3);

    if (this.fade > 0 && this.old) { this.fade -= dt / 1.1; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = clamp(this.fade); o.drawImage(this.old, 0, 0, this.canvas.width, this.canvas.height); o.globalAlpha = 1; }
  }

  private loop = (now: number) => { this.raf = 0; this.frame(now); if (this.running()) this.raf = requestAnimationFrame(this.loop); };
  private running() { return this.seen && !document.hidden && !this.paused && !this.still.matches; }
  private wake() {
    if (!this.w) this.size();
    if (this.running()) { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
    else if (this.w && !document.hidden) { this.last = performance.now(); this.frame(this.last); }
  }
}

function mix(a: string, b: string, q: number) {
  const p = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((n, i) => Math.round(n + (y[i] - n) * q)).join(',')})`;
}

/** Three qualities, three currents: white, red and dark, crossing and parting. */
function currents(c: Ctx, t: number, w: number, top: number, h: number) {
  ['255, 252, 236', '232, 88, 44', '10, 24, 34'].forEach((rgb, n) => {
    for (let i = 0; i < 16; i++) {
      c.strokeStyle = `rgba(${rgb}, ${n === 2 ? 0.5 : 0.62})`; c.lineWidth = 2.4; c.beginPath();
      for (let x = -10; x <= w + 14; x += 14) {
        const q = x / 260 - t * 0.55;
        const y = top + h * 0.5 + Math.sin(q + (n * TAU) / 3) * h * 0.27 + (i - 8) * (2.2 + 1.5 * Math.sin(q * 0.7 + n)) + Math.sin(q * 3 + i * 0.4) * 2;
        if (x < 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
  });
}

/** Om, Tat, Sat: each falls into the river and spreads. */
function words(c: Ctx, t: number, w: number, top: number, h: number, cx: number, u: number) {
  ['ॐ', 'तत्', 'सत्'].forEach((word, i) => {
    const x = clamp((cx + (i - 1) * 250 * u) / w, 0.14 + i * 0.12, 0.62 + i * 0.13) * w, y = top + h * (0.5 + (i % 2) * 0.12), q = loop(t - i * 1.5, 6);
    for (let r = 0; r < 5; r++) {
      const v = (q - r * 0.5) / 4.4; if (v <= 0 || v >= 1) continue;
      c.strokeStyle = `rgba(190, 96, 20, ${(1 - v) * 0.8})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 20 + v * 230 * u, (20 + v * 230 * u) * 0.22, 0, 0, TAU); c.stroke();
    }
    c.globalAlpha = clamp(q * 2) * (1 - span(q, 4.6, 6));
    c.fillStyle = '#8f2f14'; c.textAlign = 'center'; c.font = `${Math.round(64 * Math.max(0.7, u))}px "Tiro Devanagari Sanskrit", serif`;
    c.fillText(word, x, y - 8 - (1 - ease(clamp(q * 1.4))) * 60 + Math.sin(t * 2 + i) * 3); c.globalAlpha = 1;
  });
}
