import { rivers, strand, type Point } from '../lib/rivers';

/**
 * Draws the rivers of the home page. Light travels down the strands and dies out
 * in the sea. While someone writes a question the water slows down; when answers
 * come, the strands of those verses light up from the source to the sea.
 */
const SEA = 70; // the canvas reaches this far below the shoreline

export function start(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const counts: number[] = JSON.parse(stage.dataset.counts!);
  const base = stage.dataset.base!;
  const all = rivers(counts);
  const labels = [...stage.querySelectorAll<HTMLElement>('.river-label')];
  const blooms = [...stage.querySelectorAll<HTMLAnchorElement>('.bloom')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)');

  let W = 0, H = 0, dpr = 1;
  let lines: Point[][][] = [];
  let bed: HTMLCanvasElement | null = null;
  let colours = { water: ['#000'], light: '#fff', lit: '#f90', ring: '#fff' };
  let hits: [number, number][] = [];
  let hitsAt = 0;
  let hover = -1;
  let calm = 0, wantCalm = 0;
  const born = performance.now();
  const INTRO = still.matches ? 0 : 2600;

  const pick = () => Math.floor(Math.random() * all.length);
  const glint = () => {
    const r = pick();
    return { r, k: Math.floor(Math.random() * counts[r]), t: Math.random(), v: 0.05 + Math.random() * 0.07 };
  };
  let glints: ReturnType<typeof glint>[] = [];
  let rings: { x: number; age: number }[] = [];

  function at(p: Point[], t: number): Point {
    const f = Math.min(0.9999, Math.max(0, t)) * (p.length - 1);
    const i = Math.floor(f), u = f - i;
    return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u];
  }

  function trace(c: CanvasRenderingContext2D, p: Point[], from: number, to: number) {
    const n = p.length - 1;
    c.moveTo(...at(p, from));
    for (let i = Math.floor(from * n) + 1; i <= to * n; i++) c.lineTo(p[i][0], p[i][1]);
    if (to < 1) c.lineTo(...at(p, to));
  }

  function drawBed(c: CanvasRenderingContext2D, grown: (r: number) => number) {
    c.lineWidth = W < 700 ? 0.6 : 0.8;
    all.forEach((_, r) => {
      const to = grown(r);
      if (to <= 0) return;
      c.strokeStyle = colours.water[r % colours.water.length];
      c.beginPath();
      for (const p of lines[r]) trace(c, p, 0, to);
      c.stroke();
    });
  }

  function layout() {
    const box = stage.getBoundingClientRect();
    W = box.width; H = box.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = (H + SEA) * dpr;
    canvas.style.height = `${H + SEA}px`;
    const css = getComputedStyle(stage);
    const read = (n: string) => css.getPropertyValue(n).trim();
    colours = {
      water: [read('--water-1'), read('--water-2'), read('--water-3')],
      light: read('--glint'), lit: read('--marigold'), ring: read('--ring'),
    };
    lines = all.map((river, r) => Array.from({ length: counts[r] }, (_, k) => strand(river, r, k, W, H)));
    bed = document.createElement('canvas');
    bed.width = canvas.width; bed.height = canvas.height;
    const b = bed.getContext('2d')!;
    b.scale(dpr, dpr);
    drawBed(b, () => 1);
    glints = Array.from({ length: Math.round(Math.min(260, W / 5)) }, glint);
    frame(performance.now());
  }

  const flowers = blooms.map((el, i) => ({ el, r: 0, k: 0, t: 0.18 + i * 0.27, sea: 0 }));
  function plant(f: (typeof flowers)[number], t: number) {
    f.r = pick(); f.k = Math.floor(counts[f.r] / 2); f.t = t; f.sea = 0;
    const ref = `${f.r + 1}/${1 + Math.floor(Math.random() * counts[f.r])}`;
    f.el.href = `${base}verse/${ref}`;
  }
  flowers.forEach(f => plant(f, f.t));

  let last = born;
  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const age = now - born;
    calm += (wantCalm - calm) * Math.min(1, dt * 1.6);
    const speed = 1 - calm * 0.88;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H + SEA);
    ctx.lineCap = 'round';

    ctx.globalAlpha = hits.length ? 0.4 : 1;
    if (age < INTRO) {
      const ease = (t: number) => 1 - (1 - t) ** 2;
      drawBed(ctx, r => ease(Math.min(1, Math.max(0, (age - ((r * 7) % 18) * 45) / (INTRO - 800)))));
    } else if (bed) {
      ctx.drawImage(bed, 0, 0, W, H + SEA);
    }

    if (hover >= 0) {
      ctx.globalAlpha = 1;
      ctx.strokeStyle = colours.water[2]; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const p of lines[hover]) trace(ctx, p, 0, 1);
      ctx.stroke();
    }

    if (!still.matches && age > INTRO * 0.6) {
      ctx.strokeStyle = colours.light; ctx.lineWidth = 1.6;
      ctx.globalAlpha = hits.length ? 0.35 : 0.9;
      ctx.beginPath();
      for (const g of glints) {
        g.t += g.v * dt * speed;
        const p = lines[g.r][g.k];
        if (g.t >= 1) {
          if (rings.length < 40) rings.push({ x: p[p.length - 1][0], age: 0 });
          Object.assign(g, glint(), { t: 0 });
          continue;
        }
        trace(ctx, p, Math.max(0, g.t - 0.035), g.t);
      }
      ctx.stroke();

      ctx.strokeStyle = colours.ring; ctx.lineWidth = 1;
      rings = rings.filter(o => (o.age += dt) < 2.4);
      for (const o of rings) {
        const u = o.age / 2.4;
        ctx.globalAlpha = (1 - u) * 0.5;
        ctx.beginPath();
        ctx.ellipse(o.x, H + 10 + u * 8, 3 + u * 24, 1 + u * 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (hits.length) {
      ctx.strokeStyle = ctx.fillStyle = colours.lit;
      hits.forEach(([r, v], n) => {
        const to = still.matches ? 1 : Math.min(1, Math.max(0, (now - hitsAt - n * 45) / 1100));
        if (to <= 0) return;
        const p = lines[r][v - 1];
        ctx.globalAlpha = 1 - (n / hits.length) * 0.55;
        ctx.lineWidth = n < 5 ? 2.6 : 1.6;
        ctx.beginPath(); trace(ctx, p, 0, to); ctx.stroke();
        const [x, y] = at(p, to);
        ctx.beginPath(); ctx.ellipse(x, y, 3.4, to < 1 ? 3.4 : 2, 0, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.globalAlpha = 1;

    for (const f of flowers) {
      const held = f.el.matches(':hover, :focus-visible');
      if (!still.matches && !held && age > INTRO) {
        if (f.t < 1) f.t += dt * 0.022 * speed;
        else if ((f.sea += dt) > 9) plant(f, 0.05);
      }
      const [x, y] = at(lines[f.r][f.k], f.t);
      const drift = Math.min(1, f.sea / 9);
      const fade = Math.min(1, f.t * 9) * (1 - Math.max(0, drift - 0.75) * 4);
      f.el.style.opacity = age < INTRO && !still.matches ? '0' : held ? '1' : String(fade);
      f.el.style.transform = `translate(${x}px, ${y + drift * 34}px) rotate(${(f.t * 300 + f.sea * 6).toFixed(1)}deg)`;
    }
  }

  let raf = 0, visible = true;
  const settled = () => still.matches;
  const loop = (now: number) => { frame(now); raf = !settled() && visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  const wake = () => {
    if (settled()) frame(performance.now());
    else if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };

  document.addEventListener('geeta:calm', e => { wantCalm = (e as CustomEvent<boolean>).detail ? 1 : 0; });
  document.addEventListener('geeta:hits', e => {
    hits = (e as CustomEvent<string[]>).detail.map(id => {
      const [c, v] = id.split('.').map(Number);
      return [c - 1, v];
    });
    hitsAt = performance.now();
    wake();
  });
  labels.forEach((l, r) => {
    const on = () => { hover = r; wake(); };
    const off = () => { hover = -1; wake(); };
    l.addEventListener('pointerenter', on); l.addEventListener('pointerleave', off);
    l.addEventListener('focus', on); l.addEventListener('blur', off);
  });
  document.addEventListener('visibilitychange', wake);
  dark.addEventListener('change', layout);
  still.addEventListener('change', wake);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(stage);
  new ResizeObserver(() => { layout(); wake(); }).observe(stage);
}
