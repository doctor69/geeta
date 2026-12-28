import type { APIRoute, GetStaticPaths } from 'astro';
import { chapters, verses, isSpeaker, type Chapter, type Verse } from '../../lib/gita';
import { neNum } from '../../lib/numerals';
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
          styles.ref(`गीता ${neNum(verse.id)}`),
          styles.sanskrit(verse.lines.filter(l => !isSpeaker(l)).map((l, i, a) => l + (i === a.length - 1 ? ' ॥' : i % 2 || a.length === 2 ? ' ।' : ''))),
          styles.meaning(verse.ne, verse.lines.length > 3 ? 2 : 3),
        ],
      })
    : chapter
      ? await picture({
          lit: [chapter.chapter],
          blocks: [
            styles.ref(`अध्याय ${neNum(chapter.chapter)}`),
            styles.title(chapter.name),
            styles.meaning(`${chapter.meaningNe}। ${neNum(chapter.count)} श्लोक, नेपाली कविता र सरल अर्थसहित।`),
          ],
        })
      : await picture({
          blocks: [
            styles.title('गीतालाई सोध्नुहोस्'),
            styles.meaning('अर्थ सम्झनुहुन्छ तर श्लोक बिर्सनुभयो? जे सम्झनुहुन्छ त्यही लेख्नुहोस्।'),
          ],
        });
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
};
