import type { Lang, Words } from './languages';
import { num } from './languages';

/** The words around the verses. */
export const W = {
  gita: { ne: 'गीता', hi: 'गीता', ta: 'கீதை', te: 'గీత', en: 'Geeta', fr: 'Gita', de: 'Gita' },
  siteName: { ne: 'श्रीमद्भगवद्गीता', hi: 'श्रीमद्भगवद्गीता', ta: 'ஸ்ரீமத் பகவத் கீதை', te: 'శ్రీమద్భగవద్గీత', en: 'Bhagavad Gita', fr: 'Bhagavadgita', de: 'Bhagavadgita' },
  skip: { ne: 'मुख्य सामग्रीमा जानुहोस्', hi: 'मुख्य सामग्री पर जाएँ', ta: 'முக்கிய பகுதிக்குச் செல்க', te: 'ముఖ్య విషయానికి వెళ్ళండి', en: 'Skip to content', fr: 'Aller au contenu', de: 'Zum Inhalt springen' },
  menu: { ne: 'मुख्य पानाहरू', hi: 'मुख्य पृष्ठ', ta: 'முக்கியப் பக்கங்கள்', te: 'ముఖ్య పేజీలు', en: 'Main pages', fr: 'Pages principales', de: 'Hauptseiten' },
  flag: { ne: 'नेपाल, leadtrade.app/doctor', hi: 'नेपाल, leadtrade.app/doctor', ta: 'நேபாளம், leadtrade.app/doctor', te: 'నేపాల్, leadtrade.app/doctor', en: 'Nepal, leadtrade.app/doctor', fr: 'Népal, leadtrade.app/doctor', de: 'Nepal, leadtrade.app/doctor' },
  language: { ne: 'भाषा', hi: 'भाषा', ta: 'மொழி', te: 'భాష', en: 'Language', fr: 'Langue', de: 'Sprache' },
  search: { ne: 'खोज', hi: 'खोज', ta: 'தேடல்', te: 'వెతుకు', en: 'Search', fr: 'Chercher', de: 'Suche' },
  chapters: { ne: 'अध्याय', hi: 'अध्याय', ta: 'அத்தியாயம்', te: 'అధ్యాయాలు', en: 'Chapters', fr: 'Chapitres', de: 'Kapitel' },
  about: { ne: 'परिचय', hi: 'परिचय', ta: 'அறிமுகம்', te: 'పరిచయం', en: 'About', fr: 'À propos', de: 'Info' },
  verses: { ne: 'श्लोक', hi: 'श्लोक', ta: 'சுலோகங்கள்', te: 'శ్లోకాలు', en: 'Verses', fr: 'Versets', de: 'Verse' },

  homeTitle: { ne: 'गीतामा खोज्नुहोस्', hi: 'गीता में खोजें', ta: 'கீதையில் தேடுங்கள்', te: 'గీతలో వెతకండి', en: 'Search the Gita', fr: 'Chercher dans la Gita', de: 'In der Gita suchen' },
  ask: { ne: 'गीतालाई सोध्नुहोस्', hi: 'गीता से पूछिए', ta: 'கீதையைக் கேளுங்கள்', te: 'గీతను అడగండి', en: 'Ask the Gita', fr: 'Interrogez la Gita', de: 'Frag die Gita' },
  askLead: {
    ne: 'अर्थ सम्झनुहुन्छ तर श्लोक बिर्सनुभयो? जे सम्झनुहुन्छ त्यही लेख्नुहोस्।',
    hi: 'अर्थ याद है पर श्लोक भूल गए? जो याद है वही लिखिए।',
    ta: 'பொருள் நினைவில் உள்ளது, சுலோகம் மறந்துவிட்டதா? நினைவில் உள்ளதை எழுதுங்கள்.',
    te: 'అర్థం గుర్తుంది కానీ శ్లోకం మరిచిపోయారా? గుర్తున్నదే రాయండి.',
    en: 'You remember the meaning but not the verse. Write what you remember.',
    fr: 'Vous vous souvenez du sens, mais pas du verset ? Écrivez ce dont vous vous souvenez.',
    de: 'Du erinnerst dich an den Sinn, aber nicht an den Vers? Schreib, was du noch weißt.',
  },
  morning: { ne: 'कुरुक्षेत्रको त्यो बिहान', hi: 'कुरुक्षेत्र की वह सुबह', ta: 'குருக்ஷேத்திரத்தில் அந்தக் காலை', te: 'కురుక్షేత్రంలో ఆ ఉదయం', en: 'That morning at Kurukshetra', fr: 'Ce matin-là à Kurukshetra', de: 'Jener Morgen in Kurukshetra' },
  sea: {
    ne: 'चारैतिरबाट नदीहरू पस्छन्, तैपनि समुद्र अचल रहन्छ। यी अठार नदी गीताका अठार अध्याय हुन्, र तिनका ७०१ धारा यसका श्लोक।',
    hi: 'चारों ओर से नदियाँ आकर मिलती हैं, फिर भी समुद्र अचल रहता है। ये अठारह नदियाँ गीता के अठारह अध्याय हैं, और इनकी ७०१ धाराएँ उसके श्लोक।',
    ta: 'எல்லாப் பக்கங்களிலிருந்தும் ஆறுகள் வந்து சேர்ந்தாலும் கடல் அசைவதில்லை. இந்தப் பதினெட்டு ஆறுகள் கீதையின் பதினெட்டு அத்தியாயங்கள், அவற்றின் 701 இழைகள் அதன் சுலோகங்கள்.',
    te: 'నలువైపుల నుండి నదులు వచ్చి చేరినా సముద్రం చలించదు. ఈ పద్దెనిమిది నదులు గీతలోని పద్దెనిమిది అధ్యాయాలు, వాటి 701 పాయలు దాని శ్లోకాలు.',
    en: 'Rivers flow in from every side, yet the sea stays unmoved. The eighteen rivers are the Gita’s chapters, and their 701 strands are its verses.',
    fr: 'Les fleuves affluent de toutes parts, et la mer reste immobile. Les dix-huit fleuves sont les chapitres de la Gita, et leurs 701 filets en sont les versets.',
    de: 'Von allen Seiten strömen Flüsse ein, doch das Meer bleibt unbewegt. Die achtzehn Flüsse sind die Kapitel der Gita, ihre 701 Stränge die Verse.',
  },
  readRivers: { ne: 'श्लोक २.७० पढ्नुहोस्', hi: 'श्लोक २.७० पढ़ें', ta: 'சுலோகம் 2.70 படியுங்கள்', te: 'శ్లోకం 2.70 చదవండి', en: 'Read verse 2.70', fr: 'Lire le verset 2.70', de: 'Vers 2.70 lesen' },
  anyVerse: { ne: 'कुनै एक श्लोक', hi: 'कोई एक श्लोक', ta: 'ஏதேனும் ஒரு சுலோகம்', te: 'ఏదో ఒక శ్లోకం', en: 'Any verse', fr: 'Un verset au hasard', de: 'Irgendein Vers' },

  eighteen: { ne: 'अठार अध्याय', hi: 'अठारह अध्याय', ta: 'பதினெட்டு அத்தியாயங்கள்', te: 'పద్దెనిమిది అధ్యాయాలు', en: 'Eighteen chapters', fr: 'Dix-huit chapitres', de: 'Achtzehn Kapitel' },
  everyStrand: { ne: 'हरेक धारा एउटा श्लोक हो।', hi: 'हर धारा एक श्लोक है।', ta: 'ஒவ்வொரு இழையும் ஒரு சுலோகம்.', te: 'ప్రతి పాయ ఒక శ్లోకం.', en: 'Every strand is one verse.', fr: 'Chaque filet est un verset.', de: 'Jeder Strang ist ein Vers.' },
  previousChapter: { ne: 'अघिल्लो अध्याय', hi: 'पिछला अध्याय', ta: 'முந்தைய அத்தியாயம்', te: 'మునుపటి అధ్యాయం', en: 'Previous chapter', fr: 'Chapitre précédent', de: 'Voriges Kapitel' },
  nextChapter: { ne: 'अर्को अध्याय', hi: 'अगला अध्याय', ta: 'அடுத்த அத்தியாயம்', te: 'తదుపరి అధ్యాయం', en: 'Next chapter', fr: 'Chapitre suivant', de: 'Nächstes Kapitel' },

  previous: { ne: 'अघिल्लो', hi: 'पिछला', ta: 'முந்தையது', te: 'మునుపటి', en: 'Previous', fr: 'Précédent', de: 'Zurück' },
  next: { ne: 'अर्को', hi: 'अगला', ta: 'அடுத்தது', te: 'తదుపరి', en: 'Next', fr: 'Suivant', de: 'Weiter' },
  nextVerse: { ne: 'अर्को श्लोक', hi: 'अगला श्लोक', ta: 'அடுத்த சுலோகம்', te: 'తదుపరి శ్లోకం', en: 'Next verse', fr: 'Verset suivant', de: 'Nächster Vers' },
  rhythm: { ne: 'लय हेर्नुहोस्', hi: 'लय देखें', ta: 'சந்தம் காண்க', te: 'లయ చూడండి', en: 'Show the rhythm', fr: 'Voir le rythme', de: 'Rhythmus zeigen' },
  short: { ne: 'छोटो', hi: 'लघु', ta: 'குறில்', te: 'లఘువు', en: 'short', fr: 'brève', de: 'kurz' },
  long: { ne: 'लामो', hi: 'गुरु', ta: 'நெடில்', te: 'గురువు', en: 'long', fr: 'longue', de: 'lang' },
  anushtubh: {
    ne: 'अनुष्टुप् छन्द, चार पाउमा आठ-आठ अक्षर।',
    hi: 'अनुष्टुप् छन्द, चार चरणों में आठ-आठ अक्षर।',
    ta: 'அனுஷ்டுப் சந்தம், நான்கு பாதங்களில் எட்டெட்டு எழுத்துகள்.',
    te: 'అనుష్టుప్ ఛందస్సు, నాలుగు పాదాల్లో ఎనిమిదేసి అక్షరాలు.',
    en: 'Anushtubh metre, four quarters of eight syllables.',
    fr: 'Mètre anushtubh, quatre quarts de huit syllabes.',
    de: 'Versmaß Anushtubh, vier Viertel zu acht Silben.',
  },
  trishtubh: {
    ne: 'त्रिष्टुप् छन्द, चार पाउमा एघार-एघार अक्षर।',
    hi: 'त्रिष्टुप् छन्द, चार चरणों में ग्यारह-ग्यारह अक्षर।',
    ta: 'திரிஷ்டுப் சந்தம், நான்கு பாதங்களில் பதினொரு எழுத்துகள்.',
    te: 'త్రిష్టుప్ ఛందస్సు, నాలుగు పాదాల్లో పదకొండేసి అక్షరాలు.',
    en: 'Trishtubh metre, four quarters of eleven syllables.',
    fr: 'Mètre trishtubh, quatre quarts de onze syllabes.',
    de: 'Versmaß Trishtubh, vier Viertel zu elf Silben.',
  },
  share: { ne: 'श्लोक पठाउनुहोस्', hi: 'श्लोक भेजें', ta: 'சுலோகத்தை அனுப்பு', te: 'శ్లోకాన్ని పంపండి', en: 'Share this verse', fr: 'Partager', de: 'Vers teilen' },
  copied: { ne: 'लिङ्क कपी भयो', hi: 'लिंक कॉपी हो गया', ta: 'இணைப்பு நகலானது', te: 'లింక్ కాపీ అయింది', en: 'Link copied', fr: 'Lien copié', de: 'Link kopiert' },
  meaning: { ne: 'सरल अर्थ', hi: 'अर्थ', ta: 'பொருள்', te: 'భావం', en: 'Meaning', fr: 'Traduction', de: 'Übersetzung' },
  roman: { ne: 'रोमन लिपि', hi: 'रोमन लिपि', ta: 'ரோமன் எழுத்தில்', te: 'రోమన్ లిపిలో', en: 'How to say it', fr: 'Prononciation', de: 'Aussprache' },
  poem: { ne: 'नेपाली कविता', hi: '', ta: '', te: '', en: '', fr: '', de: '' },
  noPoem: { ne: 'छापिएको पुस्तकमा यस श्लोकको कविता छैन।', hi: '', ta: '', te: '', en: '', fr: '', de: '' },
  poemBy: { ne: 'सावित्री जङ्गम थापा, श्रीमद्भगवद् गीता त्रिवेणी, २०६५', hi: '', ta: '', te: '', en: '', fr: '', de: '' },
  pause: { ne: 'रोक्नुहोस्', hi: 'रोकें', ta: 'நிறுத்து', te: 'ఆపండి', en: 'Pause', fr: 'Pause', de: 'Anhalten' },
  play: { ne: 'चलाउनुहोस्', hi: 'चलाएँ', ta: 'இயக்கு', te: 'నడపండి', en: 'Play', fr: 'Lecture', de: 'Abspielen' },

  /** who made the translation, below each verse and in the footer */
  by: {
    ne: 'संस्कृतबाट यस साइटका लागि, एआईको सहायताले',
    hi: 'अनुवाद: स्वामी तेजोमयानन्द',
    ta: 'மொழிபெயர்ப்பு: சுப்பிரமணிய பாரதியார்',
    te: 'అనువాదం: తెలుగు వికీసోర్స్, CC BY-SA 4.0',
    en: 'Translation: Swami Sivananda',
    fr: 'Traduction : Émile Senart, 1922',
    de: 'Übersetzung: Leopold von Schroeder, 1912',
  },
  bySite: {
    ne: 'संस्कृतबाट यस साइटका लागि, एआईको सहायताले',
    hi: '',
    ta: '',
    te: 'ఈ సైట్ కోసం ఏఐ సహాయంతో చేసిన అనువాదం',
    en: 'Translated for this site with the help of AI',
    fr: 'Traduit pour ce site avec l’aide de l’IA',
    de: 'Für diese Seite mit Hilfe von KI übersetzt',
  },
  sanskritFrom: { ne: 'संस्कृत पाठ:', hi: 'संस्कृत पाठ और हिन्दी अनुवाद:', ta: 'சமஸ்கிருத மூலம்:', te: 'సంస్కృత పాఠం:', en: 'Sanskrit and English texts:', fr: 'Texte sanskrit :', de: 'Sanskrittext:' },
} satisfies Record<string, Words>;

export const chapterNo = (lang: Lang, n: number) =>
  ({ ne: 'अध्याय', hi: 'अध्याय', ta: 'அத்தியாயம்', te: 'అధ్యాయం', en: 'Chapter', fr: 'Chapitre', de: 'Kapitel' })[lang] + ' ' + num(lang, n);
export const verseNo = (lang: Lang, id: string) =>
  ({ ne: 'श्लोक', hi: 'श्लोक', ta: 'சுலோகம்', te: 'శ్లోకం', en: 'Verse', fr: 'Verset', de: 'Vers' })[lang] + ' ' + num(lang, id);
export const verseCount = (lang: Lang, n: number) =>
  num(lang, n) + ' ' + { ne: 'श्लोक', hi: 'श्लोक', ta: 'சுலோகங்கள்', te: 'శ్లోకాలు', en: 'verses', fr: 'versets', de: 'Verse' }[lang];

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
  ta: {
    label: 'பொருள், கதை அல்லது சுலோகத்தின் சொல்லை எழுதுங்கள்',
    placeholder: 'எ.கா: மனம் சலனம்',
    button: 'தேடு',
    loading: 'சுலோகங்கள் வருகின்றன…',
    failed: 'சுலோகங்கள் வரவில்லை. இணைய இணைப்பைப் பார்த்து மீண்டும் தேடுங்கள்.',
    none: 'பொருந்தும் சுலோகம் கிடைக்கவில்லை. வேறு சொற்களில் எழுதுங்கள், அல்லது 2.47 போன்ற எண்ணை எழுதுங்கள்.',
    count: n => (n === 1 ? '1 சுலோகம் கிடைத்தது' : `${n} சுலோகங்கள் கிடைத்தன`),
    examples: ['மனம் சலனம்', 'பழைய துணிகள்', 'செய்கையின் பயன்', 'சினம்', 'ஆறுகளும் கடலும்'],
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
  fr: {
    label: 'Écrivez un sens, une image ou un mot du verset',
    placeholder: 'Par exemple : vieux vêtements',
    button: 'Chercher',
    loading: 'Les versets arrivent…',
    failed: 'Les versets n’ont pas pu être chargés. Vérifiez la connexion et réessayez.',
    none: 'Aucun verset ne correspond. Essayez d’autres mots, ou un numéro comme 2.47.',
    count: n => `${n} ${n === 1 ? 'verset trouvé' : 'versets trouvés'}`,
    examples: ['mon esprit est agité', 'changer de vieux vêtements', 'les fruits de l’acte', 'la colère', 'les fleuves et la mer'],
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
