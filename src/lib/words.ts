import type { Lang, Words } from './languages';
import { num } from './languages';

/** The words around the verses. */
export const W = {
  gita: { ne: 'गीता', hi: 'गीता', te: 'గీత', en: 'Geeta', de: 'Gita' },
  siteName: { ne: 'श्रीमद्भगवद्गीता', hi: 'श्रीमद्भगवद्गीता', te: 'శ్రీమద్భగవద్గీత', en: 'Bhagavad Gita', de: 'Bhagavadgita' },
  skip: { ne: 'मुख्य सामग्रीमा जानुहोस्', hi: 'मुख्य सामग्री पर जाएँ', te: 'ముఖ్య విషయానికి వెళ్ళండి', en: 'Skip to content', de: 'Zum Inhalt springen' },
  menu: { ne: 'मुख्य पानाहरू', hi: 'मुख्य पृष्ठ', te: 'ముఖ్య పేజీలు', en: 'Main pages', de: 'Hauptseiten' },
  flag: { ne: 'नेपाल, leadtrade.app/doctor', hi: 'नेपाल, leadtrade.app/doctor', te: 'నేపాల్, leadtrade.app/doctor', en: 'Nepal, leadtrade.app/doctor', de: 'Nepal, leadtrade.app/doctor' },
  language: { ne: 'भाषा', hi: 'भाषा', te: 'భాష', en: 'Language', de: 'Sprache' },
  search: { ne: 'खोज', hi: 'खोज', te: 'వెతుకు', en: 'Search', de: 'Suche' },
  chapters: { ne: 'अध्याय', hi: 'अध्याय', te: 'అధ్యాయాలు', en: 'Chapters', de: 'Kapitel' },
  about: { ne: 'परिचय', hi: 'परिचय', te: 'పరిచయం', en: 'About', de: 'Info' },
  verses: { ne: 'श्लोक', hi: 'श्लोक', te: 'శ్లోకాలు', en: 'Verses', de: 'Verse' },

  homeTitle: { ne: 'गीतामा खोज्नुहोस्', hi: 'गीता में खोजें', te: 'గీతలో వెతకండి', en: 'Search the Gita', de: 'In der Gita suchen' },
  ask: { ne: 'गीतालाई सोध्नुहोस्', hi: 'गीता से पूछिए', te: 'గీతను అడగండి', en: 'Ask the Gita', de: 'Frag die Gita' },
  askLead: {
    ne: 'अर्थ सम्झनुहुन्छ तर श्लोक बिर्सनुभयो? जे सम्झनुहुन्छ त्यही लेख्नुहोस्।',
    hi: 'अर्थ याद है पर श्लोक भूल गए? जो याद है वही लिखिए।',
    te: 'అర్థం గుర్తుంది కానీ శ్లోకం మరిచిపోయారా? గుర్తున్నదే రాయండి.',
    en: 'You remember the meaning but not the verse. Write what you remember.',
    de: 'Du erinnerst dich an den Sinn, aber nicht an den Vers? Schreib, was du noch weißt.',
  },
  morning: { ne: 'कुरुक्षेत्रको त्यो बिहान', hi: 'कुरुक्षेत्र की वह सुबह', te: 'కురుక్షేత్రంలో ఆ ఉదయం', en: 'That morning at Kurukshetra', de: 'Jener Morgen in Kurukshetra' },
  sea: {
    ne: 'चारैतिरबाट नदीहरू पस्छन्, तैपनि समुद्र अचल रहन्छ। यी अठार नदी गीताका अठार अध्याय हुन्, र तिनका ७०१ धारा यसका श्लोक।',
    hi: 'चारों ओर से नदियाँ आकर मिलती हैं, फिर भी समुद्र अचल रहता है। ये अठारह नदियाँ गीता के अठारह अध्याय हैं, और इनकी ७०१ धाराएँ उसके श्लोक।',
    te: 'నలువైపుల నుండి నదులు వచ్చి చేరినా సముద్రం చలించదు. ఈ పద్దెనిమిది నదులు గీతలోని పద్దెనిమిది అధ్యాయాలు, వాటి 701 పాయలు దాని శ్లోకాలు.',
    en: 'Rivers flow in from every side, yet the sea stays unmoved. The eighteen rivers are the Gita’s chapters, and their 701 strands are its verses.',
    de: 'Von allen Seiten strömen Flüsse ein, doch das Meer bleibt unbewegt. Die achtzehn Flüsse sind die Kapitel der Gita, ihre 701 Stränge die Verse.',
  },
  readRivers: { ne: 'श्लोक २.७० पढ्नुहोस्', hi: 'श्लोक २.७० पढ़ें', te: 'శ్లోకం 2.70 చదవండి', en: 'Read verse 2.70', de: 'Vers 2.70 lesen' },
  anyVerse: { ne: 'कुनै एक श्लोक', hi: 'कोई एक श्लोक', te: 'ఏదో ఒక శ్లోకం', en: 'Any verse', de: 'Irgendein Vers' },

  eighteen: { ne: 'अठार अध्याय', hi: 'अठारह अध्याय', te: 'పద్దెనిమిది అధ్యాయాలు', en: 'Eighteen chapters', de: 'Achtzehn Kapitel' },
  everyStrand: { ne: 'हरेक धारा एउटा श्लोक हो।', hi: 'हर धारा एक श्लोक है।', te: 'ప్రతి పాయ ఒక శ్లోకం.', en: 'Every strand is one verse.', de: 'Jeder Strang ist ein Vers.' },
  previousChapter: { ne: 'अघिल्लो अध्याय', hi: 'पिछला अध्याय', te: 'మునుపటి అధ్యాయం', en: 'Previous chapter', de: 'Voriges Kapitel' },
  nextChapter: { ne: 'अर्को अध्याय', hi: 'अगला अध्याय', te: 'తదుపరి అధ్యాయం', en: 'Next chapter', de: 'Nächstes Kapitel' },

  previous: { ne: 'अघिल्लो', hi: 'पिछला', te: 'మునుపటి', en: 'Previous', de: 'Zurück' },
  next: { ne: 'अर्को', hi: 'अगला', te: 'తదుపరి', en: 'Next', de: 'Weiter' },
  nextVerse: { ne: 'अर्को श्लोक', hi: 'अगला श्लोक', te: 'తదుపరి శ్లోకం', en: 'Next verse', de: 'Nächster Vers' },
  rhythm: { ne: 'लय हेर्नुहोस्', hi: 'लय देखें', te: 'లయ చూడండి', en: 'Show the rhythm', de: 'Rhythmus zeigen' },
  short: { ne: 'छोटो', hi: 'लघु', te: 'లఘువు', en: 'short', de: 'kurz' },
  long: { ne: 'लामो', hi: 'गुरु', te: 'గురువు', en: 'long', de: 'lang' },
  anushtubh: {
    ne: 'अनुष्टुप् छन्द, चार पाउमा आठ-आठ अक्षर।',
    hi: 'अनुष्टुप् छन्द, चार चरणों में आठ-आठ अक्षर।',
    te: 'అనుష్టుప్ ఛందస్సు, నాలుగు పాదాల్లో ఎనిమిదేసి అక్షరాలు.',
    en: 'Anushtubh metre, four quarters of eight syllables.',
    de: 'Versmaß Anushtubh, vier Viertel zu acht Silben.',
  },
  trishtubh: {
    ne: 'त्रिष्टुप् छन्द, चार पाउमा एघार-एघार अक्षर।',
    hi: 'त्रिष्टुप् छन्द, चार चरणों में ग्यारह-ग्यारह अक्षर।',
    te: 'త్రిష్టుప్ ఛందస్సు, నాలుగు పాదాల్లో పదకొండేసి అక్షరాలు.',
    en: 'Trishtubh metre, four quarters of eleven syllables.',
    de: 'Versmaß Trishtubh, vier Viertel zu elf Silben.',
  },
  share: { ne: 'श्लोक पठाउनुहोस्', hi: 'श्लोक भेजें', te: 'శ్లోకాన్ని పంపండి', en: 'Share this verse', de: 'Vers teilen' },
  copied: { ne: 'लिङ्क कपी भयो', hi: 'लिंक कॉपी हो गया', te: 'లింక్ కాపీ అయింది', en: 'Link copied', de: 'Link kopiert' },
  meaning: { ne: 'सरल अर्थ', hi: 'अर्थ', te: 'భావం', en: 'Meaning', de: 'Übersetzung' },
  roman: { ne: 'रोमन लिपि', hi: 'रोमन लिपि', te: 'రోమన్ లిపిలో', en: 'How to say it', de: 'Aussprache' },
  poem: { ne: 'नेपाली कविता', hi: '', te: '', en: '', de: '' },
  noPoem: { ne: 'छापिएको पुस्तकमा यस श्लोकको कविता छैन।', hi: '', te: '', en: '', de: '' },
  poemBy: { ne: 'सावित्री जङ्गम थापा, श्रीमद्भगवद् गीता त्रिवेणी, २०६५', hi: '', te: '', en: '', de: '' },
  pause: { ne: 'रोक्नुहोस्', hi: 'रोकें', te: 'ఆపండి', en: 'Pause', de: 'Anhalten' },
  play: { ne: 'चलाउनुहोस्', hi: 'चलाएँ', te: 'నడపండి', en: 'Play', de: 'Abspielen' },

  /** who made the translation, below each verse and in the footer */
  by: {
    ne: 'संस्कृतबाट यस साइटका लागि, एआईको सहायताले',
    hi: 'अनुवाद: स्वामी तेजोमयानन्द',
    te: 'అనువాదం: తెలుగు వికీసోర్స్, CC BY-SA 4.0',
    en: 'Translation: Swami Sivananda',
    de: 'Übersetzung: Leopold von Schroeder, 1912',
  },
  bySite: {
    ne: 'संस्कृतबाट यस साइटका लागि, एआईको सहायताले',
    hi: '',
    te: 'ఈ సైట్ కోసం ఏఐ సహాయంతో చేసిన అనువాదం',
    en: 'Translated for this site with the help of AI',
    de: 'Für diese Seite mit Hilfe von KI übersetzt',
  },
  sanskritFrom: { ne: 'संस्कृत पाठ:', hi: 'संस्कृत पाठ और हिन्दी अनुवाद:', te: 'సంస్కృత పాఠం:', en: 'Sanskrit and English texts:', de: 'Sanskrittext:' },
} satisfies Record<string, Words>;

export const chapterNo = (lang: Lang, n: number) =>
  ({ ne: 'अध्याय', hi: 'अध्याय', te: 'అధ్యాయం', en: 'Chapter', de: 'Kapitel' })[lang] + ' ' + num(lang, n);
export const verseNo = (lang: Lang, id: string) =>
  ({ ne: 'श्लोक', hi: 'श्लोक', te: 'శ్లోకం', en: 'Verse', de: 'Vers' })[lang] + ' ' + num(lang, id);
export const verseCount = (lang: Lang, n: number) =>
  num(lang, n) + ' ' + { ne: 'श्लोक', hi: 'श्लोक', te: 'శ్లోకాలు', en: 'verses', de: 'Verse' }[lang];

/** The search box. */
export const SEARCH: Record<Lang, {
  label: string; placeholder: string; button: string; loading: string; failed: string; none: string;
  count: (n: number) => string; examples: string[];
}> = {
  ne: {
    label: 'अर्थ, कथा वा श्लोकको शब्द लेख्नुहोस्',
    placeholder: 'जस्तै: मन अशान्त छ',
    button: 'खोज्नुहोस्',
    loading: 'श्लोकहरू आउँदै छन्…',
    failed: 'श्लोकहरू ल्याउन सकिएन। इन्टरनेट जाँचेर फेरि खोज्नुहोस्।',
    none: 'मिल्ने श्लोक भेटिएन। अर्कै शब्दमा लेख्नुहोस्, वा २.४७ जस्तो अङ्क लेख्नुहोस्।',
    count: n => `${num('ne', n)} श्लोक भेटिए`,
    examples: ['मन अशान्त छ', 'पुरानो लुगा फेरेझैँ', 'फलको आशा', 'रिसले के गर्छ', 'नदी र समुद्र'],
  },
  hi: {
    label: 'अर्थ, कथा या श्लोक का शब्द लिखिए',
    placeholder: 'जैसे: मन चंचल है',
    button: 'खोजें',
    loading: 'श्लोक आ रहे हैं…',
    failed: 'श्लोक नहीं आ सके। इंटरनेट जाँचकर फिर खोजिए।',
    none: 'ऐसा कोई श्लोक नहीं मिला। दूसरे शब्दों में लिखिए, या २.४७ जैसा अंक लिखिए।',
    count: n => `${num('hi', n)} श्लोक मिले`,
    examples: ['मन चंचल है', 'पुराने वस्त्र बदलना', 'फल की इच्छा', 'क्रोध से क्या होता है', 'नदी और समुद्र'],
  },
  te: {
    label: 'అర్థం, కథ లేదా శ్లోకంలోని పదం రాయండి',
    placeholder: 'ఉదా: మనస్సు చంచలం',
    button: 'వెతకండి',
    loading: 'శ్లోకాలు వస్తున్నాయి…',
    failed: 'శ్లోకాలు రాలేదు. ఇంటర్నెట్ చూసుకుని మళ్ళీ వెతకండి.',
    none: 'సరిపోయే శ్లోకం దొరకలేదు. వేరే మాటల్లో రాయండి, లేదా 2.47 వంటి సంఖ్య రాయండి.',
    count: n => (n === 1 ? '1 శ్లోకం దొరికింది' : `${n} శ్లోకాలు దొరికాయి`),
    examples: ['మనస్సు చంచలం', 'పాత బట్టలు', 'కర్మ ఫలం', 'కోపం', 'నదులు సముద్రం'],
  },
  en: {
    label: 'Type a meaning, a story or a word from the verse',
    placeholder: 'For example: my mind is restless',
    button: 'Search',
    loading: 'Fetching the verses…',
    failed: 'The verses did not load. Check your connection and search again.',
    none: 'No verse matches. Try other words, or a number such as 2.47.',
    count: n => `${n} ${n === 1 ? 'verse' : 'verses'} found`,
    examples: ['my mind is restless', 'changing old clothes', 'work without reward', 'what anger does', 'rivers and the sea'],
  },
  de: {
    label: 'Schreib einen Sinn, ein Bild oder ein Wort aus dem Vers',
    placeholder: 'Zum Beispiel: alte Kleider',
    button: 'Suchen',
    loading: 'Die Verse werden geladen …',
    failed: 'Die Verse wurden nicht geladen. Prüfe die Verbindung und such noch einmal.',
    none: 'Kein Vers passt. Versuch andere Wörter oder eine Zahl wie 2.47.',
    count: n => `${n} ${n === 1 ? 'Vers' : 'Verse'} gefunden`,
    examples: ['der Geist ist unruhig', 'alte Kleider ablegen', 'Erfolg der Tat', 'Zorn', 'Flüsse und Meer'],
  },
};
