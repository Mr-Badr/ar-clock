/** /learn/english/alphabet — data for <PageRenderer>. Contract: src/components/kit/CONTRACT.md */

// One tile per letter: name in Arabic script (front), the sound it makes, vowel/consonant chip,
// one example word. Names follow Cambridge/Oxford (aitch /eɪtʃ/, zed UK / zee US).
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
  path: '/learn/english/alphabet',
  language: 'english',
  topic: 'alphabet',
  title: 'الحروف الإنجليزية مع النطق بالعربي (26 حرفاً + اختبار)',
  description:
    'الحروف الإنجليزية من A إلى Z: اسم كل حرف وصوته بالعربي مع زر استماع ومثال، والحروف التي يخلط بينها العرب مثل p وb وv وf، وكيف تتهجّى اسمك، ثم اختبر نفسك.',
  kicker: 'تعلّم الإنجليزية · الأساسيات',
  h1: 'الحروف الإنجليزية مع النطق بالعربي',
  lead: '26 حرفاً من A إلى Z: اسم كل حرف وصوته بالعربي، ومثال تسمعه بضغطة.',
  stats: [
    { icon: 'language', label: '26 حرفاً' },
    { icon: 'chat', label: 'نطق بالعربي' },
    { icon: 'exam', label: 'اختباران' },
  ],
  updated: '2026-12-22',
  verified: '2026-12-22',
  reviewBy: '2027-12-01',
  readingMinutes: 4,
  crumbs: [{ name: 'تعلّم اللغات', path: '/learn' }],
  sections: [
    {
      id: 'letters',
      title: 'الحروف الإنجليزية بالترتيب مع النطق',
      tocLabel: 'الحروف الـ26',
      intro: 'تحت كل حرف اسمه بالعربي ثم صوته. اقلب البطاقة لترى مثالاً.',
      blocks: [
        {
          type: 'deck',
          lang: 'en',
          speak: true,
          label: '26 حرفاً',
          items: [
            L('A a', 'إيه', 'أَ · إيه', V, 'apple', 'تفاحة', 'قصير في apple، وكاسمه في name.'),
            L('B b', 'بي', 'ب', C, 'book', 'كتاب'),
            L('C c', 'سي', 'ك · س', C, 'cat', 'قطة', 'قبل e وi وy يُنطق س: city.'),
            L('D d', 'دي', 'د', C, 'door', 'باب'),
            L('E e', 'إي', 'إِ · إي', V, 'egg', 'بيضة', 'قصير في egg، وطويل في he.'),
            L('F f', 'إف', 'ف', C, 'fish', 'سمكة'),
            L('G g', 'جي', 'گ · ج', C, 'girl', 'بنت', 'گ هي الجيم المصرية. وقبل e وi قد تصير ج: giraffe.'),
            L('H h', 'إيتش', 'هـ', C, 'house', 'بيت', 'صامت في hour وhonest.'),
            L('I i', 'آي', 'إِ · آي', V, 'ink', 'حبر', 'قصير في ink، وكاسمه في ice.'),
            L('J j', 'جيه', 'ج', C, 'juice', 'عصير'),
            L('K k', 'كيه', 'ك', C, 'key', 'مفتاح', 'صامت قبل n في أول الكلمة: know (نو).'),
            L('L l', 'إل', 'ل', C, 'lemon', 'ليمون'),
            L('M m', 'إم', 'م', C, 'moon', 'قمر'),
            L('N n', 'إن', 'ن', C, 'name', 'اسم'),
            L('O o', 'أو', 'أُ · أو', V, 'orange', 'برتقالة', 'قصير في hot، وطويل في go.'),
            L('P p', 'پي', 'پ', C, 'pen', 'قلم', 'ضع يدك أمام فمك: تحس بنفَس مع p، ولا تحس به مع b.'),
            L('Q q', 'كيو', 'كو', C, 'queen', 'ملكة', 'يأتي غالباً مع u: qu = كو.'),
            L('R r', 'آر', 'ر', C, 'red', 'أحمر', 'أخف من الراء العربية، بلا تكرار.'),
            L('S s', 'إس', 'س · ز', C, 'sun', 'شمس', 'قد تُنطق ز بين حرفين متحركين: rose.'),
            L('T t', 'تي', 'ت', C, 'tea', 'شاي'),
            L('U u', 'يو', 'أَ · يو', V, 'umbrella', 'مظلة', 'قصير في cup، وكاسمه في use.'),
            L('V v', 'ڤي', 'ڤ', C, 'voice', 'صوت', 'مثل ف لكن مع اهتزاز في الحلق.'),
            L('W w', 'دَبِلْيو', 'و', C, 'water', 'ماء', 'اسمه حرفياً "U مزدوجة" (double u).'),
            L('X x', 'إكس', 'كس', C, 'box', 'صندوق', 'نادراً ما يبدأ كلمة، وعندها يُنطق ز: xylophone.'),
            L('Y y', 'واي', 'ي · آي', C, 'yes', 'نعم', 'في آخر الكلمة يعمل متحركاً: my وhappy.'),
            L('Z z', 'زِد · زي', 'ز', C, 'zoo', 'حديقة حيوان', 'زِد في بريطانيا، وزي في أمريكا.'),
          ],
        },
      ],
      more: {
        title: 'كيف تقرأ النطق العربي؟',
        text: [
          'السطر الأول تحت الحرف هو اسمه كما تقوله وأنت تتهجّى، والسطر الثاني هو الصوت الذي يصنعه داخل الكلمة. الاسم والصوت مختلفان غالباً: اسم B "بي" وصوته ب.',
          'أضفنا ثلاثة حروف غير موجودة في العربية: پ لصوت p (باء بلا اهتزاز)، وڤ لصوت v (فاء مع اهتزاز)، وگ لصوت g القاسي كالجيم المصرية. والفتحة أو الكسرة على الهمزة تعني صوتاً قصيراً.',
          'الكتابة العربية تقريب يساعدك على البداية. اضغط زر الاستماع وكرّر بعده، فهو أدق من أي كتابة.',
        ],
      },
    },
    {
      id: 'vowels',
      title: 'الحروف المتحركة والساكنة في الإنجليزية',
      tocLabel: 'متحركة وساكنة',
      intro: '5 حروف متحركة و21 حرفاً ساكناً، ولكل متحرك صوت قصير وصوت طويل.',
      blocks: [
        {
          type: 'rules',
          lang: 'en',
          items: [
            { icon: 'star', text: 'المتحركة خمسة، فاحفظها أولاً.', example: { term: 'a · e · i · o · u', meaning: 'الحروف المتحركة' } },
            { icon: 'idea', text: 'e في آخر الكلمة تطيل الحرف قبلها.', example: { term: 'cap / cape', meaning: 'قبعة / عباءة' } },
            { icon: 'info', text: 'Y متحرك في آخر الكلمة.', example: { term: 'my · happy', meaning: 'لي · سعيد' } },
          ],
        },
      ],
      more: {
        text: [
          'الحرف المتحرك (vowel) يخرج معه الهواء من الفم دون عائق، مثل الحركات في العربية. والقواميس تعدّ المتحركة في الإنجليزية خمسة: a وe وi وo وu.',
          'لكل متحرك صوت قصير كما في cat وbed وsit وhot وcup، وصوت طويل يشبه اسم الحرف كما في cake وhe وice وgo وuse. والـ e الصامتة في آخر الكلمة هي العلامة المعتادة على الصوت الطويل: hat (قبعة) وhate (يكره).',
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
            { question: 'ما اسم الحرف H بالإنجليزية؟', options: ['هاء', 'إيتش', 'آش', 'إتش'], answer: 1, explain: 'اسمه aitch، ويُنطق إيتش.' },
            { question: 'أي حرف اسمه "جيه"؟', options: ['G', 'J', 'Y', 'Z'], answer: 1, explain: 'G اسمه "جي"، وJ اسمه "جيه". لا تخلط بينهما عند التهجئة.' },
            { question: 'كم حرفاً متحركاً في الإنجليزية؟', options: ['3', '5', '7', '21'], answer: 1, explain: 'A E I O U، وY تعمل متحركاً أحياناً.' },
            { question: 'ما اسم W؟', options: ['واو', 'ڤي', 'دَبِلْيو', 'دبل ڤي'], answer: 2, explain: 'double u أي "U مزدوجة".' },
          ],
        },
      ],
    },
    {
      id: 'tricky',
      title: 'الحروف التي يخلط بينها العرب',
      tocLabel: 'حروف تخلط بينها',
      intro: 'ستة أخطاء شائعة، ولكل منها مثال تسمع فيه الفرق.',
      blocks: [
        {
          type: 'rules',
          lang: 'en',
          items: [
            { icon: 'warning', text: 'p بنفَس بلا اهتزاز، وb مع اهتزاز.', example: { term: 'pear / bear', meaning: 'كمثرى / دب' } },
            { icon: 'warning', text: 'v مثل ف لكن مع اهتزاز في الحلق.', example: { term: 'van / fan', meaning: 'شاحنة صغيرة / مروحة' } },
            { icon: 'chat', text: 'e في pen غير i في pin.', example: { term: 'pen / pin', meaning: 'قلم / دبوس' } },
            { icon: 'info', text: 'بعض الحروف تُكتب ولا تُنطق.', example: { term: 'know · write · lamb', meaning: 'يعرف · يكتب · حَمَل' } },
            { icon: 'idea', text: 'c = س قبل e وi وy، وك في غيرها.', example: { term: 'city / cat', meaning: 'مدينة / قطة' } },
            { icon: 'language', text: 'th صوتان: ث وذ.', example: { term: 'think / this', meaning: 'يفكر / هذا' } },
          ],
        },
      ],
      more: {
        title: 'لماذا نخلط بين هذه الحروف؟',
        text: [
          'العربية ليس فيها p ولا v، فيعوّضهما المتعلم بأقرب صوت يعرفه: ب وف. الفرق في الاهتزاز: ضع إصبعك على حلقك وقل b ثم p، ستحس بالاهتزاز مع الأولى فقط. وكذلك v مع اهتزاز وf بلا اهتزاز.',
          'e القصيرة (pen) أوسع قليلاً من i القصيرة (pin)، ومن يخلط بينهما يقول "قلم" وهو يريد "دبوس". تدرّب على أزواج مثل bed/bid وset/sit.',
          'من الحروف الصامتة الشائعة: k قبل n (know, knife)، وw قبل r (write, wrong)، وb بعد m (lamb, climb)، وh في hour وhonest.',
        ],
      },
    },
    {
      id: 'spell-name',
      title: 'كيف تتهجّى اسمك بالإنجليزية؟',
      tocLabel: 'تهجئة اسمك',
      intro: 'قل اسم كل حرف وحده. هذه الجمل تسمعها في المطار والهاتف والمكتب.',
      blocks: [
        {
          type: 'wordList',
          lang: 'en',
          speak: true,
          items: [
            { word: 'How do you spell your name?', meaning: 'كيف تتهجّى اسمك؟', say: 'هاو دو يو سْپِل يور نيم؟' },
            { word: 'Can you spell that, please?', meaning: 'هل تتهجّاه من فضلك؟', say: 'كان يو سْپِل ذات، پْليز؟' },
            { word: 'M-O-H-A-M-E-D', meaning: 'محمد حرفاً حرفاً', say: 'إم، أو، إيتش، إيه، إم، إي، دي' },
            { word: 'double L', meaning: 'حرفا L متتاليان', say: 'دَبِل إل', note: 'Sally تتهجّاها: S-A-double L-Y.' },
            { word: 'capital A', meaning: 'حرف A كبير', say: 'كاپِتَل إيه' },
            { word: 'B for Beirut', meaning: 'B كما في Beirut', say: 'بي فور بيروت', note: 'على الهاتف تقول كلمة بعد الحرف حتى لا يُسمع P أو D.' },
          ],
        },
      ],
      more: {
        text: [
          'اكتب اسمك كما هو في جواز سفرك وتهجّه بالترتيب نفسه، لأن الاسم العربي الواحد يُكتب بالإنجليزية بأكثر من طريقة (Mohamed وMohammed وMuhammad).',
          'أكثر الحروف التي تختلط على الهاتف: B وP وD وT وM وN. قل بعد كل واحد منها كلمة معروفة، مثل "M for Mary" أو "N for Nadia".',
        ],
      },
    },
    {
      id: 'quiz',
      title: 'الجولة الأخيرة: 5 أسئلة عن الأصوات',
      tocLabel: 'الاختبار الأخير',
      intro: 'أجب عنها كلها صحيحاً وقد أتقنت الحروف.',
      blocks: [
        {
          type: 'quiz',
          items: [
            { question: 'أي كلمة تبدأ بصوت پ (p)؟', options: ['bear', 'pear', 'fan', 'van'], answer: 1, explain: 'pear تعني كمثرى، وbear تعني دب.' },
            { question: 'ما الحرف الصامت في know؟', options: ['n', 'o', 'k', 'w'], answer: 2, explain: 'k قبل n في أول الكلمة لا تُنطق: نو.' },
            { question: 'كيف يُنطق c في city؟', options: ['ك', 'س', 'تش', 'ش'], answer: 1, explain: 'قبل e وi وy يُنطق c س.' },
            { question: 'ما اسم Z في الإنجليزية الأمريكية؟', options: ['زِد', 'زي', 'زاي', 'زيتا'], answer: 1, explain: 'زي في أمريكا، وزِد في بريطانيا.' },
            { question: 'أي زوج يختلف في صوت ڤ وف؟', options: ['pen / pin', 'cap / cape', 'van / fan', 'city / cat'], answer: 2 },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'كم عدد الحروف الإنجليزية؟',
      answer:
        'الحروف الإنجليزية 26 حرفاً من A إلى Z: خمسة حروف متحركة (A E I O U) و21 حرفاً ساكناً، وY تعمل متحركاً في كلمات مثل my وhappy.',
    },
    {
      question: 'كيف أنطق الحروف الإنجليزية بالعربي؟',
      answer:
        'A إيه، B بي، C سي، D دي، E إي، F إف، G جي، H إيتش، I آي، J جيه، K كيه، L إل، M إم، N إن، O أو، P پي، Q كيو، R آر، S إس، T تي، U يو، V ڤي، W دَبِلْيو، X إكس، Y واي، Z زِد (أو زي في أمريكا).',
    },
    {
      question: 'هل حرف Z يُنطق "زِد" أم "زي"؟',
      answer:
        'الاثنان صحيحان: zed (زِد) في بريطانيا وكندا وأستراليا، وzee (زي) في الولايات المتحدة. اختر واحداً والتزم به.',
    },
    {
      question: 'ما الفرق بين اسم الحرف وصوته؟',
      answer:
        'الاسم ما تقوله وأنت تتهجّى، والصوت ما يُسمع داخل الكلمة. اسم C "سي"، لكن صوته في cat ك. لذلك تعلّم الاثنين معاً.',
    },
    {
      question: 'لماذا يصعب على العرب نطق p وv؟',
      answer:
        'لأن العربية لا تحتوي على هذين الصوتين، فيُستبدلان بالباء والفاء. الفرق أن b وv فيهما اهتزاز في الحلق، وp وf بلا اهتزاز. تدرّب على pear/bear وvan/fan.',
    },
    {
      question: 'كيف يُنطق حرف H بالإنجليزية؟',
      answer:
        'يُنطق "إيتش" (aitch) كما في قاموسي كامبريدج وأكسفورد. وقد تسمع "هيتش" في بعض اللهجات، لكن إيتش هو الأشيع.',
    },
  ],
  sources: [
    { label: 'قاموس كامبريدج: vowel (المتحركة a e i o u)', url: 'https://dictionary.cambridge.org/dictionary/english/vowel', checked: '2026-12-22' },
    { label: 'قاموس كامبريدج: zed (بريطاني)', url: 'https://dictionary.cambridge.org/dictionary/english/zed', checked: '2026-12-22' },
    { label: 'قاموس كامبريدج: zee (أمريكي)', url: 'https://dictionary.cambridge.org/dictionary/english/zee', checked: '2026-12-22' },
    { label: 'قاموس أكسفورد للمتعلمين: aitch (نطق H)', url: 'https://www.oxfordlearnersdictionaries.com/definition/english/aitch', checked: '2026-12-22' },
    { label: 'قاموس أكسفورد للمتعلمين: vowel', url: 'https://www.oxfordlearnersdictionaries.com/definition/english/vowel', checked: '2026-12-22' },
    { label: 'قاموس كامبريدج: silent (الحروف الصامتة)', url: 'https://dictionary.cambridge.org/dictionary/english/silent', checked: '2026-12-22' },
  ],
  related: [
    { href: '/learn/french/alphabet', title: 'الحروف الفرنسية مع النطق', description: 'الحروف نفسها بأسماء وأصوات مختلفة، والعلامات é وè وç.' },
    { href: '/learn/german/numbers', title: 'الأرقام بالألماني', description: 'من 0 إلى مليون مع محوّل يكتب أي رقم بالحروف.' },
    { href: '/learn/french/days-of-the-week', title: 'أيام الأسبوع بالفرنسي', description: 'lundi إلى dimanche مع النطق العربي.' },
    { href: '/learn', title: 'كل دروس اللغات', description: 'دروس قصيرة مع النطق بالعربي واختبار في آخر كل درس.' },
  ],
};
