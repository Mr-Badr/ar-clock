import { CARDS_UPDATED, CARD_LINKS, makerPoints, sendSteps } from './shared.js';

/** Occasion shown first in the hub's card maker. Switch with the season (Eid al-Fitr from ~February). */
export const HUB_DEFAULT_OCCASION = 'new-year';
export const HUB_OCCASION_IDS = ['eid-al-fitr', 'eid-al-adha', 'birthday', 'new-baby', 'graduation', 'teacher', 'new-year'];

// Shown under the card maker (the maker itself must sit in the first screen).
const HUB_POINTS = [
  { icon: 'gift', title: 'سبع مناسبات', text: '15 تصميماً مرسوماً خصيصاً، عشرة منها للعيد.' },
  { icon: 'phone', title: 'مربع أو طولي', text: 'للمحادثات، أو للحالة والستوري.' },
  { icon: 'shield', title: 'خصوصيتك محفوظة', text: 'تُرسم البطاقة داخل جهازك فقط.' },
];

export const page = {
  section: 'cards',
  path: '/cards',
  title: 'بطاقات تهنئة باسمك: صمّم بطاقة لكل مناسبة مجاناً',
  description:
    'صمّم بطاقة تهنئة باسم من تحب في ثوانٍ: عيد الفطر وعيد الأضحى وعيد الميلاد والمولود والتخرج وشكر المعلم ورأس السنة. تحميل مجاني وإرسال مباشر على واتساب.',
  kicker: 'بطاقات التهنئة',
  h1: 'بطاقات تهنئة باسمك لكل مناسبة',
  lead: 'اختر المناسبة واكتب الاسم، وأرسل البطاقة على واتساب خلال ثوانٍ، مجاناً ومن دون تسجيل.',
  updated: CARDS_UPDATED,
  readingMinutes: 2,
  crumbs: [],
  sections: [
    { id: 'maker', title: 'صمّم بطاقتك الآن', blocks: [{ type: 'island', name: 'cardMaker' }, ...makerPoints(HUB_POINTS)] },
    {
      id: 'send',
      title: 'كيف ترسل البطاقة؟',
      blocks: [sendSteps({ statusHint: 'لحالة واتساب وستوري إنستغرام' })],
    },
  ],
  faq: [
    {
      question: 'هل بطاقات التهنئة مجانية؟',
      answer: 'نعم، كل البطاقات مجانية ومن دون تسجيل. في أسفل البطاقة سطر صغير باهت باسم الموقع فقط.',
    },
    {
      question: 'كيف أكتب الاسم على بطاقة التهنئة؟',
      answer: 'اكتب الاسم في خانة «اسم من تهنئه»، فيظهر على البطاقة فوراً. يمكنك إضافة اسمك ورسالة قصيرة، واختيار عبارة التهنئة والتصميم.',
    },
    {
      question: 'كيف أرسل البطاقة على واتساب؟',
      answer: 'على الجوال اضغط «أرسلها على واتساب» فتفتح قائمة المشاركة والصورة مرفقة. على الكمبيوتر نحمّل الصورة ونفتح واتساب ويب لترفقها.',
    },
    {
      question: 'هل توجد بطاقات للعيد باسم العائلة؟',
      answer: 'نعم، في بطاقات عيد الفطر وعيد الأضحى خيار «تهنئة لعائلة كاملة» يكتب «عائلة» قبل الاسم.',
    },
    {
      question: 'ما مقاس البطاقات؟',
      answer: 'المربع 1080 × 1080 بكسل، والطولي 1080 × 1920 بكسل، وكلاهما بصيغة PNG واضحة.',
    },
  ],
  sources: [],
  related: Object.values(CARD_LINKS),
};
