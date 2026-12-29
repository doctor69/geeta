# Geeta

Search the Bhagavad Gita by meaning, in Nepali, Hindi, Urdu, Gujarati, Bengali, Tamil, Telugu, Malayalam, English, Spanish, Portuguese, French, Italian, German, Dutch, Swedish, Finnish, Polish, Turkish, Indonesian, Swahili, Hausa, Amharic, Russian, Arabic, Persian, Japanese, Korean or Chinese. Live at https://doctor69.github.io/geeta/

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
| `src/data/translations/hi.json` | Hindi by Swami Tejomayananda, from the same source as the English. Rights remain with its publisher. |
| `src/data/translations/ta.json` | Tamil by C. Subramania Bharati (died 1921), public domain, from [Tamil Wikisource](https://ta.wikisource.org) |
| `src/data/translations/te.json` | Telugu from [Telugu Wikisource](https://te.wikisource.org), CC BY-SA 4.0, with stray commentary removed. This file stays under CC BY-SA 4.0. 1.13, 2.23 and 16.2 were unfinished there and are made with AI help. |
| `src/data/translations/fr.json` | French by Émile Senart (1922), public domain, from [French Wikisource](https://fr.wikisource.org). 13.1 is not in his edition and is made with AI help. |
| `src/data/translations/de.json` | German verse by Leopold von Schroeder (1912), public domain. 13.1 is not in his edition and is made with AI help. |
| `src/data/translations/gu.json` | Gujarati by M. K. Gandhi (*Anasaktiyog*, 1930; died 1948), public domain, typed copy from [Gujarati Wikisource](https://gu.wikisource.org), corrected against the printed book. Verses he translated together each carry the whole text, with their numbers in front. 13.1 is not in his book and is made with AI help. |
| `src/data/translations/ml.json` | Malayalam verse by Kodungallur Kunjikkuttan Thampuran (died 1913), public domain, from the e-book by [malayalamebooks.org](https://malayalamebooks.org), a few typing mistakes corrected |
| `src/data/translations/it.json` | Italian by Angelo Maria Pizzagalli (Carabba, 1922; died 1944), public domain, read by machine from the scan on [archive.org](https://archive.org) and corrected against the pages |
| `src/data/translations/es.json` | Spanish by Federico Climent Terrer (died 1935), public domain, from a recent digital edition on [archive.org](https://archive.org). The end of 11.55 was missing there and is completed with AI help. |
| `src/data/translations/pt.json` | Portuguese by Swami Krishna Priya Ananda Saraswati (Olavo O. Desimon), from the [International Gita Society](http://www.gita-society.com), made from Ramananda Prasad's English. **Non-commercial use only**, and the credit line "Text courtesy of American Gita Society (AGS), www.gita-society.com." must stay on the site. 8.24 to 8.28 are missing in the PDF, and 13.1 is not in the book; these are made with AI help. Typing mistakes corrected, and "sexual" changed to "sensual" where the senses are meant (5.21, 5.22, 6.3-4, 16.12, 16.16, 18.38). |
| `src/data/translations/nl.json` | Dutch by Philippe L. De Coster, from the [International Gita Society](http://www.gita-society.com), made from Ramananda Prasad's English. **Non-commercial use only**, and the credit line "Text courtesy of American Gita Society (AGS), www.gita-society.com." must stay on the site. Some typing mistakes and the figure in 8.17 corrected, Sanskrit names spelled more simply. |
| `src/data/translations/sv.json` | Swedish verse by Nino Runeberg (1910, died 1934), public domain, from [Project Gutenberg](https://www.gutenberg.org/ebooks/48854). The verses run together in the book; the words that open a sentence at the end of a verse's last line were moved to the next verse. 13.1 is not in the book and is made with AI help. |
| `src/data/translations/fi.json` | Finnish from Annie Besant's English, *Bhagavad Gitä, Herran laulu* (Mystica, Rauma 1936), translator not named, from a scan on [archive.org](https://archive.org/details/maailman-pyhat-kirjat-v-bhagavad-gita-herran-laulu-1936). Free in Finland and the EU as an unnamed work older than 70 years; its status in the United States was not settled. Scanning mistakes corrected by comparing words, not by a Finnish reader. |
| `src/data/translations/ru.json` | Russian by Maxim Demchenko, from the [International Gita Society](http://www.gita-society.com), made from Ramananda Prasad's English. **Non-commercial use only**, and the credit line "Text courtesy of American Gita Society (AGS), www.gita-society.com." must stay on the site. 13.1 is not in the book and is made with AI help. A few typing mistakes corrected, and the sense of 17.25. |
| `src/data/translations/zh.json` | Chinese (simplified) by Wang Zhicheng, from the [International Gita Society](http://www.gita-society.com), made from Ramananda Prasad's English. **Non-commercial use only**, and the credit line "Text courtesy of American Gita Society (AGS), www.gita-society.com." must stay on the site. 13.1, 14.24 and 14.25 are not in the PDF and are made with AI help. |
| `src/data/translations/bn.json` | Bengali, translator not named, from the [International Gita Society](http://www.gita-society.com), made from Ramananda Prasad's English. **Non-commercial use only**, and the credit line "Text courtesy of American Gita Society (AGS), www.gita-society.com." must stay on the site. Many spelling mistakes corrected, leftover English words removed, one English sentence in 8.3 translated. 13.1 is made with AI help. |
| `src/data/translations/am.json`, `ar.json`, `fa.json`, `ha.json`, `id.json`, `ja.json`, `ko.json`, `pl.json`, `sw.json`, `tr.json`, `ur.json` | Amharic, Arabic, Persian, Hausa, Indonesian, Japanese, Korean, Polish, Swahili, Turkish and Urdu, **made by AI (Claude)** for this site from the Sanskrit and English texts, because no complete book that may be published was found. No reader or scholar of these languages has checked them, and every verse page says so. Corrections welcome. |
| `src/data/english-fixes.json` | English for seven verses that the source lacks or has wrong |

`scripts/build-translations.mjs` writes `hi`, `ta`, `te`, `fr` and `de` in `translations/`. The other files there were prepared by hand from books, so edit them directly.

## Languages

A page holds every language and shows only the chosen one, so the addresses stay the same. The verse lists of the chapter pages would be too heavy that way: they hold the first language, and `src/scripts/chapter.ts` gets the others from `text/<language>/<chapter>.json`. `src/lib/languages.ts` lists the languages, `src/lib/words.ts` has the words around the verses, and `T.astro` prints a text in each language. The menu in the header remembers the choice, and `?lang=hi` in a shared link opens the page in Hindi. To add a language, add it to the list, then TypeScript and the build show which words are missing; the style sheet needs one line too. Languages in which every verse was made by AI are listed in `MADE` in `src/lib/gita.ts`. For one written from right to left, also see `RTL` in `languages.ts` and "Right to left" in the style sheet.

## How the pictures work

The home page draws 18 rivers (chapters) made of 701 strands (verses) that run into a still sea, after verse 2.70. `src/lib/rivers.ts` holds their shape, shared by the live canvas (`src/scripts/rivers.ts`) and the link previews (`src/og/picture.ts`).

The home, chapter and verse pages have a drawn, moving riverbank at Kurukshetra as their background (`src/components/Scene.astro`), and the text floats over it in cards. The site has one light colour scheme and does not follow the dark mode of the device. `src/scripts/scene.ts` sets the sky, the armies and what happens in each chapter, `src/scripts/cast.ts` draws the people, animals and weapons, and `src/scripts/water.ts` is the flowing water. On a wide window a verse has its meaning beside it and the riverbank below, so nothing needs scrolling; in chapters 11 and 15, whose scenes fill the sky, the cards stand at the two sides. Going from page to page swaps only the cards (Astro's `ClientRouter`), so the scene keeps running; page scripts start through `src/scripts/page.ts`. The captions are in `src/data/scenes.json`. Every scene has a pause button, and it holds still for readers who ask their system for reduced motion.

On a verse page, `src/lib/metre.ts` weighs each syllable as short or long, and the light follows that rhythm.
