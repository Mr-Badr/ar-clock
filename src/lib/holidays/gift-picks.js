/**
 * Amazon gift ideas per holiday event: gift *categories* with one honest line each and an Amazon
 * search link in the local store (affiliate tag from src/lib/affiliate-config.js). No product names,
 * prices or ratings: those change daily and would be claims we cannot keep true.
 * A block renders only when its store has an approved tag (empty tag = hidden).
 */
import { buildAmazonStoreOptions } from '@/lib/affiliate-config';

const MOTHER_PICKS = [
  {
    key: 'perfume',
    title: 'عطر أو مجموعة عطر',
    why: 'هدية لا تخطئ إن كنت تعرف ذوقها. إن لم تكن متأكداً فاختر مجموعة بأحجام صغيرة لتجرّب أكثر من رائحة.',
    q: { sa: 'مجموعة عطر نسائي هدية', uk: 'perfume gift set for women', fr: 'coffret parfum femme', de: 'Parfum Geschenkset Damen', nl: 'parfum cadeauset dames', se: 'parfym presentset dam', us: 'perfume gift set for women', ca: 'perfume gift set for women' },
  },
  {
    key: 'skincare',
    title: 'مجموعة عناية بالبشرة',
    why: 'مناسبة لكل الأعمار، ومجموعات الهدايا تأتي مغلّفة وجاهزة فلا تحتاج تغليفاً إضافياً.',
    q: { sa: 'مجموعة عناية بالبشرة هدية', uk: 'skincare gift set for mum', fr: 'coffret soin visage femme', de: 'Hautpflege Geschenkset Damen', nl: 'huidverzorging cadeauset', se: 'hudvård presentset', us: 'skincare gift set for mom', ca: 'skincare gift set for mom' },
  },
  {
    key: 'frame',
    title: 'إطار صور رقمي',
    why: 'تملؤه بصور العائلة من هاتفك وتضيف صوراً جديدة عن بُعد، وهو أجمل هدية إن كانت أمك تعيش بعيداً عنك.',
    q: { sa: 'إطار صور رقمي واي فاي', uk: 'digital photo frame wifi', fr: 'cadre photo numérique wifi', de: 'digitaler Bilderrahmen WLAN', nl: 'digitale fotolijst wifi', se: 'digital fotoram wifi', us: 'digital picture frame wifi', ca: 'digital picture frame wifi' },
  },
  {
    key: 'massager',
    title: 'جهاز تدليك للرقبة والكتفين',
    why: 'للأم التي تقضي يومها واقفة أو أمام الشاشة. اختر جهازاً بحرارة خفيفة ومؤقّت إطفاء تلقائي.',
    q: { sa: 'جهاز مساج للرقبة والكتف', uk: 'neck and shoulder massager', fr: 'appareil massage cou épaules', de: 'Nackenmassagegerät', nl: 'nekmassage apparaat', se: 'nackmassage apparat', us: 'neck and shoulder massager', ca: 'neck and shoulder massager' },
  },
  {
    key: 'bag',
    title: 'حقيبة يد',
    why: 'اختر لوناً محايداً (أسود، بيج، بني) يناسب ملابسها اليومية، وحجماً متوسطاً يتسع للهاتف والمحفظة.',
    q: { sa: 'شنطة يد نسائية', uk: 'women handbag', fr: 'sac à main femme', de: 'Handtasche Damen', nl: 'handtas dames', se: 'handväska dam', us: 'women handbag', ca: 'women handbag' },
  },
];

/** slug → store used on that page (the store of the country the reader lives in). */
const GIFT_PAGES = {
  'mothers-day': { market: 'sa', occasion: 'عيد الأم', heading: 'هدايا عيد الأم' },
  'mothers-day-uk': { market: 'uk', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في بريطانيا' },
  'mothers-day-france': { market: 'fr', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في فرنسا' },
  'mothers-day-germany': { market: 'de', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في ألمانيا' },
  'mothers-day-netherlands': { market: 'nl', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في هولندا' },
  'mothers-day-sweden': { market: 'se', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في السويد' },
  'mothers-day-usa': { market: 'us', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في أمريكا' },
  'mothers-day-canada': { market: 'ca', occasion: 'عيد الأم', heading: 'هدايا عيد الأم في كندا' },
};

/**
 * @returns {null | { occasion: string, heading: string, store: string, picks: { key: string, title: string, why: string, href: string }[] }}
 */
export function getGiftPicks(slug) {
  const page = GIFT_PAGES[slug];
  if (!page) return null;
  const picks = MOTHER_PICKS.map((p) => {
    const [option] = buildAmazonStoreOptions({ [page.market]: p.q[page.market] });
    return option ? { key: p.key, title: p.title, why: p.why, href: option.href, store: option.store } : null;
  }).filter(Boolean);
  if (!picks.length) return null;
  return { occasion: page.occasion, heading: page.heading || `هدايا ${page.occasion}`, store: picks[0].store, picks };
}
