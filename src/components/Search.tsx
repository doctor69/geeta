import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSearch, mark, type Entry, type Hit } from '../lib/search';
import { neNum } from '../lib/numerals';

type Lang = 'ne' | 'en';

const EXAMPLES: Record<Lang, string[]> = {
  ne: ['मन अशान्त छ', 'पुरानो लुगा फेरेझैँ', 'फलको आशा', 'रिसले के गर्छ', 'नदी र समुद्र'],
  en: ['my mind is restless', 'changing old clothes', 'work without reward', 'what anger does', 'rivers and the sea'],
};

const TEXT = {
  ne: {
    label: 'अर्थ, कथा वा श्लोकको शब्द लेख्नुहोस्',
    placeholder: 'जस्तै: मन अशान्त छ',
    button: 'खोज्नुहोस्',
    loading: 'श्लोकहरू आउँदै छन्…',
    failed: 'श्लोकहरू ल्याउन सकिएन। इन्टरनेट जाँचेर फेरि खोज्नुहोस्।',
    none: 'मिल्ने श्लोक भेटिएन। अर्कै शब्दमा लेख्नुहोस्, वा २.४७ जस्तो अङ्क लेख्नुहोस्।',
    count: (n: number) => `${neNum(n)} श्लोक भेटिए`,
  },
  en: {
    label: 'Type a meaning, a story or a word from the verse',
    placeholder: 'For example: my mind is restless',
    button: 'Search',
    loading: 'Fetching the verses…',
    failed: 'The verses did not load. Check your connection and search again.',
    none: 'No verse matches. Try other words, or a number such as 2.47.',
    count: (n: number) => `${n} ${n === 1 ? 'verse' : 'verses'} found`,
  },
};

const tell = (name: string, detail?: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));

function Marked({ text, query }: { text: string; query: string }) {
  return <>{mark(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))}</>;
}

/** The first card with the question, then one card for each answer. `children` is the heading. */
export default function Search({ base, children }: { base: string; children?: ReactNode }) {
  const [lang, setLang] = useState<Lang>('ne');
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState('');
  const [search, setSearch] = useState<((q: string) => Hit[]) | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const t = TEXT[lang];

  const load = async () => {
    if (loading.current) return;
    loading.current = true;
    setFailed(false);
    try {
      const res = await fetch(`${base}search-index.json`);
      if (!res.ok) throw new Error(String(res.status));
      const find = createSearch((await res.json()) as Entry[]);
      setSearch(() => find);
    } catch {
      loading.current = false;
      setFailed(true);
    }
  };

  useEffect(() => {
    const read = () => setLang(document.documentElement.dataset.lang === 'en' ? 'en' : 'ne');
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
          {EXAMPLES[lang].map(x => (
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
                <span className="hit-ref">{lang === 'ne' ? neNum(entry.id) : entry.id}</span>
                <span className="hit-body">
                  <span className="hit-meaning"><Marked text={lang === 'ne' ? entry.ne : entry.en} query={asked} /></span>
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
