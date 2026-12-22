// IPIP 50-item Big-Five Factor Markers (Goldberg, 1992), public domain.
// Items, factor and keying: https://ipip.ori.org/new_ipip-50-item-scale.htm and
// https://ipip.ori.org/newBigFive5broadKey.htm (checked 2026-12-21).
// Public-domain statement: https://ipip.ori.org/newPermission.htm ("permission has already been
// automatically granted for any person to use IPIP items ... for any purpose").
//
// The Arabic wording is Miqatona's own translation (no third-party Arabic version was used).
// Every statement is written gender-neutral, first person, Modern Standard Arabic.
// `id` = the item's number in the official IPIP administration order (1–50); the test shows
// items in this order, which already rotates the five factors.
// `key`: '+' scored 1→5 as answered, '-' reverse-scored (6 − answer).

/** Factor ids, in IPIP factor order I–V. */
export const BIG_FIVE_FACTORS = Object.freeze([
  'extraversion',
  'agreeableness',
  'conscientiousness',
  'emotionalStability',
  'intellect',
]);

/** Short Arabic names, one-line descriptions and colour token family for the five factors. */
export const BIG_FIVE_FACTOR_INFO = Object.freeze({
  extraversion: {
    color: 'amber', // token family: var(--amber), var(--amber-subtle), var(--amber-text)
    name: 'الانبساط',
    alt: 'الاجتماعية والحيوية',
    oneLine: 'إلى أي حد تستمد طاقتك من الناس والحركة والكلام.',
    lowPole: 'الهدوء والتأمل',
    highPole: 'الاجتماعية والنشاط',
  },
  agreeableness: {
    color: 'green', // token family: var(--green), var(--green-subtle), var(--green-text)
    name: 'التوافق',
    alt: 'الود والتعاطف',
    oneLine: 'إلى أي حد تميل إلى الاهتمام بالآخرين والتعاطف معهم.',
    lowPole: 'الصراحة والاستقلال',
    highPole: 'الود والتعاطف',
  },
  conscientiousness: {
    color: 'blue', // token family: var(--blue), var(--blue-subtle), var(--blue-text)
    name: 'الانضباط',
    alt: 'يقظة الضمير والتنظيم',
    oneLine: 'إلى أي حد تحب النظام والتخطيط وإنهاء ما تبدأ.',
    lowPole: 'العفوية والمرونة',
    highPole: 'التنظيم والانضباط',
  },
  emotionalStability: {
    // No violet token exists and --info is the same blue as conscientiousness: a blue/red mix of
    // tokens (see PersonalityTest.module.css, TraitCards.module.css, result-card.js) keeps the five apart.
    color: 'violet',
    name: 'الاتزان الانفعالي',
    alt: 'الهدوء تحت الضغط',
    oneLine: 'إلى أي حد يبقى مزاجك ثابتاً حين تضغط عليك الظروف.',
    lowPole: 'الحساسية وسرعة التأثر',
    highPole: 'الهدوء تحت الضغط',
  },
  intellect: {
    color: 'gold', // token family: var(--gold), var(--gold-subtle), var(--gold-text)
    name: 'الانفتاح والخيال',
    alt: 'الفكر والخيال',
    oneLine: 'إلى أي حد تنجذب إلى الأفكار الجديدة والتأمل والخيال.',
    lowPole: 'العملية والواقعية',
    highPole: 'الخيال وحب الأفكار',
  },
});

/** Five-point answer scale (IPIP: Very Inaccurate … Very Accurate). */
export const BIG_FIVE_SCALE = Object.freeze([
  { value: 1, label: 'لا يصفني أبداً' },
  { value: 2, label: 'لا يصفني غالباً' },
  { value: 3, label: 'بين بين' },
  { value: 4, label: 'يصفني غالباً' },
  { value: 5, label: 'يصفني تماماً' },
]);

const E = 'extraversion';
const A = 'agreeableness';
const C = 'conscientiousness';
const S = 'emotionalStability';
const I = 'intellect';

/**
 * `en` keeps the original IPIP wording so the translation can be audited item by item.
 */
export const BIG_FIVE_ITEMS = Object.freeze([
  { id: 1, factor: E, key: '+', en: 'Am the life of the party.', ar: 'أكون مصدر الحيوية والمرح في التجمعات.' },
  { id: 2, factor: A, key: '-', en: 'Feel little concern for others.', ar: 'قلّما يشغلني ما يمر به الآخرون.' },
  { id: 3, factor: C, key: '+', en: 'Am always prepared.', ar: 'أكون مستعداً دائماً.' },
  { id: 4, factor: S, key: '-', en: 'Get stressed out easily.', ar: 'أتوتر بسهولة.' },
  { id: 5, factor: I, key: '+', en: 'Have a rich vocabulary.', ar: 'لديّ حصيلة واسعة من المفردات.' },
  { id: 6, factor: E, key: '-', en: "Don't talk a lot.", ar: 'لا أتكلم كثيراً.' },
  { id: 7, factor: A, key: '+', en: 'Am interested in people.', ar: 'أهتم بالناس.' },
  { id: 8, factor: C, key: '-', en: 'Leave my belongings around.', ar: 'أترك أغراضي هنا وهناك.' },
  { id: 9, factor: S, key: '+', en: 'Am relaxed most of the time.', ar: 'يبقى بالي هادئاً معظم الوقت.' },
  { id: 10, factor: I, key: '-', en: 'Have difficulty understanding abstract ideas.', ar: 'أجد صعوبة في فهم الأفكار المجردة.' },
  { id: 11, factor: E, key: '+', en: 'Feel comfortable around people.', ar: 'أشعر بالارتياح بين الناس.' },
  { id: 12, factor: A, key: '-', en: 'Insult people.', ar: 'أهين الناس.' },
  { id: 13, factor: C, key: '+', en: 'Pay attention to details.', ar: 'أنتبه إلى التفاصيل.' },
  { id: 14, factor: S, key: '-', en: 'Worry about things.', ar: 'أقلق على أموري.' },
  { id: 15, factor: I, key: '+', en: 'Have a vivid imagination.', ar: 'لديّ خيال واسع.' },
  { id: 16, factor: E, key: '-', en: 'Keep in the background.', ar: 'أبقى في الخلفية حين أكون بين الناس.' },
  { id: 17, factor: A, key: '+', en: "Sympathize with others' feelings.", ar: 'أتعاطف مع مشاعر الآخرين.' },
  { id: 18, factor: C, key: '-', en: 'Make a mess of things.', ar: 'أُحدث فوضى في أموري.' },
  { id: 19, factor: S, key: '+', en: 'Seldom feel blue.', ar: 'نادراً ما أشعر بالحزن والضيق.' },
  { id: 20, factor: I, key: '-', en: 'Am not interested in abstract ideas.', ar: 'لا تستهويني الأفكار المجردة.' },
  { id: 21, factor: E, key: '+', en: 'Start conversations.', ar: 'أبادر بفتح الحديث.' },
  { id: 22, factor: A, key: '-', en: "Am not interested in other people's problems.", ar: 'لا تعنيني مشكلات الآخرين.' },
  { id: 23, factor: C, key: '+', en: 'Get chores done right away.', ar: 'أنجز المهام اليومية فوراً دون تأجيل.' },
  { id: 24, factor: S, key: '-', en: 'Am easily disturbed.', ar: 'يضطرب هدوئي بسهولة.' },
  { id: 25, factor: I, key: '+', en: 'Have excellent ideas.', ar: 'تخطر لي أفكار ممتازة.' },
  { id: 26, factor: E, key: '-', en: 'Have little to say.', ar: 'ليس لديّ الكثير لأقوله.' },
  { id: 27, factor: A, key: '+', en: 'Have a soft heart.', ar: 'قلبي رقيق.' },
  { id: 28, factor: C, key: '-', en: 'Often forget to put things back in their proper place.', ar: 'كثيراً ما أنسى إعادة الأشياء إلى مكانها.' },
  { id: 29, factor: S, key: '-', en: 'Get upset easily.', ar: 'أتضايق بسهولة.' },
  { id: 30, factor: I, key: '-', en: 'Do not have a good imagination.', ar: 'خيالي محدود.' },
  { id: 31, factor: E, key: '+', en: 'Talk to a lot of different people at parties.', ar: 'أتحدث مع أشخاص كثيرين ومختلفين في المناسبات.' },
  { id: 32, factor: A, key: '-', en: 'Am not really interested in others.', ar: 'لا أهتم بالآخرين حقاً.' },
  { id: 33, factor: C, key: '+', en: 'Like order.', ar: 'أحب النظام والترتيب.' },
  { id: 34, factor: S, key: '-', en: 'Change my mood a lot.', ar: 'يتغير مزاجي كثيراً.' },
  { id: 35, factor: I, key: '+', en: 'Am quick to understand things.', ar: 'أفهم الأمور بسرعة.' },
  { id: 36, factor: E, key: '-', en: "Don't like to draw attention to myself.", ar: 'لا أحب أن ألفت الانتباه إليّ.' },
  { id: 37, factor: A, key: '+', en: 'Take time out for others.', ar: 'أخصص جزءاً من وقتي للآخرين.' },
  { id: 38, factor: C, key: '-', en: 'Shirk my duties.', ar: 'أتهرب من واجباتي.' },
  { id: 39, factor: S, key: '-', en: 'Have frequent mood swings.', ar: 'تنتابني تقلبات مزاجية متكررة.' },
  { id: 40, factor: I, key: '+', en: 'Use difficult words.', ar: 'أستخدم كلمات صعبة وغير مألوفة.' },
  { id: 41, factor: E, key: '+', en: "Don't mind being the center of attention.", ar: 'لا أمانع أن أكون محط الأنظار.' },
  { id: 42, factor: A, key: '+', en: "Feel others' emotions.", ar: 'أحسّ بما يشعر به الآخرون.' },
  { id: 43, factor: C, key: '+', en: 'Follow a schedule.', ar: 'ألتزم بجدول مواعيد.' },
  { id: 44, factor: S, key: '-', en: 'Get irritated easily.', ar: 'أنزعج بسهولة.' },
  { id: 45, factor: I, key: '+', en: 'Spend time reflecting on things.', ar: 'أقضي وقتاً في التأمل والتفكير في الأمور.' },
  { id: 46, factor: E, key: '-', en: 'Am quiet around strangers.', ar: 'يقل كلامي أمام الغرباء.' },
  { id: 47, factor: A, key: '+', en: 'Make people feel at ease.', ar: 'أجعل من حولي يشعرون بالراحة.' },
  { id: 48, factor: C, key: '+', en: 'Am exacting in my work.', ar: 'أحرص على الدقة التامة في عملي.' },
  { id: 49, factor: S, key: '-', en: 'Often feel blue.', ar: 'كثيراً ما أشعر بالحزن والضيق.' },
  { id: 50, factor: I, key: '+', en: 'Am full of ideas.', ar: 'رأسي مليء بالأفكار.' },
]);
