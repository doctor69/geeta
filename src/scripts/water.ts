/** Water that runs from left to right, faster the nearer it is to the viewer. */
export type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

export interface WaterLook {
  /** far and near colour of the water, as "r, g, b" */
  far: string;
  near: string;
  foam: string;
  /** 0..1, how high the waves are */
  rough?: number;
  /** 0..1, how strongly the bands cover what is reflected */
  cover?: number;
}

/** Height of the water surface at x, for a band at depth d (0 far, 1 near). */
export function swell(x: number, d: number, t: number, rough = 0.5) {
  const run = 26 + d * 120;
  const long = 1 / (70 + d * 190);
  const a = (1.2 + d * 11) * (0.5 + rough);
  return Math.sin((x - t * run) * long * TAU / 2) * a
    + Math.sin((x - t * run * 1.45) * long * 5.1 + d * 9) * a * 0.38;
}

export interface Ring { x: number; y: number; age: number; size: number; colour?: string }

export class Water {
  private streaks = Array.from({ length: 90 }, (_, i) => ({
    x: Math.random(), d: ((i * 0.618) % 1) ** 0.8, len: 0.4 + Math.random(),
  }));
  rings: Ring[] = [];

  draw(c: Ctx, w: number, top: number, bottom: number, t: number, dt: number, look: WaterLook) {
    const h = bottom - top;
    const rough = look.rough ?? 0.5, cover = look.cover ?? 1;
    const at = (d: number) => top + h * (0.03 + 0.97 * d ** 1.5);

    const bands = 7;
    for (let i = 0; i < bands; i++) {
      const d = i / (bands - 1) * 0.86;
      const y0 = at(d);
      const step = Math.max(8, w / 110);
      c.beginPath();
      c.moveTo(0, y0 + swell(0, d, t, rough));
      for (let x = step; x < w + step; x += step) c.lineTo(x, y0 + swell(x, d, t, rough));
      c.strokeStyle = `rgba(${look.foam}, ${0.16 + d * 0.3})`;
      c.lineWidth = 0.8 + d * 1.5;
      c.stroke();
      c.lineTo(w + step, bottom); c.lineTo(0, bottom); c.closePath();
      c.fillStyle = `rgba(${i < 3 ? look.far : look.near}, ${(0.1 + d * 0.3) * cover})`;
      c.fill();
    }

    // light carried along by the current
    c.lineCap = 'round';
    for (const s of this.streaks) {
      const len = (16 + s.d * 95) * s.len;
      s.x += ((26 + s.d * 120) * dt) / w;
      if (s.x * w - len > w) { s.x = -len / w; s.len = 0.4 + Math.random(); }
      const y = at(s.d);
      c.beginPath();
      for (let k = 0; k <= 5; k++) {
        const x = s.x * w - len + (len * k) / 5;
        const yy = y + swell(x, s.d, t, rough);
        if (k) c.lineTo(x, yy); else c.moveTo(x, yy);
      }
      c.strokeStyle = `rgba(${look.foam}, ${0.2 + s.d * 0.38})`;
      c.lineWidth = 0.8 + s.d * 2.1;
      c.stroke();
    }

    this.rings = this.rings.filter(r => (r.age += dt) < 2.6);
    for (const r of this.rings) {
      const u = r.age / 2.6;
      r.x += (10 + ((r.y - top) / h) * 40) * dt;
      for (const lag of [0, 0.16]) {
        const v = u - lag;
        if (v <= 0) continue;
        c.beginPath();
        c.ellipse(r.x, r.y, r.size * (0.15 + v), r.size * (0.15 + v) * 0.24, 0, 0, TAU);
        c.strokeStyle = `rgba(${r.colour ?? look.foam}, ${(1 - u) * 0.75})`;
        c.lineWidth = 1.8;
        c.stroke();
      }
    }
  }
}
