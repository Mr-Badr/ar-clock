// /abroad/scholarships — scholarship calendar: a status board (island, computed in the browser from
// scholarship-programs.js) plus how to read it, what to prepare and how to spot fake offers.
// Re-check every programme's dates on reviewBy; add a programme only with official dates.

import { getSiteUrl } from '../../lib/site-config.js';
import { SCHOLARSHIP_PROGRAMS, SCHOLARSHIP_SOURCES as S } from './scholarship-programs.js';

const PATH = '/abroad/scholarships';

export const page = {
  section: 'abroad',
  layout: 'app',
  schemaType: 'WebPage',
  path: PATH,
  title: 'تقويم المنح الدراسية 2027: المنح المفتوحة الآن ومواعيدها الرسمية',
  description:
    'تقويم المنح الدراسية الممولة بالكامل: أي منحة مفتوحة الآن وأيها تفتح قريباً، منحة المجر والمنحة التركية وكوريا وتشيفنينغ، بمواعيد من مواقعها الرسمية فقط.',
  keywords: ['المنح الدراسية', 'منح دراسية', 'منح دراسية مجانية 2027', 'منح ممولة بالكامل', 'منح ماجستير', 'مواعيد المنح الدراسية'],
  kicker: 'المغتربون · المنح الدراسية',
  h1: 'تقويم المنح الدراسية 2027',
  lead: 'أي منحة ممولة بالكامل مفتوحة الآن، وأيها تفتح قريباً، بمواعيد من مواقعها الرسمية فقط.',
  updated: '2026-12-22',
  verified: '2026-12-22',
  // Türkiye's 2027 announcement is due in early January; Hungary closes 15 Jan 2027.
  reviewBy: '2027-01-04',
  readingMinutes: 4,
  stats: [
    { icon: 'calendar', label: `${SCHOLARSHIP_PROGRAMS.length} منح بمواعيد موثقة` },
    { icon: 'official', label: 'من المواقع الرسمية فقط' },
  ],
  crumbs: [{ name: 'المغتربون', path: '/abroad' }],
  sections: [
    {
      id: 'now',
      title: 'أي منحة دراسية مفتوحة الآن؟',
      tocLabel: 'المفتوحة الآن',
      intro: 'باختصار: حالة كل منحة تُحسب من مواعيدها الرسمية لحظة فتحك الصفحة.',
      blocks: [{ type: 'island', name: 'scholarshipBoard' }],
    },
    {
      id: 'labels',
      title: 'ماذا تعني حالة كل منحة؟',
      tocLabel: 'معنى الحالة',
      intro: 'باختصار: "مؤكد" نشرته المنحة نفسها، و"متوقع" نقدّره من دوراتها السابقة.',
      blocks: [
        {
          type: 'cards',
          items: [
            { icon: 'check', title: 'مفتوحة الآن', text: 'الموعد أعلنته المنحة رسمياً، والتقديم جارٍ حتى الموعد المكتوب.' },
            { icon: 'calendar', title: 'تفتح قريباً', text: 'أُعلن موعد الفتح رسمياً، ولم يحن بعد.' },
            { icon: 'clock', title: 'متوقعة قريباً', text: 'لم يُعلن الموعد بعد، والتاريخ المكتوب تقدير من الدورات السابقة.' },
            { icon: 'info', title: 'مغلقة الآن', text: 'انتهت الدورة الحالية، ونكتب لك متى نتوقع الدورة القادمة.' },
          ],
        },
      ],
      more: {
        title: 'لماذا لا تجد DAAD أو Erasmus Mundus هنا؟',
        text: 'لأن مواعيدها تختلف من برنامج دراسي لآخر، ولا يوجد موعد رسمي واحد نستطيع أن نضعه لك بثقة. وكذلك منح اليابان (MEXT) والصين (CSC)، فموعدها يختلف من سفارة لأخرى. نضيف أي منحة فقط حين نتحقق من موعدها من مصدرها الرسمي.',
      },
    },
    {
      id: 'prepare',
      title: 'ماذا تجهّز قبل أن تفتح أي منحة؟',
      tocLabel: 'جهّز ملفك',
      intro: 'باختصار: نوافذ التقديم قصيرة، فالملف الجاهز قبلها هو ما يصنع الفرق.',
      blocks: [
        {
          type: 'checklist',
          tone: 'do',
          items: [
            { text: 'جواز سفر ساري المفعول، أو ابدأ إصداره الآن.' },
            { text: 'شهاداتك وكشوف درجاتك نسخاً رقمية واضحة، مع ترجمتها إن طلبتها المنحة.' },
            { text: 'اختبار لغة إن احتاجه برنامجك: احجز موعده مبكراً حتى تصلك النتيجة قبل الإغلاق.' },
            { text: 'مسودة رسالة تحفيز أو نية مكتوبة لتخصصك أنت، لا نموذج منسوخ.' },
            { text: 'بريد إلكتروني تقرأه يومياً، فكل الرسائل المهمة تصل عليه.' },
          ],
        },
        {
          type: 'resources',
          items: [
            {
              name: 'IELTS: الموقع الرسمي للاختبار',
              url: 'https://ielts.org/',
              description: 'مواعيد الاختبار ومراكزه في بلدك، ومواد تحضير رسمية.',
              badges: ['رسمي'],
            },
            {
              name: 'TOEFL: الموقع الرسمي',
              url: 'https://www.ets.org/toefl.html',
              description: 'التسجيل في الاختبار ومواد التحضير الرسمية.',
              badges: ['رسمي'],
            },
          ],
        },
      ],
    },
    {
      id: 'scams',
      title: 'كيف تميّز المنحة الحقيقية من الإعلان المضلل؟',
      tocLabel: 'تجنب النصب',
      intro: 'باختصار: المنح الحكومية تقدّم عليها بنفسك على موقعها، ولا أحد يضمنها لك.',
      blocks: [
        {
          type: 'checklist',
          tone: 'dont',
          items: [
            { text: 'لا تدفع لمن "يضمن" لك منحة. القرار للجان المنحة وحدها.' },
            { text: 'لا تقدّم إلا على الموقع الرسمي. المنحة التركية مثلاً تستقبل الطلبات على نظام TBBS فقط.' },
            { text: 'لا تحتاج وكالة. دليل منحة المجر يقول إن التقديم بلا تكاليف إضافية، وينصح بعدم التقديم عبر الوكالات.' },
            { text: 'لا تثق بموعد منشور قبل الإعلان الرسمي. قارن دائماً بموقع المنحة نفسها.' },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      question: 'ما المنح الدراسية المفتوحة الآن؟',
      answer:
        'عند آخر تحقق لنا في 22 ديسمبر 2026: منحة المجر (Stipendium Hungaricum) مفتوحة حتى 15 يناير 2027 الساعة 14:00 بتوقيت المجر. والمنحة التركية متوقعة من 10 يناير إلى 20 فبراير 2027، ومنحة كوريا للدراسات العليا متوقعة في فبراير 2027. الحالة في أعلى الصفحة تتحدث تلقائياً.',
    },
    {
      question: 'متى التقديم على المنحة التركية 2027؟',
      answer:
        'التقويم الرسمي يحدد 10 يناير – 20 فبراير كل سنة، وجاءت دورة 2026 في الأيام نفسها. إعلان 2027 لم يصدر حتى 22 ديسمبر 2026، فالموعد متوقع حتى تنشره المنحة.',
    },
    {
      question: 'متى يفتح التقديم على منحة تشيفنينغ؟',
      answer:
        'دورة 2027/2028 فُتحت في أغسطس 2026 وأغلقت في 6 أكتوبر 2026 الساعة 11:00 بتوقيت غرينتش. موعد الدورة القادمة لم يُعلن، ونتوقعه في أغسطس 2027 بناء على الدورة الأخيرة.',
    },
    {
      question: 'متى التقديم على منحة كوريا GKS 2027 للماجستير والدكتوراه؟',
      answer:
        'دليل 2027 لم يصدر بعد. في دورة 2026 نشرت السفارات الكورية الإعلان في فبراير، وأغلق مسار السفارة حتى 25 فبراير 2026. لذلك نتوقع دورة 2027 في فبراير، وكل سفارة تحدد موعدها.',
    },
    {
      question: 'هل هذه المنح ممولة بالكامل؟',
      answer:
        'المنحة التركية ومنحة كوريا وتشيفنينغ تغطي الرسوم والمعيشة. منحة المجر تعفيك من الرسوم وتعطيك راتباً وسكناً، لكن دليلها الرسمي يقول إن الراتب مساهمة لا تغطي كل مصاريف المعيشة.',
    },
  ],
  sources: [
    S.shNews,
    S.shCall,
    S.tbCalendar,
    S.tb2026,
    S.gks2026,
    S.cheveningTimeline,
    S.cheveningGovUk,
  ],
  related: [
    { href: '/abroad/hungary/stipendium-hungaricum', title: 'منحة المجر 2027/2028', description: 'الدليل الكامل: الدول المشمولة والراتب والوثائق.' },
    { href: '/abroad/turkey/turkiye-burslari-scholarship', title: 'المنحة التركية 2027', description: 'الشروط والراتب والخطوات والمقابلة.' },
    { href: '/abroad', title: 'دليل المغتربين العرب', description: 'أدلة عملية للعمل والدراسة والعيش في الخارج.' },
  ],
  disclaimer:
    'هذا التقويم معلومات عامة من المواقع الرسمية للمنح، ولسنا جهة تقديم. المواعيد قد تتغير، فتحقق دائماً من موقع المنحة قبل التقديم.',
  extraSchema: [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'المنح الدراسية ومواعيد التقديم',
      itemListElement: SCHOLARSHIP_PROGRAMS.map((program, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `${program.name} (${program.latin})`,
        url: program.guide ? `${getSiteUrl()}${program.guide}` : program.official,
      })),
    },
  ],
};

export default page;
