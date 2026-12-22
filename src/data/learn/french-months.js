/** /learn/french/months — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */

export const page = {
  section: 'learn',
  layout: 'app',
  path: '/learn/french/months',
  language: 'french',
  topic: 'months',
  title: 'الشهور بالفرنسية مع النطق بالعربي: أشهر السنة بالترتيب',
  description:
    'أشهر السنة بالفرنسي من janvier إلى décembre مع النطق بالعربي والاختصارات الصحيحة، وكيف تقول "في يناير" وتكتب "le 1er janvier"، مع اختبار قصير من 9 أسئلة.',
  kicker: 'تعلّم الفرنسية · المفردات الأساسية',
  h1: 'الشهور بالفرنسية',
  lead: 'اثنا عشر شهراً تشبه أسماء تعرفها، وكلها مذكّرة وتُكتب بحرف صغير.',
  stats: [
    { icon: 'calendar', label: '12 شهراً + 4 فصول' },
    { icon: 'chat', label: 'نطق بالعربي' },
    { icon: 'exam', label: 'اختباران' },
  ],
  updated: '2026-12-22',
  readingMinutes: 3,
  crumbs: [{ name: 'تعلّم اللغات', path: '/learn' }],
  sections: [
    {
      id: 'months',
      title: 'الشهور بالفرنسية بالترتيب',
      tocLabel: 'الشهور',
      intro: 'رقم الشهر فوق كل بطاقة، واسمه في المشرق تحته. اقلب البطاقة للاختصار.',
      blocks: [
        {
          type: 'deck',
          lang: 'fr',
          speak: true,
          label: '12 شهراً',
          items: [
            { badge: '1', word: 'janvier', meaning: 'يناير · كانون الثاني', say: 'ژانْڤْيِيه', chip: 'janv.', note: 'في تونس والجزائر: جانفي.' },
            { badge: '2', word: 'février', meaning: 'فبراير · شباط', say: 'فِيڤْغِيِيه', chip: 'févr.', note: 'في تونس والجزائر: فيفري.' },
            { badge: '3', word: 'mars', meaning: 'مارس · آذار', say: 'ماغْس', note: 'الـ s الأخيرة تُنطق هنا، ولا يُختصر.' },
            { badge: '4', word: 'avril', meaning: 'أبريل · نيسان', say: 'أَڤْغِيل', chip: 'avr.', note: 'في تونس والجزائر: أفريل.' },
            { badge: '5', word: 'mai', meaning: 'مايو · أيار', say: 'مِيه', note: 'في المغرب العربي يقولون "ماي". ولا يُختصر.' },
            { badge: '6', word: 'juin', meaning: 'يونيو · حزيران', say: 'ژْوَانْ', note: 'في تونس والجزائر: جوان. ولا يُختصر.' },
            { badge: '7', word: 'juillet', meaning: 'يوليو · تموز', say: 'ژْوِيِيه', chip: 'juill.', note: 'أطول من juin وينتهي بصوت "ييه".' },
            { badge: '8', word: 'août', meaning: 'أغسطس · آب', say: 'أُوت / أُو', note: 'النطقان صحيحان، و"أوت" هو الأشيع اليوم.' },
            { badge: '9', word: 'septembre', meaning: 'سبتمبر · أيلول', say: 'سِيبْتانْبْغ', chip: 'sept.', note: 'sept = سبعة: كان الشهر السابع عند الرومان.' },
            { badge: '10', word: 'octobre', meaning: 'أكتوبر · تشرين الأول', say: 'أُوكْتُوبْغ', chip: 'oct.', note: 'oct = ثمانية، مثل أذرع الأخطبوط.' },
            { badge: '11', word: 'novembre', meaning: 'نوفمبر · تشرين الثاني', say: 'نُوڤانْبْغ', chip: 'nov.', note: 'nov من الرقم تسعة: كان الشهر التاسع عند الرومان.' },
            { badge: '12', word: 'décembre', meaning: 'ديسمبر · كانون الأول', say: 'دِيسانْبْغ', chip: 'déc.', note: 'déc من الرقم عشرة: كان الشهر العاشر عند الرومان.' },
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'الـ r الفرنسية أقرب إلى الغين، والـ j مثل الجيم الشامية (ژ)، والـ v مثل ڤ. وفي em وen وan تخرج النون من الأنف ولا تُنطق كاملة. الكتابة العربية تقريب يساعدك على البداية، ثم صحّحه بالاستماع.',
          'إن كنت من تونس أو الجزائر فنصف العمل منجز: جانفي، فيفري، أفريل، جوان، جويلية، أوت كلها مأخوذة من الفرنسية مباشرة.',
          'novembre من الرقم تسعة (neuf بالفرنسية) وdécembre من الرقم عشرة (dix بالفرنسية)، لأنهما كانا الشهرين التاسع والعاشر في التقويم الروماني القديم.',
        ],
      },
    },
    {
      id: 'quick-check',
      title: 'اختبار سريع: هل تذكر 4 شهور؟',
      tocLabel: 'اختبار سريع',
      intro: 'أجب دون أن تصعد إلى البطاقات.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'ما معنى juillet بالعربية؟', options: ['يونيو', 'يوليو', 'أغسطس', 'أبريل'], answer: 1, explain: 'juin أقصر (يونيو)، وjuillet أطول (يوليو).' },
            { question: 'كيف تقول "أكتوبر" بالفرنسية؟', options: ['octobre', 'août', 'novembre', 'avril'], answer: 0 },
            { question: 'ما معنى août بالعربية؟', options: ['أغسطس', 'أكتوبر', 'أبريل', 'مايو'], answer: 0 },
            { question: 'septembre كان في التقويم الروماني الشهرَ رقم:', options: ['9', '7', '10', '1'], answer: 1, explain: 'sept = سبعة. ولهذا سبتمبر يحمل اسم الرقم 7.' },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'كيف تستخدم الشهور في الجملة؟',
      tocLabel: 'القواعد',
      intro: 'حرف صغير، وen قبل الشهر، واختصار يتوقف قبل حرف العلّة.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'calendar', text: '"في شهر كذا": ضع en قبل الشهر.', example: { term: 'en janvier', meaning: 'في يناير' } },
            { icon: 'document', text: 'حرف صغير دائماً، إلا في أول الجملة.', example: { term: 'le 3 avril', meaning: 'الثالث من أبريل' } },
            { icon: 'clock', text: 'أوائل الشهر وأواخره ومنتصفه.', example: { term: 'début mars · fin juin · mi-août', meaning: 'أوائل مارس · أواخر يونيو · منتصف أغسطس' } },
            { icon: 'warning', text: 'لا تقل dans قبل الشهر.', example: { term: 'dans juillet', meaning: 'خطأ شائع', tone: 'dont' } },
          ],
        },
      ],
      more: {
        text: [
          'الأكاديمية الفرنسية تعدّ الشهور أسماء عامة، فتكتب "en décembre" و"le 3 avril" بحرف صغير.',
          '"Je commence en septembre" أي أبدأ في سبتمبر، أو "au mois de septembre" بالمعنى نفسه.',
          'الاختصار يتوقف قبل حرف علّة: janvier تصير janv. لا jan.، وfévrier تصير févr. وأربعة شهور قصيرة لا تُختصر أبداً، هي mars وmai وjuin وaoût، أي مارس ومايو ويونيو وأغسطس.',
        ],
      },
    },
    {
      id: 'dates',
      title: 'كيف تكتب التاريخ بالفرنسية؟',
      tocLabel: 'كتابة التاريخ',
      intro: 'الأداة le ثم اليوم ثم الشهر ثم السنة، وكلها بحروف صغيرة.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'star', text: 'أول الشهر وحده عدد ترتيبي.', example: { term: 'le 1er janvier', meaning: 'الأول من يناير' } },
            { icon: 'date', text: 'بقية الأيام رقم عادي.', example: { term: 'le 14 juillet', meaning: 'الرابع عشر من يوليو' } },
            { icon: 'calendar', text: 'مع اسم اليوم بلا فواصل.', example: { term: 'le lundi 21 décembre 2026', meaning: 'الاثنين 21 ديسمبر 2026' } },
            { icon: 'question', text: 'لتسأل عن التاريخ.', example: { term: 'On est le combien ?', meaning: 'كم التاريخ اليوم؟' } },
          ],
        },
      ],
      more: {
        text: [
          '1er اختصار premier (الأول)، فلا تكتب le 1 janvier بالرقم وحده. وبقية الأيام بلا "ème"، فلا تكتب le 14ème juillet.',
          'بالأرقام في فرنسا: 21/12/2026، أي يوم/شهر/سنة. وفي كندا الفرنكوفونية يُفضَّل 2026-12-21. وبصيغة أكثر رسمية تسأل: "Quelle est la date aujourd’hui ?".',
          'السنة تُقرأ رقماً عادياً: 2026 = deux mille vingt-six. وفي السنوات القديمة قد تسمع "dix-neuf cent quatre-vingt-dix" لعام 1990 بدل "mille neuf cent quatre-vingt-dix"، وكلتاهما صحيحة.',
        ],
      },
    },
    {
      id: 'seasons',
      title: 'وما الفصول بالفرنسية؟',
      tocLabel: 'الفصول',
      intro: 'كلها مذكّرة أيضاً. اقلب البطاقة لترى "في الربيع" و"في الصيف".',
      blocks: [
        {
          type: 'deck',
          lang: 'fr',
          speak: true,
          label: '4 فصول',
          items: [
            { word: 'le printemps', meaning: 'الربيع', say: 'لُو بْغَانْتانْ', example: 'au printemps', exampleMeaning: 'في الربيع (الوحيد مع au)' },
            { word: "l'été", meaning: 'الصيف', say: 'لِيتِيه', example: 'en été', exampleMeaning: 'في الصيف' },
            { word: "l'automne", meaning: 'الخريف', say: 'لُوتُونْ', example: 'en automne', exampleMeaning: 'في الخريف (الـ m لا تُنطق)' },
            { word: "l'hiver", meaning: 'الشتاء', say: 'لِيڤِيغ', example: 'en hiver', exampleMeaning: 'في الشتاء' },
          ],
        },
      ],
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 5 أسئلة عن القواعد',
      tocLabel: 'الاختبار الأخير',
      intro: 'أجب عنها كلها صحيحاً وقد أتقنت الدرس.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'أي شهر لا يُختصر في الفرنسية؟', options: ['janvier', 'septembre', 'mai', 'décembre'], answer: 2 },
            { question: 'كيف تقول "في مارس"؟', options: ['dans mars', 'à mars', 'en mars', 'le Mars'], answer: 2 },
            { question: 'كيف تكتب "الأول من يناير" بالفرنسية؟', options: ['le 1 janvier', 'le 1er janvier', 'le premier Janvier', 'le 1ème janvier'], answer: 1 },
            { question: 'ما الاختصار الصحيح لكلمة février في الكتابة؟', options: ['fév.', 'févr.', 'feb.', 'fé.'], answer: 1, explain: 'الاختصار يتوقف قبل حرف علّة، لذلك تكتب févr. بأربعة أحرف ونقطة.' },
            { question: 'هل تُكتب الشهور الفرنسية بحرف كبير؟', options: ['نعم دائماً', 'لا، إلا في أول الجملة', 'فقط مع السنة', 'فقط في الرسائل الرسمية'], answer: 1 },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'ما أشهر السنة بالفرنسي بالترتيب؟',
      answer:
        'janvier (يناير)، février (فبراير)، mars (مارس)، avril (أبريل)، mai (مايو)، juin (يونيو)، juillet (يوليو)، août (أغسطس)، septembre (سبتمبر)، octobre (أكتوبر)، novembre (نوفمبر)، décembre (ديسمبر).',
    },
    {
      question: 'هل تُكتب الشهور بالفرنسية بحرف كبير؟',
      answer:
        'لا. الأكاديمية الفرنسية تعدّها أسماء عامة، فتكتب "en mai" و"le 5 juin". الحرف الكبير فقط في أول الجملة أو في أسماء الأحداث مثل "la révolution de Juillet".',
    },
    {
      question: 'كيف أنطق août بالفرنسية؟',
      answer: 'النطقان المقبولان هما "أوت" و"أو". "أوت" هو الأشيع في فرنسا اليوم، ولا يُنطق الحرف a في الحالتين.',
    },
    {
      question: 'كيف أقول "في شهر يناير" بالفرنسي؟',
      answer: 'تقول en janvier أو au mois de janvier. والصيغتان صحيحتان، والأولى أقصر وأشيع في الكلام.',
    },
    {
      question: 'لماذا يُكتب 1er في التاريخ الفرنسي؟',
      answer:
        'لأن اليوم الأول وحده يُقرأ عدداً ترتيبياً: premier (الأول). فتكتب le 1er mai وتقرؤه "le premier mai". وبقية الأيام أرقام عادية: le 2 mai تُقرأ "le deux mai".',
    },
    {
      question: 'ما الفرق بين septembre وseptième؟',
      answer:
        'septembre اسم الشهر التاسع، وseptième تعني "السابع". الشهر يحمل جذر الرقم سبعة لأنه كان الشهر السابع في التقويم الروماني القديم، وكذلك octobre وnovembre وdécembre التي تحمل جذور الأرقام 8 و9 و10.',
    },
  ],
  sources: [
    { label: 'الأكاديمية الفرنسية: أسماء الشهور والأيام بحرف صغير', url: 'https://www.dictionnaire-academie.fr/article/DNP0163', checked: '2026-12-21' },
    { label: 'مكتب اللغة الفرنسية في كيبيك: اختصار أسماء الشهور', url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/23619/les-abreviations-et-les-symboles/les-abreviations/listes-dabreviations/abreviation-des-noms-de-mois', checked: '2026-12-21' },
    { label: 'مكتب اللغة الفرنسية في كيبيك: كتابة التواريخ (le 1er)', url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/21640/la-typographie/nombres/ecriture-des-dates', checked: '2026-12-21' },
    { label: 'المركز الوطني للموارد النصية (CNRTL): août', url: 'https://www.cnrtl.fr/definition/ao%C3%BBt', checked: '2026-12-21' },
  ],
  related: [
    { href: '/learn/french/days-of-the-week', title: 'أيام الأسبوع بالفرنسي', description: 'lundi إلى dimanche ومتى تضع le قبل اليوم.' },
    { href: '/learn/german/days-of-the-week', title: 'أيام الأسبوع بالألماني', description: 'Montag إلى Sonntag مع النطق العربي.' },
    { href: '/date/calendar', title: 'التقويم', description: 'تقويم السنة كاملاً شهراً بشهر.' },
    { href: '/date/hijri-months', title: 'الأشهر الهجرية', description: 'أسماء الشهور الهجرية وترتيبها والشهر الحالي.' },
    { href: '/date', title: 'تاريخ اليوم', description: 'تاريخ اليوم ميلادياً وهجرياً.' },
  ],
};
