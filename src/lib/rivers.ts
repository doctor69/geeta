/**
 * Eighteen rivers, one for each chapter, made of 701 strands, one for each verse.
 * They run into a sea that stays still (Gita 2.70). Shared by the live canvas on
 * the home page and by the pictures shown when a link is shared.
 */
export type Point = [number, number];

const TAU = Math.PI * 2;
/** Repeatable noise, so every visitor sees the same rivers. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const smooth = (t: number) => t * t * (3 - 2 * t);

export interface River {
  /** centre of the source, 0..1 across the width */
  source: number;
  mouth: number;
  /** share of the shoreline the delta covers, 0..1 */
  delta: number;
  strands: number;
}

export function rivers(counts: number[]): River[] {
  // the square root keeps short chapters wide enough to see and to tap
  const weights = counts.map(n => Math.sqrt(n) + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let x = 0;
  return counts.map((strands, i) => {
    const w = weights[i] / total;
    const centre = x + w / 2;
    x += w;
    const delta = w * 1.75;
    // the outer rivers stay on the page
    const inside = (at: number, room: number) => Math.min(1 - room, Math.max(room, at));
    return {
      source: inside(0.02 + centre * 0.96, 0.045),
      mouth: inside(centre + (rand(i + 40) - 0.5) * 0.03, delta / 2 + 0.004),
      delta,
      strands,
    };
  });
}

/** Points of one strand from its source (top) to the shoreline (bottom). `time` sends its bends downstream. */
export function strand(river: River, r: number, k: number, width: number, height: number, steps = 34, time = 0): Point[] {
  const side = river.strands > 1 ? (k / (river.strands - 1)) * 2 - 1 : 0;
  const swing = Math.min(width * 0.03, 40);
  const bend = 0.8 + rand(r + 3) * 0.9;
  const phase = rand(r + 9) * TAU;
  const own = rand(r * 97 + k + 200);
  const pts: Point[] = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const run = smooth(t);
    const centre = (river.source + (river.mouth - river.source) * run) * width;
    const meander = Math.sin(phase + t * TAU * bend - time * 0.75) * swing * Math.sin(Math.PI * Math.min(1, t * 1.15));
    // a thin spring, a narrow valley, then a wide delta
    const spread = 0.05 + 0.2 * Math.sin(Math.PI * t) ** 2 + 0.75 * Math.pow(t, 3.2);
    const braid = Math.sin(t * TAU * (1 + own) + own * TAU - time * 1.3) * 3.2 * Math.sin(Math.PI * t);
    pts.push([
      centre + meander + side * spread * river.delta * 0.5 * width + braid,
      t * height,
    ]);
  }
  return pts;
}
