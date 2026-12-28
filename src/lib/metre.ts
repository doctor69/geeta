/**
 * Splits a line of Sanskrit into syllables and weighs each one the way it is
 * chanted: a light syllable (laghu) lasts one beat, a heavy one (guru) two.
 */
export interface Syllable {
  text: string;
  heavy: boolean;
  /** a word break follows */
  gap: boolean;
}

const C = '[\\u0915-\\u0939\\u0958-\\u095f]\\u093c?';
const JOIN = '\\u094d[\\u200c\\u200d]?';
const SYLLABLE = new RegExp(
  `((?:${C}${JOIN})*${C}(?!${JOIN})[\\u093e-\\u094c\\u0962\\u0963]?|[\\u0904-\\u0914\\u0960\\u0961\\u0950])` + // onset + vowel
    `([\\u0901-\\u0903]*)` + // anusvara, visarga
    `(\\u093d*)` + // avagraha
    `((?:${C}${JOIN})+(?!${C}))?` + // word-final consonants
    `([\\s-]*)`,
  'gu',
);
const LONG = /[\u0906\u0908\u090a\u0960\u090f-\u0914\u0950\u093e\u0940\u0942\u0944\u0947-\u094c]/u;
const CLUSTER = new RegExp(`^${C}${JOIN}${C}`, 'u');

export function syllables(line: string): Syllable[] {
  const parts = [...line.matchAll(SYLLABLE)];
  return parts.map((m, i) => {
    const next = parts[i + 1]?.[0] ?? '';
    const closed = Boolean(m[4]) || /[\u0902\u0903]/u.test(m[2]) || CLUSTER.test(next);
    // the last syllable of a line is always held
    return {
      text: m[1] + m[2] + m[3] + (m[4] ?? ''),
      heavy: LONG.test(m[1]) || closed || i === parts.length - 1,
      gap: m[5].length > 0,
    };
  });
}

/** Metre of a verse from its syllable count, when it is one of the Gita's regular ones. */
export function metreName(lines: Syllable[][]): 'anushtubh' | 'trishtubh' | null {
  if (lines.every(l => l.length === 16)) return 'anushtubh';
  const total = lines.reduce((n, l) => n + l.length, 0);
  return total === 44 ? 'trishtubh' : null;
}
