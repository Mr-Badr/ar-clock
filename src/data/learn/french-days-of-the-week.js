/** /learn/french/days-of-the-week — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */

export const page = {
  section: 'learn',
  layout: 'app',
  path: '/learn/french/days-of-the-week',
  language: 'french',
  topic: 'days-of-the-week',
  title: 'أيام الأسبوع بالفرنسي مع النطق بالعربي (بطاقات واختبار)',
  description:
    'الأيام بالفرنسية من lundi إلى dimanche مع النطق بالحروف العربية والاختصارات، ومتى تقول le lundi ومتى تقول lundi وحدها، ثم اختبر حفظك في 8 أسئلة قصيرة.',
  kicker: 'تعلّم الفرنسية · المفردات الأساسية',
  h1: 'أيام الأسبوع بالفرنسي',
  lead: 'الأسبوع في فرنسا يبدأ بالاثنين، وكل الأيام مذكّرة وتُكتب بحرف صغير.',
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
      title: 'أيام الأسبوع بالفرنسي بالترتيب',
      tocLabel: 'الأيام السبعة',
      intro: 'من الاثنين إلى الأحد. اقلب البطاقة لترى حيلة تحفظ بها اليوم.',
      blocks: [
        {
          type: 'deck',
          lang: 'fr',
          speak: true,
          label: '7 أيام',
          items: [
            { word: 'lundi', meaning: 'الاثنين', say: 'لَنْدي', chip: 'le · lun.', note: 'lun من la Lune، أي القمر: "يوم القمر".' },
            { word: 'mardi', meaning: 'الثلاثاء', say: 'ماغْدي', chip: 'le · mar.', note: 'mar من Mars، أي المرّيخ.' },
            { word: 'mercredi', meaning: 'الأربعاء', say: 'مِيغْكْغُدي', chip: 'le · mer.', note: 'merc من Mercure، أي عطارد. لا تخلطه بيوم الثلاثاء.' },
            { word: 'jeudi', meaning: 'الخميس', say: 'ژُودي', chip: 'le · jeu.', note: 'من Jupiter، أي المشتري. والـ j تُنطق ژ.' },
            { word: 'vendredi', meaning: 'الجمعة', say: 'ڤانْدْغُدي', chip: 'le · ven.', note: 'ven من Vénus، أي الزهرة.' },
            { word: 'samedi', meaning: 'السبت', say: 'سامْدي', chip: 'le · sam.', note: 'sam من الأصل نفسه لكلمة "سبت".' },
            { word: 'dimanche', meaning: 'الأحد', say: 'ديمانْش', chip: 'le · dim.', note: 'الوحيد الذي يبدأ بـ di بدل أن ينتهي بها.' },
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'النطق المكتوب تقريب. الـ r الفرنسية تخرج من الحلق وأقرب حرف لها الغين (mardi ≈ ماغدي). والنون في an وen وin تخرج من الأنف ولا تُنطق كاملة، والحرف الساكن الأخير غالباً لا يُنطق.',
          'كل الأيام تنتهي بـ di (من الكلمة اللاتينية dies، أي "يوم") إلا dimanche التي تبدأ بها.',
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
            { question: 'ما معنى jeudi بالعربية؟', options: ['الثلاثاء', 'الخميس', 'الجمعة', 'الأربعاء'], answer: 1, explain: 'jeudi من Jupiter: الخميس.' },
            { question: 'كيف تقول "الأحد" بالفرنسية؟', options: ['samedi', 'lundi', 'dimanche', 'mardi'], answer: 2 },
            { question: 'ما معنى vendredi بالعربية؟', options: ['الجمعة', 'السبت', 'الاثنين', 'الخميس'], answer: 0 },
            { question: 'أي يوم اسمه مأخوذ من القمر؟', options: ['mardi', 'lundi', 'samedi', 'mercredi'], answer: 1 },
          ],
        },
      ],
    },
    {
      id: 'rules',
      title: 'متى تضع le قبل اليوم ومتى لا تضعها؟',
      tocLabel: 'القواعد',
      intro: 'بلا le يوم واحد قريب، ومع le عادة كل أسبوع.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'calendar', text: 'بلا أداة: يوم محدد قريب.', example: { term: 'Je pars lundi.', meaning: 'أسافر يوم الاثنين القادم' } },
            { icon: 'clock', text: 'مع le: عادة تتكرر كل أسبوع.', example: { term: 'Je travaille le samedi.', meaning: 'أعمل كل سبت' } },
            { icon: 'document', text: 'حرف صغير دائماً، إلا في أول الجملة.', example: { term: 'lundi', meaning: 'لا Lundi في وسط الجملة' } },
            { icon: 'warning', text: 'لا تضع en أو au قبل اليوم.', example: { term: 'en vendredi', meaning: 'خطأ شائع', tone: 'dont' } },
          ],
        },
      ],
      more: {
        text: [
          '"Rendez-vous mardi à 10 h" أي موعد يوم الثلاثاء الساعة 10. و"Le dimanche, je me repose" أي أرتاح كل أحد.',
          'الجمع يأخذ s عادية: "tous les lundis" أي "كل يوم اثنين"، والـ s لا تُنطق.',
        ],
      },
    },
    {
      id: 'week-and-dates',
      title: 'كيف يكتب الفرنسيون التاريخ مع اسم اليوم؟',
      tocLabel: 'التاريخ والاختصارات',
      intro: 'يوم ثم شهر ثم سنة، وكل الكلمات بحرف صغير.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'date', text: 'بالأرقام: يوم ثم شهر ثم سنة.', example: { term: '21/12/2026', meaning: '21 ديسمبر 2026' } },
            { icon: 'calendar', text: 'مع اسم اليوم: بلا فاصلة وبحرف صغير.', example: { term: 'lundi 21 décembre 2026', meaning: 'الاثنين 21 ديسمبر 2026' } },
            { icon: 'star', text: 'أول الشهر وحده عدد ترتيبي.', example: { term: 'le 1er janvier', meaning: 'الأول من يناير' } },
            { icon: 'office', text: 'الاختصار ثلاثة أحرف ونقطة.', example: { term: 'lun. mar. mer. jeu. ven. sam. dim.', meaning: 'من الاثنين إلى الأحد' } },
          ],
        },
      ],
      more: {
        text: [
          'الأسبوع في فرنسا وكل الدول الأوروبية الناطقة بالفرنسية يبدأ يوم الاثنين. وعطلة نهاية الأسبوع le week-end هي samedi وdimanche، أي السبت والأحد.',
          'الأول من الشهر وحده يُكتب عدداً ترتيبياً (premier)، وبقية الأيام أعداد عادية، مثل le 2 janvier للثاني من يناير.',
          'في التقاويم الضيقة ترى حرفاً واحداً لكل يوم: L M M J V S D، من الاثنين إلى الأحد.',
        ],
      },
    },
    {
      id: 'sentences',
      title: 'جمل جاهزة تستخدمها من اليوم',
      tocLabel: 'جمل جاهزة',
      intro: 'اقرأ كل جملة مرتين، ثم بدّل اليوم فيها لتتدرب.',
      blocks: [
        {
          type: 'deck',
          lang: 'fr',
          speak: true,
          label: '6 جمل',
          items: [
            { word: 'Quel jour sommes-nous ?', meaning: 'ما اليوم؟', say: 'كِيل ژُوغ سُومْ نُو؟' },
            { word: "Aujourd'hui, c'est mercredi.", meaning: 'اليوم الأربعاء.', say: 'أوژُوغْدْوِي، سِيه مِيغْكْغُدي' },
            { word: "J'ai un rendez-vous jeudi.", meaning: 'عندي موعد يوم الخميس.', say: 'ژِيه أَنْ غانْدِيه ڤُو ژُودي' },
            { word: 'Le magasin est fermé le dimanche.', meaning: 'المحل مغلق كل أحد.', say: 'لُو ماغازَانْ إِيه فِيغْمِيه لُو ديمانْش' },
            { word: 'hier · aujourd’hui · demain', meaning: 'أمس · اليوم · غداً', say: 'إِيِيغ · أوژُوغْدْوِي · دُومَانْ' },
            { word: 'à lundi !', meaning: 'أراك يوم الاثنين!', say: 'أَ لَنْدي', note: 'تحية وداع شائعة في العمل يوم الجمعة.' },
          ],
        },
      ],
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 4 أسئلة عن القواعد',
      tocLabel: 'الاختبار الأخير',
      intro: 'أجب عنها كلها صحيحاً وقد أتقنت الدرس.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'كيف تُكتب أيام الأسبوع في وسط الجملة الفرنسية؟', options: ['بحرف كبير دائماً', 'بحرف صغير', 'بحرف كبير مع التاريخ فقط', 'كلها بأحرف كبيرة'], answer: 1 },
            { question: '"Je travaille le samedi" تعني:', options: ['أعمل هذا السبت فقط', 'أعمل كل سبت', 'لا أعمل يوم السبت', 'عملت يوم السبت'], answer: 1, explain: 'le قبل اليوم تعني التكرار كل أسبوع.' },
            { question: 'ما الاختصار المعتاد لكلمة mercredi في التقويم؟', options: ['mer.', 'mar.', 'mrc.', 'me.'], answer: 0 },
            { question: 'أي يوم هو أول أيام الأسبوع في التقويم الفرنسي؟', options: ['dimanche', 'samedi', 'lundi', 'vendredi'], answer: 2 },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'ما أيام الأسبوع بالفرنسي بالترتيب؟',
      answer:
        'lundi (الاثنين)، mardi (الثلاثاء)، mercredi (الأربعاء)، jeudi (الخميس)، vendredi (الجمعة)، samedi (السبت)، dimanche (الأحد). الأسبوع في فرنسا يبدأ بالاثنين.',
    },
    {
      question: 'هل الأيام بالفرنسية مذكّرة أم مؤنثة؟',
      answer: 'كلها مذكّرة: le lundi، un dimanche. ولهذا تقول "un lundi pluvieux" (اثنين ممطر) بصفة مذكّرة.',
    },
    {
      question: 'لماذا لا تُكتب أيام الأسبوع بحرف كبير في الفرنسية؟',
      answer:
        'لأن الأكاديمية الفرنسية تعدّها أسماء عامة لا أسماء أعلام، مثل أسماء الشهور. الحرف الكبير يظهر فقط في أول الجملة أو في أسماء بعض الأعياد مثل Vendredi saint (الجمعة العظيمة).',
    },
    {
      question: 'ما الفرق بين lundi وle lundi؟',
      answer:
        'lundi وحدها تعني الاثنين القادم أو القريب: "Je pars lundi" (أسافر يوم الاثنين). وle lundi تعني كل اثنين: "Je travaille le lundi" (أعمل أيام الاثنين).',
    },
    {
      question: 'كيف أقول "عطلة نهاية الأسبوع" بالفرنسي؟',
      answer: 'تقول le week-end في فرنسا، وفي كيبيك تسمع أيضاً la fin de semaine. و"في عطلة نهاية هذا الأسبوع" = ce week-end، و"في عطلات نهاية الأسبوع عموماً" تقولها le week-end بالأداة.',
    },
    {
      question: 'ما أصل أسماء الأيام الفرنسية؟',
      answer:
        'معظمها من أسماء الكواكب في اللاتينية مع كلمة dies (يوم): lundi من القمر، mardi من المريخ، mercredi من عطارد، jeudi من المشتري، vendredi من الزهرة. أما samedi فمن السبت العبري، وdimanche من "يوم الرب".',
    },
  ],
  sources: [
    { label: 'الأكاديمية الفرنسية: لا حرف كبير لأسماء الأيام والشهور', url: 'https://www.dictionnaire-academie.fr/article/DNP0163', checked: '2026-12-21' },
    { label: 'مكتب اللغة الفرنسية في كيبيك: اختصار أسماء الأيام', url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/23617/les-abreviations-et-les-symboles/les-abreviations/listes-dabreviations/abreviation-du-nom-des-jours-de-la-semaine', checked: '2026-12-21' },
    { label: 'مكتب اللغة الفرنسية في كيبيك: كتابة التواريخ', url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/21640/la-typographie/nombres/ecriture-des-dates', checked: '2026-12-21' },
    { label: 'المركز الوطني للموارد النصية (CNRTL): أصل كلمة lundi', url: 'https://www.cnrtl.fr/etymologie/lundi', checked: '2026-12-21' },
  ],
  related: [
    { href: '/learn/french/months', title: 'الشهور بالفرنسية', description: 'janvier إلى décembre مع النطق وطريقة كتابة التاريخ.' },
    { href: '/learn/german/days-of-the-week', title: 'أيام الأسبوع بالألماني', description: 'Montag إلى Sonntag مع النطق العربي.' },
    { href: '/date/calendar', title: 'التقويم', description: 'تقويم السنة كاملاً شهراً بشهر.' },
    { href: '/date', title: 'تاريخ اليوم', description: 'تاريخ اليوم ميلادياً وهجرياً.' },
    { href: '/time-difference', title: 'فرق التوقيت', description: 'كم فرق الساعة بين بلدك وفرنسا أو أي بلد آخر.' },
  ],
};
