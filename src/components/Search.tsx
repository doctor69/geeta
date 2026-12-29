import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSearch, mark, type Entry, type Hit } from '../lib/search';
import { DEFAULT_LANG, isLang, num, type Lang } from '../lib/languages';
import { SEARCH } from '../lib/words';

const tell = (name: string, detail?: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));

function Marked({ text, query }: { text: string; query: string }) {
  return <>{mark(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))}</>;
}

/** The first card with the question, then one card for each answer. `children` is the heading. */
export default function Search({ base, children }: { base: string; children?: ReactNode }) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState('');
  /** the search, and the language it was made for */
  const [ready, setReady] = useState<{ lang: Lang; find: (q: string) => Hit[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef<Lang | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const t = SEARCH[lang];
  const search = ready?.lang === lang ? ready.find : null;

  const get = async (file: string) => {
    const res = await fetch(`${base}${file}`);
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  const load = async () => {
    const lang = document.documentElement.dataset.lang as Lang;
    if (loading.current === lang) return;
    loading.current = lang;
    setFailed(false);
    try {
      const [entries, own] = await Promise.all([
        get('search-index.json') as Promise<Entry[]>,
        lang === 'ne' || lang === 'en' ? null : (get(`search/${lang}.json`) as Promise<string[]>),
      ]);
      if (loading.current !== lang) return; // another language was chosen meanwhile
      const find = createSearch(own ? entries.map((e, i) => ({ ...e, own: own[i] })) : entries);
      setReady({ lang, find });
    } catch {
      if (loading.current !== lang) return;
      loading.current = null;
      setFailed(true);
    }
  };

  useEffect(() => {
    const read = () => {
      const now = document.documentElement.dataset.lang;
      setLang(isLang(now) ? now : DEFAULT_LANG);
      if (loading.current) load(); // search in the new language too
    };
    read();
    document.addEventListener('geeta:lang', read);
    const q = new URLSearchParams(location.search).get('q');
    if (q) { setQuery(q); setAsked(q); load(); }
    return () => document.removeEventListener('geeta:lang', read);
  }, []);

  // search shortly after typing stops
  useEffect(() => {
    const id = setTimeout(() => setAsked(query.trim()), 220);
    if (query.trim()) load();
    return () => clearTimeout(id);
  }, [query]);

  const hits = useMemo(() => (search && asked ? search(asked) : []), [search, asked]);

  useEffect(() => {
    tell('geeta:hits', hits.map(h => h.entry.id));
    if (!search && !asked) return;
    const url = new URL(location.href);
    if (asked) url.searchParams.set('q', asked); else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  }, [hits, asked]);

  return (
    <>
    <div className="card search">
      {children}
      <form
        role="search"
        onSubmit={e => { e.preventDefault(); setAsked(query.trim()); if (query.trim()) load(); input.current?.blur(); }}
      >
        <label htmlFor="q">{t.label}</label>
        <div className="search-field">
          <input
            id="q" ref={input} type="search" enterKeyHint="search" autoComplete="off" value={query}
            placeholder={t.placeholder}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => { load(); tell('geeta:calm', true); }}
            onBlur={() => tell('geeta:calm', false)}
          />
          <button type="submit">{t.button}</button>
        </div>
      </form>

      {!asked && (
        <ul className="examples">
          {t.examples.map(x => (
            <li key={x}><button type="button" onClick={() => { setQuery(x); setAsked(x); load(); }}>{x}</button></li>
          ))}
        </ul>
      )}

      <div aria-live="polite" className="search-status">
        {asked && (failed ? t.failed : !search ? t.loading : hits.length ? t.count(hits.length) : t.none)}
      </div>
    </div>

      {hits.length > 0 && (
        <ol className="hits">
          {hits.map(({ entry }) => (
            <li key={entry.id}>
              <a className="card" href={`${base}verse/${entry.id.replace('.', '/')}`}>
                <span className="hit-ref">{num(lang, entry.id)}</span>
                <span className="hit-body">
                  <span className="hit-meaning"><Marked text={lang === 'ne' ? entry.ne : lang === 'en' ? entry.en : entry.own ?? ''} query={asked} /></span>
                  <span className="hit-sanskrit" lang="sa"><Marked text={entry.sa.replace(/\n/g, ' । ')} query={asked} /></span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
