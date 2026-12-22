// /tests hub data. Live tests link; planned tests are shown as "قريباً" text only (never links)
// until their page exists. Order of `TESTS_CATALOG` = order on the hub.

export const TESTS_CATALOG = Object.freeze([
  {
    slug: 'personality',
    path: '/tests/personality',
    status: 'live',
    group: 'personality',
    title: 'اختبار الشخصية: السمات الخمس الكبرى',
    description: '50 عبارة في نحو 6 دقائق، ونتيجة فورية لسماتك الخمس مع شرح لكل منها.',
    minutes: 6,
    questions: 50,
  },
  {
    slug: 'four-preferences',
    path: '/tests/four-preferences',
    status: 'planned',
    group: 'personality',
    title: 'اختبار التفضيلات الأربعة',
    description: 'كيف تستمد طاقتك وتتخذ قراراتك وتنظم يومك، بأسئلة أصلية.',
  },
  {
    slug: 'introvert-extrovert',
    path: '/tests/introvert-extrovert',
    status: 'planned',
    group: 'personality',
    title: 'هل أنت انطوائي أم اجتماعي؟',
    description: 'اختبار قصير يحدد موقعك بين الانطواء والانبساط.',
  },
  {
    slug: 'love-languages',
    path: '/tests/love-languages',
    status: 'planned',
    group: 'relationships',
    title: 'اختبار لغات الحب',
    description: 'للتسلية والحوار: كيف تعبّر عن محبتك وكيف تحب أن تتلقاها.',
  },
  {
    slug: 'career-interests',
    path: '/tests/career-interests',
    status: 'planned',
    group: 'career',
    title: 'اختبار الميول المهنية',
    description: 'أي أنواع الأعمال تناسب اهتماماتك، لتختار تخصصاً أو وظيفة بثقة أكبر.',
  },
]);

export const TESTS_GROUPS = Object.freeze([
  { id: 'personality', title: 'اختبارات الشخصية' },
  { id: 'relationships', title: 'العلاقات' },
  { id: 'career', title: 'الدراسة والعمل' },
]);

export const hub = {
  section: 'tests',
  path: '/tests',
  schemaType: 'WebPage',
  title: 'اختبارات شخصية مجانية بالعربية بدون تسجيل',
  description:
    'اختبارات شخصية قصيرة بالعربية مبنية على مقاييس علمية مفتوحة: نتيجة فورية وشرح واضح، بلا تسجيل، وإجاباتك لا تغادر جهازك.',
  kicker: 'الاختبارات',
  h1: 'اختبارات الشخصية',
  lead: 'اختبارات قصيرة تساعدك على فهم نفسك ومن حولك. كل اختبار مجاني، يعمل داخل متصفحك، ويشرح لك نتيجتك بلغة واضحة.',
  updated: '2026-12-21',
  crumbs: [],
  faq: [
    {
      question: 'هل الاختبارات مجانية وبدون تسجيل؟',
      answer: 'نعم. كل الاختبارات مجانية ولا تطلب بريداً أو حساباً. تبدأ مباشرة وتظهر نتيجتك فور آخر سؤال.',
    },
    {
      question: 'هل تحفظون إجاباتي؟',
      answer: 'لا. الحساب يجري داخل متصفحك، ولا ترسل إجاباتك إلى أي خادم. رابط المشاركة يحمل نتيجتك المختصرة فقط، وأنت من يقرر لمن ترسله.',
    },
    {
      question: 'هل هذه الاختبارات علمية؟',
      answer: 'اختبار الشخصية مبني على مقياس IPIP المفتوح للسمات الخمس الكبرى، مع ترجمة عربية من إعدادنا. نذكر في كل اختبار مصدره وحدوده بوضوح، ونفصل بين المقاييس العلمية والاختبارات المخصصة للتسلية.',
    },
    {
      question: 'هل تغني نتيجة الاختبار عن مختص نفسي؟',
      answer: 'لا. هذه الاختبارات تساعدك على فهم نفسك وبدء حوار مع من حولك، ولا تشخّص أي حالة. إن كان شيء يؤثر في حياتك اليومية، فتحدّث مع مختص.',
    },
  ],
  featured: TESTS_CATALOG.filter((t) => t.status === 'live').map((t) => t.slug),
  groups: TESTS_GROUPS.map((group) => ({
    ...group,
    items: TESTS_CATALOG.filter((t) => t.group === group.id),
  })).filter((group) => group.items.length > 0),
};
