// Copy for the minimum-wage pages. Figures come from minimum-wage-data.js (never typed here as
// literals in a way that could drift): each builder takes the picked entries and returns strings.
import {
  DE_MIDIJOB_UPPER,
  TR_DAYS_PER_MONTH,
  TR_HOURS_PER_MONTH,
  formatMoney,
  hoursAr,
  minijobMaxWeeklyHours,
  monthlyFromHourly,
  yearOf,
} from '@/lib/calculators/minimum-wage-data';

/** @param {{ wage: { hourly: number, from: string }, minijob: { monthly: number }, previous: { hourly: number } | null }} p */
export function buildGermanyContent({ wage, minijob, previous }) {
  const y = yearOf(wage);
  const h = formatMoney(wage.hourly);
  const full = formatMoney(monthlyFromHourly(wage.hourly, 40));
  const maxMini = minijobMaxWeeklyHours(wage.hourly, minijob.monthly);
  return {
    faqItems: [
      {
        question: `كم الحد الأدنى للأجور في ألمانيا ${y}؟`,
        answer: `الحد الأدنى للأجور في ألمانيا ${h} يورو إجمالي (Brutto) عن كل ساعة عمل من 1 يناير ${y}${previous ? `، بعد ${formatMoney(previous.hourly)} يورو في السنة السابقة` : ''}. الرقم محدد في المرسوم الخامس لتعديل الحد الأدنى للأجور (MiLoV5) ويسري على كل عامل بالغ في ألمانيا مهما كانت جنسيته.`,
      },
      {
        question: 'كم الحد الأدنى للأجور في ألمانيا في الشهر؟',
        answer: `لا يوجد رقم شهري رسمي، لأن القانون يحدد أجر الساعة فقط. إذا كنت تعمل 40 ساعة في الأسبوع فراتبك الإجمالي لا يقل عن ${full} يورو في الشهر (${h} × 40 ساعة × 52 أسبوعاً ÷ 12 شهراً). أدخل ساعاتك في الحاسبة أعلى الصفحة لترى رقمك أنت.`,
      },
      {
        question: 'كم الحد الأدنى للأجور في ألمانيا بعد الضرائب؟',
        answer: 'الصافي يختلف من شخص لآخر، لأنه يعتمد على فئتك الضريبية (Steuerklasse)، ونسبة الاشتراك الإضافي في صندوق تأمينك الصحي، وهل أنت عضو في كنيسة، وهل لديك أطفال. يُقتطع من الإجمالي اشتراك التقاعد والبطالة والتأمين الصحي وتأمين الرعاية، ثم ضريبة الدخل. لتعرف صافيك بدقة استخدم حاسبة وزارة المالية الألمانية الرسمية (الرابط في قسم المصادر)، وأدخل فيها الراتب الإجمالي الذي تعطيك إياه حاسبتنا.',
      },
      {
        question: `كم حد الميني جوب ${y}؟`,
        answer: `حد الميني جوب (Minijob) ${minijob.monthly} يورو في الشهر من 1 يناير ${y}. هذا الحد مربوط بالحد الأدنى للأجور: أجر 10 ساعات أسبوعياً على مدى 13 أسبوعاً مقسوماً على 3 أشهر، مقرّباً لأعلى. بأجر ${h} يورو تستطيع أن تعمل حتى ${hoursAr(maxMini)} في الأسبوع تقريباً دون أن تتجاوز الحد.`,
      },
      {
        question: 'هل الحد الأدنى للأجور في ألمانيا يشمل الطلاب والأجانب؟',
        answer: 'نعم. يشمل كل عامل عمره 18 سنة أو أكثر، سواء كان ألمانياً أو أجنبياً، بدوام كامل أو جزئي أو ميني جوب أو عمل موسمي. الطالب الذي يعمل بجانب دراسته يأخذ الحد الأدنى كاملاً. الاستثناء هو التدريب الإلزامي ضمن الدراسة، والتدريب الاختياري حتى 3 أشهر.',
      },
      {
        question: 'من لا يشمله الحد الأدنى للأجور في ألمانيا؟',
        answer: 'تنص المادة 22 من قانون الحد الأدنى للأجور على استثناءات محددة: من هم دون 18 سنة ولم يكملوا تدريباً مهنياً، والمتدربون في التدريب المهني (Azubi) لأن لهم حداً أدنى خاصاً بهم، والتدريب الإلزامي ضمن الدراسة، والتدريب الاختياري حتى 3 أشهر، والعاطل عن العمل لفترة طويلة في أول 6 أشهر من عمله الجديد، والعمل التطوعي.',
      },
      {
        question: 'متى يرتفع الحد الأدنى للأجور في ألمانيا مرة أخرى؟',
        answer: 'تقرر لجنة الحد الأدنى للأجور (Mindestlohnkommission) الزيادة القادمة كل سنتين، وقرارها التالي مستحق حتى 30 يونيو 2027 للرقم الذي يبدأ من 1 يناير 2028. نضيف الرقم الجديد هنا فور صدور المرسوم.',
      },
      {
        question: 'ماذا أفعل إذا كان صاحب العمل يدفع أقل من الحد الأدنى؟',
        answer: 'لك الحق في الفرق عن كل ساعة عملتها، ولا يجوز التنازل عنه في العقد. احتفظ بسجل ساعات عملك وكشوف الراتب، واطلب الفرق كتابياً. إذا رفض، يمكنك إبلاغ الجمارك الألمانية (Finanzkontrolle Schwarzarbeit) المسؤولة عن مراقبة الحد الأدنى، أو اللجوء إلى محكمة العمل.',
      },
    ],
    searchProfile: {
      priorityQueries: [
        `الحد الأدنى للأجور في ألمانيا ${y}`,
        'الحد الأدنى للأجور في ألمانيا في الشهر',
        'الحد الأدنى للأجور في ألمانيا بعد الضرائب',
        `حد الميني جوب ${y}`,
      ],
      questionQueries: [
        'كم الحد الأدنى للأجور في ألمانيا للساعة',
        'هل الحد الأدنى للأجور يشمل الطلاب',
        'من لا يشمله الحد الأدنى للأجور في ألمانيا',
      ],
      temporalQueries: [`Mindestlohn ${y}`, `Minijob Grenze ${y}`],
      schemaAbout: ['الحد الأدنى للأجور', 'Mindestlohn', 'الميني جوب', 'رواتب ألمانيا'],
    },
    sources: [
      { title: 'Fünfte Mindestlohnanpassungsverordnung (MiLoV5) — gesetze-im-internet.de', href: 'https://www.gesetze-im-internet.de/milov5/BJNR10C0A0025.html' },
      { title: 'Mindestlohngesetz §22 — الاستثناءات', href: 'https://www.gesetze-im-internet.de/milog/__22.html' },
      { title: 'Bundesregierung — Fragen und Antworten zum Mindestlohn', href: 'https://www.bundesregierung.de/breg-de/aktuelles/mindestlohn-faq-1688186' },
      { title: 'Minijob-Zentrale — Verdienstgrenze', href: 'https://www.minijob-zentrale.de/' },
      { title: 'BMF — Lohn- und Einkommensteuerrechner (حساب الصافي)', href: 'https://www.bmf-steuerrechner.de/' },
    ],
    midijobUpper: DE_MIDIJOB_UPPER,
  };
}

/**
 * @param {{ wage: { gross: number, net: number, from: string }, pending: { year: number, expected: string } | null, pendingOverdue: boolean }} p
 */
export function buildTurkeyContent({ wage, pending, pendingOverdue }) {
  const y = yearOf(wage);
  const target = pending ? pending.year : y;
  const net = formatMoney(wage.net);
  const gross = formatMoney(wage.gross);
  const statusAnswer = pending
    ? pendingOverdue
      ? `بدأ تطبيق الحد الأدنى الجديد لعام ${pending.year} في 1 يناير، وآخر رقم مسجل في هذه الصفحة هو رقم ${y}: ${net} ليرة صافي و${gross} ليرة إجمالي. راجع جدول وزارة العمل التركية في قسم المصادر للرقم الجديد.`
      : `لم يُعلن بعد. لجنة تحديد الحد الأدنى للأجور اجتمعت مرتين في ديسمبر دون رقم، والمتوقع إعلانه ${pending.expected} ليبدأ تطبيقه من 1 يناير ${pending.year}. حتى ذلك الحين يبقى المطبق رقم ${y}: ${net} ليرة صافي و${gross} ليرة إجمالي في الشهر. نحدّث هذه الصفحة يوم الإعلان.`
    : `الحد الأدنى للأجور في تركيا ${y} هو ${net} ليرة صافي و${gross} ليرة إجمالي في الشهر، ويُطبق من 1 يناير ${y}.`;
  return {
    faqItems: [
      { question: `كم الحد الأدنى للأجور في تركيا ${target}؟`, answer: statusAnswer },
      {
        question: 'كم الحد الأدنى للأجور في تركيا صافي؟',
        answer: `آخر رقم رسمي ${net} ليرة صافي في الشهر، وهو ما يصل إلى يدك. الصافي في تركيا يساوي الإجمالي ناقص 15% فقط: 14% اشتراك الضمان الاجتماعي (SGK) و1% تأمين البطالة. لا تُقتطع ضريبة دخل ولا ضريبة دمغة على مبلغ الحد الأدنى منذ 2022.`,
      },
      {
        question: 'كم الأجر اليومي وأجر الساعة في تركيا؟',
        answer: `الأجر اليومي الإجمالي = الراتب الشهري ÷ ${TR_DAYS_PER_MONTH} = ${formatMoney(wage.gross / TR_DAYS_PER_MONTH)} ليرة، وأجر الساعة الإجمالي = الراتب الشهري ÷ ${TR_HOURS_PER_MONTH} ساعة = ${formatMoney(wage.gross / TR_HOURS_PER_MONTH)} ليرة. الـ${TR_HOURS_PER_MONTH} ساعة هي الحساب المعتمد في تركيا لأسبوع عمل من 45 ساعة.`,
      },
      {
        question: 'متى يعلن الحد الأدنى للأجور في تركيا؟',
        answer: 'تعلنه لجنة تحديد الحد الأدنى للأجور عادة في النصف الثاني من ديسمبر، ويُنشر القرار في الجريدة الرسمية (Resmî Gazete) ويبدأ تطبيقه من 1 يناير. اللجنة تضم 15 عضواً: 5 عن الحكومة و5 عن أصحاب العمل و5 عن العمال. في بعض السنوات أُضيفت زيادة ثانية في يوليو، كما حدث في 2023.',
      },
      {
        question: 'هل الحد الأدنى للأجور في تركيا يشمل الأجانب والسوريين؟',
        answer: 'نعم. الحد الأدنى للأجور واحد لكل العاملين في تركيا بعقد عمل، أتراكاً كانوا أو أجانب، في كل المدن والقطاعات ولكل الأعمار. العامل الأجنبي يحتاج إذن عمل ساري، وصاحب العمل ملزم بدفع الحد الأدنى على الأقل وتسجيله في الضمان الاجتماعي.',
      },
      {
        question: 'لماذا يختلف الصافي عن الإجمالي في تركيا؟',
        answer: 'لأن صاحب العمل يقتطع حصتك من الضمان الاجتماعي (14%) وتأمين البطالة (1%) قبل أن يدفع لك. الإجمالي (brüt) هو الرقم المكتوب في العقد وأساس حساب الاشتراكات، والصافي (net) هو ما تستلمه فعلاً.',
      },
      {
        question: 'كم زاد الحد الأدنى للأجور في تركيا؟',
        answer: 'راجع جدول الزيادات أعلى الصفحة: يعرض الرقم الصافي والإجمالي لكل فترة منذ 2023 ونسبة الزيادة عن الفترة السابقة، محسوبة من الأرقام الرسمية نفسها.',
      },
    ],
    searchProfile: {
      priorityQueries: [
        `الحد الأدنى للأجور في تركيا ${target}`,
        'الحد الأدنى للأجور في تركيا صافي',
        'كم الحد الأدنى للأجور في تركيا',
        'الأجر اليومي في تركيا',
      ],
      questionQueries: [
        'متى يعلن الحد الأدنى للأجور في تركيا',
        'هل الحد الأدنى للأجور يشمل الأجانب في تركيا',
        'لماذا يختلف الصافي عن الإجمالي في تركيا',
      ],
      temporalQueries: [`asgari ücret ${target}`, `زيادة الحد الأدنى للأجور في تركيا ${target}`],
      schemaAbout: ['الحد الأدنى للأجور', 'asgari ücret', 'رواتب تركيا', 'الضمان الاجتماعي التركي'],
    },
    sources: [
      { title: 'Çalışma ve Sosyal Güvenlik Bakanlığı — Asgari Ücret', href: 'https://www.csgb.gov.tr/poco-pages/asgari-ucret/' },
      { title: 'Resmî Gazete — الجريدة الرسمية التركية', href: 'https://www.resmigazete.gov.tr/' },
      { title: 'SGK — Sosyal Güvenlik Kurumu', href: 'https://www.sgk.gov.tr/' },
    ],
  };
}
