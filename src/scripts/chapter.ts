import { DEFAULT_LANG, isLang, num, type Lang } from '../lib/languages';

/**
 * The verses of a chapter are long, so its page holds them in the first language only
 * and gets the others when someone reads in them.
 */
const texts = new Map<string, string[]>();
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

const reading = (): Lang => {
  const lang = document.documentElement.dataset.lang;
  return isLang(lang) ? lang : DEFAULT_LANG;
};

async function load(lang: Lang, chapter: string) {
  const key = `${lang}/${chapter}`;
  if (lang === DEFAULT_LANG || texts.has(key)) return;
  try {
    const res = await fetch(`${base}text/${key}.json`);
    if (res.ok) texts.set(key, await res.json());
  } catch { /* offline: the Sanskrit is still there */ }
}

/** Puts the verses into a page, if they are here already. */
function fill(page: Document) {
  const lang = reading();
  const list = page.querySelector<HTMLElement>('.verse-list');
  const got = list && texts.get(`${lang}/${list.dataset.chapter}`);
  if (!got) return;
  const add = (to: Element, text: string) => {
    if (to.querySelector(`:scope > [lang="${lang}"]`)) return;
    const span = page.createElement('span');
    span.className = 'w';
    span.lang = lang;
    span.textContent = text;
    to.append(span);
  };
  list.querySelectorAll('.verse-num').forEach((el, i) => add(el, num(lang, i + 1)));
  list.querySelectorAll('.verse-meaning').forEach((el, i) => add(el, got[i]));
}

async function show() {
  const chapter = document.querySelector<HTMLElement>('.verse-list')?.dataset.chapter;
  if (!chapter) return;
  await load(reading(), chapter);
  fill(document);
}

export function start() {
  show();
  document.addEventListener('geeta:lang', show);
  // A chapter opened from another page waits for its verses, so that they arrive together,
  // and so that going back finds the place where the reader was.
  document.addEventListener('astro:before-preparation', e => {
    const chapter = e.to.pathname.match(/\/chapter\/(\d+)\/?$/)?.[1];
    if (!chapter) return;
    const page = e.loader;
    e.loader = async () => { await Promise.all([page(), load(reading(), chapter)]); };
  });
  document.addEventListener('astro:before-swap', e => fill(e.newDocument));
}
