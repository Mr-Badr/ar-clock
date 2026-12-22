/** /learn/french/alphabet — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */

// One tile per letter: name in Arabic script (front), the sound it makes, vowel/consonant chip,
// one example word. Names follow the Dictionnaire de l'Académie française (ache, cu, double vé,
// i grec); y is the sixth vowel there and in Le Robert.
// speak: read the letter alone ("A"), not the tile text "A a".
const L = (word, name, sound, chip, example, exampleMeaning, note) => ({
  word,
  speak: word.charAt(0),
  meaning: name,
  say: `صوته: ${sound}`,
  chip,
  example,
  exampleMeaning,
  ...(note ? { note } : {}),
});

const V = 'حرف متحرك';
const C = 'حرف ساكن';

export const page = {
  section: 'learn',
  layout: 'app',
  path: '/learn/french/alphabet',
  language: 'french',
  topic: 'alphabet',
  title: 'الحروف الفرنسية مع النطق بالعربي (26 حرفاً + العلامات)',
  description:
    'الحروف الفرنسية من A إلى Z: اسم كل حرف وصوته بالعربي مع زر استماع ومثال، ومعنى é وè وç، والأصوات الأنفية والحروف الصامتة، وكيف تتهجّى اسمك، ثم اختبر نفسك.',
  kicker: 'تعلّم الفرنسية · الأساسيات',
  h1: 'الحروف الفرنسية مع النطق بالعربي',
  lead: 'الحروف نفسها التي تعرفها من الإنجليزية، لكن بأسماء وأصوات أخرى. اسمعها وقارن.',
  stats: [
    { icon: 'language', label: '26 حرفاً' },
    { icon: 'chat', label: 'نطق بالعربي' },
    { icon: 'exam', label: 'اختباران' },
  ],
  updated: '2026-12-22',
  verified: '2026-12-22',
  reviewBy: '2027-12-01',
  readingMinutes: 5,
  crumbs: [{ name: 'تعلّم اللغات', path: '/learn' }],
  sections: [
    {
      id: 'letters',
      title: 'الحروف الفرنسية بالترتيب مع النطق',
      tocLabel: 'الحروف الـ26',
      intro: 'تحت كل حرف اسمه بالعربي ثم صوته. اقلب البطاقة لترى مثالاً.',
      blocks: [
        {
          type: 'deck',
          lang: 'fr',
          speak: true,
          label: '26 حرفاً',
          items: [
            L('A a', 'آ', 'أَ', V, 'ami', 'صديق'),
            L('B b', 'بيه', 'ب', C, 'bonjour', 'صباح الخير'),
            L('C c', 'سيه', 'ك · س', C, 'café', 'قهوة', 'قبل e وi وy يُنطق س: cinéma.'),
            L('D d', 'ديه', 'د', C, 'date', 'تاريخ'),
            L('E e', 'أُ', 'أُ · إيه · إِ', V, 'petit', 'صغير', 'بلا علامة خفيف أو صامت، وé = إيه، وè = إِ.'),
            L('F f', 'إِف', 'ف', C, 'fleur', 'زهرة'),
            L('G g', 'ژيه', 'گ · ژ', C, 'gâteau', 'كعكة', 'قبل e وi وy يُنطق ژ: girafe.'),
            L('H h', 'آش', 'صامت', C, 'hôtel', 'فندق', 'لا يُنطق: hôtel = أوتيل.'),
            L('I i', 'إي', 'إي', V, 'ici', 'هنا'),
            L('J j', 'ژي', 'ژ', C, 'jour', 'يوم', 'مثل الجيم الشامية، لا الجيم الفصيحة.'),
            L('K k', 'كا', 'ك', C, 'kilo', 'كيلو'),
            L('L l', 'إِل', 'ل', C, 'lune', 'قمر'),
            L('M m', 'إِم', 'م', C, 'maison', 'بيت'),
            L('N n', 'إِن', 'ن', C, 'nuit', 'ليل'),
            L('O o', 'أو', 'أُ · أو', V, 'olive', 'زيتونة'),
            L('P p', 'پيه', 'پ', C, 'pain', 'خبز', 'لا تقل bain (حمّام) وأنت تريد pain (خبز).'),
            L('Q q', 'كو', 'ك', C, 'quatre', 'أربعة', 'qu تُنطق ك: quatre = كاتْغ.'),
            L('R r', 'إِغ', 'غ', C, 'rouge', 'أحمر', 'تخرج من الحلق، وأقرب حرف لها الغين.'),
            L('S s', 'إِس', 'س · ز', C, 'soleil', 'شمس', 'بين حرفين متحركين تُنطق ز: maison.'),
            L('T t', 'تيه', 'ت', C, 'thé', 'شاي'),
            L('U u', 'إو', 'إو مضمومة', V, 'une', 'واحدة', 'قل "إي" وشفتاك مضمومتان كأنك تقول "أو".'),
            L('V v', 'ڤيه', 'ڤ', C, 'voiture', 'سيارة'),
            L('W w', 'دوبْلُ ڤيه', 'ڤ · و', C, 'wagon', 'عربة قطار', 'ڤ في wagon، وو في week-end.'),
            L('X x', 'إيكس', 'كس', C, 'taxi', 'تاكسي', 'صامت في آخر deux وprix.'),
            L('Y y', 'إي گْغِيك', 'إي · ي', V, 'stylo', 'قلم', 'اسمه i grec، أي "الياء الإغريقية".'),
            L('Z z', 'زِيد', 'ز', C, 'zéro', 'صفر'),
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'السطر الأول تحت الحرف اسمه كما تقوله وأنت تتهجّى، والثاني الصوت الذي يصنعه داخل الكلمة. الـ r الفرنسية أقرب إلى الغين، والـ j مثل الجيم الشامية (ژ)، والـ v مثل ڤ.',
          'أضفنا پ لصوت p (باء بلا اهتزاز)، وگ لصوت g القاسي كالجيم المصرية. والـ u الفرنسية لا مقابل لها في العربية، فكتبناها "إو": قل "إي" بشفتين مضمومتين.',
          'الكتابة العربية تقريب يساعدك على البداية. اضغط زر الاستماع وكرّر بعده.',
        ],
      },
    },
    {
      id: 'vowels',
      title: 'الحروف المتحركة والساكنة في الفرنسية',
      tocLabel: 'متحركة وساكنة',
      intro: '6 حروف متحركة و20 حرفاً ساكناً، لأن الفرنسية تعدّ y من المتحركة.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'star', text: 'المتحركة ستة، وy السادس منها.', example: { term: 'a · e · i · o · u · y', meaning: 'les voyelles' } },
            { icon: 'warning', text: 'اسما G وJ عكس الإنجليزية تقريباً.', example: { term: 'G = ژيه · J = ژي', meaning: 'وبالإنجليزية: جي · جيه' } },
            { icon: 'idea', text: 'حرفان متحركان معاً يصنعان صوتاً جديداً.', example: { term: 'ou · oi · au', meaning: 'أو · وا · أو' } },
          ],
        },
      ],
      more: {
        text: [
          'قاموس الأكاديمية الفرنسية يصف y بأنه "الحرف الخامس والعشرون والمتحرك السادس"، ولذلك تتعلّم في المدارس الفرنسية ستة متحركات: a وe وi وo وu وy، وعشرين حرفاً ساكناً.',
          'أكثر ما يربك من يعرف الإنجليزية: اسم G بالفرنسية "ژيه" واسم J "ژي"، بينما في الإنجليزية G "جي" وJ "جيه". انتبه لهما عند تهجئة اسمك أو بريدك الإلكتروني.',
          'ou تُنطق "أو" (vous)، وoi تُنطق "وا" (moi)، وau وeau تُنطقان "أو" (eau = ماء).',
        ],
      },
    },
    {
      id: 'quick-check',
      title: 'اختبار سريع: هل تعرف أسماء الحروف؟',
      tocLabel: 'اختبار سريع',
      intro: 'أربعة أسئلة. أجب دون أن تصعد إلى البطاقات.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'ما اسم الحرف H بالفرنسية؟', options: ['إيتش', 'آش', 'هاء', 'إِش'], answer: 1, explain: 'اسمه ache ويُنطق آش، والحرف نفسه صامت في الكلمات.' },
            { question: 'أي حرف اسمه "ژي" بالفرنسية؟', options: ['G', 'J', 'Y', 'I'], answer: 1, explain: 'J = ژي، وG = ژيه.' },
            { question: 'كم حرفاً متحركاً في الفرنسية؟', options: ['5', '6', '7', '20'], answer: 1, explain: 'a e i o u y.' },
            { question: 'ما اسم Y بالفرنسية؟', options: ['واي', 'إي گْغِيك', 'يا', 'إيپسيلون'], answer: 1, explain: 'i grec، أي "الياء الإغريقية".' },
          ],
        },
      ],
    },
    {
      id: 'accents',
      title: 'العلامات فوق الحروف: é è ê à ç ù',
      tocLabel: 'العلامات',
      intro: 'بعضها يغيّر الصوت، وبعضها يغيّر المعنى فقط.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'chat', text: 'é مغلقة وتُنطق "إيه".', example: { term: 'été', meaning: 'صيف · إيتيه' } },
            { icon: 'chat', text: 'è وê مفتوحتان وتُنطقان "إِ".', example: { term: 'mère · fête', meaning: 'أم · عيد' } },
            { icon: 'info', text: 'à وù لا تغيّران الصوت، بل المعنى.', example: { term: 'ou / où', meaning: 'أو / أين' } },
            { icon: 'idea', text: 'ç تُنطق س قبل a وo وu.', example: { term: 'ça va ?', meaning: 'كيف حالك؟ · سا ڤا' } },
            { icon: 'star', text: 'النقطتان (ë ï): انطق الحرف وحده.', example: { term: 'Noël', meaning: 'عيد الميلاد · نُوِيل' } },
            { icon: 'document', text: 'العلامة تبقى على الحرف الكبير.', example: { term: 'À bientôt · ÉCOLE', meaning: 'إلى اللقاء · مدرسة' } },
          ],
        },
      ],
      more: {
        title: 'العلامات بالتفصيل',
        text: [
          'accent aigu (é) يأتي على e فقط ويجعلها "إيه" كما في café. وaccent grave (è à ù) يفتح e إلى "إِ"، أما على a وu فيفرّق بين كلمتين: a (يملك) وà (إلى)، ou (أو) وoù (أين).',
          'accent circonflexe (â ê î ô û) يأتي على كل المتحركات، وغالباً مكان حرف s قديم: fête كانت feste، ومنها الكلمة الإنجليزية feast. والـ cédille (ç) تحت c وحدها لتنطقها س قبل a وo وu.',
          'تنصح الأكاديمية الفرنسية بإبقاء العلامات على الحروف الكبيرة (À وÉ)، لأن حذفها يربك القراءة والنطق.',
        ],
      },
    },
    {
      id: 'sounds',
      title: 'أصوات فرنسية يخطئ فيها العرب',
      tocLabel: 'أصوات صعبة',
      intro: 'الراء والأصوات الأنفية والحروف الصامتة، مع مثال لكل واحد.',
      blocks: [
        {
          type: 'rules',
          lang: 'fr',
          items: [
            { icon: 'chat', text: 'الـ r من الحلق، قريبة من الغين.', example: { term: 'rouge', meaning: 'أحمر · غوج' } },
            { icon: 'warning', text: 'u غير ou: الأولى "إو" والثانية "أو".', example: { term: 'tu / tout', meaning: 'أنت / كل' } },
            { icon: 'language', text: 'an وen: النون تخرج من الأنف.', example: { term: 'enfant', meaning: 'طفل · آنْفانْ' } },
            { icon: 'language', text: 'on وin وain أنفية أيضاً.', example: { term: 'bon · pain', meaning: 'جيد · خبز' } },
            { icon: 'info', text: 'الحرف الساكن الأخير غالباً صامت.', example: { term: 'petit', meaning: 'صغير · پُتي' } },
            { icon: 'info', text: 'h لا تُنطق أبداً.', example: { term: 'hôpital', meaning: 'مستشفى · أوپيتال' } },
            { icon: 'warning', text: 'p بلا اهتزاز، وb مع اهتزاز.', example: { term: 'pain / bain', meaning: 'خبز / حمّام' } },
            { icon: 'warning', text: 'v مثل ف لكن مع اهتزاز.', example: { term: 'vous / fou', meaning: 'أنتم / مجنون' } },
          ],
        },
      ],
      more: {
        title: 'الأصوات الأنفية والحروف الصامتة',
        text: [
          'في an وen وin وon وun لا تنطق النون كاملة: أخرج الصوت من الأنف واترك اللسان بعيداً عن سقف الفم. enfant = آنْفانْ، bon = بونْ خفيفة، pain = پانْ.',
          'آخر الكلمة الفرنسية غالباً صامت: s وt وd وx وz لا تُنطق في petit وdeux وnez. والحروف c وr وf وl تُنطق غالباً (sac، finir، chef، sel). وe الأخيرة بلا علامة صامتة أيضاً: table = تابْل.',
          'الـ h لا تُنطق في الفرنسية. الفرق بين h muet وh aspiré في الربط فقط: l’homme (بربط) وle héros (بلا ربط).',
        ],
      },
    },
    {
      id: 'spell-name',
      title: 'كيف تتهجّى اسمك بالفرنسية؟',
      tocLabel: 'تهجئة اسمك',
      intro: 'قل اسم كل حرف وحده، وانتبه لـ G وJ وE.',
      blocks: [
        {
          type: 'wordList',
          lang: 'fr',
          speak: true,
          items: [
            { word: 'Comment ça s’écrit ?', meaning: 'كيف يُكتب؟', say: 'كومانْ سا سيكْغي؟' },
            { word: 'Vous pouvez épeler, s’il vous plaît ?', meaning: 'هل تتهجّاه من فضلك؟', say: 'ڤو پوڤيه إيپْليه، سيل ڤو پْليه؟' },
            { word: 'A-M-I-N-E', meaning: 'أمين حرفاً حرفاً', say: 'آ، إِم، إي، إِن، أُ' },
            { word: 'deux L', meaning: 'حرفا L متتاليان', say: 'دُو زِل', note: 'تقول أيضاً "L deux fois".' },
            { word: 'e accent aigu', meaning: 'حرف é', say: 'أُ أكسانْ تيگو', note: 'وè = e accent grave.' },
            { word: 'M majuscule', meaning: 'حرف M كبير', say: 'إِم ماژوسكول' },
          ],
        },
      ],
      more: {
        text: [
          'في فرنسا تتهجّى اسمك كثيراً: عند الطبيب وفي البلدية وعلى الهاتف. اكتبه كما هو في جواز سفرك وتهجّه بالترتيب نفسه، لأن الاسم العربي الواحد يُكتب بأكثر من طريقة (Amine وAmin).',
          'إذا كان في اسمك G أو J فقلهما ببطء، فهما أكثر حرفين يختلطان على من تعلّم الإنجليزية أولاً.',
        ],
      },
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 5 أسئلة عن الأصوات',
      tocLabel: 'الاختبار الأخير',
      intro: 'أجب عنها كلها صحيحاً وقد أتقنت الحروف والعلامات.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'كيف تُنطق é في été؟', options: ['إِ', 'إيه', 'أُ', 'آ'], answer: 1, explain: 'é مغلقة: إيتيه.' },
            { question: 'ما معنى où بالعلامة؟', options: ['أو', 'أين', 'كل', 'أنت'], answer: 1, explain: 'ou بلا علامة = أو، وoù = أين.' },
            { question: 'متى تُنطق c سيناً دون علامة؟', options: ['قبل a', 'قبل o', 'قبل e وi', 'في آخر الكلمة'], answer: 2, explain: 'قبل a وo وu تحتاج ç لتُنطق س.' },
            { question: 'أي حرف صامت في hôtel؟', options: ['h', 'ô', 't', 'l'], answer: 0 },
            { question: 'أي زوج يختلف في صوت پ وب؟', options: ['tu / tout', 'pain / bain', 'vous / fou', 'ou / où'], answer: 1, explain: 'pain = خبز، وbain = حمّام.' },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'كم عدد الحروف الفرنسية؟',
      answer:
        'الحروف الفرنسية 26 حرفاً من A إلى Z، مثل الإنجليزية: ستة حروف متحركة (a e i o u y) وعشرون حرفاً ساكناً. وتضاف إليها العلامات é وè وê وà وç وغيرها، وهي ليست حروفاً مستقلة.',
    },
    {
      question: 'كيف أنطق الحروف الفرنسية بالعربي؟',
      answer:
        'A آ، B بيه، C سيه، D ديه، E أُ، F إِف، G ژيه، H آش، I إي، J ژي، K كا، L إِل، M إِم، N إِن، O أو، P پيه، Q كو، R إِغ، S إِس، T تيه، U إو، V ڤيه، W دوبْلُ ڤيه، X إيكس، Y إي گْغِيك، Z زِيد.',
    },
    {
      question: 'ما الفرق بين الحروف الفرنسية والإنجليزية؟',
      answer:
        'الحروف واحدة لكن الأسماء والأصوات مختلفة. أشهر الفروق: G "ژيه" وJ "ژي" بالفرنسية، وH صامتة، وR من الحلق، وفي الفرنسية علامات فوق الحروف مثل é وç.',
    },
    {
      question: 'ما الفرق بين é وè في الفرنسية؟',
      answer:
        'é (accent aigu) تُنطق "إيه" كما في été، وè (accent grave) تُنطق "إِ" مفتوحة كما في mère. وê تُنطق مثل è.',
    },
    {
      question: 'لماذا لا تُنطق الحروف الأخيرة في الكلمات الفرنسية؟',
      answer:
        'لأن الفرنسية حافظت على كتابة قديمة بعد أن سقطت هذه الأصوات من النطق. القاعدة العملية: s وt وd وx وz في آخر الكلمة صامتة غالباً، وc وr وf وl تُنطق غالباً.',
    },
    {
      question: 'كيف أنطق حرف R الفرنسي؟',
      answer:
        'من الحلق، في المكان نفسه الذي تخرج منه الغين، لكن أخف. لا تلفّ لسانك كالراء العربية: rouge = غوج تقريباً.',
    },
  ],
  sources: [
    { label: 'معجم الأكاديمية الفرنسية: Y (المتحرك السادس، i grec)', url: 'https://www.dictionnaire-academie.fr/article/A9Y0001', checked: '2026-12-22' },
    { label: 'معجم الأكاديمية الفرنسية: H (ache، الهاء الصامتة)', url: 'https://www.dictionnaire-academie.fr/article/A9H0001', checked: '2026-12-22' },
    { label: 'معجم الأكاديمية الفرنسية: W (double vé)', url: 'https://www.dictionnaire-academie.fr/article/A9W0001', checked: '2026-12-22' },
    { label: 'معجم الأكاديمية الفرنسية: Q (cu)', url: 'https://www.dictionnaire-academie.fr/article/A9Q0001', checked: '2026-12-22' },
    { label: 'قاموس Le Robert: w (wagon بصوت ڤ وwatt بصوت و)', url: 'https://dictionnaire.lerobert.com/definition/w', checked: '2026-12-22' },
    { label: 'قاموس Le Robert: cédille (ç قبل a وo وu)', url: 'https://dictionnaire.lerobert.com/definition/cedille', checked: '2026-12-22' },
    { label: 'الأكاديمية الفرنسية: إبقاء العلامات على الحروف الكبيرة', url: 'https://www.academie-francaise.fr/questions-de-langue#5_strong-em-accentuation-des-majuscules-em-strong', checked: '2026-12-22' },
  ],
  related: [
    { href: '/learn/english/alphabet', title: 'الحروف الإنجليزية مع النطق', description: 'A إلى Z بأسمائها الإنجليزية وأصواتها، وفرق p وb.' },
    { href: '/learn/french/days-of-the-week', title: 'أيام الأسبوع بالفرنسي', description: 'lundi إلى dimanche مع النطق العربي.' },
    { href: '/learn/french/months', title: 'الشهور بالفرنسية', description: 'janvier إلى décembre وكتابة التاريخ.' },
    { href: '/learn', title: 'كل دروس اللغات', description: 'دروس قصيرة مع النطق بالعربي واختبار في آخر كل درس.' },
  ],
};
