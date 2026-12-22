/**
 * /learn hub — data for the kit's HubPage (dot-list groups per tools-hub-pattern).
 * Live pages go in group.items (linked). Pages not built yet go in group.planned
 * ({ title, description, status: 'planned', path }): never linked, kept out of counts.
 */

export const hub = {
  section: 'learn',
  path: '/learn',
  title: 'تعلّم الإنجليزية والفرنسية والألمانية: أساسيات مع النطق بالعربي',
  description:
    'دروس قصيرة في أساسيات الإنجليزية والفرنسية والألمانية: الحروف والأيام والشهور والأرقام مع النطق بالحروف العربية واختبار سريع في آخر كل درس.',
  kicker: 'تعلّم اللغات',
  h1: 'تعلّم أساسيات الإنجليزية والفرنسية والألمانية',
  lead: 'دروس قصيرة كبطاقات: الحروف والأيام والشهور والأرقام مع النطق بالعربي، واختبار في آخر كل درس.',
  updated: '2026-12-22',
  crumbs: [],
  featured: [
    {
      href: '/learn/english/alphabet',
      title: 'الحروف الإنجليزية مع النطق',
      description: 'A إلى Z: اسم كل حرف وصوته بالعربي، وفرق p وb وv وf.',
    },
    {
      href: '/learn/german/numbers',
      title: 'الأرقام بالألماني',
      description: 'من 0 إلى مليون، ومحوّل يكتب أي رقم بالحروف.',
    },
    {
      href: '/learn/french/alphabet',
      title: 'الحروف الفرنسية مع النطق',
      description: 'الحروف بأسمائها الفرنسية، ومعنى é وè وç والأصوات الأنفية.',
    },
  ],
  groups: [
    {
      id: 'english',
      language: 'english',
      title: 'الإنجليزية',
      note: 'إذا كنت تبدأ الإنجليزية من الصفر أو تساعد طفلك في المدرسة.',
      items: [
        { href: '/learn/english/alphabet', title: 'الحروف الإنجليزية مع النطق', description: 'A إلى Z مع النطق العربي وتهجئة اسمك واختبار.' },
      ],
    },
    {
      id: 'german',
      language: 'german',
      title: 'الألمانية',
      note: 'إذا كنت تستعد للسفر أو الدراسة أو العمل في ألمانيا أو النمسا.',
      items: [
        { href: '/learn/german/days-of-the-week', title: 'أيام الأسبوع بالألماني', description: 'Montag إلى Sonntag مع النطق العربي واختبار.' },
        { href: '/learn/german/numbers', title: 'الأرقام بالألماني', description: 'من 0 إلى 999999 مع قاعدة einundzwanzig ومحوّل.' },
      ],
      planned: [
        { title: 'الشهور بالألماني', description: 'Januar إلى Dezember وكتابة التاريخ.', status: 'planned', path: '/learn/german/months' },
        { title: 'قراءة الساعة بالألماني', description: 'halb drei وViertel nach وكيف تسأل عن الوقت.', status: 'planned', path: '/learn/german/telling-time' },
      ],
    },
    {
      id: 'french',
      language: 'french',
      title: 'الفرنسية',
      note: 'إذا كنت تدرس الفرنسية في المدرسة أو تستعد للعيش في فرنسا أو بلجيكا أو كندا.',
      items: [
        { href: '/learn/french/alphabet', title: 'الحروف الفرنسية مع النطق', description: 'A إلى Z والعلامات é وè وç والأصوات الأنفية.' },
        { href: '/learn/french/days-of-the-week', title: 'أيام الأسبوع بالفرنسي', description: 'lundi إلى dimanche ومتى تضع le قبل اليوم.' },
        { href: '/learn/french/months', title: 'الشهور بالفرنسية', description: 'أشهر السنة بالترتيب والاختصارات وle 1er janvier.' },
      ],
      planned: [
        { title: 'الأرقام بالفرنسية', description: 'soixante-dix وquatre-vingts وقاعدة et.', status: 'planned', path: '/learn/french/numbers' },
        { title: 'كلمات فرنسية أساسية', description: 'أكثر الكلمات استخداماً في الحياة اليومية.', status: 'planned', path: '/learn/french/common-words' },
      ],
    },
  ],
  faq: [
    {
      question: 'هل النطق المكتوب بالعربي دقيق؟',
      answer:
        'هو تقريب يساعدك على البداية، لأن في هذه اللغات أصواتاً لا توجد في العربية. كل درس فيه شرح قصير لهذه الأصوات، وزر استماع يعمل إن كان في متصفحك صوت للغة.',
    },
    {
      question: 'هل الدروس مجانية؟',
      answer: 'نعم، كل الدروس والاختبارات مجانية ولا تحتاج إلى تسجيل.',
    },
    {
      question: 'بأي درس أبدأ؟',
      answer:
        'ابدأ بالحروف لتعرف كيف تقرأ وتتهجّى اسمك، ثم أيام الأسبوع والأرقام، فهي أكثر ما ستحتاجه في المواعيد والأسعار والمكالمات.',
    },
    {
      question: 'هل تكفي هذه الدروس لتعلّم اللغة؟',
      answer:
        'لا. هي أساسيات مركّزة تكمّل دورة لغة أو تطبيقاً، ولا تغني عنهما. ستجد في كل درس مصادر موثوقة إن أردت التوسع.',
    },
  ],
};
