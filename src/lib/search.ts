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
  if (/[\u0600-\u06ff]/.test(word)) {
    return word.normalize('NFD')
      .replace(/[\u064b-\u065f\u0670\u0640\u200c\u200d]/g, '') // vowel marks and the hamza on a letter
      .replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ة/g, 'ه').replace(/ٱ/g, 'ا')
      .replace(/[ہھۃە]/g, 'ه').replace(/ں/g, 'ن').replace(/ے/g, 'ي'); // Urdu
  }
  return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[ıɓɗƙƴ]/g, c => 'ibdky'['ıɓɗƙƴ'.indexOf(c)]) // Turkish and Hausa
    .replace(/sh/g, 's').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/v/g, 'w')
    .replace(/[\u0d4d\u0d41]$/, ''); // the half vowel that ends a Malayalam word is written in two ways
}

const NE_ENDINGS = ['हरुलाइ', 'हरुको', 'हरुले', 'हरुमा', 'हरु', 'द्बारा', 'सित', 'संग', 'सग', 'बाट', 'लाइ', 'भंदा', 'सम', 'देखि', 'तिर', 'को', 'का', 'कि', 'ले', 'मा', 'नु', 'ने', 'दै', 'एको', 'एका', 'छ', 'छु', 'छन'].sort((a, b) => b.length - a.length);
const BN_ENDINGS = ['গুলির', 'গুলি', 'গুলো', 'দের', 'ের', 'কে', 'তে', 'র', 'ে'];
// after folding, where й is и
const RU_ENDINGS = 'иями ами ями ого его ому ему ыми ими остью ости ость ии ыи ои ая яя ое ее ые ие ых их ую юю ом ем ам ям ах ях ов ев еи ия ию а я о е ы и у ю ь'.split(' ').sort((a, b) => b.length - a.length);
const EN_ENDINGS = ['ingly', 'edly', 'ing', 'ies', 'ed', 'es', 'ly', 's'];

/** Arabic writes "the", "and", "for" and "his" in one word with the noun. */
const arabicStem = (word: string) => {
  let w = word.replace(/^(?:[وف]?(?:[بك]?ال|لل)|[وف](?=.{4}))/, m => (word.length - m.length >= 3 ? '' : m));
  const end = ['هاي', 'هما', 'كما', 'ها', 'هم', 'كم', 'نا', 'ات', 'ون', 'ين', 'ان', 'ه', 'ك', 'ي', 'ا'].find(e => w.endsWith(e) && w.length - e.length >= 3);
  if (end) w = w.slice(0, -end.length);
  return w;
};

/** Folded word without its ending: मनलाई and मनको both become मन. */
export function stem(word: string): string {
  let w = fold(word);
  if (/[\u0600-\u06ff]/.test(w)) return arabicStem(w);
  const endings = /[\u0900-\u097f]/.test(w) ? NE_ENDINGS : /[\u0980-\u09ff]/.test(w) ? BN_ENDINGS : /[\u0400-\u04ff]/.test(w) ? RU_ENDINGS : EN_ENDINGS;
  const [passes, least] = endings === NE_ENDINGS ? [2, 2] : endings === BN_ENDINGS ? [1, 2] : [1, 3];
  for (let pass = 0; pass < passes; pass++) {
    const end = endings.find(e => w.endsWith(e) && w.length - e.length >= least);
    if (!end) break;
    w = w.slice(0, -end.length);
    if (endings === EN_ENDINGS) { w = w.replace(/([^aeiou])\1$/, '$1'); break; }
  }
  return endings === EN_ENDINGS ? w.replace(/[ey]$/, '') : w.replace(/्$/, '');
}

const HAN = /[\u4e00-\u9fff]/;
/** Chinese has no spaces, so every two neighbouring characters count as a word. */
const pairs = (run: string) => (run.length < 3 ? [run] : [...run].slice(1).map((c, i) => run[i] + c));
export const words = (s: string) =>
  (s.toLowerCase().match(/[\p{L}\p{M}\u200c\u200d]+/gu) ?? []).flatMap(w => (HAN.test(w) ? pairs(w) : [w]));
const HI_STOP = 'मैं मेरा मेरी मेरे मुझे तुम तुम्हारा आप है हैं हूँ हो था थे थी क्या से में पर के की ने को और या भी ही यह वह ये वे इस उस जो कैसे क्यों कहाँ कब कौन करना करता करते होता होती होते लिए बारे एक नहीं';
const TE_STOP = 'నేను నా నాకు నీవు నీ నీకు మరియు ఈ ఆ ఇది అది ఏమి ఎలా ఎందుకు ఒక గురించి ఉంది';
const TA_STOP = 'நான் என் எனக்கு நீ உன் இந்த அந்த இது அது என்ன எப்படி ஏன் ஒரு என்று பற்றி';
const FR_STOP = 'le la les l un une des du de d et ou est sont je tu il elle nous vous ils mon ma mes ton ta tes son sa ses ne pas se s qui que qu quoi comment pourquoi en dans au aux par pour sur avec ce cet cette ces c fait';
const DE_STOP = 'der die das den dem des ein eine einer einen einem und oder ist sind war wird ich du er sie es wir ihr mein meine mich mir dich dir sich nicht zu im in an am auf aus bei mit von vom für über was wer wie wo warum so auch doch nur';
const GU_STOP = 'હું મારું મારા મારી મને તું તમે તારું તારા તે એ આ છે છું છો હતો હતી હોય શું કેમ કેવી કેવું રીતે અને કે પણ ન નહીં ના ની નું નો ને માં થી જે જેમ તેમ એક વિશે માટે કરે કરવું થાય';
const ML_STOP = 'ഞാൻ എന്റെ എനിക്ക് നീ നിന്റെ ഈ ആ ഇത് അത് എന്ത് എങ്ങനെ എന്തുകൊണ്ട് ഒരു എന്ന് കുറിച്ച് ആണ് ഉണ്ട്';
const IT_STOP = 'dell nell sull dall all quell quest il lo la i gli le l un uno una di del dello della dei degli delle d da dal dalla in nel nella nei su sul sulla con per a al alla ai e ed o è sono sei era io tu egli noi voi loro mi ti si ci vi mio mia tuo tua suo sua non che chi cui come perché cosa questo questa quello quella se ne';
const BN_STOP = 'আমি আমার আমাকে তুমি তোমার তোমাকে আপনি সে তার এই ওই এটি তা যে যা যার কি কী কেন কীভাবে কিভাবে এবং ও আর বা কিন্তু না নয় এক একটি জন্য সম্পর্কে হয় হয়ে হবে থেকে';
const ES_STOP = 'el la los las lo un una unos unas de del y e o u es son soy eres era yo tú él ella nosotros vosotros ellos mi mis tu tus su sus me te se nos no ni que qué quien quién cómo por para porque con sin en a al sobre este esta esto ese esa eso';
const PT_STOP = 'o a os as um uma uns umas de do da dos das e ou é são sou eu tu ele ela nós vós eles você meu minha teu tua seu sua me te se não nem que quem qual como por para porque com sem em no na nos nas ao à sobre este esta isto esse essa isso';
const NL_STOP = 'de het een en of is zijn was wordt ik jij je u hij zij ze wij we mijn mij jouw uw hem haar niet geen te in op aan uit bij met van voor over wat wie waar waarom hoe dat die dit deze door om naar er';
const RU_STOP = 'я ты он она оно мы вы они мне меня мой моя тебя тебе твой его её их это этот эта эти тот та что кто как почему где и или а но не ни в во на к ко с со из от до по за о об у для при же бы ли есть быть';
const ZH_STOP = '什么 怎么 怎样 如何 为什 这个 那个 我们 你们 他们 就是 可以 关于 的人';
const SV_STOP = 'jag du han hon den det vi ni de en ett och eller men att som är var vara blir i på av till från med för om över under inte ej icke mig min mitt mina dig din ditt dina sig sin sitt sina vad vem hur varför denna detta dessa så än';
const FI_STOP = 'minä sinä hän se me te he ne on ovat oli olla ei eikä ja tai vai mutta että joka jotka mikä mitä kuka miten miksi missä kun jos niin kuin myös tämä tuo nämä nuo minun sinun hänen minua sinua';
const AR_STOP = 'أنا أنت هو هي نحن هم في من على إلى عن مع ما ماذا لماذا كيف متى أين هذا هذه ذلك تلك التي الذي الذين و أو ثم لا لم لن إن أن كان يكون لي لك له كل قد يا';
const SW_STOP = 'mimi wewe yeye sisi ninyi wao ni na ya wa za la cha vya kwa katika kama au lakini si hii hiyo huyu hao hizi haya hayo ile yule nini nani kwa nini jinsi gani wapi lini yangu yako yake wangu wako wake';
const ID_STOP = 'aku saya engkau kau kamu dia ia kami kita mereka yang dan di ke dari pada kepada dalam ini itu adalah atau tetapi dengan untuk oleh apa siapa mengapa bagaimana kapan mana tidak bukan akan telah sudah juga seperti sebagai ku mu nya';
const UR_STOP = 'میں مجھے میرا میری میرے تم تمہارا تمہیں تو آپ وہ یہ ان اس ہم کا کی کے کو سے نے پر اور یا بھی ہی ہے ہیں ہوں ہو تھا تھے تھی کیا کیوں کیسے کہاں کب کون جو جب تب مگر نہیں نہ ایک لیے بارے کرنا کرتا کرتے ہوتا ہوتی ہوتے رہا رہے رہی گیا گئی';
const TR_STOP = 'ben sen o biz siz onlar bana sana beni seni benim senin onun bu şu ve veya ya da de ile için gibi ama fakat ne nasıl neden niçin kim nerede hangi bir her çok en mi mı mu mü değil var yok olan olarak ki daha';
const HA_STOP = 'ni kai ke shi ita mu ku su na ta ka ya yana tana ina kana suna a da ko amma ba ne ce shi ne wanda wadda waɗanda wannan waɗannan nan can me mene wane yaya don domin daga zuwa cikin kan ga idan sai kuma ma haka duk';
const FA_STOP = 'من تو او ما شما آنان آنها این آن که از به در با بر برای تا را و یا نه هم هر چه چرا چگونه کجا کی چیست کیست است هست بود شد می شود کند ای خود مرا دارد نیست اگر ولی اما پس چون';
const stop = new Set([FA_STOP, HA_STOP, TR_STOP, UR_STOP, ID_STOP, SW_STOP, AR_STOP, SV_STOP, FI_STOP, BN_STOP, ES_STOP, PT_STOP, NL_STOP, RU_STOP, ZH_STOP, GU_STOP, ML_STOP, IT_STOP, NE_STOP, HI_STOP, TA_STOP, TE_STOP, FR_STOP, DE_STOP, EN_STOP].flatMap(s => s.split(' ')).map(fold));

/** How people usually describe the best-known verses, so those come up first. */
const KNOWN: Record<string, string> = {
  '1.47': 'अर्जुन शोक धनुष छोड्नु sorrow drops bow',
  '2.9': 'अर्जुन युद्ध लड्दिन refuses fight',
  '2.13': 'शरीर बाल युवा वृद्ध body childhood youth old age',
  '2.20': 'आत्मा मर्दैन जन्मिन्छ अमर नित्य soul never born destroyed eternal',
  '2.22': 'جامه کهنه جامه‌های کهنه لباس کهنه لباس نو tsofaffin tufafi sababbin tufafi kaya eski giysiler eskimiş giysiler elbise kıyafet yeni giysiler پرانے کپڑے نئے کپڑے لباس بدلنا pakaian usang pakaian lama berganti pakaian baju nguo zilizochakaa nguo kuukuu kubadilisha nguo ثياب بالية خلع الثياب ثياب قديمة تغيير الثياب gamla kläder lägga av byta kläder vanhat vaatteet পুরানো বস্ত্র cambiar ropas viejas trocar roupa velha roupas velhas oude kleren afleggen старая одежда снять одежду 旧衣服 换衣服 पुरानो लुगा फेर्नु कपडा पुराने वस्त्र बदलना పాత బట్టలు alte kleider ablegen பழைய துணிகள் துணி changer vieux vêtements જૂનાં વસ્ત્રો പഴയ വസ്ത്രങ്ങൾ വസ്ത്രം cambiare abiti vecchi vestiti old worn clothes',
  '2.23': 'आत्मा शस्त्र आगो पानी हावा काट्न soul weapon fire water wind destroyed',
  '2.27': 'जन्म मृत्यु निश्चित certain born dies',
  '2.47': 'میوه کار میوهٔ کار نتیجه کار حاصل کار ya yan aiki ladan aiki sakamako eylemin meyvesi işin meyvesi sonuç کام کا پھل کرم کا پھل عمل کا پھل نتیجہ buah perbuatan hasil pekerjaan hak berbuat matunda ya matendo matunda ya kazi haki ya kutenda ثمرة العمل ثمار العمل نتيجة handlingens frukter handling frukt työn hedelmät työ hedelmä কর্মের ফল fruto acción fruto trabalho vruchten werk плоды деятельности плоды действия 行动 结果 frutto azione कर्म फल आशा अधिकार duty action results fruits detachment expecting',
  '2.48': 'समत्व योग समान सफलता असफलता equanimity success failure',
  '2.62': 'विषय चिन्तन आसक्ति काम क्रोध रिस attachment desire anger',
  '2.63': 'रिस क्रोध मोह स्मृति बुद्धि नाश anger delusion memory ruin',
  '2.70': 'رودها دریا رود به دریا می‌ریزد koguna da teku kogi teku ırmaklar deniz nehirler denize دریا اور سمندر دریا سمندر میں sungai dan laut sungai samudra laut mito na bahari mto bahari الأنهار والبحر نهر بحر floderna havet floder hav joet meri নদী সমুদ্র ríos mar rios mar rivieren zee реки море 河流 大海 江河 नदी समुद्र सागर शान्ति इच्छा ஆறுகளும் கடலும் fleuves mer નદીઓ સમુદ્ર നദികളും കടലും fiumi mare rivers ocean sea peace',
  '3.21': 'ठूला मानिस उदाहरण पछ्याउनु leader example follow',
  '3.35': 'स्वधर्म परधर्म own duty another dharma',
  '4.7': 'धर्म नाश अधर्म अवतार जन्म decline righteousness incarnation',
  '4.8': 'साधु रक्षा दुष्ट विनाश युग protect good destroy wicked age',
  '6.5': 'आफ्नो उद्धार आफैँ मित्र शत्रु lift yourself own friend enemy',
  '6.34': 'ذهن بی‌قرار بیقرار بی قرار باد دلم آرام ندارد zuciya marar natsuwa hankali iska huzursuz zihin aklım huzursuz rüzgâr بے چین دل دل بے چین من بے قرار ہوا hati gelisah pikiran gelisah angin moyo hautulii upepo akili haitulii القلب قلق الريح عقلي قلق sinnet rastlöst rastlös vind levoton mieli tuuli मन चञ्चल अशान्त हावा mind restless wind',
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
  'डर भय त्रास भयभीत భయం భయము அச்சம் பயம் crainte peur fruktan rädsla rädd pelko pelkoa pelosta pelkää خوف الخوف خائف يخاف تخف فزع hofu woga kuogopa ogopa usiogope naogopa takut ketakutan gentar خوف ڈر ڈرتا ڈرو خوفی korku korkuyorum korkma korkudan korkusuzluk tsoro tsoron ترس بیم هراس می‌ترسم بی‌باکی مترس furcht angst ભય ડર બીક ഭയം പേടി paura timore ভয় ভীতি miedo temor medo angst vrees bang страх боится 恐惧 害怕 畏惧 fear afraid fearful',
  'रिस रीस क्रोध क्रोधी गुस्सा కోపం కోపము క్రోధం క్రోధము சினம் கோபம் குரோதம் colère vrede ilska vred viha vihaa vihasta suuttumus غضب الغضب غاضب غيظ hasira ghadhabu marah kemarahan amarah murka غصہ غصے غضب ناراض öfke öfkeli öfkeden kızgın kızgınlık fushi fushin haushi خشم خشمگین عصبانی عصبانیت zorn wut anger ક્રોધ ગુસ્સો ക്രോധം കോപം ദേഷ്യം ira collera rabbia ক্রোধ রাগ ira cólera enojo rabia raiva woede boosheid toorn гнев гневом злость 愤怒 生气 发怒 angry wrath',
  'मृत्यु मरण मर्नु मर्छ मरे मर्ने देहान्त मौत मरना मरता చావు మరణం మరణము మృత్యువు மரணம் சாவு mort mourir meurt tod död döden dör dö kuolema kuoleman kuolemaa kuolee موت الموت يموت مات الأموات kifo kufa mauti amekufa hufa mati kematian meninggal maut موت مرنا مرتا مرتی مر مردہ ölüm ölmek ölür ölümden ölen ölüler mutuwa mutu mutuwar matattu مرگ مردن می‌میرد مرده مردگان بمیرم sterben stirbt death મૃત્યુ મરણ મોત മരണം മൃത്യു ചാവ് morte morire muore মৃত্যু মরণ muerte morir muere morte morrer dood sterven sterft смерть умереть умирает 死亡 死去 去世 die dying dead',
  'आत्मा जीवात्मा ఆత్మ ஆத்மா ஆன்மா âme själ själen anden sielu sielun henki hengen itse itsen روح الروح نفس النفس الذات ذات nafsi roho jiwa roh atma diri روح آتما ذات ruh ruhu ruhun öz can rai ruhu raina روح جان خویشتن seele geist આત્મા જીવાત્મા ആത്മാവ് ആത്മാവ anima spirito আত্মা জীবাত্মা alma âtman espíritu espírito ser ziel geest душа атма дух 灵魂 自我 soul self atman',
  'काम कर्म कर्तव्य कार्य కర్మ పని கர்மம் தொழில் செய்கை செயல் acte actes action tat handling handlingar gärning gärningar plikt verk työ työn työtä teko teot tekoja toiminta toiminnan velvollisuus عمل العمل أعمال الأعمال واجب الواجب يعمل tendo matendo kazi wajibu kutenda perbuatan pekerjaan kewajiban tugas kerja berbuat کام عمل اعمال کرم فرض eylem eylemi eylemler iş çalışmak görev aiki ayyuka aikin wajibi کار کردار کارها وظیفه عمل taten werk pflicht કર્મ કાર્ય કર્તવ્ય കർമ്മം കർമ്മ തൊഴിൽ കടമ azione azioni opera dovere কর্ম কাজ কর্তব্য acción acciones obra deber ação trabalho dever handeling handelen werk plicht действие деятельность долг работа 行动 工作 职责 action work duty deed',
  'फल नतिजा परिणाम नतीजा ఫలం ఫలము ఫలితం பயன் பலன் fruit fruits résultat erfolg lohn frukt frukter lön hedelmä hedelmän hedelmät hedelmiä hedelmistä tulos ثمرة ثمار الثمرة نتيجة نتائج tunda matunda matokeo faida buah buahnya hasil akibat پھل نتیجہ نتیجے اجر meyve meyvesi meyvesini sonuç lada ladan sakamako میوه نتیجه پاداش ثمره frucht ફળ પરિણામ ഫലം ഫലങ്ങൾ കർമ്മഫലം കർമ്മഫല frutto frutti risultato ফল কর্মফল ফলাফল fruto frutos resultado recompensa ventajas resultados vrucht vruchten resultaat плод плоды плодов результат 结果 果实 result results fruit fruits outcome',
  'दुःख दुख शोक पीडा कष्ट దుఃఖం దుఃఖము శోకం துன்பம் துயரம் துயர் douleur chagrin souffrance leid schmerz sorg smärta lidande kval suru surun surra tuska tuskan kärsimys kärsimyksen حزن الحزن ألم الألم يحزن معاناة huzuni maumivu uchungu taabu mateso duka sedih kesedihan bersedih penderitaan sakit غم دکھ اداس رنج درد keder acı üzüntü üzgün kederlenme baƙin wahala damuwa اندوه غم رنج غمگین درد kummer trauer દુઃખ શોક પીડા ദുഃഖം ദുഃഖ ശോകം സങ്കടം dolore dolori sofferenza tristezza দুঃখ শোক কষ্ট বিষাদ dolor tristeza pena dor sofrimento pesar verdriet leed pijn lijden печаль горе скорбь боль страдание 悲伤 痛苦 忧伤 悲痛 sorrow grief suffering pain sad',
  'चिन्ता फिक्री शोक చింత oro bekymmer huoli murhe murehdi هم قلق هموم wasiwasi mahangaiko cemas kecemasan khawatir فکر پریشانی پریشان kaygı endişe kaygıları damuwa fargaba نگرانی نگران دغدغه sorge ચિંતા ફિકર ചിന്ത ആധി preoccupazione ansia চিন্তা উদ্বেগ preocupación inquietud preocupação ansiedade zorg zorgen тревога беспокойство 忧虑 焦虑 担心 worry anxiety grieve',
  'सुख खुसी आनन्द हर्ष प्रसन्न खुशी సుఖం సుఖము ఆనందం இன்பம் மகிழ்ச்சி bonheur joie plaisir glück glädje lycka fröjd sällhet ilo iloa ilon onni autuus autuuden سعادة السعادة فرح الفرح سعيد لذة furaha raha kufurahi bahagia kebahagiaan senang gembira sukacita خوشی سکھ خوش لذت sevinç mutluluk mutlu zevk farin daɗi murna شادی خوشی شاد خوشبختی لذت freude lust સુખ આનંદ હર્ષ സുഖം സുഖ ആനന്ദം സന്തോഷം felicità gioia piacere সুখ আনন্দ felicidad gozo alegría dicha felicidade alegria prazer geluk vreugde blijdschap счастье радость блаженство 快乐 幸福 喜乐 极乐 happiness joy bliss happy',
  'इच्छा चाहना कामना तृष्णा वासना కోరిక కోరికలు కామం ஆசை விருப்பம் விருப்பங்கள் désir désirs begär lust lystnad åtrå längtan himo himon himoa himosta himot halu toive رغبة الرغبة رغبات شهوة الشهوة شوق tamaa hamu shauku keinginan nafsu hasrat خواہش خواہشیں خواہشوں ہوس چاہت arzu arzular arzuları istek tutku awa marmari آرزو هوس خواهش آرزوها میل begierde wunsch verlangen ઇચ્છા કામના તૃષ્ણા વાસના ആഗ്രഹം കാമം ആശ desiderio desideri desiderî passioni brama কামনা বাসনা ইচ্ছা আকাঙ্ক্ষা deseo deseos desejo desejos verlangen begeerte begeerten verlangens желание желания желаний вожделение 欲望 欲求 贪欲 desire desires longing craving lust',
  'लोभ लालच లోభం లోభము பேராசை அவா avidité convoitise cupidité girighet snikenhet ahneus ahneuden جشع الجشع طمع الطمع uroho uchu serakah keserakahan rakus tamak لالچ لالچی حرص açgözlülük açgözlü hırs kwaɗayi haɗama آز طمع حرص آزمند habsucht gier લોભ લાલચ ലോഭം അത്യാഗ്രഹം cupidigia avidità লোভ codicia avaricia avidez cobiça ganância hebzucht жадность алчность 贪婪 greed greedy covetousness',
  'मोह माया भ्रम आसक्ति મોહ માયા ભ્રમ આસક્તિ മോഹം മായ സംഗം illusione attaccamento মোহ মায়া আসক্তি ilusión apego ilusão gehechtheid begoocheling иллюзия привязанность 迷惑 执着 幻觉 delusion attachment illusion attached',
  'ध्यान समाधि एकाग्र ధ్యానం ధ్యానము தியானம் méditation contemplation ધ્યાન સમાધિ ധ്യാനം സമാധി meditazione contemplazione ধ্যান সমাধি meditación meditação meditatie медитация медитации 冥想 禅定 meditation meditation mietiskely mietiskelyn تأمل التأمل kutafakari tafakari meditasi semadi merenung دھیان مراقبہ یکسو meditasyon yoğunlaşma zurfin tunani مراقبه تمرکز مدیتیشن andacht meditate concentration',
  'भक्ति भक्त प्रेम माया భక్తి ప్రేమ பக்தி அன்பு dévotion amour liebe verehrung hängivenhet kärlek dyrkan antaumus hartaus hartauden rakkaus rakkaudella محبة المحبة حب إخلاص عبادة upendo ibada mapenzi bakti cinta berbakti بھگتی محبت عبادت پیار bağlılık sevgi aşk ibadet ibada ƙauna bauta سرسپردگی مهر عشق پرستش hingabe ભક્તિ ભક્ત પ્રેમ ഭക്തി ഭക്തൻ സ്നേഹം devozione devoto amore ভক্তি ভক্ত প্রেম devoción devoto amor devoção toewijding toegewijde liefde преданность преданный любовь 虔信 奉爱 信奉 devotion devotee love',
  'ज्ञान विद्या बुद्धि विवेक జ్ఞానం జ్ఞానము ஞானம் அறிவு connaissance savoir sagesse wissen kunskap vishet visdom vetande viisaus viisauden viisautta tieto tiedon معرفة المعرفة حكمة الحكمة علم ujuzi hekima maarifa akili pengetahuan kebijaksanaan bijak bijaksana علم دانائی عقل حکمت bilgi bilgelik bilge akıl ilimi hikima sani دانش خرد شناخت دانایی weisheit erkenntnis જ્ઞાન વિદ્યા બુદ્ધિ ജ്ഞാനം ജ്ഞാന അറിവ് ബുദ്ധി conoscenza sapienza saggezza জ্ঞান বিদ্যা বুদ্ধি conocimiento sabiduría conhecimento sabedoria kennis wijsheid знание мудрость 知识 智慧 knowledge wisdom wise intellect',
  'शान्ति शान्त शांति शांत శాంతి அமைதி சாந்தி paix calme ruhe frid ro stillhet rauha rauhan rauhaan tyyneys سلام السلام سكينة هدوء amani utulivu damai kedamaian tenang tenteram سکون امن شانتی پرسکون huzur barış dinginlik salama kwanciyar zaman lafiya آرامش صلح آسودگی frieden શાંતિ શાન્તિ ശാന്തി സമാധാനം pace calma quiete শান্তি প্রশান্তি paz calma vrede rust мир покой спокойствие 平静 安宁 和平 peace calm tranquil',
  'अशान्त चञ्चल अस्थिर बेचैन చంచలం చంచలమైనది சலனம் சலனமுடையது அலைகிறது agité mobile inquiet rastlös rastlöst rastlöshet orolig levoton rauhaton häälyväinen قلق مضطرب hautulii haitulii hangaika gelisah kegelisahan چین قرار huzursuz tedirgin natsuwa بی‌قرار بیقرار ناآرام آشفته unruhig schwankt ungestüm ચંચળ અશાંત અસ્થિર ചഞ്ചലം അസ്വസ്ഥം irrequieta irrequieto mobile agitata inquieto চঞ্চল অস্থির অশান্ত inquieta inquieto instável rusteloos onrust rusteloosheid беспокоен беспокойный 不安 躁动 restless unsteady turbulent',
  'मन चित्त మనస్సు మనసు மனம் மனது મન ચિત્ત മനസ്സ് മനം ചിത്തം mente cuore animo মন চিত্ত mente ánimo gemoed denken gedachten ум ума разум 心意 内心 esprit sinn sinne sinnet hågen håg tanken mieli mielen mieltä ajatus قلب القلب عقل العقل فكر الفكر moyo mioyo akili fikra hati pikiran batin دل ذہن من zihin zihni zihnini akıl yürek zuciya hankali zuciyata ذهن دل فکر mind',
  'साथी मित्र सखा दोस्त మిత్రుడు స్నేహితుడు நண்பன் ami amis freund vän vänner ystävä ystävän ystäviä صديق أصدقاء الصديق rafiki marafiki sahabat teman kawan دوست دوستوں دوستی dost arkadaş dosta dostluk aboki abokai abota دوست دوستان دوستی freunde મિત્ર સખા દોસ્ત മിത്രം സുഹൃത്ത് കൂട്ടുകാരൻ amico amici বন্ধু সখা মিত্র amigo amigos vriend vrienden друг друзья 朋友 friend friends',
  'भगवान ईश्वर परमात्मा प्रभु परमेश्वर దేవుడు భగవంతుడు கடவுள் பகவான் dieu gud guden herren jumala jumalan herra الرب رب الله إله الإله mungu bwana tuhan dewa خدا مالک بھگوان tanrı efendi allah ubangiji allah خدا خداوند سرور gott ભગવાન ઈશ્વર પરમાત્મા પ્રભુ ദൈവം ഈശ്വരൻ ഭഗവാൻ dio signore ভগবান ঈশ্বর পরমেশ্বর প্রভু dios señor deus senhor god heer бог господь 至上 神明 god lord supreme',
  'खाना भोजन आहार अन्न खाना ఆహారం ఆహారము உணவு nourriture manger speise mat föda äta ravinto ravinnosta ruoka syö طعام الطعام أكل يأكل chakula kula vyakula makanan makan کھانا کھانے خوراک اناج کھاؤ yiyecek yemek yiyecekler abinci خوراک غذا خوردن nahrung essen ખોરાક આહાર ભોજન અન્ન ഭക്ഷണം ആഹാരം അന്നം cibo mangiare খাদ্য আহার খাবার অন্ন alimento comida comer alimentos voedsel eten пища еда есть 食物 饮食 food eat eating',
  'दान चन्दा દાન ദാനം dono elemosina দান limosna dádiva caridad caridade doação liefdadigheid gift благотворительность дар 布施 gåva gåvor allmosa allmosor lahja almu almuja antaminen عطاء العطاء عطية صدقة صدقات zawadi sadaka utoaji ukarimu sedekah pemberian derma خیرات دان سخاوت bağış cömertlik sadaka kyauta sadaka bayarwa بخشش بخشندگی صدقه charity gift giving',
  'श्रद्धा विश्वास आस्था శ్రద్ధ నమ్మకం நம்பிக்கை foi glaube શ્રદ્ધા વિશ્વાસ ശ്രദ്ധ വിശ്വാസം fede fiducia শ্রদ্ধা বিশ্বাস fe fé confianza geloof vertrouwen вера 信仰 إيمان الإيمان imani iman kepercayaan ایمان یقین عقیدہ inanç iman inançla bangaskiya imani ایمان faith trust',
  'शंका सन्देह संशय शक సందేహం సంశయం ஐயம் சந்தேகம் doute zweifel શંકા સંશય સંદેહ സംശയം dubbio dubbî dubbi সংশয় সন্দেহ duda dudas dúvida dúvidas twijfel сомнение сомнения 怀疑 疑惑 شك الشك شكوك shaka mashaka ragu keraguan شک شکوک شبہ kuşku şüphe kuşkular shakka shakku شک دودلی تردید doubt doubts doubting',
  'अवतार जन्मन्छु जन्मिन्छु incarnation manifest',
  'लुगा कपडा वस्त्र कपड़े कपड़ा బట్టలు వస్త్రాలు వస్త్రములను துணி துணிகள் துணிகளை vêtement vêtements kleider kleid વસ્ત્ર વસ્ત્રો કપડાં വസ്ത്രം വസ്ത്രങ്ങൾ വസ്ത്രങ്ങള് abito abiti vestiti vesti বস্ত্র কাপড় জামা ropa ropas vestido roupa roupas kleren kleding одежда одежду 衣服 ثياب ثيابه ملابس nguo mavazi pakaian baju کپڑے کپڑا لباس giysi giysiler giysilerini elbise tufafi riga kaya جامه جامه‌های لباس clothes garments garment',
  'स्वर्ग స్వర్గం స్వర్గము சுவர்க்கம் வானுலகு ciel સ્વર્ગ സ്വർഗ്ഗം സ്വർഗ്ഗ cielo paradiso স্বর্গ cielo paraíso céu hemel рай небо 天堂 天国 himmel سماء السماء جنة mbingu mbinguni peponi surga جنت آسمان gök cennet göğe sama aljanna آسمان بهشت heaven', 'नरक नर्क నరకం నరక நரகம் நரகத்தின் enfer hölle નરક നരകം നരക inferno নরক infierno inferno hel ад 地狱 höllentor جحيم الجحيم jehanamu neraka جہنم دوزخ cehennem cehenneme jahannama دوزخ جهنم hell',
  'युद्ध लडाइँ लड्नु लड़ाई लड़ना యుద్ధం యుద్ధము போர் combat guerre kampf krieg યુદ્ધ લડાઈ લડવું യുദ്ധം യുദ്ധ പോര് പോരിൽ guerra battaglia combattere combatti যুদ্ধ লড়াই guerra batalla pelea batalha luta oorlog strijd vechten война битва сражаться 战争 战斗 作战 حرب الحرب قتال قاتل معركة المعركة vita kupigana pigana perang bertempur pertempuran peperangan جنگ لڑائی لڑو لڑنا savaş savaşmak savaşta yaƙi yaƙin جنگ نبرد بجنگ پیکار war battle fight',
  'मुक्ति मोक्ष మోక్షం మోక్షము ముక్తి விடுதலை மோக்ஷம் délivrance libération erlösung befreiung મોક્ષ મુક્તિ മോക്ഷം മുക്തി liberazione salvezza মোক্ষ মুক্তি liberación libertação liberação salvação bevrijding verlossing освобождение спасение 解脱 تحرر التحرر حرية خلاص uhuru ukombozi pembebasan kebebasan bebas نجات آزادی مکتی موکش kurtuluş özgürlük kurtulmak yanci kuɓuta رهایی آزادی رستگاری liberation freedom salvation moksha',
  'घमण्ड अहंकार अभिमान घमंड అహంకారం అహంకారము அகங்காரம் செருக்கு orgueil stolz hochmut અહંકાર અભિમાન ઘમંડ അഹങ്കാരം അഹംകാരം ഗർവ്വം orgoglio superbia egoismo অহংকার অহং গর্ব orgullo soberbia orgulho trots hoogmoed гордость гордыня эго 骄傲 傲慢 私我 ego كبرياء الكبرياء غرور الغرور تكبر kiburi majivuno umimi kesombongan sombong keakuan غرور گھمنڈ انا تکبر kibir gurur benlik girman alfahari غرور خودبینی تکبر pride egoism arrogance',
  'शत्रु वैरी दुश्मन శత్రువు శత్రువులు பகைவன் ennemi ennemis feind feinde શત્રુ વેરી દુશ્મન ശത്രു ശത്രുക്കൾ nemico nemici শত্রু enemigo enemigos inimigo inimigos vijand vijanden враг враги 敌人 عدو العدو أعداء adui maadui musuh musuhmu دشمن دشمنوں düşman düşmanlar düşmanı maƙiyi maƙiya دشمن دشمنان enemy enemies foe',
  'समान बराबर सम equal same alike',
  'अल्छी आलस्य प्रमाद आलसी సోమరితనం trägheit faulheit આળસ પ્રમાદ അലസത മടി pigrizia indolenza ozio আলস্য অলস pereza indolencia preguiça luiheid лень 懒惰 كسل الكسل uvivu mvivu malas kemalasan سستی کاہلی سست tembellik tembel kasala lalaci تنبلی کاهلی laziness lazy sloth indolence',
  'नदी नदियाँ नदियों नदीहरू నదులు నది ஆறு ஆறுகள் ஆறுகளும் நதி நதிகள் fleuve fleuves rivière flüsse fluss ströme strom નદી નદીઓ നദി നദികൾ നദികളും ആറ് fiume fiumi নদী নদীর নদীগুলি río ríos rio rios rivier rivieren река реки 河水 江河 河流 نهر النهر أنهار الأنهار mto mito sungai دریا دریاؤں ندی ırmak ırmaklar nehir kogi koguna رود رودها رودخانه river rivers', 'समुद्र सागर సముద్రం సముద్రము సముద్రంలో கடல் கடலும் கடலில் கடலை mer océan meer ozean સમુદ્ર દરિયો સાગર കടൽ കടലും സമുദ്രം mare oceano সমুদ্র সাগর océano mar oceano zee oceaan море океан 大海 海洋 بحر البحر محيط bahari baharini samudra laut lautan سمندر deniz okyanus denize teku دریا ocean sea',
  'पाप अधर्म పాపం పాపము பாவம் péché sünde sünden પાપ പાപം പാപ peccato peccati colpa পাপ pecado pecados culpa zonde zonden грех грехи 罪恶 إثم الإثم ذنب خطيئة dhambi uovu dosa berdosa گناہ گناہوں پاپ günah günahlar günahlardan zunubi zunubai گناه گناهان sin evil', 'धर्म dharma righteousness',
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

const latinDigits = (s: string) => s.replace(/[०-९০-৯૦-૯൦-൯٠-٩۰-۹]/g, d => String((d.charCodeAt(0) & 15) - (/[٠-٩۰-۹]/.test(d) ? 0 : 6)));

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
  return text.split(/([\p{L}\p{M}\u200c\u200d]+)/u).filter(Boolean).flatMap(part => {
    if (HAN.test(part)) {
      const hits = [...part].map((c, i) => all.has(c + part[i + 1]) || all.has(part[i - 1] + c));
      return [...part].reduce<{ text: string; hit: boolean }[]>((runs, c, i) => {
        if (i && hits[i] === hits[i - 1]) runs[runs.length - 1].text += c;
        else runs.push({ text: c, hit: hits[i] });
        return runs;
      }, []);
    }
    const s = /\p{L}/u.test(part) ? stem(part.toLowerCase()) : '';
    return { text: part, hit: s.length > 1 && (all.has(s) || wanted.some(w => w.length >= 3 && s.startsWith(w))) };
  });
}
