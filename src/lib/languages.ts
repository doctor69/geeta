/** Every language the site can be read in. A page holds all of them and shows one, except for the long lists of verses (see scripts/chapter.ts). */
export const LANGS = [
  { code: 'ne', name: 'नेपाली', digits: 0x0966 },
  { code: 'hi', name: 'हिन्दी', digits: 0x0966 },
  { code: 'ur', name: 'اردو', digits: 0 },
  { code: 'gu', name: 'ગુજરાતી', digits: 0 },
  { code: 'bn', name: 'বাংলা', digits: 0x09e6 },
  { code: 'ta', name: 'தமிழ்', digits: 0 },
  { code: 'te', name: 'తెలుగు', digits: 0 },
  { code: 'ml', name: 'മലയാളം', digits: 0 },
  { code: 'en', name: 'English', digits: 0 },
  { code: 'es', name: 'Español', digits: 0 },
  { code: 'pt', name: 'Português', digits: 0 },
  { code: 'fr', name: 'Français', digits: 0 },
  { code: 'it', name: 'Italiano', digits: 0 },
  { code: 'de', name: 'Deutsch', digits: 0 },
  { code: 'nl', name: 'Nederlands', digits: 0 },
  { code: 'sv', name: 'Svenska', digits: 0 },
  { code: 'fi', name: 'Suomi', digits: 0 },
  { code: 'pl', name: 'Polski', digits: 0 },
  { code: 'tr', name: 'Türkçe', digits: 0 },
  { code: 'id', name: 'Bahasa Indonesia', digits: 0 },
  { code: 'sw', name: 'Kiswahili', digits: 0 },
  { code: 'ha', name: 'Hausa', digits: 0 },
  { code: 'am', name: 'አማርኛ', digits: 0 },
  { code: 'ru', name: 'Русский', digits: 0 },
  { code: 'ar', name: 'العربية', digits: 0 },
  { code: 'fa', name: 'فارسی', digits: 0x06f0 },
  { code: 'ja', name: '日本語', digits: 0 },
  { code: 'ko', name: '한국어', digits: 0 },
  { code: 'zh', name: '中文', digits: 0 },
] as const;

export type Lang = (typeof LANGS)[number]['code'];
/** The same words in every language. */
export type Words = Record<Lang, string>;

/** languages written from right to left; the style sheet lists them too */
export const RTL = new Set<string>(['ar', 'fa', 'ur']);

export const DEFAULT_LANG: Lang = 'ne';
export const codes = LANGS.map(l => l.code) as Lang[];
export const isLang = (x: unknown): x is Lang => codes.includes(x as Lang);

export const each = (make: (lang: Lang) => string) =>
  Object.fromEntries(codes.map(l => [l, make(l)])) as Words;

/** Two parts of a title. */
export const join = (lang: Lang, a: string, b: string) => a + (RTL.has(lang) ? '، ' : lang === 'ja' ? '、' : lang === 'am' ? '፣ ' : ', ') + b;

/** Numbers in the digits that readers of the language use. */
export const num = (lang: Lang, n: string | number) => {
  const zero = LANGS.find(l => l.code === lang)!.digits;
  return zero ? String(n).replace(/\d/g, d => String.fromCharCode(zero + Number(d))) : String(n);
};
