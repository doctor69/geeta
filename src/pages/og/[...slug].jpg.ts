import type { APIRoute, GetStaticPaths } from 'astro';
import { chapters, verses, isSpeaker, type Chapter, type Verse } from '../../lib/gita';
import { W, chapterNo, verseCount } from '../../lib/words';
import { num } from '../../lib/languages';
import { picture, styles } from '../../og/picture';

type Props = { chapter?: Chapter; verse?: Verse };

export const getStaticPaths = (() => [
  { params: { slug: 'home' }, props: {} },
  ...chapters.map(chapter => ({ params: { slug: `chapter/${chapter.chapter}` }, props: { chapter } })),
  ...verses.map(verse => ({ params: { slug: `verse/${verse.chapter}/${verse.verse}` }, props: { verse } })),
]) satisfies GetStaticPaths;

export const GET: APIRoute<Props> = async ({ props: { chapter, verse } }) => {
  const image = verse
    ? await picture({
        lit: [verse.chapter, verse.verse],
        blocks: [
          styles.ref(`${W.gita.ne} ${num('ne', verse.id)}`),
          styles.sanskrit(verse.lines.filter(l => !isSpeaker(l)).map((l, i, a) => l + (i === a.length - 1 ? ' ॥' : i % 2 || a.length === 2 ? ' ।' : ''))),
          styles.meaning(verse.text.ne, verse.lines.length > 3 ? 2 : 3),
        ],
      })
    : chapter
      ? await picture({
          lit: [chapter.chapter],
          blocks: [
            styles.ref(chapterNo('ne', chapter.chapter)),
            styles.title(chapter.name.ne),
            styles.meaning(`${chapter.meaning.ne}। ${verseCount('ne', chapter.count)}, नेपाली कविता र सरल अर्थसहित।`),
          ],
        })
      : await picture({
          blocks: [
            styles.title(W.ask.ne),
            styles.meaning(W.askLead.ne),
          ],
        });
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
