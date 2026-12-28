import type { Ctx } from './water';
/**
 * Everyone and everything on the field, drawn standing on y = 0 with y going up
 * as negative numbers, facing right.
 */
export const TAU = Math.PI * 2;
export const noise = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function at(c: Ctx, x: number, y: number, s: number, draw: () => void, flip = false, turn = 0) {
  c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(flip ? -s : s, s); draw(); c.restore();
}
export function dot(c: Ctx, x: number, y: number, r: number, fill: string, ry = r) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill();
}
export function line(c: Ctx, pts: number[], stroke: string, width: number) {
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
}
export function shape(c: Ctx, d: string, fill: string) { c.fillStyle = fill; c.fill(path(d)); }
const paths = new Map<string, Path2D>();
export function path(d: string) { let p = paths.get(d); if (!p) paths.set(d, (p = new Path2D(d))); return p; }

export function glow(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`); g.addColorStop(0.35, `rgba(${rgb}, ${a * 0.4})`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A flag or cloth in the wind, streaming to the left of its pole. */
export function pennant(c: Ctx, x: number, y: number, len: number, tall: number, t: number, fill: string, wind = 1, forked = false) {
  const n = 9, top: number[][] = [], low: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const wave = Math.sin(u * 6 - t * 6 * (0.5 + wind * 0.5) + x) * tall * 0.24 * u * (0.3 + wind);
    const droop = (1 - Math.min(1, wind)) * u * len * 0.7;
    const px = x - u * len * (0.35 + 0.65 * Math.min(1, wind));
    const half = forked ? tall / 2 : (tall / 2) * (1 - u);
    top.push([px, y + wave + droop - half]); low.push([px, y + wave + droop + half]);
  }
  c.fillStyle = fill; c.beginPath(); c.moveTo(top[0][0], top[0][1]);
  for (const p of top) c.lineTo(p[0], p[1]);
  if (forked) { const [a] = top[n]; c.lineTo(a + len * 0.22, (top[n][1] + low[n][1]) / 2); }
  for (const p of low.reverse()) c.lineTo(p[0], p[1]);
  c.closePath(); c.fill();
}

export type Pose = 'stand' | 'slump' | 'kneel' | 'drive' | 'sit' | 'archer' | 'conch' | 'pray' | 'offer';
interface Joints { hip: number[]; neck: number[]; head: number[]; legs: number[][]; arms: number[][] }
const POSES: Record<Pose, Joints> = {
  stand: { hip: [0, -48], neck: [1, -80], head: [3, -91], legs: [[0, -48, -5, -25, -8, 0], [0, -48, 8, -26, 9, 0]], arms: [[0, -77, -9, -62, -5, -48], [1, -77, 12, -65, 20, -56]] },
  archer: { hip: [0, -48], neck: [1, -80], head: [4, -91], legs: [[0, -48, -9, -25, -14, 0], [0, -48, 12, -27, 14, 0]], arms: [[0, -77, -12, -72, -2, -68], [1, -77, 15, -73, 30, -70]] },
  conch: { hip: [0, -48], neck: [0, -80], head: [1, -91], legs: [[0, -48, -6, -25, -9, 0], [0, -48, 8, -26, 10, 0]], arms: [[0, -77, 10, -68, 14, -88], [1, -77, 14, -72, 18, -88]] },
  pray: { hip: [0, -48], neck: [2, -80], head: [6, -90], legs: [[0, -48, -3, -25, -5, 0], [0, -48, 5, -26, 6, 0]], arms: [[0, -76, 7, -61, 17, -72], [2, -76, 10, -60, 17, -72]] },
  offer: { hip: [0, -48], neck: [4, -79], head: [9, -89], legs: [[0, -48, -6, -25, -8, 0], [0, -48, 8, -26, 8, 0]], arms: [[2, -75, 12, -62, 25, -61], [3, -75, 14, -60, 27, -60]] },
  drive: { hip: [0, -30], neck: [5, -63], head: [8, -74], legs: [[0, -28, 16, -30, 17, -6], [0, -28, 20, -28, 22, -4]], arms: [[4, -60, 14, -46, 30, -48], [5, -60, 17, -48, 33, -50]] },
  slump: { hip: [0, -20], neck: [14, -46], head: [23, -51], legs: [[0, -19, 20, -28, 23, -2], [0, -17, 15, -22, 17, 0]], arms: [[12, -43, 20, -28, 27, -14], [13, -43, 23, -30, 31, -17]] },
  kneel: { hip: [-4, -24], neck: [3, -56], head: [7, -67], legs: [[-4, -24, 12, -25, 13, -1], [-4, -22, 0, -3, -20, -1]], arms: [[2, -53, 9, -40, 19, -52], [4, -53, 11, -39, 19, -52]] },
  sit: { hip: [0, -9], neck: [0, -42], head: [0, -53], legs: [[0, -9, 22, -8, 2, -3], [0, -9, -22, -8, -2, -3]], arms: [[-4, -39, -13, -23, -18, -11], [4, -39, 13, -23, 18, -11]] },
};

export interface Look { skin: string; cloth: string; sash: string; gold: string; crown: 'king' | 'feather' | 'helmet' | 'none' }
export const KRISHNA: Look = { skin: '#3f7fa6', cloth: '#f4b233', sash: '#e8743b', gold: '#ffd877', crown: 'feather' };
export const ARJUNA: Look = { skin: '#c98d5e', cloth: '#f2efe2', sash: '#c5422b', gold: '#ffd877', crown: 'king' };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
function blend(a: Joints, b: Joints, k: number): Joints {
  const m = (p: number[], q: number[]) => p.map((v, i) => lerp(v, q[i], k));
  return { hip: m(a.hip, b.hip), neck: m(a.neck, b.neck), head: m(a.head, b.head), legs: a.legs.map((l, i) => m(l, b.legs[i])), arms: a.arms.map((l, i) => m(l, b.arms[i])) };
}

/** One person, about 100 tall. `to` and `k` move them from one pose into another. */
export function person(c: Ctx, pose: Pose, look: Look, t: number, wind = 0.6, to?: Pose, k = 0) {
  let j = POSES[pose];
  if (to && k > 0) j = blend(j, POSES[to], k);
  const breathe = Math.sin(t * 1.7) * 0.7;
  const [nx, ny0] = j.neck, ny = ny0 + breathe, hx = j.head[0], hy = j.head[1] + breathe;
  const arm = (a: number[]) => {
    line(c, [a[0], a[1] + breathe, a[2], a[3] + breathe, a[4], a[5] + breathe], look.skin, 6);
    line(c, [lerp(a[0], a[2], 0.55), lerp(a[1], a[3], 0.55) + breathe, lerp(a[0], a[2], 0.75), lerp(a[1], a[3], 0.75) + breathe], look.gold, 6.6);
    line(c, [lerp(a[2], a[4], 0.8), lerp(a[3], a[5], 0.8) + breathe, lerp(a[2], a[4], 0.9), lerp(a[3], a[5], 0.9) + breathe], look.gold, 6.2);
  };
  // sash behind, moving with the wind
  c.lineCap = 'round';
  for (let s = 0; s < 3; s++) {
    c.strokeStyle = look.sash; c.lineWidth = 3.4 - s * 0.6; c.beginPath(); c.moveTo(nx - 4, ny + 4);
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      c.lineTo(nx - 4 - u * (14 + 30 * wind), ny + 6 + u * (34 - 22 * wind) + s * 3 * u + Math.sin(u * 5 - t * (3 + wind * 3) + s * 0.5) * 5 * u * (0.4 + wind));
    }
    c.stroke();
  }
  arm(j.arms[0]);
  // dhoti: two wide folded legs
  for (const l of j.legs) {
    line(c, l, look.skin, 6.5);
    const shin = [l[0], l[1], l[2], l[3], lerp(l[2], l[4], 0.62), lerp(l[3], l[5], 0.62)];
    line(c, shin, look.cloth, 13);
    line(c, [l[4], l[5] - 2, l[4] + 5, l[5] - 1.5], look.skin, 4.5);
  }
  line(c, [j.legs[1][0] + 1, j.legs[1][1] + 6, j.legs[1][2] - 1, j.legs[1][3] + 1], look.sash, 2);
  // chest
  const [px, py] = j.hip;
  const ux = nx - px, uy = ny - py, L = Math.hypot(ux, uy) || 1, ox = -uy / L, oy = ux / L;
  c.fillStyle = look.skin; c.beginPath();
  c.moveTo(px - ox * 6.5, py - oy * 6.5);
  c.quadraticCurveTo(px + ux * 0.6 - ox * 8, py + uy * 0.6 - oy * 8, nx - ox * 10.5, ny - oy * 10.5 + 3);
  c.quadraticCurveTo(nx, ny - 4, nx + ox * 10.5, ny + oy * 10.5 + 3);
  c.quadraticCurveTo(px + ux * 0.6 + ox * 8, py + uy * 0.6 + oy * 8, px + ox * 6.5, py + oy * 6.5);
  c.closePath(); c.fill();
  line(c, [px - ox * 6.5, py - oy * 6.5, px + ox * 6.5, py + oy * 6.5], look.sash, 4.5);
  line(c, [nx - 5, ny + 2, nx + 1, ny + 9, nx + 6, ny + 2], look.gold, 2.2);
  line(c, [nx, ny, hx, hy + 5], look.skin, 6);
  arm(j.arms[1]);
  // head, in profile
  dot(c, hx - 1.8, hy - 0.4, 8, '#1b1a22');
  c.fillStyle = look.skin; c.beginPath(); c.ellipse(hx + 1, hy, 6.8, 8, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(hx + 7, hy - 2.5); c.lineTo(hx + 10, hy + 1.6); c.lineTo(hx + 6.4, hy + 2.6); c.fill();
  dot(c, hx + 4.4, hy - 1.2, 1, '#1b1a22');
  dot(c, hx - 2, hy + 3.6, 1.7, look.gold);
  if (look.crown === 'king') {
    shape(c, `M${hx - 8} ${hy - 4}L${hx - 7} ${hy - 11}L${hx - 3} ${hy - 9}L${hx} ${hy - 20}L${hx + 3} ${hy - 9}L${hx + 7} ${hy - 11}L${hx + 7.5} ${hy - 4}Z`, look.gold);
  } else if (look.crown === 'feather') {
    shape(c, `M${hx - 8} ${hy - 4}Q${hx} ${hy - 17} ${hx + 7.5} ${hy - 4}Z`, look.gold);
    const sway = Math.sin(t * 2) * 2 * wind;
    line(c, [hx - 2, hy - 10, hx - 6 - sway, hy - 22], '#2f8f6b', 1.8);
    dot(c, hx - 6.6 - sway, hy - 25, 5, '#2f9d74', 6.6);
    dot(c, hx - 6.6 - sway, hy - 24, 3, '#f1c04a', 3.8);
    dot(c, hx - 6.6 - sway, hy - 23.4, 1.8, '#1f4fa0', 2.2);
  } else if (look.crown === 'helmet') {
    shape(c, `M${hx - 8.5} ${hy - 1}Q${hx - 7} ${hy - 12} ${hx} ${hy - 13}L${hx + 0.5} ${hy - 18}L${hx + 2} ${hy - 13}Q${hx + 8} ${hy - 11} ${hx + 8} ${hy - 3}Z`, look.gold);
  }
  return { hand: [j.arms[1][4], j.arms[1][5] + breathe], back: [j.arms[0][4], j.arms[0][5] + breathe], head: [hx, hy] };
}

export function bow(c: Ctx, size: number, colour = '#8a4a22', string = 'rgba(255,255,255,.75)', pull = 0) {
  c.lineCap = 'round'; c.strokeStyle = colour; c.lineWidth = size * 0.055;
  c.beginPath(); c.moveTo(-size * 0.1, -size / 2);
  c.bezierCurveTo(size * 0.22, -size * 0.44, size * 0.2, -size * 0.12, size * 0.06, 0);
  c.bezierCurveTo(size * 0.2, size * 0.12, size * 0.22, size * 0.44, -size * 0.1, size / 2); c.stroke();
  line(c, [-size * 0.1, -size / 2, -size * (0.1 + pull), 0, -size * 0.1, size / 2], string, size * 0.012);
}
export function mace(c: Ctx, size: number, gold = '#e0a53a') {
  line(c, [0, 0, 0, -size * 0.72], '#7a4a28', size * 0.07);
  dot(c, 0, -size * 0.84, size * 0.17, gold);
  for (const y of [-0.92, -0.84, -0.76]) line(c, [-size * 0.15, size * y, size * 0.15, size * y], 'rgba(90,50,10,.45)', size * 0.025);
  dot(c, 0, -size * 1.03, size * 0.045, gold);
}
export function sword(c: Ctx, size: number) {
  shape(c, `M${-size * 0.035} 0L${-size * 0.04} ${-size * 0.8}Q0 ${-size} ${size * 0.06} ${-size * 0.8}L${size * 0.035} 0Z`, '#dfe9ea');
  line(c, [-size * 0.12, 0, size * 0.12, 0], '#e0a53a', size * 0.05); line(c, [0, 0, 0, size * 0.16], '#7a4a28', size * 0.05);
}
export function spear(c: Ctx, size: number) {
  line(c, [0, 0, 0, -size], '#8b5a33', size * 0.022);
  shape(c, `M0 ${-size * 1.12}L${size * 0.035} ${-size}L0 ${-size * 0.96}L${-size * 0.035} ${-size}Z`, '#e3ecec');
}
export function shield(c: Ctx, r: number, fill: string) {
  dot(c, 0, 0, r, fill); c.strokeStyle = '#f0c15c'; c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.stroke();
  dot(c, 0, 0, r * 0.26, '#f0c15c');
}

/** A horse about 80 tall. `pace` 0 stands and paws the ground, 1 trots. */
export function horse(c: Ctx, t: number, pace: number, coat = '#f6f4ec', shade = '#cfd8d4', mane = '#e3b252') {
  const legs: [number, number, number][] = [[32, -40, 0], [84, -40, Math.PI], [38, -40, Math.PI], [90, -40, 0]];
  const nod = Math.sin(t * (1.6 + pace * 5)) * (1.4 + pace);
  legs.forEach(([x, y, ph], i) => {
    const s = Math.sin(t * 8 + ph) * 15 * pace;
    const paw = i === 3 && pace < 0.1 ? Math.max(0, Math.sin(t * 1.3)) * 11 : 0;
    const lift = Math.max(0, Math.cos(t * 8 + ph)) * 9 * pace + paw;
    const col = i < 2 ? shade : coat;
    line(c, [x, y, x + s * 0.5 + (i % 2 ? 3 : -4) + paw * 0.6, y + 20 - lift * 0.4], col, 8.5);
    line(c, [x + s * 0.5 + (i % 2 ? 3 : -4) + paw * 0.6, y + 20 - lift * 0.4, x + s + (i % 2 ? 1 : -3), -5 - lift], col, 5);
    line(c, [x + s + (i % 2 ? 1 : -3), -3 - lift, x + s + 3 + (i % 2 ? 1 : -3), -1.5 - lift], '#5a4636', 5);
  });
  for (let s = 0; s < 6; s++) {
    c.strokeStyle = s % 2 ? shade : coat; c.lineWidth = 2.6; c.beginPath(); c.moveTo(22, -60);
    c.bezierCurveTo(8 - s, -64, 6 - s * 2, -40 + s, 2 - s * 1.6 + Math.sin(t * 2.4 + s * 0.5) * 5, -22 + s * 2); c.stroke();
  }
  shape(c, 'M20 -58C23 -69 38 -68 52 -64C66 -62 76 -66 85 -70L100 -62C102 -50 97 -40 87 -37C76 -34 60 -33 50 -37C42 -35 32 -33 26 -38C19 -43 18 -51 20 -58Z', coat);
  at(c, 88, -58, 1, () => {
    shape(c, 'M-10 -6C-4 -20 4 -34 13 -45L17 -54L20 -46C26 -43 33 -34 38 -27C40 -23 36 -19 32 -21C27 -24 22 -26 19 -27C18 -15 15 -2 10 8C4 14 -8 6 -10 -6Z', coat);
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      line(c, [14 - u * 22, -48 + u * 40, 4 - u * 24 + Math.sin(t * 3 + i) * 2.4, -45 + u * 47], mane, 3.4);
    }
    dot(c, 23, -36, 1.4, '#2a2320');
    line(c, [19, -45, 22, -27], '#c5422b', 1.8); line(c, [22, -27, 34, -29], '#c5422b', 1.8);
    line(c, [22, -27, -6, -14], '#c5422b', 1.5);
    pennant(c, 16, -54, 9, 8, t, '#f5a623', 0.7);
  }, false, (nod * Math.PI) / 180);
  shape(c, 'M44 -64C52 -62 62 -62 68 -64L66 -45C60 -43 52 -43 46 -45Z', '#c5422b');
  line(c, [46, -45, 66, -45], '#f5c04a', 2.4);
  line(c, [92, -70, 96, -52, 88, -39], '#f5c04a', 2.2);
}

export function wheel(c: Ctx, r: number, turn: number) {
  c.strokeStyle = '#8c4a20'; c.lineWidth = r * 0.17; c.beginPath(); c.arc(0, 0, r * 0.9, 0, TAU); c.stroke();
  c.strokeStyle = '#f3b63f'; c.lineWidth = r * 0.06; c.beginPath(); c.arc(0, 0, r * 0.78, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + turn; line(c, [0, 0, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8], '#c97a2e', r * 0.07); }
  dot(c, 0, 0, r * 0.2, '#f3b63f');
}

export interface ChariotState { roll: number; pace: number; arjuna: Pose; to?: Pose; k?: number; wind: number; krishna?: Pose | null; lookBack?: boolean; bowHeld?: number }

/** The chariot with its white horses: Krishna holds the reins, Arjuna rides behind him. About 360 wide, 210 tall. */
export function chariot(c: Ctx, t: number, s: ChariotState) {
  const jolt = Math.sin(t * 9) * 0.9 * s.pace;
  // far pair of horses, a little ahead
  at(c, 96, -5, 0.93, () => horse(c, t + 0.7, s.pace, '#dfe5df', '#b9c6c2', '#c99a45'));
  c.save(); c.translate(0, jolt);
  line(c, [-10, -36, 60, -43, 150, -46], '#7a4a28', 5);
  // pole with the flag that carries Hanuman
  line(c, [-64, -30, -64, -222], '#c97a2e', 4.5);
  pennant(c, -64, -200, 74, 40, t, '#e2572b', s.wind, true);
  at(c, -88, -194 + Math.sin(t * 5) * 2 * s.wind + (1 - Math.min(1, s.wind)) * 14, 0.3, () => {
    dot(c, 0, -30, 11, '#ffd877'); line(c, [0, -20, -4, 4], '#ffd877', 14); line(c, [-4, 4, 10, 22, 4, 38], '#ffd877', 8); line(c, [-4, 4, -16, 24, -8, 38], '#ffd877', 8);
    line(c, [0, -14, 20, -26], '#ffd877', 7); line(c, [-6, 4, -28, -4, -30, -26, -20, -32], '#ffd877', 4);
  });
  dot(c, -64, -224, 4.5, '#ffd877');
  // canopy
  line(c, [-54, -44, -54, -152], '#c97a2e', 3.6); line(c, [22, -44, 22, -152], '#c97a2e', 3.6);
  shape(c, 'M-72 -150C-52 -160 -34 -182 -16 -188C2 -182 20 -160 40 -150Z', '#b93a22');
  shape(c, 'M-40 -156C-32 -170 -24 -182 -16 -188C-8 -182 0 -170 8 -156L-2 -150L-30 -150Z', '#d9562f');
  line(c, [-72, -149, 40, -149], '#f5c04a', 4);
  for (let i = 0; i < 8; i++) dot(c, -66 + i * 14.4, -143 + Math.sin(t * 3 + i) * 0.8, 2.6, '#f5c04a', 4);
  dot(c, -16, -191, 4, '#f5c04a');

  at(c, -26, -42, 1.02, () => {
    const p = person(c, s.arjuna, ARJUNA, t, s.wind, s.to, s.k);
    if (s.bowHeld) { c.globalAlpha *= s.bowHeld; at(c, p.hand[0] + 2, p.hand[1], 1, () => bow(c, 74, '#d99b35')); }
  });
  if (s.krishna !== null) at(c, 34, -40, 1.04, () => { person(c, s.krishna ?? 'drive', KRISHNA, t + 1, s.wind); if (!s.krishna) line(c, [-9, -26, 13, -36], '#e9c98a', 2.6); }, s.lookBack);

  // car
  shape(c, 'M-74 -58C-58 -52 -44 -50 -30 -50L34 -50C46 -50 54 -56 60 -66C64 -48 58 -26 44 -20L-52 -20C-66 -26 -74 -40 -74 -58Z', '#a8411f');
  shape(c, 'M-66 -46L52 -46C52 -40 50 -34 46 -30L-56 -30C-62 -34 -66 -40 -66 -46Z', '#d9822f');
  for (let i = 0; i < 6; i++) { dot(c, -48 + i * 18, -38, 5.4, '#f5c04a'); dot(c, -48 + i * 18, -38, 2.4, '#a8411f'); }
  line(c, [-74, -58, -52, -50, 34, -50, 60, -66], '#f5c04a', 3);
  c.restore();
  at(c, -14, -27, 1, () => wheel(c, 27, s.roll));
  at(c, 78, 0, 1, () => horse(c, t, s.pace));
  if (s.krishna !== null) line(c, [s.lookBack ? 6 : 64, -86 + jolt, 110, -84, 184, -84], 'rgba(120,50,24,.8)', 1.5);
}

export function elephant(c: Ctx, t: number, hide: string, shade: string, war = true, tusk = '#f4ecd8') {
  const trunk = Math.sin(t * 1.3) * 7, ear = Math.sin(t * 2.1) * 4;
  for (const [x, col] of [[-22, shade], [18, shade], [-30, hide], [24, hide]] as [number, string][]) line(c, [x, -36, x + Math.sin(t * 1.1 + x) * 1.2, -7], col, 15);
  line(c, [-42, -56, -50 + trunk * 0.3, -38, -48 + trunk * 0.5, -24], hide, 3);
  shape(c, 'M-44 -46C-46 -70 -24 -82 0 -80C22 -80 38 -70 38 -52C38 -38 26 -30 0 -30C-26 -30 -42 -32 -44 -46Z', hide);
  c.strokeStyle = hide; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const u = i / 5; c.lineWidth = 13 - u * 8; c.beginPath();
    c.moveTo(56 + u * 7 + trunk * u * u * 0.6, -66 + u * 44); c.lineTo(57 + u * 9 + trunk * (u + 0.16) ** 2 * 0.6, -58 + u * 46); c.stroke();
  }
  dot(c, 46, -72, 17, hide, 18);
  shape(c, `M40 -84C${26 - ear} -92 ${16 - ear} -78 ${20 - ear} -62C${24 - ear} -50 36 -52 40 -60Z`, shade);
  c.strokeStyle = tusk; c.lineWidth = 3.6; c.beginPath(); c.moveTo(54, -58); c.quadraticCurveTo(62, -48, 74, -54); c.stroke();
  dot(c, 52, -76, 1.7, '#1b1a22');
  shape(c, 'M36 -86L56 -90L54 -80L46 -70Z', '#d9562f');
  if (war) {
    shape(c, 'M-26 -82L22 -82L26 -50L-30 -50Z', '#b93a22'); line(c, [-30, -50, 26, -50], '#f5c04a', 3);
    shape(c, 'M-20 -98L18 -98L15 -82L-17 -82Z', '#d9822f');
  } else {
    shape(c, 'M-24 -82L20 -82L24 -54L-28 -54Z', '#f5a623'); line(c, [-28, -54, 24, -54], '#c5422b', 3);
  }
}

export function bird(c: Ctx, t: number, size: number, colour: string) {
  const f = Math.sin(t * 7), y = -f * size * 0.55;
  c.strokeStyle = colour; c.lineWidth = size * 0.15; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-size, y); c.quadraticCurveTo(-size * 0.5, y * 0.2 - size * 0.32, 0, 0);
  c.quadraticCurveTo(size * 0.5, y * 0.2 - size * 0.32, size, y); c.stroke();
  line(c, [-size * 0.1, 0, size * 0.34, size * 0.05], colour, size * 0.2);
}

/** A white egret at the water's edge, now and then dipping its beak. */
export function egret(c: Ctx, t: number) {
  const dip = Math.max(0, Math.sin(t * 0.7)) ** 6;
  line(c, [-3, -20, -4, 0], '#3b4a4a', 1.4); line(c, [2, -20, 4, 0], '#3b4a4a', 1.4);
  shape(c, 'M-20 -22C-12 -34 4 -36 11 -28C8 -18 -6 -14 -20 -22Z', '#fbfaf4');
  const hx = 17 + dip * 8, hy = -50 + dip * 42;
  c.strokeStyle = '#fbfaf4'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -28); c.bezierCurveTo(18, -34, 6, hy + 8, hx, hy); c.stroke();
  dot(c, hx, hy, 3.2, '#fbfaf4'); line(c, [hx + 2, hy, hx + 13, hy + 2 + dip * 6], '#f0a22a', 1.8);
}

export function deer(c: Ctx, t: number, spots = true) {
  const graze = Math.max(0, Math.sin(t * 0.5)) ** 4;
  for (const x of [-16, -11, 12, 17]) line(c, [x, -26, x + 1, 0], '#9a6336', 3);
  shape(c, 'M-22 -34C-14 -42 10 -42 19 -36C22 -26 12 -22 -2 -23C-14 -22 -24 -24 -22 -34Z', '#bf7f45');
  const hx = 27 + graze * 6, hy = -58 + graze * 48;
  line(c, [15, -33, hx - 2, hy + 3], '#bf7f45', 7); dot(c, hx + 2, hy, 6, '#bf7f45', 4); 
  line(c, [hx - 2, hy - 3, hx - 7, hy - 8], '#bf7f45', 3);
  if (graze < 0.3) { line(c, [hx, hy - 3, hx - 4, hy - 16, hx - 10, hy - 22], '#7a4a28', 1.8); line(c, [hx - 3, hy - 13, hx + 3, hy - 21], '#7a4a28', 1.8); }
  line(c, [-22, -34, -26, -29], '#fff', 3);
  if (spots) for (let i = 0; i < 7; i++) dot(c, -14 + i * 4.4, -34 + (i % 2) * 5, 1.1, '#fbead0');
}

export function lion(c: Ctx, t: number) {
  for (const x of [-20, -12, 14, 21]) line(c, [x, -24, x + 1, -2], '#c98a35', 7);
  shape(c, 'M-28 -38C-18 -46 10 -46 22 -40C24 -26 12 -20 -4 -21C-18 -20 -30 -24 -28 -38Z', '#dca044');
  c.strokeStyle = '#dca044'; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, -36); c.quadraticCurveTo(-46, -34, -44 + Math.sin(t * 2) * 5, -54); c.stroke(); dot(c, -44 + Math.sin(t * 2) * 5, -56, 4, '#8a4a22');
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; line(c, [26, -46, 26 + Math.cos(a) * 17, -46 + Math.sin(a) * 18 + Math.sin(t * 2 + i) * 0.8], i % 2 ? '#9c5524' : '#b86a2a', 5); }
  dot(c, 29, -46, 9.5, '#e8b45c'); dot(c, 37, -43, 4.5, '#f2d190', 3.6); dot(c, 40, -44, 1.6, '#3a2418'); dot(c, 32, -49, 1.3, '#3a2418');
}

export function marigold(c: Ctx, r: number, turn = 0, colour = 0) {
  const set = [['#ef8a12', '#f7a823', '#fcc04a'], ['#d9432b', '#ec6a3a', '#f7a823'], ['#e7eef0', '#ffffff', '#f7c84b']][colour % 3];
  set.forEach((fill, k) => {
    const n = 11 - k * 3, d = r * (1 - k * 0.32);
    c.fillStyle = fill;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + turn + k * 0.3; c.beginPath(); c.ellipse(Math.cos(a) * d * 0.68, Math.sin(a) * d * 0.68, d * 0.4, d * 0.25, a, 0, TAU); c.fill(); }
  });
}
export function leaf(c: Ctx, r: number, fill: string) {
  shape(c, `M${-r} 0Q${-r * 0.2} ${-r * 0.8} ${r} 0Q${-r * 0.2} ${r * 0.8} ${-r} 0Z`, fill); line(c, [-r, 0, r * 0.8, 0], 'rgba(255,255,255,.35)', r * 0.08);
}
