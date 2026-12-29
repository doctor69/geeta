import type { APIRoute } from 'astro';
import { verses } from '../lib/gita';

/** Loaded when someone starts to search, so the home page itself stays light. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify(verses.map(v => ({
    id: v.id,
    sa: v.lines.join('\n'),
    tr: v.transliteration.join(' '),
    ne: v.text.ne,
    po: v.poem.map(c => c.join('\n')).join('\n'),
    en: v.text.en,
    more: v.enAll,
  }))), { headers: { 'Content-Type': 'application/json' } });
