/**
 * Writes src/data/translations/{hi,te,de}.json, one plain text for each verse.
 * Run by hand after a source changes: node scripts/build-translations.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCES = {
  // the same Hindi translation that VedicScriptures carries, used for the verses it has wrong
  hi: 'https://raw.githubusercontent.com/gita/gita/main/data/translation.json',
  // te.wikisource.org, భగవద్గీత - తెలుగు అనువాదము, CC BY-SA 4.0, as collected from its eighteen pages
  te: 'https://raw.githubusercontent.com/nvkudva/Bhagavad-Geeta/68f94c73da9293e29150e391951ed8f3e03cf8df/scripts/data-sources/telugu-wikisource.json',
  // Leopold von Schroeder, Bhagavadgita: Des Erhabenen Sang (1912), public domain, Project Gutenberg 33186
  de: 'https://raw.githubusercontent.com/GITenberg/Bhagavadgita---Des-Erhabenen-SangReligi-se-Stimmen-der-V-lker--Die-Religion-des-alten-Indien-__33186/2c40589afcb35e4fadbf7c3986f6f5669c0af224/33186-8.txt',
};

const { verses } = JSON.parse(readFileSync(new URL('../src/data/gita.json', import.meta.url), 'utf8'));
const ids = verses.map(v => v.id);
const get = async url => {
  const res = await fetch(url);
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

for (const [lang, build] of Object.entries({ hi: hindi, te: telugu, de: german })) {
  const made = await build();
  const missing = ids.filter(id => !made[id]?.trim());
  if (missing.length || Object.keys(made).length !== ids.length) throw new Error(`${lang}: missing ${missing}`);
  writeFileSync(new URL(`../src/data/translations/${lang}.json`, import.meta.url),
    JSON.stringify(Object.fromEntries(ids.map(id => [id, made[id]])), null, 1) + '\n');
  console.log(lang, ids.length);
}
