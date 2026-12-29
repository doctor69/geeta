export interface Entry {
  id: string;
  /** Sanskrit */ sa: string;
  /** transliteration */ tr: string;
  /** plain Nepali */ ne: string;
  /** Nepali poem */ po: string;
  /** English */ en: string;
  /** every other English translation */ more: string;
  /** the text in the language being read, when that is neither Nepali nor English */ own?: string;
}

export interface Hit { entry: Entry; score: number }

const FIELDS: [keyof Entry, number][] = [
  ['own', 1.3], ['ne', 1.2], ['en', 1], ['po', 0.8], ['sa', 0.7], ['tr', 0.7], ['more', 0.35],
];

const NE_STOP = 'म मेरो तिमी तिम्रो तपाईं हो हुन् छ छन् छु छौ को का की के कि र वा पनि यो त्यो यी ती यस त्यस जो जुन जस कुन गर्नु गर्न गर्ने गरेको गरे गर्छ भने भनेको भन्छन् भन्नु नै त न मा ले लाई सबै अनि तर अथवा हुन्छ हुने हुँदा भएको भए किन कसरी कहाँ कहिले कस्तो बारे बारेमा लागि श्लोक गीता गीतामा';
const EN_STOP = 'a an and are as at be by do does for from has have he how i in is it its me my not of on one or our shall should she so that the their them they this those to us was we what when where who why will with you your verse gita geeta';

/** Spelling varies a lot in Nepali and Sanskrit, so look-alike letters are folded together. */
export function fold(word: string): string {
  if (/[\u0900-\u097f]/.test(word)) {
    return word
      .replace(/[\u200c\u200d\u093c\u0901\u093d]/g, '')
      .replace(/[ङञणनम]्(?=[क-ह])/g, 'ं')
      .replace(/ी/g, 'ि').replace(/ू/g, 'ु')
      .replace(/ई/g, 'इ').replace(/ऊ/g, 'उ')
      .replace(/[शष]/g, 'स').replace(/व/g, 'ब').replace(/ण/g, 'न')
      .replace(/([क-ह])्\1/g, '$1')
      .replace(/्य$/, '्य').replace(/[्ः]$/, '');
  }
  return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/sh/g, 's').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/v/g, 'w')
    .replace(/[\u0d4d\u0d41]$/, ''); // the half vowel that ends a Malayalam word is written in two ways
}

const NE_ENDINGS = ['हरुलाइ', 'हरुको', 'हरुले', 'हरुमा', 'हरु', 'द्बारा', 'सित', 'संग', 'सग', 'बाट', 'लाइ', 'भंदा', 'सम', 'देखि', 'तिर', 'को', 'का', 'कि', 'ले', 'मा', 'नु', 'ने', 'दै', 'एको', 'एका', 'छ', 'छु', 'छन'].sort((a, b) => b.length - a.length);
const EN_ENDINGS = ['ingly', 'edly', 'ing', 'ies', 'ed', 'es', 'ly', 's'];

/** Folded word without its ending: मनलाई and मनको both become मन. */
export function stem(word: string): string {
  let w = fold(word);
  const endings = /[\u0900-\u097f]/.test(w) ? NE_ENDINGS : EN_ENDINGS;
  for (let pass = 0; pass < 2; pass++) {
    const end = endings.find(e => w.endsWith(e) && w.length - e.length >= (endings === EN_ENDINGS ? 3 : 2));
    if (!end) break;
    w = w.slice(0, -end.length);
    if (endings === EN_ENDINGS) { w = w.replace(/([^aeiou])\1$/, '$1'); break; }
  }
  return endings === EN_ENDINGS ? w.replace(/[ey]$/, '') : w.replace(/्$/, '');
}

export const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\u200c\u200d]+/gu) ?? [];
const HI_STOP = 'मैं मेरा मेरी मेरे मुझे तुम तुम्हारा आप है हैं हूँ हो था थे थी क्या से में पर के की ने को और या भी ही यह वह ये वे इस उस जो कैसे क्यों कहाँ कब कौन करना करता करते होता होती होते लिए बारे एक नहीं';
const TE_STOP = 'నేను నా నాకు నీవు నీ నీకు మరియు ఈ ఆ ఇది అది ఏమి ఎలా ఎందుకు ఒక గురించి ఉంది';
const TA_STOP = 'நான் என் எனக்கு நீ உன் இந்த அந்த இது அது என்ன எப்படி ஏன் ஒரு என்று பற்றி';
const FR_STOP = 'le la les l un une des du de d et ou est sont je tu il elle nous vous ils mon ma mes ton ta tes son sa ses ne pas se s qui que qu quoi comment pourquoi en dans au aux par pour sur avec ce cet cette ces c fait';
const DE_STOP = 'der die das den dem des ein eine einer einen einem und oder ist sind war wird ich du er sie es wir ihr mein meine mich mir dich dir sich nicht zu im in an am auf aus bei mit von vom für über was wer wie wo warum so auch doch nur';
const GU_STOP = 'હું મારું મારા મારી મને તું તમે તારું તારા તે એ આ છે છું છો હતો હતી હોય શું કેમ કેવી કેવું રીતે અને કે પણ ન નહીં ના ની નું નો ને માં થી જે જેમ તેમ એક વિશે માટે કરે કરવું થાય';
const ML_STOP = 'ഞാൻ എന്റെ എനിക്ക് നീ നിന്റെ ഈ ആ ഇത് അത് എന്ത് എങ്ങനെ എന്തുകൊണ്ട് ഒരു എന്ന് കുറിച്ച് ആണ് ഉണ്ട്';
const IT_STOP = 'dell nell sull dall all quell quest il lo la i gli le l un uno una di del dello della dei degli delle d da dal dalla in nel nella nei su sul sulla con per a al alla ai e ed o è sono sei era io tu egli noi voi loro mi ti si ci vi mio mia tuo tua suo sua non che chi cui come perché cosa questo questa quello quella se ne';
const stop = new Set([GU_STOP, ML_STOP, IT_STOP, NE_STOP, HI_STOP, TA_STOP, TE_STOP, FR_STOP, DE_STOP, EN_STOP].flatMap(s => s.split(' ')).map(fold));

/** How people usually describe the best-known verses, so those come up first. */
const KNOWN: Record<string, string> = {
  '1.47': 'अर्जुन शोक धनुष छोड्नु sorrow drops bow',
  '2.9': 'अर्जुन युद्ध लड्दिन refuses fight',
  '2.13': 'शरीर बाल युवा वृद्ध body childhood youth old age',
  '2.20': 'आत्मा मर्दैन जन्मिन्छ अमर नित्य soul never born destroyed eternal',
  '2.22': 'पुरानो लुगा फेर्नु कपडा पुराने वस्त्र बदलना పాత బట్టలు alte kleider ablegen பழைய துணிகள் துணி changer vieux vêtements જૂનાં વસ્ત્રો പഴയ വസ്ത്രങ്ങൾ വസ്ത്രം cambiare abiti vecchi vestiti old worn clothes',
  '2.23': 'आत्मा शस्त्र आगो पानी हावा काट्न soul weapon fire water wind destroyed',
  '2.27': 'जन्म मृत्यु निश्चित certain born dies',
  '2.47': 'frutto azione कर्म फल आशा अधिकार duty action results fruits detachment expecting',
  '2.48': 'समत्व योग समान सफलता असफलता equanimity success failure',
  '2.62': 'विषय चिन्तन आसक्ति काम क्रोध रिस attachment desire anger',
  '2.63': 'रिस क्रोध मोह स्मृति बुद्धि नाश anger delusion memory ruin',
  '2.70': 'नदी समुद्र सागर शान्ति इच्छा ஆறுகளும் கடலும் fleuves mer નદીઓ સમુદ્ર നദികളും കടലും fiumi mare rivers ocean sea peace',
  '3.21': 'ठूला मानिस उदाहरण पछ्याउनु leader example follow',
  '3.35': 'स्वधर्म परधर्म own duty another dharma',
  '4.7': 'धर्म नाश अधर्म अवतार जन्म decline righteousness incarnation',
  '4.8': 'साधु रक्षा दुष्ट विनाश युग protect good destroy wicked age',
  '6.5': 'आफ्नो उद्धार आफैँ मित्र शत्रु lift yourself own friend enemy',
  '6.34': 'मन चञ्चल अशान्त हावा mind restless wind',
  '6.35': 'मन अभ्यास वैराग्य वश mind control practice detachment',
  '7.7': 'मोती धागो माला pearls thread string',
  '9.22': 'योगक्षेम अनन्य भक्त रक्षा care devotees preserve',
  '9.26': 'पात फूल फल पानी leaf flower fruit water offering',
  '9.27': 'जे गर्छौ अर्पण whatever you do offer',
  '11.32': 'काल समय म हुँ time death destroyer worlds',
  '11.12': 'हजार सूर्य प्रकाश thousand suns',
  '12.13': 'द्वेष नगर्ने मित्र दयालु प्रिय भक्त compassion friend dear',
  '14.5': 'तीन गुण सत्त्व रज तम three gunas qualities',
  '15.1': 'उल्टो रूख अश्वत्थ पिपल upside down tree',
  '16.21': 'नरक तीन ढोका काम क्रोध लोभ three gates hell',
  '18.66': 'सबै धर्म छोडी शरण पाप मुक्ति surrender refuge',
  '18.78': 'जहाँ कृष्ण अर्जुन विजय where krishna arjuna victory',
};

/** Words people use for the same idea. A search for one also finds the others. */
const IDEAS = [
  'डर भय त्रास भयभीत భయం భయము அச்சம் பயம் crainte peur furcht angst ભય ડર બીક ഭയം പേടി paura timore fear afraid fearful',
  'रिस रीस क्रोध क्रोधी गुस्सा కోపం కోపము క్రోధం క్రోధము சினம் கோபம் குரோதம் colère zorn wut anger ક્રોધ ગુસ્સો ക്രോധം കോപം ദേഷ്യം ira collera rabbia angry wrath',
  'मृत्यु मरण मर्नु मर्छ मरे मर्ने देहान्त मौत मरना मरता చావు మరణం మరణము మృత్యువు மரணம் சாவு mort mourir meurt tod sterben stirbt death મૃત્યુ મરણ મોત മരണം മൃത്യു ചാവ് morte morire muore die dying dead',
  'आत्मा जीवात्मा ఆత్మ ஆத்மா ஆன்மா âme seele geist આત્મા જીવાત્મા ആത്മാവ് ആത്മാവ anima spirito soul self atman',
  'काम कर्म कर्तव्य कार्य కర్మ పని கர்மம் தொழில் செய்கை செயல் acte actes action tat taten werk pflicht કર્મ કાર્ય કર્તવ્ય കർമ്മം കർമ്മ തൊഴിൽ കടമ azione azioni opera dovere action work duty deed',
  'फल नतिजा परिणाम नतीजा ఫలం ఫలము ఫలితం பயன் பலன் fruit fruits résultat erfolg lohn frucht ફળ પરિણામ ഫലം ഫലങ്ങൾ കർമ്മഫലം കർമ്മഫല frutto frutti risultato result results fruit fruits outcome',
  'दुःख दुख शोक पीडा कष्ट దుఃఖం దుఃఖము శోకం துன்பம் துயரம் துயர் douleur chagrin souffrance leid schmerz kummer trauer દુઃખ શોક પીડા ദുഃഖം ദുഃഖ ശോകം സങ്കടം dolore dolori sofferenza tristezza sorrow grief suffering pain sad',
  'चिन्ता फिक्री शोक చింత sorge ચિંતા ફિકર ചിന്ത ആധി preoccupazione ansia worry anxiety grieve',
  'सुख खुसी आनन्द हर्ष प्रसन्न खुशी సుఖం సుఖము ఆనందం இன்பம் மகிழ்ச்சி bonheur joie plaisir glück freude lust સુખ આનંદ હર્ષ സുഖം സുഖ ആനന്ദം സന്തോഷം felicità gioia piacere happiness joy bliss happy',
  'इच्छा चाहना कामना तृष्णा वासना కోరిక కోరికలు కామం ஆசை விருப்பம் விருப்பங்கள் désir désirs begierde wunsch verlangen ઇચ્છા કામના તૃષ્ણા વાસના ആഗ്രഹം കാമം ആശ desiderio desideri desiderî passioni brama desire desires longing craving lust',
  'लोभ लालच లోభం లోభము பேராசை அவா avidité convoitise cupidité habsucht gier લોભ લાલચ ലോഭം അത്യാഗ്രഹം cupidigia avidità greed greedy covetousness',
  'मोह माया भ्रम आसक्ति મોહ માયા ભ્રમ આસક્તિ മോഹം മായ സംഗം illusione attaccamento delusion attachment illusion attached',
  'ध्यान समाधि एकाग्र ధ్యానం ధ్యానము தியானம் méditation contemplation ધ્યાન સમાધિ ധ്യാനം സമാധി meditazione contemplazione meditation andacht meditate concentration',
  'भक्ति भक्त प्रेम माया భక్తి ప్రేమ பக்தி அன்பு dévotion amour liebe verehrung hingabe ભક્તિ ભક્ત પ્રેમ ഭക്തി ഭക്തൻ സ്നേഹം devozione devoto amore devotion devotee love',
  'ज्ञान विद्या बुद्धि विवेक జ్ఞానం జ్ఞానము ஞானம் அறிவு connaissance savoir sagesse wissen weisheit erkenntnis જ્ઞાન વિદ્યા બુદ્ધિ ജ്ഞാനം ജ്ഞാന അറിവ് ബുദ്ധി conoscenza sapienza saggezza knowledge wisdom wise intellect',
  'शान्ति शान्त शांति शांत శాంతి அமைதி சாந்தி paix calme ruhe frieden શાંતિ શાન્તિ ശാന്തി സമാധാനം pace calma quiete peace calm tranquil',
  'अशान्त चञ्चल अस्थिर बेचैन చంచలం చంచలమైనది சலனம் சலனமுடையது அலைகிறது agité mobile inquiet unruhig schwankt ungestüm ચંચળ અશાંત અસ્થિર ചഞ്ചലം അസ്വസ്ഥം irrequieta irrequieto mobile agitata inquieto restless unsteady turbulent',
  'मन चित्त మనస్సు మనసు மனம் மனது મન ચિત્ત മനസ്സ് മനം ചിത്തം mente cuore animo esprit sinn mind',
  'साथी मित्र सखा दोस्त మిత్రుడు స్నేహితుడు நண்பன் ami amis freund freunde મિત્ર સખા દોસ્ત മിത്രം സുഹൃത്ത് കൂട്ടുകാരൻ amico amici friend friends',
  'भगवान ईश्वर परमात्मा प्रभु परमेश्वर దేవుడు భగవంతుడు கடவுள் பகவான் dieu gott ભગવાન ઈશ્વર પરમાત્મા પ્રભુ ദൈവം ഈശ്വരൻ ഭഗവാൻ dio signore god lord supreme',
  'खाना भोजन आहार अन्न खाना ఆహారం ఆహారము உணவு nourriture manger speise nahrung essen ખોરાક આહાર ભોજન અન્ન ഭക്ഷണം ആഹാരം അന്നം cibo mangiare food eat eating',
  'दान चन्दा દાન ദാനം dono elemosina charity gift giving',
  'श्रद्धा विश्वास आस्था శ్రద్ధ నమ్మకం நம்பிக்கை foi glaube શ્રદ્ધા વિશ્વાસ ശ്രദ്ധ വിശ്വാസം fede fiducia faith trust',
  'शंका सन्देह संशय शक సందేహం సంశయం ஐயம் சந்தேகம் doute zweifel શંકા સંશય સંદેહ സംശയം dubbio dubbî dubbi doubt doubts doubting',
  'अवतार जन्मन्छु जन्मिन्छु incarnation manifest',
  'लुगा कपडा वस्त्र कपड़े कपड़ा బట్టలు వస్త్రాలు వస్త్రములను துணி துணிகள் துணிகளை vêtement vêtements kleider kleid વસ્ત્ર વસ્ત્રો કપડાં വസ്ത്രം വസ്ത്രങ്ങൾ വസ്ത്രങ്ങള് abito abiti vestiti vesti clothes garments garment',
  'स्वर्ग స్వర్గం స్వర్గము சுவர்க்கம் வானுலகு ciel સ્વર્ગ സ്വർഗ്ഗം സ്വർഗ്ഗ cielo paradiso himmel heaven', 'नरक नर्क నరకం నరక நரகம் நரகத்தின் enfer hölle નરક നരകം നരക inferno höllentor hell',
  'युद्ध लडाइँ लड्नु लड़ाई लड़ना యుద్ధం యుద్ధము போர் combat guerre kampf krieg યુદ્ધ લડાઈ લડવું യുദ്ധം യുദ്ധ പോര് പോരിൽ guerra battaglia combattere combatti war battle fight',
  'मुक्ति मोक्ष మోక్షం మోక్షము ముక్తి விடுதலை மோக்ஷம் délivrance libération erlösung befreiung મોક્ષ મુક્તિ മോക്ഷം മുക്തി liberazione salvezza liberation freedom salvation moksha',
  'घमण्ड अहंकार अभिमान घमंड అహంకారం అహంకారము அகங்காரம் செருக்கு orgueil stolz hochmut અહંકાર અભિમાન ઘમંડ അഹങ്കാരം അഹംകാരം ഗർവ്വം orgoglio superbia egoismo ego pride egoism arrogance',
  'शत्रु वैरी दुश्मन శత్రువు శత్రువులు பகைவன் ennemi ennemis feind feinde શત્રુ વેરી દુશ્મન ശത്രു ശത്രുക്കൾ nemico nemici enemy enemies foe',
  'समान बराबर सम equal same alike',
  'अल्छी आलस्य प्रमाद आलसी సోమరితనం trägheit faulheit આળસ પ્રમાદ അലസത മടി pigrizia indolenza ozio laziness lazy sloth indolence',
  'नदी नदियाँ नदियों नदीहरू నదులు నది ஆறு ஆறுகள் ஆறுகளும் நதி நதிகள் fleuve fleuves rivière flüsse fluss ströme strom નદી નદીઓ നദി നദികൾ നദികളും ആറ് fiume fiumi river rivers', 'समुद्र सागर సముద్రం సముద్రము సముద్రంలో கடல் கடலும் கடலில் கடலை mer océan meer ozean સમુદ્ર દરિયો સાગર കടൽ കടലും സമുദ്രം mare oceano ocean sea',
  'पाप अधर्म పాపం పాపము பாவம் péché sünde sünden પાપ പાപം പാപ peccato peccati colpa sin evil', 'धर्म dharma righteousness',
].map(line => [...new Set(line.split(' ').map(stem))]);

const ideaOf = new Map<string, string[]>();
for (const group of IDEAS) for (const w of group) ideaOf.set(w, [...(ideaOf.get(w) ?? []), ...group]);

function within1(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [ra, rb] = [a.slice(i), b.slice(i)];
  return ra.slice(1) === rb.slice(1) || ra === rb.slice(1) || ra.slice(1) === rb
    || (ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}

const latinDigits = (s: string) => s.replace(/[०-९૦-૯൦-൯]/g, d => String(d.charCodeAt(0) % 16 - 6));

export function createSearch(entries: Entry[]) {
  /** stem → verse → weight of its best field */
  const index = new Map<string, Map<number, number>>();
  entries.forEach((e, n) => {
    for (const [field, weight] of FIELDS) {
      for (const w of new Set(words(e[field] ?? '').map(stem))) {
        if (w.length < 2) continue;
        let posting = index.get(w);
        if (!posting) index.set(w, (posting = new Map()));
        posting.set(n, Math.max(posting.get(n) ?? 0, weight));
      }
    }
  });
  entries.forEach((e, n) => {
    for (const w of new Set(words(KNOWN[e.id] ?? '').map(stem))) {
      if (!index.has(w)) index.set(w, new Map());
      index.get(w)!.set(n, 2.6);
    }
  });
  const vocabulary = [...index.keys()];

  /** verse → weight for one searched word, through its spellings and its meaning */
  function lookup(word: string) {
    const found = new Map<number, number>();
    const add = (term: string, factor: number) => {
      const posting = index.get(term);
      if (!posting) return;
      const rarity = Math.log(1 + entries.length / posting.size);
      for (const [n, w] of posting) found.set(n, Math.max(found.get(n) ?? 0, w * factor * rarity));
    };
    add(word, 1);
    if (word.length >= 3) for (const v of vocabulary) if (v !== word && v.startsWith(word)) add(v, 0.75);
    for (const other of ideaOf.get(word) ?? []) if (other !== word) add(other, 0.6);
    if (!found.size && word.length >= 4) for (const v of vocabulary) if (within1(word, v)) add(v, 0.5);
    return found;
  }

  return function search(query: string, limit = 20): Hit[] {
    const ref = latinDigits(query).trim().match(/^(?:bg\s*)?(\d{1,2})(?:\s*[.:\-–,\s]\s*(\d{1,2}))?$/i);
    if (ref) {
      return entries
        .filter(e => (ref[2] ? e.id === `${+ref[1]}.${+ref[2]}` : e.id.startsWith(`${+ref[1]}.`)))
        .slice(0, limit).map(entry => ({ entry, score: 1 }));
    }
    let terms = [...new Set(words(query).filter(w => !stop.has(fold(w))).map(stem))].filter(w => w.length > 1);
    if (!terms.length) terms = [...new Set(words(query).map(stem))].filter(w => w.length > 1);
    if (!terms.length) return [];

    const scores = new Map<number, { sum: number; matched: number }>();
    for (const t of terms) {
      for (const [n, w] of lookup(t)) {
        const s = scores.get(n) ?? { sum: 0, matched: 0 };
        s.sum += w; s.matched++;
        scores.set(n, s);
      }
    }
    return [...scores]
      .map(([n, s]) => ({ entry: entries[n], score: s.sum * (s.matched / terms.length) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  };
}

/** Splits text into runs, marking the words that a query matched. */
export function mark(text: string, query: string): { text: string; hit: boolean }[] {
  const wanted = words(query).filter(w => !stop.has(fold(w))).map(stem).filter(w => w.length > 1);
  if (!wanted.length) return [{ text, hit: false }];
  const all = new Set(wanted.flatMap(w => [w, ...(ideaOf.get(w) ?? [])]));
  return text.split(/([\p{L}\p{M}\u200c\u200d]+)/u).filter(Boolean).map(part => {
    const s = /\p{L}/u.test(part) ? stem(part.toLowerCase()) : '';
    return { text: part, hit: s.length > 1 && (all.has(s) || wanted.some(w => w.length >= 3 && s.startsWith(w))) };
  });
}
