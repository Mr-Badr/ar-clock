// /tests/personality — Big Five personality test (IPIP-50, own Arabic translation).
// Page data for <PageRenderer> (src/components/kit/CONTRACT.md). The test itself is the
// client island "personalityTest" (src/components/tests/PersonalityTest.client.jsx); the trait
// cards are the server island "bigFiveTraits" (src/components/tests/TraitCards.jsx). Register both:
// islands={{ personalityTest: <PersonalityTest />, bigFiveTraits: <TraitCards /> }}.

const PATH = '/tests/personality';

export const page = {
  section: 'tests',
  path: PATH,
  schemaType: 'WebPage',
  title: 'اختبار الشخصية: اكتشف سماتك الخمس في 6 دقائق مجاناً',
  description:
    'اختبار الشخصية بالعربية مبني على مقياس السمات الخمس الكبرى IPIP: 50 عبارة، نتيجة فورية مع شرح لكل سمة، دون تسجيل ودون حفظ إجاباتك.',
  kicker: 'الاختبارات · الشخصية',
  h1: 'اختبار الشخصية: السمات الخمس الكبرى',
  lead: '50 عبارة قصيرة، 6 دقائق، ونتيجة فورية لسماتك الخمس. إجاباتك لا تغادر جهازك.',
  updated: '2026-12-22',
  readingMinutes: 6,
  crumbs: [{ name: 'الاختبارات', path: '/tests' }],
  sections: [
    {
      id: 'test',
      title: 'ابدأ الاختبار الآن',
      intro: 'اختر ما يصفك عادة، لا ما تتمنى أن تكون. أول ما يخطر لك هو الأصدق غالباً.',
      blocks: [{ type: 'island', name: 'personalityTest' }],
    },
    {
      id: 'traits',
      title: 'ما السمات الخمس التي يقيسها الاختبار؟',
      intro: 'كل سمة طيف متصل، لا خانة. ومعظم الناس في المنتصف.',
      blocks: [
        { type: 'island', name: 'bigFiveTraits' },
        {
          type: 'callout',
          tone: 'info',
          title: 'لا توجد نتيجة "جيدة" وأخرى "سيئة"',
          text: 'لكل طرف نقاط قوة. الاختبار يصف ميلك، ولا يحكم عليك.',
        },
        {
          type: 'accordion',
          items: [
            {
              title: 'اعرف أكثر: من أين جاءت السمات الخمس؟',
              text: 'يصف علماء النفس الشخصية منذ عقود بخمسة أبعاد كبرى. كل بُعد طيف متصل، وليس خانة تنتمي إليها أو لا تنتمي. الانطوائي مثلاً يركز طويلاً، والاجتماعي يبني العلاقات بسرعة، ولكل منهما مكانه.',
            },
          ],
        },
      ],
    },
    {
      id: 'how',
      title: 'كيف تجيب لتحصل على نتيجة تشبهك؟',
      blocks: [
        {
          type: 'cards',
          items: [
            { icon: 'person', title: 'كما أنت عادة', text: 'لا تجب عن يوم سيئ أو أسبوع استثنائي.' },
            { icon: 'people', title: 'قارن بمن في عمرك', text: 'هل تفعل ذلك أكثر أم أقل من معظمهم؟' },
            { icon: 'question', title: '"بين بين" عند الحيرة', text: 'لا تختره دائماً، وإلا خرجت نتيجتك في المنتصف.' },
            { icon: 'bolt', title: 'لا تتوقف طويلاً', text: 'الانتقال تلقائي، وزر "السابق" يصحح أي خطأ.' },
          ],
        },
      ],
    },
    {
      id: 'scoring',
      title: 'كيف تُحسب نتيجتك؟',
      intro: 'لكل سمة 10 عبارات، ونحوّل مجموعها إلى نسبة من 0 إلى 100.',
      blocks: [
        {
          type: 'facts',
          items: [
            { label: 'منخفض', value: 'أقل من 40', note: 'تميل بوضوح إلى الطرف الأدنى.' },
            { label: 'متوسط', value: 'من 40 إلى 60', note: 'تجمع بين الطرفين حسب الموقف.' },
            { label: 'مرتفع', value: 'أكثر من 60', note: 'تميل بوضوح إلى الطرف الأعلى.' },
          ],
        },
        {
          type: 'accordion',
          items: [
            {
              title: 'اعرف أكثر: طريقة الحساب بالتفصيل',
              blocks: [
                {
                  type: 'paragraphs',
                  items: [
                    'تحصل كل إجابة على درجة من 1 إلى 5، وبعض العبارات تُعكس: موافقتك على "لا أتكلم كثيراً" تخفض درجة الانبساط بدل أن ترفعها. مجموع السمة يقع بين 10 و50.',
                    'نحوّل المجموع إلى نسبة تبيّن موقعك بين أدنى إجابة ممكنة وأعلاها. هذه النسبة ليست ترتيباً بين الناس: 70 لا تعني أنك أعلى من 70% من الآخرين، لأننا لا نقارنك بأحد.',
                    'الحدود بالمتوسط: دون 2.6 منخفض، ومن 2.6 إلى 3.4 متوسط، وفوق 3.4 مرتفع.',
                  ],
                },
                {
                  type: 'callout',
                  tone: 'tip',
                  title: 'مثال سريع',
                  text: 'لو أجبت "يصفني غالباً" (4) عن العبارات الخمس الموجبة للانبساط و"لا يصفني غالباً" (2) عن الخمس المعكوسة، فكل إجابة تحسب 4 نقاط. المجموع 40 من 50، والنسبة 75، أي درجة مرتفعة.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'limits',
      title: 'ما الذي لا يستطيع هذا الاختبار قوله عنك؟',
      blocks: [
        {
          type: 'checklist',
          tone: 'mixed',
          items: [
            { text: 'يعطيك صورة تقريبية عن ميولك العامة الآن', tone: 'do' },
            { text: 'يفسّر اختلافك عن شريكك أو زميلك', tone: 'do' },
            { text: 'لا يشخّص أي حالة نفسية ولا يغني عن مختص', tone: 'dont' },
            { text: 'لا يقارنك بالعرب أو بأي فئة', tone: 'dont' },
            { text: 'لا يصلح وحده لقرار توظيف أو زواج أو تخصص', tone: 'dont' },
          ],
        },
        {
          type: 'accordion',
          items: [
            {
              title: 'اعرف أكثر: لماذا قد تتغير نتيجتك؟',
              text: [
                'الشخصية تتغير ببطء مع العمر والتجارب، وقد تتغير إجاباتك قليلاً حسب مزاجك يوم الاختبار. إن أعدت الاختبار بعد أشهر ووجدت فرقاً بسيطاً، فهذا طبيعي.',
                'ولا نقارنك بالعرب لأن الترجمة العربية لم تُقنَّن بعد على عينة عربية كبيرة.',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'origin',
      title: 'من أين جاءت هذه العبارات؟',
      intro: 'من مقياس IPIP العلمي المفتوح، بترجمة عربية من إعداد ميقاتنا.',
      blocks: [
        {
          type: 'accordion',
          items: [
            {
              title: 'اعرف أكثر: المصدر والترجمة',
              text: [
                'العبارات الخمسون مأخوذة من "مستودع البنود الدولي للشخصية" (IPIP)، وهو مشروع علمي مفتوح أسسه عالم النفس لويس غولدبرغ. بنوده ملك عام، أي يحق لأي شخص ترجمتها واستخدامها دون إذن.',
                'صغنا الترجمة بلغة بسيطة تناسب الرجل والمرأة، وحافظنا على ترتيب العبارات ومفتاح التصحيح كما هما في المصدر.',
              ],
            },
          ],
        },
        {
          type: 'resources',
          items: [
            {
              name: 'مقياس IPIP ذو الخمسين بنداً',
              url: 'https://ipip.ori.org/new_ipip-50-item-scale.htm',
              description: 'النص الإنجليزي الأصلي للعبارات بترتيبها.',
              badges: ['رسمي', 'مجاني'],
            },
            {
              name: 'مفتاح السمات الخمس الكبرى',
              url: 'https://ipip.ori.org/newBigFive5broadKey.htm',
              description: 'أي عبارة تتبع أي سمة، وأيها تُعكس عند التصحيح.',
              badges: ['رسمي', 'مجاني'],
            },
            {
              name: 'إذن الاستخدام في IPIP',
              url: 'https://ipip.ori.org/newPermission.htm',
              description: 'نص يؤكد أن البنود ملك عام ويمكن استخدامها لأي غرض.',
              badges: ['رسمي'],
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'هل هذا اختبار MBTI؟',
      answer:
        'لا. اختبار MBTI يضعك في واحد من 16 نمطاً بأربعة حروف، وهو اختبار تجاري محمي بحقوق نشر. هذا الاختبار يقيس السمات الخمس الكبرى، وهي النموذج الأكثر استخداماً في أبحاث الشخصية، ويعطيك درجة على كل سمة بدل أن يضعك في خانة. لذلك لن تحصل على حروف مثل INTJ، بل على صورة أدق لموقعك على كل طيف.',
    },
    {
      question: 'كم يستغرق اختبار الشخصية؟',
      answer:
        'نحو 6 دقائق لمعظم الناس. فيه 50 عبارة قصيرة، وكل عبارة تحتاج بضع ثوانٍ. لا تطل التفكير، فالإجابة الأولى غالباً أصدق.',
    },
    {
      question: 'هل تحفظون إجاباتي أو نتيجتي؟',
      answer:
        'لا. الحساب يجري كاملاً داخل متصفحك، ولا ترسل إجاباتك إلى أي خادم. إن ضغطت "شارك نتيجتك" يُنشأ رابط يحمل النسب الخمس فقط داخل الرابط نفسه، وأنت من يقرر لمن ترسله.',
    },
    {
      question: 'هل النتيجة دقيقة؟',
      answer:
        'المقياس الأصلي بالإنجليزية من أكثر مقاييس الشخصية المفتوحة استخداماً في الأبحاث. لكن الترجمة العربية في هذه الصفحة لم تُختبر بعد على عينة عربية كبيرة، لذلك تعامل مع النتيجة كصورة تقريبية تساعدك على التفكير في نفسك، لا كحكم نهائي.',
    },
    {
      question: 'ماذا تعني النسبة بجانب كل سمة؟',
      answer:
        'هي موقعك بين أدنى إجابة ممكنة (0) وأعلى إجابة ممكنة (100) على عبارات تلك السمة. ليست نسبة مئوية من الناس، فلا تعني 80 أنك تتفوق على 80% من غيرك. النتيجة دون 40 منخفضة، ومن 40 إلى 60 متوسطة، وفوق 60 مرتفعة.',
    },
    {
      question: 'هل يمكن أن تتغير شخصيتي؟',
      answer:
        'نعم، ببطء. وجدت مراجعة شملت 92 دراسة طويلة (روبرتس وزملاؤه، 2006) أن الناس يصبحون في المتوسط أكثر انضباطاً وتوافقاً واتزاناً مع التقدم في العمر. كما أن العادات والبيئة تؤثر في طريقة تعبيرك عن سماتك.',
    },
    {
      question: 'هل يصلح هذا الاختبار لاختيار التخصص أو الوظيفة؟',
      answer:
        'يعطيك فكرة مفيدة عن البيئة التي ترتاح فيها، فمثلاً من يرتفع عنده الانبساط يستمتع غالباً بالأعمال التي فيها تواصل. لكن اختيار التخصص يحتاج أيضاً إلى معرفة ميولك ومهاراتك وسوق العمل، فلا تعتمد عليه وحده.',
    },
    {
      question: 'ما الفرق بين الاتزان الانفعالي و"العصابية"؟',
      answer:
        'هما الطرفان المتقابلان للسمة نفسها. بعض المراجع تسمّيها العصابية وتقيس الطرف القلق، ومقياس IPIP يسمّيها الاتزان الانفعالي ويقيس الطرف الهادئ. لذلك تعني الدرجة المرتفعة هنا أنك أهدأ تحت الضغط.',
    },
  ],
  sources: [
    { label: 'IPIP: مقياس الخمسين بنداً للسمات الخمس الكبرى', url: 'https://ipip.ori.org/new_ipip-50-item-scale.htm', checked: '2026-12-22' },
    { label: 'IPIP: مفتاح تصحيح السمات الخمس الكبرى', url: 'https://ipip.ori.org/newBigFive5broadKey.htm', checked: '2026-12-22' },
    { label: 'IPIP: تعليمات التصحيح', url: 'https://ipip.ori.org/newScoringInstructions.htm', checked: '2026-12-22' },
    { label: 'IPIP: البنود ملك عام', url: 'https://ipip.ori.org/newPermission.htm', checked: '2026-12-22' },
    {
      label: 'Goldberg, L. R. (1992). The development of markers for the Big-Five factor structure. Psychological Assessment, 4(1), 26–42',
      url: 'https://doi.org/10.1037/1040-3590.4.1.26',
    },
    {
      label: 'Roberts, B. W., Walton, K. E., & Viechtbauer, W. (2006). Patterns of mean-level change in personality traits across the life course. Psychological Bulletin, 132(1), 1–25',
      url: 'https://doi.org/10.1037/0033-2909.132.1.1',
    },
  ],
  related: [
    { href: '/tests', title: 'كل الاختبارات', description: 'اختبارات قصيرة تساعدك على فهم نفسك، بدون تسجيل.' },
  ],
  disclaimer:
    'هذا الاختبار للتعرف على الذات وليس أداة تشخيص نفسي. إن كان القلق أو الحزن يؤثران في حياتك اليومية، فتحدّث مع مختص.',
};

/**
 * Extra JSON-LD for the route (the kit's buildPageSchema covers WebPage/Breadcrumb/FAQ).
 * The page route may render this next to the kit schema.
 */
export const webApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: page.h1,
  url: `https://miqatona.com${PATH}`,
  inLanguage: 'ar',
  applicationCategory: 'LifestyleApplication',
  operatingSystem: 'Web Browser',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: page.description,
};
