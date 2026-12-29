import type { APIRoute } from 'astro';
import { verses } from '../../lib/gita';
import { codes, type Lang } from '../../lib/languages';

/** Nepali and English are in search-index.json already, because readers of every language may search in them. */
export const getStaticPaths = () =>
  codes.filter(l => l !== 'ne' && l !== 'en').map(lang => ({ params: { lang } }));

/** The verses in one language, in order. */
export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(verses.map(v => v.text[params.lang as Lang])), { headers: { 'Content-Type': 'application/json' } });
