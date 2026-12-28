# Geeta

Search the Bhagavad Gita by meaning, in Nepali or English. Live at https://doctor69.github.io/geeta/

```sh
npm install
npm run dev      # http://localhost:4323/geeta
npm run build    # static site in dist/, including a link preview picture for every verse
```

## Texts

| File | What it holds |
| :--- | :--- |
| `src/data/gita.json` | Sanskrit, transliteration and English, written by `scripts/fetch-gita.mjs` |
| `src/data/nepali-poem.json` | Nepali poem by Sabitri Jangam Thapa (*Shreemad Bhagavad Geeta Triveni*, 2065 BS), used with permission, all rights with the author. The book has no stanzas for 15.16 to 15.20. |
| `src/data/nepali.json` | Plain Nepali meaning, made with AI help for this site; corrections welcome |
| `src/data/english-fixes.json` | English for seven verses that the source lacks or has wrong |

## How the pictures work

The home page draws 18 rivers (chapters) made of 701 strands (verses) that run into a still sea, after verse 2.70. `src/lib/rivers.ts` holds their shape, shared by the live canvas (`src/scripts/rivers.ts`) and the link previews (`src/og/picture.ts`).

The home, chapter and verse pages have a drawn, moving riverbank at Kurukshetra as their background (`src/components/Scene.astro`), and the text floats over it in cards. The site has one light colour scheme and does not follow the dark mode of the device. `src/scripts/scene.ts` sets the sky, the armies and what happens in each chapter, `src/scripts/cast.ts` draws the people, animals and weapons, and `src/scripts/water.ts` is the flowing water. Going from page to page swaps only the cards (Astro's `ClientRouter`), so the scene keeps running; page scripts start through `src/scripts/page.ts`. The captions are in `src/data/scenes.json`. Every scene has a pause button, and it holds still for readers who ask their system for reduced motion.

On a verse page, `src/lib/metre.ts` weighs each syllable as short or long, and the light follows that rhythm.
