/**
 * Writes src/data/translations/{hi,ta,te,fr,de}.json, one plain text for each verse.
 * Run by hand after a source changes: node scripts/build-translations.mjs [language ...]
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCES = {
  // the same Hindi translation that VedicScriptures carries, used for the verses it has wrong
  hi: 'https://raw.githubusercontent.com/gita/gita/main/data/translation.json',
  // te.wikisource.org, భగవద్గీత - తెలుగు అనువాదము, CC BY-SA 4.0, as collected from its eighteen pages
  te: 'https://raw.githubusercontent.com/nvkudva/Bhagavad-Geeta/68f94c73da9293e29150e391951ed8f3e03cf8df/scripts/data-sources/telugu-wikisource.json',
  // C. Subramania Bharati (died 1921), public domain, Tamil Wikisource
  ta: `https://ta.wikisource.org/w/api.php?${new URLSearchParams({
    format: 'json', formatversion: '2', action: 'query', generator: 'allpages', gaplimit: '40',
    gapprefix: 'பாரதியாரின் பகவத் கீதை மொழிபெயர்ப்பு/', prop: 'revisions', rvprop: 'content', rvslots: 'main',
  })}`,
  // Émile Senart (1922, died 1928), public domain, French Wikisource, one page for each chapter
  fr: 'https://fr.wikisource.org/wiki/La_Bhagavadg%C3%AEt%C3%A2_(trad._Senart)/',
  // Leopold von Schroeder, Bhagavadgita: Des Erhabenen Sang (1912), public domain, Project Gutenberg 33186
  de: 'https://raw.githubusercontent.com/GITenberg/Bhagavadgita---Des-Erhabenen-SangReligi-se-Stimmen-der-V-lker--Die-Religion-des-alten-Indien-__33186/2c40589afcb35e4fadbf7c3986f6f5669c0af224/33186-8.txt',
};

const { verses } = JSON.parse(readFileSync(new URL('../src/data/gita.json', import.meta.url), 'utf8'));
const ids = verses.map(v => v.id);
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const get = async (url, tries = 4) => {
  const res = await fetch(url, { headers: { 'User-Agent': 'text-check/1.0' } });
  if (res.status === 429 && tries > 1) { // the site says how long to wait
    await pause(Number(res.headers.get('retry-after') ?? 20) + 2);
    return get(url, tries - 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
};
const tidy = s => s.replace(/\s+/g, ' ').replace(/ ([,;:!?।])/g, '$1').replace(/([,;।])(?=[^\s\d'’"”)।])/g, '$1 ').replace(/\s*--\s*/g, ' – ').trim();

const plainHindi = s => tidy(s.replace(/^\s*।।[\d.\s]+।।/, '').replace(/।।\s*$/, '।')).replace(/([.?!।])।$/, '$1');

/** The source shows a question mark where a comma was lost. Real questions have a question word. */
const commas = s => s.replace(/([^।?!]*)\?(?=\s+\S)/g, (all, clause) =>
  /(^|\s)(क्या|कहाँ|कैसे|कैसा|किस|किसे|किसको|कौन|कौनसा|क्यों|किन|कब)(\s|$)/.test(clause) ? all : `${clause},`);

/** Swami Tejomayananda's Hindi is already in gita.json. Three verses are missing or wrong there. */
async function hindi() {
  const all = (await (await get(SOURCES.hi)).json()).filter(t => t.author_id === 17);
  all.sort((a, b) => a.verse_id - b.verse_id);
  const out = Object.fromEntries(verses.map(v => [v.id, commas(plainHindi(v.hi))]));
  for (const id of ['12.3', '12.18', '18.45']) out[id] = plainHindi(all[ids.indexOf(id)].description);
  out['3.2'] = out['3.2'].replace('मोहितसा करते हैं अत आप', 'मोहित सा करते हैं, अतः आप');
  for (const id of ['8.1', '8.2']) out[id] = out[id].replace(/,$/, '?');
  return out;
}

/** Verses that Wikisource lacks or leaves unfinished. Written for this site with AI help. */
const TELUGU_OWN = {
  '1.13': 'ఆ తరువాత శంఖాలు, భేరీలు, పణవాలు, ఆనకాలు, గోముఖాలు ఒక్కసారిగా మోగాయి. ఆ ధ్వని మిన్నంటింది.',
  '2.23': 'ఆత్మను శస్త్రాలు ఛేదించలేవు, అగ్ని కాల్చలేదు, నీరు తడపలేదు, గాలి ఆరబెట్టలేదు.',
  '16.2': 'అహింస, సత్యం, కోపం లేకపోవడం, త్యాగం, శాంతి, చాడీలు చెప్పకపోవడం, ప్రాణుల పట్ల దయ, లోభం లేకపోవడం, మృదుస్వభావం, సిగ్గు, చాపల్యం లేకపోవడం,',
};

async function telugu() {
  const raw = await (await get(SOURCES.te)).json();
  const out = Object.fromEntries(ids.map(id => [id, tidy(raw[id].translation_telugu.split('ఆదిశంకరాచార్యులవారు')[0]).replace(/([\u0c00-\u0c7f][.!?])(?=[\u0c00-\u0c7f])/g, '$1 ')]));
  // here the page runs on into commentary without a heading
  out['2.55'] = out['2.55'].split('ఇక్కడమనస్సు')[0] + '.';
  out['15.16'] = out['15.16'].split(' దీనికి ఉదాహరణ')[0];
  out['13.11'] = out['13.11'].replace(/^L/, '');
  out['13.12'] = out['13.12'].replace(', 20.', ', ');
  return { ...out, ...TELUGU_OWN };
}

/** This verse is missing from the edition that Schroeder translated. */
const GERMAN_OWN = {
  '13.1': 'Arjuna sprach:\nNatur und Geist, das Feld und den, der das Feld kennt,\ndas Wissen und was zu wissen ist, dies möchte ich erfahren, o Keshava.',
};

async function german() {
  const text = new TextDecoder('latin1').decode(await (await get(SOURCES.de)).arrayBuffer()).replace(/\r/g, '');
  const chapters = text.split('ANHANG\n\nLITERATUR')[0].split(/\n[A-ZÄÖÜ]+ GESANG\n/).slice(1);
  const out = {};
  chapters.forEach((body, i) => {
    const chapter = i + 1;
    let id = '', speaker = '';
    for (const line of body.split('\n')) {
      if (!line.trim()) continue;
      if (!line.startsWith('  ')) { speaker = line.trim().replace(/\[\d+\]/g, ''); continue; }
      const [, words, number] = line.match(/^\s+(.*?)(?:\s{2,}(\d+))?$/);
      if (number) out[id = `${chapter}.${+number + (chapter === 13 ? 1 : 0)}`] = [];
      if (speaker) {
        out[id].push(speaker.toLowerCase().replace(/(^|\s)(?!sprach)\S/g, c => c.toUpperCase()) + ':');
        speaker = '';
      }
      out[id].push(tidy(words.replace(/\[\d+\]/g, '').replace(/_/g, '')));
    }
  });
  // the book prints no number for 18.77 and calls the last verse 77
  out['18.78'] = out['18.77'];
  out['18.77'] = out['18.76'].splice(2);
  return { ...Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n')])), ...GERMAN_OWN };
}

const TAMIL_CHAPTERS = 'முதல் இரண்டாம் மூன்றாம் நான்காம் ஐந்தாம் ஆறாம் ஏழாம் எட்டாம் ஒன்பதாம் பத்தாம் பதினொன்றாம் பனிரெண்டாம் பதின்மூன்றாம் பதினான்காம் பதினைந்தாம் பதினாறாம் பதினேழாம் பதினெட்டாம்'.split(' ');

async function tamil() {
  const { query } = await (await get(SOURCES.ta)).json();
  const pages = Object.fromEntries(query.pages.map(p => [p.title.split('/')[1], p.revisions[0].slots.main.content]));
  const out = {};
  TAMIL_CHAPTERS.forEach((name, i) => {
    const parts = pages[`${name} அத்தியாயம்`].split(/^[^\p{L}\p{N}]{0,8}(\d+)\s*[.)]\s*/mu);
    let speaker = '';
    for (let k = 0; k < parts.length; k += 2) {
      // who speaks next stands at the end of the verse before, and after the summary that opens a chapter
      const next = parts[k].match(/([^.;!?:)"\n]*சொல்[^.;!?:)"\n]*:)\s*$/);
      const words = tidy((next ? parts[k].slice(0, next.index) : parts[k]).replace(/[*^]/g, ''));
      if (k) out[`${i + 1}.${parts[k - 1]}`] = speaker + words;
      speaker = next ? `${next[1].trim()}\n` : '';
    }
  });
  out['1.21'] = out['1.21'].replace(/'+$/, '');
  out['9.10'] = out['9.10'].split(' (சக்தி, இயற்கை')[0]; // a long note on the word
  out['2.2'] = `ஸ்ரீபகவான் சொல்லுகிறான்:\n${out['2.2']}`;
  out['2.1'] = out['2.1'].replace(/: ஸ்ரீ பகவான் சொல்லுகிறான்\.$/, ':');
  out['18.78'] = out['18.78'].replace(' ஸ்ரீமத் பகவத் கீதை நிறைவு பெற்றது.', '');
  return out;
}

/** This verse is missing from the edition that Senart translated. */
const FRENCH_OWN = {
  '13.1': 'Arjuna dit :\nLa nature et l’esprit, le champ et celui qui connaît le champ, la connaissance et ce qu’il faut connaître, voilà, ô Keshava, ce que je désire apprendre.',
};

async function french() {
  const out = {};
  for (let chapter = 1; chapter <= 18; chapter++) {
    const page = await (await get(SOURCES.fr + chapter)).text();
    await pause(2);
    const text = page.slice(page.indexOf('class="prp-pages-output"')).split(/<ol class="references"|<div class="printfooter"/)[0]
      .replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<sup[^>]*class="reference[\s\S]*?<\/sup>/g, '')
      .replace(/<\/p>|<br ?\/?>/g, '\n').replace(/<[^>]+>/g, '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/֎/g, '');
    let id = '', speaker = '';
    for (const line of text.split('\n').map(l => l.trim()).filter(Boolean)) {
      const verse = line.match(/^(\d ?\d?)\. +(.*)$/);
      if (verse) {
        id = `${chapter}.${Number(verse[1].replace(' ', '')) + (chapter === 13 ? 1 : 0)}`;
        out[id] = speaker + verse[2];
        speaker = '';
      } else if (/^\p{Lu}+ dit\s:$/u.test(line)) {
        speaker = line[0] + line.slice(1).toLowerCase() + '\n';
      } else if (id) out[id] += (speaker ? `\n${speaker}` : ' ') + line, speaker = '';
    }
  }
  const tidyLines = s => s.split('\n').map(l => l.replace(/\s+/g, ' ').replace(/ ([;:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').trim()).join('\n');
  out['12.14'] = out['12.14'].replace('ferme eh ses', 'ferme en ses'); // a slip in the transcription
  return { ...Object.fromEntries(Object.entries(out).map(([k, v]) => [k, tidyLines(v)])), ...FRENCH_OWN };
}

const wanted = process.argv.slice(2);
for (const [lang, build] of Object.entries({ hi: hindi, ta: tamil, te: telugu, fr: french, de: german })) {
  if (wanted.length && !wanted.includes(lang)) continue;
  const made = await build();
  const missing = ids.filter(id => !made[id]?.trim());
  if (missing.length || Object.keys(made).length !== ids.length) throw new Error(`${lang}: missing ${missing}`);
  writeFileSync(new URL(`../src/data/translations/${lang}.json`, import.meta.url),
    JSON.stringify(Object.fromEntries(ids.map(id => [id, made[id]])), null, 1) + '\n');
  console.log(lang, ids.length);
}
