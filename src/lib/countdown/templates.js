/**
 * Ready-made countdown templates — one tap fills the title, theme, yearly
 * repeat and the message shown when the moment arrives. Shared by the server
 * page (crawlable template cards) and the client creator. Icons are mapped by
 * key in the components (lucide-react), never emoji.
 *
 * Order = most common MENA use first (wedding, exam, travel, birthday…).
 */

export const COUNTDOWN_TEMPLATES = [
  {
    key: 'wedding',
    label: 'زفاف',
    title: 'زفافنا',
    theme: 'rose',
    yearly: false,
    message: 'ألف مبروك! بارك الله لكما وبارك عليكما وجمع بينكما في خير.',
    heading: 'عداد تنازلي للزواج أو الخطوبة',
    body: 'اكتب اسم العروسين واختر يوم الزفاف، ثم أرسل الرابط في مجموعة العائلة ليتابع الجميع العد معك حتى ليلة العمر.',
  },
  {
    key: 'exam',
    label: 'امتحان',
    title: 'امتحاناتي',
    theme: 'violet',
    yearly: false,
    message: 'بالتوفيق! ركّز وتوكل على الله، تعبك لن يضيع.',
    heading: 'عداد تنازلي للامتحانات',
    body: 'ثبّت موعد أول امتحان وتابع الأيام الباقية للمراجعة. تحت العداد ترى كم أسبوعاً وكم جمعة بقيت، فتوزّع دراستك عليها.',
  },
  {
    key: 'graduation',
    label: 'تخرج',
    title: 'حفل تخرجي',
    theme: 'violet',
    yearly: false,
    message: 'مبروك التخرج! هذا اليوم ثمرة سنوات من التعب.',
    heading: 'عداد تنازلي للتخرج',
    body: 'عدّ الأيام حتى حفل التخرج وشارك الرابط مع دفعتك. عند حلول اليوم تظهر رسالة التهنئة التي كتبتها.',
  },
  {
    key: 'travel',
    label: 'سفر',
    title: 'رحلتنا',
    theme: 'sky',
    yearly: false,
    message: 'رحلة سعيدة! استمتع بكل لحظة وعُد بالسلامة.',
    heading: 'عداد تنازلي للسفر والإجازة',
    body: 'حدّد يوم الرحلة وساعة الإقلاع، وافتح العداد بملء الشاشة على الجوال أو التلفاز لتتابعه العائلة كلها.',
  },
  {
    key: 'homecoming',
    label: 'عودة مسافر',
    title: 'عودة الغالي',
    theme: 'sky',
    yearly: false,
    message: 'الحمد لله على السلامة! وصل الغالي.',
    heading: 'عداد تنازلي لعودة مسافر',
    body: 'لمن ينتظر عودة ابن أو زوج أو أخ من الغربة: عدّاد يحسب الأيام حتى لحظة اللقاء، وتستطيع مشاركته معه أيضاً.',
  },
  {
    key: 'birthday',
    label: 'عيد ميلاد',
    title: 'عيد ميلادي',
    theme: 'amber',
    yearly: true,
    message: 'كل عام وأنت بخير! سنة سعيدة مليئة بالخير.',
    heading: 'عداد تنازلي لعيد الميلاد',
    body: 'فعّل التكرار السنوي مرة واحدة، فينتقل العداد تلقائياً إلى عيد الميلاد التالي كل سنة دون أن تنشئ رابطاً جديداً.',
  },
  {
    key: 'anniversary',
    label: 'ذكرى سنوية',
    title: 'ذكرى زواجنا',
    theme: 'rose',
    yearly: true,
    message: 'كل عام وأنتما معاً في سعادة.',
    heading: 'عداد تنازلي لذكرى الزواج',
    body: 'ذكرى سنوية تتكرر كل عام بالتاريخ الميلادي أو الهجري، ولا تحتاج إلا إلى رابط واحد.',
  },
  {
    key: 'baby',
    label: 'موعد الولادة',
    title: 'موعد قدوم مولودنا',
    theme: 'paper',
    yearly: false,
    message: 'حمداً لله على السلامة! بارك الله لكم في الموهوب.',
    heading: 'عداد تنازلي لموعد الولادة',
    body: 'أدخل الموعد المتوقع للولادة وتابع الأسابيع الباقية. الموعد تقريبي، ويمكنك إنشاء عداد جديد إذا تغيّر.',
  },
  {
    key: 'umrah',
    label: 'عمرة أو حج',
    title: 'رحلة العمرة',
    theme: 'emerald',
    yearly: false,
    message: 'تقبّل الله منك، ورزقك القبول.',
    heading: 'عداد تنازلي لرحلة العمرة أو الحج',
    body: 'احسب الأيام حتى السفر إلى مكة، وأدخل التاريخ بالهجري إن كان موعد رحلتك محدداً به.',
  },
  {
    key: 'service',
    label: 'نهاية الخدمة',
    title: 'نهاية الخدمة العسكرية',
    theme: 'emerald',
    yearly: false,
    message: 'مبروك انتهاء الخدمة! يبدأ فصل جديد.',
    heading: 'عداد تنازلي لنهاية الخدمة العسكرية أو العقد',
    body: 'عدّاد للأيام الباقية من الخدمة أو العقد أو الإقامة، ويُظهر شريط التقدم كم قطعت من المدة منذ أنشأته.',
  },
  {
    key: 'launch',
    label: 'إطلاق مشروع',
    title: 'إطلاق مشروعنا',
    theme: 'night',
    yearly: false,
    message: 'انطلقنا! شكراً لكل من انتظر معنا.',
    heading: 'عداد تنازلي لإطلاق منتج أو مشروع',
    body: 'انشر رابط العداد على وسائل التواصل لتبني الترقب. معاينة الرابط تُظهر اسم الإطلاق والأيام الباقية في صورة واحدة.',
  },
];

const TEMPLATE_BY_KEY = new Map(COUNTDOWN_TEMPLATES.map((tpl) => [tpl.key, tpl]));

export function isCountdownTemplateKey(key) {
  return typeof key === 'string' && TEMPLATE_BY_KEY.has(key);
}

export function getCountdownTemplate(key) {
  return TEMPLATE_BY_KEY.get(key) || null;
}
