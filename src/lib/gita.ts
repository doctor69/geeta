import gita from '../data/gita.json';
import nepali from '../data/nepali.json';
import poem from '../data/nepali-poem.json';
import meaningsNe from '../data/chapters-ne.json';
import englishFixes from '../data/english-fixes.json';

export interface Verse {
  id: string;
  chapter: number;
  verse: number;
  /** may include speaker lines, see isSpeaker */
  lines: string[];
  transliteration: string[];
  /** plain Nepali translation */
  ne: string;
  /** couplets of Sabitri Jangam Thapa's Nepali poem */
  poem: string[][];
  en: string;
  enAll: string;
}

export interface Chapter {
  chapter: number;
  name: string;
  nameEn: string;
  meaningNe: string;
  meaningEn: string;
  count: number;
}

const byId = <T,>(data: unknown) => data as Record<string, T>;
const stripRef = (s: string) => s.replace(/^\s*\d+\.\d+\.?\s*/, '').replace(/\s+/g, ' ').trim();

const SPEAKER = /(उवाच|ुवाच|ऊचुः|uvāca|ūcuḥ)$/;
/** "अर्जुन उवाच" and the like: names who speaks, not part of the metre. */
export const isSpeaker = (line: string) => SPEAKER.test(line) && line.length < 24;

function splitVerse(text: string) {
  return text
    .replace(/\|\|[^|]*\|\|\s*$/, '')
    .replace(/\((or|var)[^)]*\)/g, '') // variant readings noted in the source
    .split('\n')
    .map(l => l.replace(/[\s|.]+$/, '').trim())
    .filter(Boolean);
}

export const verses: Verse[] = gita.verses.map(v => ({
  id: v.id,
  chapter: v.chapter,
  verse: v.verse,
  lines: splitVerse(v.sanskrit),
  transliteration: splitVerse(v.transliteration).map(l => l.replace(/\./g, '’')),
  ne: byId<string>(nepali)[v.id],
  poem: byId<string[][]>(poem)[v.id] ?? [],
  en: byId<string>(englishFixes)[v.id] ?? stripRef(v.en),
  enAll: v.en_all,
}));

export const chapters: Chapter[] = gita.chapters.map(c => ({
  chapter: c.chapter,
  name: c.hi,
  nameEn: c.en,
  meaningNe: byId<string>(meaningsNe)[c.chapter],
  meaningEn: c.meaning,
  count: c.verseCount,
}));

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
