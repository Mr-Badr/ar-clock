/** /learn/german/numbers — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */
import { germanNumberToWords, germanYearToWords } from '@/lib/learn/number-words';

// A built number: numeral badge, the German word, its Arabic reading, and the pieces on the back.
const built = (n, meaning, say, pieces, piecesMeaning) => ({
  badge: n.toLocaleString('en-US'),
  word: germanNumberToWords(n),
  meaning,
  say,
  example: pieces,
  exampleMeaning: piecesMeaning,
});

export const page = {
  section: 'learn',
  layout: 'app',
  path: '/learn/german/numbers',
  language: 'german',
  topic: 'numbers',
  title: 'الأرقام بالألماني مع النطق بالعربي: من 0 إلى مليون',
  description:
    'تعلّم الأرقام باللغة الألمانية من 0 إلى 20 ثم العشرات والمئات والآلاف مع النطق بالعربي، ولماذا تُقال 21 "واحد وعشرون"، مع محوّل يكتب أي رقم بالحروف.',
  kicker: 'تعلّم الألمانية · المفردات الأساسية',
  h1: 'الأرقام بالألماني',
  lead: 'من 0 إلى مليون مع النطق بالعربي. والخبر الجيد: 21 تُقال "واحد وعشرون" كما في العربية.',
  stats: [
    { icon: 'book', label: '21 رقماً أساسياً' },
    { icon: 'chat', label: 'نطق بالعربي' },
    { icon: 'exam', label: 'اختباران' },
  ],
  updated: '2026-12-22',
  readingMinutes: 4,
  crumbs: [{ name: 'تعلّم اللغات', path: '/learn' }],
  sections: [
    {
      id: 'zero-to-twenty',
      title: 'الأرقام بالألماني من 0 إلى 20',
      tocLabel: 'من 0 إلى 20',
      intro: 'احفظ هذه الكلمات أولاً، فكل رقم بعدها مبني منها.',
      blocks: [
        {
          type: 'deck',
          lang: 'de',
          speak: true,
          items: [
            { badge: '0', word: 'null', meaning: 'صفر', say: 'نُول' },
            { badge: '1', word: 'eins', meaning: 'واحد', say: 'آيْنْس', example: 'einundzwanzig', exampleMeaning: 'داخل الرقم الأكبر تصير ein' },
            { badge: '2', word: 'zwei', meaning: 'اثنان', say: 'تْسْڤاي', note: 'على الهاتف يقولون zwo كي لا تختلط بكلمة drei عند السماع.' },
            { badge: '3', word: 'drei', meaning: 'ثلاثة', say: 'دْراي' },
            { badge: '4', word: 'vier', meaning: 'أربعة', say: 'فِير', note: 'الـ v هنا تُنطق فاء.' },
            { badge: '5', word: 'fünf', meaning: 'خمسة', say: 'فُونْف', note: 'ü: قل "ي" وشفتاك مضمومتان.' },
            { badge: '6', word: 'sechs', meaning: 'ستة', say: 'زِكْس' },
            { badge: '7', word: 'sieben', meaning: 'سبعة', say: 'زِيبِن' },
            { badge: '8', word: 'acht', meaning: 'ثمانية', say: 'آخْت' },
            { badge: '9', word: 'neun', meaning: 'تسعة', say: 'نُويْن' },
            { badge: '10', word: 'zehn', meaning: 'عشرة', say: 'تْسِين' },
            { badge: '11', word: 'elf', meaning: 'أحد عشر', say: 'إِلْف' },
            { badge: '12', word: 'zwölf', meaning: 'اثنا عشر', say: 'تْسْڤُولْف' },
            { badge: '13', word: 'dreizehn', meaning: 'ثلاثة عشر', say: 'دْرايْتْسِين', example: 'drei + zehn', exampleMeaning: 'ثلاثة + عشرة' },
            { badge: '14', word: 'vierzehn', meaning: 'أربعة عشر', say: 'فِيرْتْسِين' },
            { badge: '15', word: 'fünfzehn', meaning: 'خمسة عشر', say: 'فُونْفْتْسِين' },
            { badge: '16', word: 'sechzehn', meaning: 'ستة عشر', say: 'زِشْتْسِين', chip: 'sechs → sech', note: 'تسقط s من sechs عند التركيب.' },
            { badge: '17', word: 'siebzehn', meaning: 'سبعة عشر', say: 'زِيبْتْسِين', chip: 'sieben → sieb', note: 'تسقط en من sieben عند التركيب.' },
            { badge: '18', word: 'achtzehn', meaning: 'ثمانية عشر', say: 'آخْتْسِين' },
            { badge: '19', word: 'neunzehn', meaning: 'تسعة عشر', say: 'نُويْنْتْسِين' },
            { badge: '20', word: 'zwanzig', meaning: 'عشرون', say: 'تْسْڤانْتْسِيش' },
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'الـ z الألمانية تُنطق "تس" دائماً، والـ w تُنطق ڤ، والـ s قبل حرف علّة تُنطق زاياً، والـ ei = "آي" والـ eu = "وي".',
          'النهاية ig في zwanzig تُنطق في الألمانية الفصحى بصوت ناعم بين الشين والياء (كتبناه "ش")، وفي جنوب ألمانيا والنمسا تسمعها "إك".',
          'من 0 إلى 12 تحفظ كل كلمة كما هي. ومن 13 إلى 19 تضع zehn بعد الرقم، مثل dreizehn للعدد 13.',
        ],
      },
    },
    {
      id: 'tens',
      title: 'العشرات: من 20 إلى 100',
      intro: 'العشرة = الرقم + zig، وأربع منها فقط لها شكل خاص.',
      blocks: [
        {
          type: 'deck',
          lang: 'de',
          speak: true,
          items: [
            { badge: '20', word: 'zwanzig', meaning: 'عشرون', say: 'تْسْڤانْتْسِيش', note: 'ليست zweizig، فاحفظها وحدها.' },
            { badge: '30', word: 'dreißig', meaning: 'ثلاثون', say: 'دْرايْسِيش', note: 'الوحيدة التي تنتهي بحرف ß بدل z.' },
            { badge: '40', word: 'vierzig', meaning: 'أربعون', say: 'فِيرْتْسِيش' },
            { badge: '50', word: 'fünfzig', meaning: 'خمسون', say: 'فُونْفْتْسِيش' },
            { badge: '60', word: 'sechzig', meaning: 'ستون', say: 'زِشْتْسِيش', chip: 'sechs → sech', note: 'تسقط s كما في 16.' },
            { badge: '70', word: 'siebzig', meaning: 'سبعون', say: 'زِيبْتْسِيش', chip: 'sieben → sieb', note: 'تسقط en كما في 17.' },
            { badge: '80', word: 'achtzig', meaning: 'ثمانون', say: 'آخْتْسِيش' },
            { badge: '90', word: 'neunzig', meaning: 'تسعون', say: 'نُويْنْتْسِيش' },
            { badge: '100', word: 'hundert', meaning: 'مئة', say: 'هُونْدِرْت', note: 'أو einhundert، والاثنتان صحيحتان.' },
          ],
        },
      ],
      more: {
        text: 'في سويسرا لا يُستخدم حرف ß، فتُكتب dreissig. المعنى والنطق واحد.',
      },
    },
    {
      id: 'reversed-order',
      title: 'لماذا يقول الألمان "واحد وعشرون"؟',
      tocLabel: 'ترتيب الآحاد',
      intro: 'لأن ترتيبهم هو ترتيبك العربي: الآحاد ثم "و" ثم العشرات.',
      blocks: [
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'idea', text: 'الآحاد أولاً، ثم und، ثم العشرات، كلمة واحدة.', example: { term: 'siebenundvierzig', meaning: 'سبعة وأربعون' } },
            { icon: 'check', text: 'قبل und تُحذف s من eins.', example: { term: 'einundzwanzig', meaning: 'واحد وعشرون' } },
            { icon: 'warning', text: 'لا تستخدم الترتيب الإنجليزي.', example: { term: 'zwanzig eins', meaning: 'خطأ', tone: 'dont' } },
            { icon: 'phone', text: 'أول رقم تسمعه هو الآحاد، فاكتبه يميناً.', example: { term: 'vierundsiebzig', meaning: '74 وليس 47' } },
          ],
        },
      ],
      more: {
        title: 'خطوة بخطوة',
        blocks: [
          {
            type: 'steps',
            items: [
              { title: 'ابدأ بالآحاد', body: 'للرقم 47 خذ الآحاد أولاً، أي sieben للرقم 7.' },
              { title: 'أضف und (و)', body: 'تصير siebenund، أي "سبعة و".' },
              { title: 'اختم بالعشرات', body: 'siebenundvierzig = سبعة وأربعون، والكل كلمة واحدة بلا مسافات.' },
            ],
          },
          {
            type: 'paragraphs',
            items: [
              'لأن الألماني ينطق الآحاد أولاً، قد تكتب 74 وأنت تسمع "vierundsiebzig" فتسجّل 47 بالخطأ. إن لم تلتقط الرقم فاطلب التكرار: "Noch einmal, bitte".',
            ],
          },
        ],
      },
    },
    {
      id: 'quick-check',
      title: 'اختبار سريع: هل تلتقط الرقم؟',
      tocLabel: 'اختبار سريع',
      intro: 'قل الرقم بصوت عالٍ قبل أن تختار.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'ما الرقم الذي تعنيه vierundfünfzig بالأرقام؟', options: ['45', '54', '405', '540'], answer: 1, explain: 'الآحاد أولاً: vier (4) ثم und ثم fünfzig (50)، والمجموع 54.' },
            { question: 'كيف تكتب 21؟', options: ['einsundzwanzig', 'zwanzigeins', 'einundzwanzig', 'zweiundeins'], answer: 2 },
            { question: 'ما معنى zwölf بالعربية؟', options: ['2', '12', '20', '11'], answer: 1 },
            { question: 'كيف تكتب 16 بالألمانية؟', options: ['sechszehn', 'sechzehn', 'sechzig', 'sechsundzehn'], answer: 1, explain: 'تسقط s من sechs فتصير sechzehn، أي 16.' },
          ],
        },
      ],
    },
    {
      id: 'hundreds-thousands',
      title: 'المئات والآلاف: ابنِ أي رقم كبير',
      tocLabel: 'المئات والآلاف',
      intro: 'الرقم الكبير قطع ملتصقة: الآلاف ثم المئات ثم الباقي. اقلب البطاقة لترى القطع.',
      blocks: [
        {
          type: 'deck',
          label: '6 أمثلة',
          lang: 'de',
          speak: true,
          items: [
            built(101, 'مئة وواحد', 'هُونْدِرْت-آيْنْس', 'hundert + eins', 'مئة + واحد'),
            built(250, 'مئتان وخمسون', 'تْسْڤاي-هُونْدِرْت-فُونْفْتْسِيش', 'zwei + hundert + fünfzig', 'اثنان + مئة + خمسون'),
            built(999, 'تسعمئة وتسعة وتسعون', 'نُويْن-هُونْدِرْت-نُويْن-أُونْت-نُويْنْتْسِيش', 'neun + hundert + neunundneunzig', 'تسعة + مئة + تسعة وتسعون'),
            built(1001, 'ألف وواحد', 'تاوزِنْت-آيْنْس', 'tausend + eins', 'ألف + واحد'),
            built(3450, 'ثلاثة آلاف وأربعمئة وخمسون', 'دْراي-تاوزِنْت-فِير-هُونْدِرْت-فُونْفْتْسِيش', 'drei + tausend + vier + hundert + fünfzig', 'ثلاثة + ألف + أربعة + مئة + خمسون'),
            built(21000, 'واحد وعشرون ألفاً', 'آيْن-أُونْت-تْسْڤانْتْسِيش-تاوزِنْت', 'einundzwanzig + tausend', 'واحد وعشرون + ألف'),
          ],
        },
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'money', text: 'المليون كلمة منفصلة وبحرف كبير.', example: { term: 'eine Million', meaning: 'مليون واحد' } },
            { icon: 'info', text: 'النقطة تفصل الآلاف، والفاصلة للكسور.', example: { term: '1.000.000 · 3,5', meaning: 'مليون · ثلاثة ونصف' } },
            { icon: 'euro', text: 'في السعر تقول اليورو ثم السنتات.', example: { term: 'zwölf Euro neunundneunzig', meaning: '12,99 €' } },
          ],
        },
      ],
      more: {
        text: [
          'اقرأ الرقم الألماني الطويل كما تقرأ الأرقام بالعربية: قسّمه عند tausend ثم عند hundert، وكل قطعة تعرفها من قبل.',
          'كل رقم أقل من مليون يُكتب كلمة واحدة، مثل zweitausendsechsundzwanzig للعدد 2026. ومن المليون تنفصل الكلمات: zwei Millionen لمليونين.',
          'الألمان يفصلون الآلاف بنقطة والكسور بفاصلة، عكس الإنجليزية. والسعر 12,99 € يُقرأ zwölf Euro neunundneunzig، أي 12 يورو و99 سنتاً.',
        ],
      },
    },
    {
      id: 'converter',
      title: 'اكتب أي رقم بالحروف الألمانية',
      tocLabel: 'المحوّل',
      intro: 'أدخل رقماً من 0 إلى 999999 وشاهد كتابته فوراً.',
      blocks: [{ type: 'island', name: 'numberToWords' }],
    },
    {
      id: 'years',
      title: 'كيف تقرأ السنوات بالألمانية؟',
      tocLabel: 'السنوات',
      intro: 'قبل 2000 تُقرأ بالمئات، ومن 2000 رقماً عادياً.',
      blocks: [
        {
          type: 'deck',
          label: '3 سنوات',
          lang: 'de',
          speak: true,
          items: [
            { badge: '1989', word: germanYearToWords(1989), meaning: 'تسعة عشر مئة وتسعة وثمانون', say: 'نُويْنْتْسِين-هُونْدِرْت-نُويْن-أُونْت-آخْتْسِيش', note: 'قبل 2000 تُقرأ السنة بالمئات.' },
            { badge: '2000', word: germanYearToWords(2000), meaning: 'ألفان', say: 'تْسْڤاي-تاوزِنْت', note: 'من هنا تُقرأ السنة رقماً عادياً.' },
            { badge: '2026', word: germanYearToWords(2026), meaning: 'ألفان وستة وعشرون', say: 'تْسْڤاي-تاوزِنْت-زِكْس-أُونْت-تْسْڤانْتْسِيش' },
          ],
        },
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'calendar', text: 'لا تضع in قبل السنة كما في الإنجليزية.', example: { term: 'im Jahr 2026', meaning: 'في عام 2026' } },
          ],
        },
      ],
      more: {
        text: 'قل السنة وحدها أو "im Jahr" قبلها: "Ich bin 2019 nach Deutschland gekommen" أي "جئت إلى ألمانيا عام 2019".',
      },
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 4 أسئلة أصعب',
      tocLabel: 'الاختبار الأخير',
      intro: 'العشرات والسنوات والكسور. أجب عنها كلها وقد أتقنت الدرس.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'كيف تكتب 30 بالألمانية؟', options: ['dreizig', 'dreißig', 'dreizehn', 'dreisig'], answer: 1 },
            { question: 'ما معنى siebzig بالعربية؟', options: ['17', '70', '700', '7'], answer: 1 },
            { question: 'كيف تُقرأ السنة 1995 بالألمانية؟', options: ['tausendneunhundertfünfundneunzig', 'neunzehnhundertfünfundneunzig', 'neunzehnfünfundneunzig', 'eintausendneunzehnfünfundneunzig'], answer: 1 },
            { question: 'كيف يُكتب 3,5 (ثلاثة ونصف) في ألمانيا؟', options: ['3.5', '3,5', '3/5', '3 5'], answer: 1, explain: 'الفاصلة للكسور، والنقطة لفصل الآلاف.' },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'ما الأرقام بالألماني من 1 إلى 10؟',
      answer: 'هي بالترتيب: eins (1)، zwei (2)، drei (3)، vier (4)، fünf (5)، sechs (6)، sieben (7)، acht (8)، neun (9)، zehn (10). أما الصفر فهو null.',
    },
    {
      question: 'لماذا تُكتب الأرقام الألمانية كلمة واحدة طويلة؟',
      answer:
        'لأن الإملاء الألماني يكتب كل رقم أقل من مليون كلمة واحدة متصلة، مثل dreihundertfünfundsechzig (365). من المليون فصاعداً تنفصل الكلمات، مثل zwei Millionen dreihunderttausend للعدد 2,300,000.',
    },
    {
      question: 'هل أقول hundert أم einhundert؟',
      answer:
        'الاثنتان صحيحتان. hundert هي الأشيع في الكلام، وeinhundert تُستخدم عندما تريد الوضوح، كما في الشيكات والعقود. والأمر نفسه مع tausend وeintausend للألف.',
    },
    {
      question: 'ما الفرق بين eins وein؟',
      answer:
        'eins للعدّ وفي آخر الرقم، وein داخل الرقم. تقول hunderteins (101)، لكن einundzwanzig وeintausend. وقبل الاسم تتصرف كأداة، مثل ein Kind (طفل) وeine Frau (امرأة).',
    },
    {
      question: 'لماذا يقول الألمان zwo بدل zwei؟',
      answer:
        'لتجنب الخلط مع drei على الهاتف وفي المكبرات، خاصة عند إملاء أرقام الهاتف. الكلمة مفهومة في كل ألمانيا، لكن اكتب zwei دائماً.',
    },
    {
      question: 'كيف أقرأ الأسعار بالألماني؟',
      answer:
        'اقرأ اليورو ثم السنتات بلا كلمة "و": 4,50 € = vier Euro fünfzig. وفي السوبرماركت قد تسمع الرقمين فقط: "vier fünfzig".',
    },
  ],
  sources: [
    { label: 'قاموس دودن: zwölf', url: 'https://www.duden.de/rechtschreibung/zwoelf', checked: '2026-12-21' },
    { label: 'قاموس دودن: dreißig', url: 'https://www.duden.de/rechtschreibung/dreiszig', checked: '2026-12-21' },
    { label: 'قاموس دودن: قواعد الإملاء (الأعداد والأرقام)', url: 'https://www.duden.de/sprachwissen/rechtschreibregeln', checked: '2026-12-21' },
    { label: 'دويتشه فيله: دروس ألمانية مجانية بالعربية', url: 'https://learngerman.dw.com/ar', checked: '2026-12-21' },
  ],
  related: [
    { href: '/learn/german/days-of-the-week', title: 'أيام الأسبوع بالألماني', description: 'Montag إلى Sonntag مع النطق العربي واختبار.' },
    { href: '/learn/french/months', title: 'الشهور بالفرنسية', description: 'janvier إلى décembre وكيف تكتب التاريخ.' },
    { href: '/time-now', title: 'الوقت الآن', description: 'كم الساعة الآن في ألمانيا وأي مدينة في العالم.' },
    { href: '/date', title: 'تاريخ اليوم', description: 'تاريخ اليوم ميلادياً وهجرياً.' },
  ],
};
