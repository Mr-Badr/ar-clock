/** /learn/german/days-of-the-week — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */

export const page = {
  section: 'learn',
  layout: 'app',
  path: '/learn/german/days-of-the-week',
  language: 'german',
  topic: 'days-of-the-week',
  title: 'أيام الأسبوع بالألماني مع النطق بالعربي واختبار سريع',
  description:
    'أيام الأسبوع بالألماني من Montag إلى Sonntag مع النطق بالحروف العربية وزر استماع وحيلة لحفظ كل يوم، وكيف تقول "يوم الاثنين" و"كل اثنين"، ثم اختبر نفسك.',
  kicker: 'تعلّم الألمانية · المفردات الأساسية',
  h1: 'أيام الأسبوع بالألماني',
  lead: 'الأسبوع في ألمانيا يبدأ بالاثنين، وكل الأيام مذكّرة (der) وتُكتب بحرف كبير.',
  stats: [
    { icon: 'calendar', label: '7 أيام' },
    { icon: 'chat', label: 'نطق بالعربي' },
    { icon: 'exam', label: 'اختباران' },
  ],
  updated: '2026-12-22',
  readingMinutes: 3,
  crumbs: [{ name: 'تعلّم اللغات', path: '/learn' }],
  sections: [
    {
      id: 'days',
      title: 'أيام الأسبوع بالألماني بالترتيب',
      tocLabel: 'الأيام السبعة',
      intro: 'من الاثنين إلى الأحد. اقلب البطاقة لترى حيلة تحفظ بها اليوم.',
      blocks: [
        {
          type: 'deck',
          lang: 'de',
          speak: true,
          label: '8 بطاقات',
          items: [
            { word: 'Montag', meaning: 'الاثنين', say: 'مُونْتاك', chip: 'der · Mo', note: 'Mon من Mond، أي القمر: "يوم القمر".' },
            { word: 'Dienstag', meaning: 'الثلاثاء', say: 'دِينْسْتاك', chip: 'der · Di', note: 'حيلة: Dienst تعني دوام، والثلاثاء أول دوام كامل في الأسبوع.' },
            { word: 'Mittwoch', meaning: 'الأربعاء', say: 'مِتْڤُوخ', chip: 'der · Mi', note: 'Mitte + Woche = منتصف الأسبوع.' },
            { word: 'Donnerstag', meaning: 'الخميس', say: 'دُونَرْسْتاك', chip: 'der · Do', note: 'Donner = الرعد: "يوم الرعد".' },
            { word: 'Freitag', meaning: 'الجمعة', say: 'فْرايْتاك', chip: 'der · Fr', note: 'حيلة: frei تعني حُرّ، والجمعة آخر يوم عمل قبل العطلة.' },
            { word: 'Samstag', meaning: 'السبت', say: 'زامْسْتاك', chip: 'der · Sa', note: 'Sams من الأصل نفسه لكلمة "سبت".' },
            { word: 'Sonnabend', meaning: 'السبت (في الشمال)', say: 'زُونْ-آبِنْت', chip: 'der · Sa', note: 'حرفياً "مساء الأحد"، وتسمعها في شمال ألمانيا ووسطها.' },
            { word: 'Sonntag', meaning: 'الأحد', say: 'زُونْتاك', chip: 'der · So', note: 'Sonne = الشمس: "يوم الشمس".' },
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'النطق المكتوب تقريب. الـ g في آخر الكلمة قريبة من الكاف (Tag = تاك)، والـ w تُنطق ڤ، والـ ch بعد o خاء، والـ ei = "آي". والـ r في آخر المقطع تكاد تختفي.',
          'حيلتا Dienstag وFreitag للحفظ فقط وليستا أصل الكلمتين.',
        ],
      },
    },
    {
      id: 'three-languages',
      title: 'تعرف الإنجليزية؟ بعض الأيام محفوظة عندك',
      tocLabel: 'مقارنة باللغات',
      intro: 'ثلاثة أيام تكاد تطابق الإنجليزية، ويومان مختلفان تماماً.',
      blocks: [
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'check', text: 'هذه تكاد تطابق الإنجليزية.', example: { term: 'Sonntag · Montag · Freitag', meaning: 'Sunday · Monday · Friday' } },
            { icon: 'warning', text: 'وهذان مختلفان، فاحفظهما وحدهما.', example: { term: 'Dienstag · Mittwoch', meaning: 'الثلاثاء · الأربعاء' } },
          ],
        },
      ],
      more: {
        title: 'الأيام في ثلاث لغات',
        blocks: [
          {
            type: 'table',
            caption: 'أيام الأسبوع في ثلاث لغات',
            columns: [
              { key: 'ar', label: 'اليوم' },
              { key: 'de', label: 'الألمانية' },
              { key: 'en', label: 'الإنجليزية' },
              { key: 'fr', label: 'الفرنسية' },
            ],
            rows: [
              { ar: 'الاثنين', de: 'Montag', en: 'Monday', fr: 'lundi' },
              { ar: 'الثلاثاء', de: 'Dienstag', en: 'Tuesday', fr: 'mardi' },
              { ar: 'الأربعاء', de: 'Mittwoch', en: 'Wednesday', fr: 'mercredi' },
              { ar: 'الخميس', de: 'Donnerstag', en: 'Thursday', fr: 'jeudi' },
              { ar: 'الجمعة', de: 'Freitag', en: 'Friday', fr: 'vendredi' },
              { ar: 'السبت', de: 'Samstag', en: 'Saturday', fr: 'samedi' },
              { ar: 'الأحد', de: 'Sonntag', en: 'Sunday', fr: 'dimanche' },
            ],
          },
        ],
      },
    },
    {
      id: 'quick-check',
      title: 'اختبار سريع: هل تذكر 4 أيام؟',
      tocLabel: 'اختبار سريع',
      intro: 'أجب دون أن تصعد إلى البطاقات.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'ما معنى Donnerstag بالعربية؟', options: ['الثلاثاء', 'الخميس', 'السبت', 'الأحد'], answer: 1, explain: 'Donner = الرعد. الخميس "يوم الرعد".' },
            { question: 'كيف تقول "الجمعة" بالألمانية؟', options: ['Freitag', 'Feiertag', 'Sonntag', 'Samstag'], answer: 0, explain: 'Feiertag تعني "عطلة رسمية"، وليست يوماً من أيام الأسبوع.' },
            { question: 'أي يوم معناه "منتصف الأسبوع"؟', options: ['Montag', 'Mittwoch', 'Dienstag', 'Sonntag'], answer: 1 },
            { question: 'Sonnabend كلمة أخرى لأي يوم؟', options: ['الأحد', 'السبت', 'الجمعة', 'الاثنين'], answer: 1, explain: 'تُستخدم في شمال ألمانيا ووسطها بدل Samstag، ومعناها السبت.' },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'ثلاث قواعد تحميك من أشهر الأخطاء',
      tocLabel: 'القواعد',
      intro: 'حرف كبير، وam لليوم المحدد، وs للتكرار.',
      blocks: [
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'document', text: 'الأيام أسماء، فتبدأ بحرف كبير.', example: { term: 'der Montag', meaning: 'الاثنين' } },
            { icon: 'calendar', text: 'لليوم المحدد استخدم am.', example: { term: 'am Montag', meaning: 'يوم الاثنين' } },
            { icon: 'clock', text: 'للتكرار أضف s واكتبها بحرف صغير.', example: { term: 'montags', meaning: 'كل اثنين' } },
            { icon: 'warning', text: 'لا تضع in قبل اسم اليوم.', example: { term: 'in Freitag', meaning: 'خطأ شائع', tone: 'dont' } },
          ],
        },
      ],
      more: {
        text: [
          'كل الأسماء في الألمانية تبدأ بحرف كبير، والأيام أسماء مذكّرة. اكتب Montag بحرف كبير، لا montag.',
          '"Ich arbeite am Montag" أي "أعمل يوم الاثنين". و"في عطلة نهاية الأسبوع" = am Wochenende.',
          'صيغة التكرار ظرف، فتُكتب بحرف صغير في وسط الجملة: "Ich gehe montags zum Deutschkurs" أي "أذهب كل اثنين إلى دورة الألمانية".',
        ],
      },
    },
    {
      id: 'week-and-dates',
      title: 'كيف يكتب الألمان التاريخ ويختصرون الأيام؟',
      tocLabel: 'التاريخ والاختصارات',
      intro: 'يوم ثم شهر ثم سنة، والأيام تُختصر بحرفين.',
      blocks: [
        {
          type: 'rules',
          lang: 'de',
          items: [
            { icon: 'date', text: 'بالأرقام: يوم ثم شهر ثم سنة، بينها نقاط.', example: { term: '21.12.2026', meaning: '21 ديسمبر 2026' } },
            { icon: 'calendar', text: 'مع اسم اليوم: فاصلة بعده ونقطة بعد الرقم.', example: { term: 'Montag, 21. Dezember 2026', meaning: 'الاثنين 21 ديسمبر 2026' } },
            { icon: 'office', text: 'على اللافتات والتقاويم: حرفان لكل يوم.', example: { term: 'Mo Di Mi Do Fr Sa So', meaning: 'من الاثنين إلى الأحد' } },
            { icon: 'info', text: 'KW هو رقم الأسبوع في السنة.', example: { term: 'Lieferung in KW 3', meaning: 'التسليم في الأسبوع الثالث' } },
          ],
        },
      ],
      more: {
        title: 'اقرأ لافتة محل ألماني',
        text: [
          '"Mo–Fr 9–18 Uhr, Sa 9–14 Uhr" تعني: من الاثنين إلى الجمعة من 9 صباحاً إلى 6 مساءً، والسبت من 9 صباحاً حتى الثانية ظهراً. الأحد غير مذكور لأن معظم المحلات مغلقة فيه.',
          'الاثنين أول أيام الأسبوع في ألمانيا، كما في المعيار الدولي ISO 8601 لترتيب الأيام.',
        ],
      },
    },
    {
      id: 'sentences',
      title: 'جمل جاهزة تستخدمها من اليوم',
      tocLabel: 'جمل جاهزة',
      intro: 'الجملة الكاملة تُحفظ أسرع. استمع وكرّر مرتين.',
      blocks: [
        {
          type: 'deck',
          lang: 'de',
          speak: true,
          label: '6 جمل',
          items: [
            { word: 'Welcher Tag ist heute?', meaning: 'ما اليوم؟', say: 'ڤِلْشَر تاك إسْت هُويْتِه؟' },
            { word: 'Heute ist Mittwoch.', meaning: 'اليوم الأربعاء.', say: 'هُويْتِه إسْت مِتْڤُوخ' },
            { word: 'Ich habe am Dienstag einen Termin.', meaning: 'عندي موعد يوم الثلاثاء.', say: 'إيش هابِه أم دِينْسْتاك آيْنِن تِرْمِين' },
            { word: 'Wir sehen uns am Wochenende.', meaning: 'نلتقي في عطلة نهاية الأسبوع.', say: 'ڤِير زِيئِن أُونْس أم ڤُوخِن-إنْدِه' },
            { word: 'Sonntags ist der Supermarkt geschlossen.', meaning: 'السوبرماركت مغلق كل أحد.', say: 'زُونْتاكْس إسْت دِير زوبَرْمارْكْت غِشْلُوسِن' },
            { word: 'gestern · heute · morgen', meaning: 'أمس · اليوم · غداً', say: 'غِسْتَرْن · هُويْتِه · مُورْغِن', note: 'morgen بحرف صغير = غداً، وder Morgen بحرف كبير = الصباح.' },
          ],
        },
      ],
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 4 أسئلة عن القواعد',
      tocLabel: 'الاختبار الأخير',
      intro: 'أجب عنها كلها صحيحاً وستعرف الأيام أفضل من كثير من المبتدئين.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'أي جملة صحيحة لقول "أعمل يوم الاثنين"؟', options: ['Ich arbeite in Montag.', 'Ich arbeite am Montag.', 'Ich arbeite montag.', 'Ich arbeite an Montags.'], answer: 1 },
            { question: 'ما أداة التعريف لأيام الأسبوع؟', options: ['die', 'das', 'der', 'den'], answer: 2, explain: 'كل الأيام مذكّرة، فتقول der Montag وder Sonntag بالأداة نفسها.' },
            { question: 'ماذا يعني الاختصار Mi على لافتة محل؟', options: ['الاثنين', 'الأربعاء', 'الخميس', 'الثلاثاء'], answer: 1 },
            { question: 'كيف تكتب "كل أحد" في وسط الجملة؟', options: ['Sonntags', 'am Sonntag', 'sonntags', 'die Sonntag'], answer: 2, explain: 'صيغة التكرار ظرف، وتُكتب بحرف صغير.' },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'ما أيام الأسبوع بالألماني بالترتيب؟',
      answer:
        'Montag (الاثنين)، Dienstag (الثلاثاء)، Mittwoch (الأربعاء)، Donnerstag (الخميس)، Freitag (الجمعة)، Samstag (السبت)، Sonntag (الأحد). الترتيب يبدأ بالاثنين لأنه أول أيام الأسبوع في ألمانيا.',
    },
    {
      question: 'ما الفرق بين Samstag وSonnabend؟',
      answer:
        'لا فرق في المعنى، كلاهما "السبت". Samstag أشيع في غرب ألمانيا وجنوبها وفي النمسا وسويسرا، وSonnabend تُسمع أكثر في شمال ألمانيا ووسطها، ومنها برلين وهامبورغ. استخدم Samstag وسيفهمك الجميع.',
    },
    {
      question: 'هل تُكتب أيام الأسبوع بحرف كبير في الألمانية؟',
      answer:
        'نعم، لأنها أسماء: Montag، Freitag. الاستثناء صيغة التكرار مثل montags (كل اثنين) وfreitags (كل جمعة)، فهي ظروف وتُكتب بحرف صغير إلا في أول الجملة.',
    },
    {
      question: 'كيف أقول "يوم السبت" و"عطلة نهاية الأسبوع" بالألماني؟',
      answer:
        '"يوم السبت" = am Samstag، و"عطلة نهاية الأسبوع" = das Wochenende، و"في عطلة نهاية الأسبوع" = am Wochenende. لاحظ أن Wochenende محايد (das) بعكس الأيام المذكّرة.',
    },
    {
      question: 'لماذا اسم الأربعاء Mittwoch مختلف عن بقية الأيام؟',
      answer: 'لأن معناه الحرفي "منتصف الأسبوع" (Mitte + Woche)، ولذلك لا ينتهي بـ tag مثل غيره.',
    },
    {
      question: 'كيف أكتب التاريخ مع اسم اليوم بالألماني؟',
      answer: 'اكتب اليوم ثم فاصلة ثم التاريخ: "Montag, 21. Dezember 2026"، أو بالأرقام "Mo., 21.12.2026". الترتيب دائماً يوم ثم شهر ثم سنة.',
    },
  ],
  sources: [
    { label: 'قاموس دودن: Samstag', url: 'https://www.duden.de/rechtschreibung/Samstag', checked: '2026-12-21' },
    { label: 'قاموس دودن: sonnabends (إقليمية، شمال ووسط ألمانيا)', url: 'https://www.duden.de/rechtschreibung/sonnabends', checked: '2026-12-21' },
    { label: 'قاموس دودن: montags', url: 'https://www.duden.de/rechtschreibung/montags', checked: '2026-12-21' },
    { label: 'DIN 5008: كتابة التاريخ ومختصرات الأيام', url: 'https://de.wikipedia.org/wiki/DIN_5008', checked: '2026-12-21' },
    { label: 'ISO 8601: الاثنين أول أيام الأسبوع', url: 'https://www.iso.org/iso-8601-date-and-time-format.html', checked: '2026-12-21' },
  ],
  related: [
    { href: '/learn/german/numbers', title: 'الأرقام بالألماني', description: 'من 0 إلى مليون، مع محوّل يكتب لك أي رقم بالحروف.' },
    { href: '/learn/french/days-of-the-week', title: 'أيام الأسبوع بالفرنسي', description: 'lundi إلى dimanche مع النطق العربي.' },
    { href: '/date/calendar', title: 'التقويم', description: 'تقويم السنة كاملاً شهراً بشهر.' },
    { href: '/date', title: 'تاريخ اليوم', description: 'تاريخ اليوم ميلادياً وهجرياً.' },
    { href: '/time-now', title: 'الوقت الآن', description: 'كم الساعة الآن في ألمانيا وأي مدينة في العالم.' },
  ],
};
