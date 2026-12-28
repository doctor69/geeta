import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import * as hb from 'harfbuzzjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chapters } from '../lib/gita';
import { rivers, strand, type Point } from '../lib/rivers';

/**
 * Pictures for shared links (WhatsApp, Facebook, X…): the rivers above, the sea
 * below with the text in it, and the shared verse's own strand lit.
 */
const W = 1200, H = 630, SHORE = 210, MARGIN = 72;

const load = (file: string) => {
  const data = readFileSync(join(process.cwd(), 'src/og/fonts', file));
  const face = new hb.Face(new hb.Blob(new Uint8Array(data).buffer));
  return { font: new hb.Font(face), upem: face.upem };
};
const fonts = {
  verse: load('TiroDevanagariSanskrit-Regular.ttf'),
  text: load('AnekDevanagari-500.ttf'),
  bold: load('AnekDevanagari-700.ttf'),
};

/** Devanagari has to be shaped by HarfBuzz; the SVG renderer misplaces its vowel signs. */
function shape(line: string, face: keyof typeof fonts, size: number) {
  const { font, upem } = fonts[face];
  const buffer = new hb.Buffer();
  buffer.addText(line);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  const positions = buffer.getGlyphPositions();
  let x = 0;
  const glyphs = buffer.getGlyphInfos().map((g, i) => {
    const p = positions[i];
    const d = font.glyphToPath(g.codepoint);
    const out = d ? `<path transform="translate(${x + p.xOffset} ${p.yOffset})" d="${d}"/>` : '';
    x += p.xAdvance;
    return out;
  }).join('');
  const k = size / upem;
  return { width: x * k, svg: (y: number, fill: string) => `<g fill="${fill}" transform="translate(0 ${y.toFixed(1)}) scale(${k} ${-k})">${glyphs}</g>` };
}

const render = (svg: string) => new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
const path = (p: Point[]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

const all = rivers(chapters.map(c => c.count));
const water = ['#4d9d98', '#2b7a80', '#7fa39c'];

let background: Buffer | undefined;
function getBackground() {
  return (background ??= render(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17616a"/><stop offset=".35" stop-color="#0d4650"/><stop offset="1" stop-color="#083039"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="#e3eeec"/>
    ${all.map((r, i) => `<path fill="none" stroke="${water[i % 3]}" stroke-width=".9" d="${
      Array.from({ length: r.strands }, (_, k) => path(strand(r, i, k, W, SHORE))).join('')}"/>`).join('')}
    <rect y="${SHORE}" width="${W}" height="${H - SHORE}" fill="url(#sea)"/>
  </svg>`));
}

interface Block { lines: string[]; size: number; leading: number; fill: string; face: keyof typeof fonts; gapAfter?: number }

const ROOM = W - MARGIN * 2;

function wrap(text: string, b: Pick<Block, 'face' | 'size'>, maxLines: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && shape(`${line} ${word}`, b.face, b.size).width > ROOM) {
      if (out.length === maxLines - 1) return [...out, line.replace(/[,।;!?]?$/, '') + ' …'];
      out.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  return [...out, line];
}

export async function picture({ blocks, lit }: { blocks: Block[]; lit?: [chapter: number, verse?: number] }) {
  let y = 0, widest = 0;
  const text = blocks.map(b => {
    const t = b.lines.map(l => {
      y += b.size * b.leading;
      const line = shape(l, b.face, b.size);
      widest = Math.max(widest, line.width);
      return line.svg(y - b.size * 0.35, b.fill);
    }).join('');
    y += b.gapAfter ?? 0;
    return t;
  }).join('');

  // shrink the text if a line runs wider, or the block taller, than the sea
  const scale = Math.min(1, ROOM / widest, (H - SHORE - 64) / y);
  const top = SHORE + 14 + (H - SHORE - 14 - y * scale) / 2;

  let glow = '';
  if (lit) {
    const [c, v] = lit;
    const river = all[c - 1];
    const ks = v ? [v - 1] : Array.from({ length: river.strands }, (_, k) => k);
    const pts = ks.map(k => strand(river, c - 1, k, W, SHORE));
    const [x] = pts[0][pts[0].length - 1];
    glow = `<path fill="none" stroke="#f5a623" stroke-width="${v ? 5 : 1.6}" stroke-linecap="round" d="${pts.map(path).join('')}"/>`
      + (v ? `<ellipse cx="${x}" cy="${SHORE + 2}" rx="34" ry="6" fill="none" stroke="#f5a623" stroke-width="2"/><ellipse cx="${x}" cy="${SHORE + 2}" rx="11" ry="4.5" fill="#f5a623"/>` : '');
  }

  const overlay = render(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${glow}<g transform="translate(${MARGIN} ${top.toFixed(1)}) scale(${scale.toFixed(4)})">${text}</g></svg>`);
  return sharp(getBackground()).composite([{ input: overlay }]).jpeg({ quality: 74, mozjpeg: true }).toBuffer();
}

export const styles = {
  ref: (s: string): Block => ({ lines: [s], size: 34, leading: 1.2, fill: '#f8b84a', face: 'bold', gapAfter: 10 }),
  sanskrit: (lines: string[]): Block => ({ lines, size: lines.length > 2 ? 40 : 50, leading: 1.5, fill: '#f3f8f5', face: 'verse', gapAfter: 16 }),
  meaning: (s: string, maxLines = 3): Block => {
    const b = { size: 33, leading: 1.45, fill: '#c3dcd9', face: 'text' as const };
    return { ...b, lines: wrap(s, b, maxLines) };
  },
  title: (s: string): Block => ({ lines: [s], size: 104, leading: 1.3, fill: '#f3f8f5', face: 'bold', gapAfter: 12 }),
};
