import type { APIRoute } from 'astro';
import { chapters, verses } from '../../../lib/gita';
import { codes, DEFAULT_LANG, type Lang } from '../../../lib/languages';

/** One chapter in one language. The first language is in the chapter's page itself. */
export const getStaticPaths = () =>
  codes.filter(l => l !== DEFAULT_LANG).flatMap(lang => chapters.map(c => ({ params: { lang, ch: String(c.chapter) } })));

/** Its verses, in order. */
export const GET: APIRoute = ({ params }) =>
  new Response(
    JSON.stringify(verses.filter(v => v.chapter === Number(params.ch)).map(v => v.text[params.lang as Lang])),
    { headers: { 'Content-Type': 'application/json' } },
  );
