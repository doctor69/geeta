import gita from '../data/gita.json';
import nepali from '../data/nepali.json';
import poem from '../data/nepali-poem.json';
import hindi from '../data/translations/hi.json';
import gujarati from '../data/translations/gu.json';
import bengali from '../data/translations/bn.json';
import tamil from '../data/translations/ta.json';
import spanish from '../data/translations/es.json';
import portuguese from '../data/translations/pt.json';
import french from '../data/translations/fr.json';
import telugu from '../data/translations/te.json';
import malayalam from '../data/translations/ml.json';
import italian from '../data/translations/it.json';
import german from '../data/translations/de.json';
import dutch from '../data/translations/nl.json';
import swedish from '../data/translations/sv.json';
import finnish from '../data/translations/fi.json';
import russian from '../data/translations/ru.json';
import chinese from '../data/translations/zh.json';
import arabic from '../data/translations/ar.json';
import swahili from '../data/translations/sw.json';
import indonesian from '../data/translations/id.json';
import urdu from '../data/translations/ur.json';
import turkish from '../data/translations/tr.json';
import hausa from '../data/translations/ha.json';
import persian from '../data/translations/fa.json';
import polish from '../data/translations/pl.json';
import amharic from '../data/translations/am.json';
import japanese from '../data/translations/ja.json';
import korean from '../data/translations/ko.json';
import chapterWords from '../data/chapters.json';
import englishFixes from '../data/english-fixes.json';
import type { Lang, Words } from './languages';

export interface Verse {
  id: string;
  chapter: number;
  verse: number;
  /** may include speaker lines, see isSpeaker */
  lines: string[];
  transliteration: string[];
  /** the plain translation in each language */
  text: Words;
  /** languages whose text was written for this site, because the translation lacks this verse */
  own: Lang[];
  /** couplets of Sabitri Jangam Thapa's Nepali poem */
  poem: string[][];
  enAll: string;
}

export interface Chapter {
  chapter: number;
  name: Words;
  meaning: Words;
  count: number;
}

/** languages with no book that may be published: every verse was written for this site */
const MADE: Lang[] = ['ar', 'sw', 'id', 'ur', 'tr', 'ha', 'fa', 'pl', 'am', 'ja', 'ko'];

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
  text: {
    ne: byId<string>(nepali)[v.id],
    hi: byId<string>(hindi)[v.id],
    ur: byId<string>(urdu)[v.id],
    gu: byId<string>(gujarati)[v.id],
    bn: byId<string>(bengali)[v.id],
    ta: byId<string>(tamil)[v.id],
    te: byId<string>(telugu)[v.id],
    ml: byId<string>(malayalam)[v.id],
    en: byId<string>(englishFixes)[v.id] ?? stripRef(v.en),
    es: byId<string>(spanish)[v.id],
    pt: byId<string>(portuguese)[v.id],
    fr: byId<string>(french)[v.id],
    it: byId<string>(italian)[v.id],
    de: byId<string>(german)[v.id],
    nl: byId<string>(dutch)[v.id],
    sv: byId<string>(swedish)[v.id],
    fi: byId<string>(finnish)[v.id],
    pl: byId<string>(polish)[v.id],
    tr: byId<string>(turkish)[v.id],
    id: byId<string>(indonesian)[v.id],
    sw: byId<string>(swahili)[v.id],
    ha: byId<string>(hausa)[v.id],
    am: byId<string>(amharic)[v.id],
    ru: byId<string>(russian)[v.id],
    ar: byId<string>(arabic)[v.id],
    fa: byId<string>(persian)[v.id],
    ja: byId<string>(japanese)[v.id],
    ko: byId<string>(korean)[v.id],
    zh: byId<string>(chinese)[v.id],
  },
  own: [
    ...MADE,
    ...(v.id in englishFixes ? ['en'] : []),
    ...(['1.13', '2.23', '16.2'].includes(v.id) ? ['te'] : []),
    ...(v.id === '13.1' ? ['gu', 'bn', 'pt', 'fr', 'de', 'sv', 'ru', 'zh'] : []),
    ...(/^8\.2[4-8]$/.test(v.id) ? ['pt'] : []),
    ...(/^14\.2[45]$/.test(v.id) ? ['zh'] : []),
  ] as Lang[],
  poem: byId<string[][]>(poem)[v.id] ?? [],
  enAll: v.en_all,
}));

export const chapters: Chapter[] = gita.chapters.map(c => ({
  chapter: c.chapter,
  ...byId<{ name: Words; meaning: Words }>(chapterWords)[c.chapter],
  count: c.verseCount,
}));

export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
