// Country configs for the shared hourly minimum-wage page (MinimumWageCountryPage): Netherlands,
// United Kingdom. Figures come only from minimum-wage-data.js; copy builders receive the picked
// entries so every sentence follows the data. Germany and Turkey keep their own pages (Minijob /
// net-from-gross specifics).
import {
  NL_MIN_WAGE,
  UK_MIN_WAGE,
  formatMoney,
  monthlyFromHourly,
  yearOf,
} from '@/lib/calculators/minimum-wage-data';

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function dateLabelAr(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_AR[m - 1]} ${y}`;
}

function pct(part, whole) {
  return Math.round((part / whole) * 1000) / 10;
}

export const MINIMUM_WAGE_COUNTRIES = {
  'minimum-wage-netherlands': {
    countryAr: 'هولندا',
    table: NL_MIN_WAGE,
    currency: 'يورو',
    adultKey: '21+',
    bands: [
      { key: '21+', label: '21 سنة فأكثر' },
      { key: '20', label: '20 سنة' },
      { key: '19', label: '19 سنة' },
      { key: '18', label: '18 سنة' },
      { key: '17', label: '17 سنة' },
      { key: '16', label: '16 سنة' },
      { key: '15', label: '15 سنة' },
    ],
    presets: [12, 24, 32, 36, 38, 40],
    defaultHours: 38,
    monthlyHours: [40, 38, 36, 32, 24, 12],
    historyFrom: '2024-01-01',
    build({ headline, previous }) {
      const y = yearOf(headline);
      const a = headline.bands['21+'];
      const full38 = formatMoney(monthlyFromHourly(a, 38));
      const youth = ['20', '19', '18'].map((k) => `${k} سنة: ${pct(headline.bands[k], a)}%`).join('، ');
      return {
        extraNote: 'أضف إليها بدل الإجازة (vakantiegeld): 8% على الأقل من راتبك الإجمالي، يُدفع عادة مرة في السنة.',
        verdictTail: `بدوام 38 ساعة أسبوعياً يعني ذلك ${full38} يورو إجمالي في الشهر. يُعدَّل الرقم مرتين في السنة: 1 يناير و1 يوليو.`,
        blocksTitle: 'ما الذي يجب أن تعرفه عن الحد الأدنى للأجور في هولندا؟',
        blocks: [
          { title: 'أجر ساعة، لا راتب شهري', body: 'منذ 2024 تحدد هولندا الحد الأدنى بالساعة فقط، فراتبك الشهري يتبع ساعات عقدك. عقود الدوام الكامل في هولندا تكون عادة 36 أو 38 أو 40 ساعة.' },
          { title: 'أجر الشباب نسبة من أجر البالغ', body: `من هم دون 21 سنة يأخذون نسبة من أجر البالغ (${youth}).${headline.from === '2027-01-01' ? ' في 1 يناير 2027 رُفعت هذه النسب، فزاد أجر من عمره 18 إلى 20 سنة أكثر بكثير من زيادة البالغين.' : ''}` },
          { title: 'بدل الإجازة 8%', body: 'فوق الأجر الشهري تستحق بدل إجازة (vakantiegeld) لا يقل عن 8% من راتبك الإجمالي السنوي. أغلب أصحاب العمل يدفعونه مرة واحدة في مايو أو يونيو.' },
          { title: 'يشمل الأجانب والعمل الجزئي', body: 'كل موظف بعقد عمل في هولندا يستحقه، مهما كانت جنسيته، بدوام كامل أو جزئي أو عن طريق مكتب توظيف. لا يشمل العامل المستقل (zzp)، ولا التدريب التعليمي (stage) الذي هدفه التعلم لا العمل.' },
        ],
        faqItems: [
          {
            question: `كم الحد الأدنى للأجور في هولندا ${y}؟`,
            answer: `الحد الأدنى للأجور في هولندا ${formatMoney(a)} يورو إجمالي للساعة لمن عمره 21 سنة فأكثر، من ${dateLabelAr(headline.from)}${previous ? `، بعد ${formatMoney(previous.bands['21+'])} يورو قبله` : ''}. من هم أصغر يأخذون أجراً أقل حسب العمر، والجدول الكامل في الصفحة.`,
          },
          {
            question: 'كم الحد الأدنى للأجور في هولندا في الشهر؟',
            answer: `لا يوجد رقم شهري رسمي منذ 2024، لأن القانون يحدد أجر الساعة. بعقد 38 ساعة أسبوعياً يكون راتبك ${full38} يورو إجمالي في الشهر على الأقل، وبعقد 40 ساعة ${formatMoney(monthlyFromHourly(a, 40))} يورو. أدخل ساعاتك في الحاسبة لترى رقمك.`,
          },
          {
            question: 'كم الحد الأدنى للأجور في هولندا بعد خصم الضرائب؟',
            answer: 'الصافي يختلف حسب وضعك، لأن الضريبة على الراتب (loonheffing) تُخفف بخصومات ضريبية (heffingskortingen) تعتمد على دخلك السنوي وهل تطبّقها عند صاحب عمل واحد. لذلك لا نعطي رقماً صافياً واحداً. كشف راتبك (loonstrook) يبين الصافي بالضبط، وحاسبة مصلحة الضرائب الهولندية تعطيك تقديراً.',
          },
          {
            question: 'كم الحد الأدنى للأجور في هولندا للشباب تحت 21 سنة؟',
            answer: `أجر من هم دون 21 سنة نسبة من أجر البالغ: ${youth}، وينخفض أكثر لمن عمره 15 إلى 17 سنة. الأرقام لكل عمر في قسم "حسب العمر" أعلى الصفحة.`,
          },
          {
            question: 'متى يرتفع الحد الأدنى للأجور في هولندا؟',
            answer: 'مرتين في السنة: 1 يناير و1 يوليو، حسب متوسط زيادة الأجور في الاتفاقيات الجماعية. تنشر الحكومة الهولندية الرقم الجديد قبل كل موعد ببضعة أشهر، ونضيفه هنا فور نشره.',
          },
          {
            question: 'هل يحق للأجنبي الحد الأدنى للأجور في هولندا؟',
            answer: 'نعم، كل موظف بعقد عمل في هولندا يستحقه مهما كانت جنسيته، بما في ذلك العمل الجزئي والعمل عن طريق مكاتب التوظيف. إذا دفع لك صاحب العمل أقل، فمفتشية العمل الهولندية (Nederlandse Arbeidsinspectie) هي الجهة التي تراقب ذلك.',
          },
        ],
        searchProfile: {
          priorityQueries: [`الحد الأدنى للأجور في هولندا ${y}`, 'الحد الأدنى للأجور في هولندا في الشهر', 'الحد الادنى للاجور في هولندا بعد خصم الضرائب'],
          questionQueries: ['كم الحد الأدنى للأجور في هولندا للشباب', 'متى يرتفع الحد الأدنى للأجور في هولندا'],
          temporalQueries: [`minimumloon ${y}`],
          schemaAbout: ['الحد الأدنى للأجور', 'minimumloon', 'رواتب هولندا'],
        },
        sources: [
          { label: `Rijksoverheid — Bedragen minimumloon ${y}`, href: `https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-${y}` },
          { label: 'Rijksoverheid — Bedragen minimumloon 2026', href: 'https://www.rijksoverheid.nl/themas/werk/minimumloon/bedragen-minimumloon/bedragen-minimumloon-2026' },
        ],
      };
    },
  },
  'minimum-wage-uk': {
    countryAr: 'بريطانيا',
    table: UK_MIN_WAGE,
    currency: 'جنيه',
    adultKey: '21+',
    bands: [
      { key: '21+', label: '21 سنة فأكثر' },
      { key: '18-20', label: '18 إلى 20 سنة' },
      { key: '16-17', label: '16 إلى 17 سنة' },
      { key: 'apprentice', label: 'متدرب (Apprentice)' },
    ],
    presets: [16, 20, 30, 37.5, 40],
    defaultHours: 37.5,
    monthlyHours: [40, 37.5, 35, 30, 20, 16],
    historyFrom: '2021-04-01',
    build({ headline, previous }) {
      const y = yearOf(headline);
      const a = headline.bands['21+'];
      const m375 = formatMoney(monthlyFromHourly(a, 37.5));
      return {
        extraNote: '',
        verdictTail: `بدوام 37.5 ساعة أسبوعياً يعني ذلك ${m375} جنيه إجمالي في الشهر. تتغير الأرقام كل سنة في 1 أبريل.`,
        blocksTitle: 'ما الذي يجب أن تعرفه عن الحد الأدنى للأجور في بريطانيا؟',
        blocks: [
          { title: 'أجر المعيشة الوطني (National Living Wage)', body: 'هو اسم الحد الأدنى لمن عمره 21 سنة فأكثر. قبل أبريل 2024 كان يبدأ من عمر 23، وقبل 2021 من عمر 25، لذلك تجد أرقاماً قديمة مختلفة الأعمار.' },
          { title: 'رقم واحد في كل بريطانيا', body: 'الحد الأدنى نفسه في إنجلترا واسكتلندا وويلز وأيرلندا الشمالية، وفي لندن أيضاً. أجر لندن للمعيشة (London Living Wage) الذي تسمع عنه أجر طوعي تلتزم به بعض الشركات، وليس حداً قانونياً.' },
          { title: 'أجر المتدرب', body: 'المتدرب (Apprentice) يأخذ أجر المتدرب إذا كان دون 19 سنة أو في السنة الأولى من تدريبه. بعدها يأخذ أجر فئته العمرية.' },
          { title: 'يشمل الأجانب وعقود الساعات الصفرية', body: 'يستحقه كل عامل في بريطانيا مهما كانت جنسيته: بدوام كامل أو جزئي، أو عن طريق وكالة، أو بعقد ساعات صفرية (zero-hours). لا يشمل العامل المستقل (self-employed) ولا التطوع الحقيقي.' },
          { title: 'إذا دُفع لك أقل', body: 'لك الحق في الفرق عن كل الفترة الماضية. هيئة الضرائب البريطانية (HMRC) هي التي تراقب الحد الأدنى، ويمكنك تقديم شكوى عبر موقع الحكومة البريطانية (الرابط في المصادر).' },
        ],
        faqItems: [
          {
            question: `كم الحد الأدنى للأجور في بريطانيا ${y}؟`,
            answer: `الحد الأدنى للأجور في بريطانيا ${formatMoney(a)} جنيه إجمالي للساعة لمن عمره 21 سنة فأكثر من ${dateLabelAr(headline.from)}${previous ? `، بعد ${formatMoney(previous.bands['21+'])} جنيه قبله` : ''}. لمن عمره 18 إلى 20 سنة ${formatMoney(headline.bands['18-20'])} جنيه، ولمن عمره 16 إلى 17 سنة وللمتدرب ${formatMoney(headline.bands['16-17'])} جنيه.`,
          },
          {
            question: 'كم الحد الأدنى للأجور في بريطانيا شهرياً؟',
            answer: `القانون يحدد أجر الساعة فقط. بدوام 37.5 ساعة أسبوعياً يكون راتبك ${m375} جنيه إجمالي في الشهر، وبدوام 40 ساعة ${formatMoney(monthlyFromHourly(a, 40))} جنيه. أدخل ساعاتك في الحاسبة لترى رقمك.`,
          },
          {
            question: 'كم الحد الأدنى للأجور في بريطانيا بعد الضرائب؟',
            answer: 'الصافي يعتمد على رمزك الضريبي (tax code) وعلى ما إذا كنت في اسكتلندا (لها شرائح ضريبة دخل مختلفة)، ويُقتطع منه ضريبة الدخل والتأمين الوطني (National Insurance) وغالباً اشتراك التقاعد في مكان العمل. أداة الحكومة البريطانية لتقدير ضريبة الدخل تعطيك الصافي بعد إدخال راتبك الإجمالي.',
          },
          {
            question: 'متى يرتفع الحد الأدنى للأجور في بريطانيا؟',
            answer: 'كل سنة في 1 أبريل. توصي لجنة الأجور المنخفضة (Low Pay Commission) بالأرقام في الخريف، وتعلنها الحكومة عادة في أكتوبر أو نوفمبر.',
          },
          {
            question: 'هل يحق للطالب أو الأجنبي الحد الأدنى للأجور في بريطانيا؟',
            answer: 'نعم، كل عامل يستحقه حسب عمره، طالباً كان أو أجنبياً، ما دام يعمل بشكل قانوني. التدريب الإلزامي ضمن الدراسة الجامعية في بريطانيا لا يُستحق عنه الحد الأدنى.',
          },
        ],
        searchProfile: {
          priorityQueries: [`الحد الأدنى للأجور في بريطانيا ${y}`, 'الحد الادنى للاجور في بريطانيا شهريا', 'الحد الأدنى للأجور في بريطانيا بعد الضرائب'],
          questionQueries: ['متى يرتفع الحد الأدنى للأجور في بريطانيا', 'كم أجر الساعة في بريطانيا'],
          temporalQueries: [`National Living Wage ${y}`],
          schemaAbout: ['الحد الأدنى للأجور', 'National Living Wage', 'رواتب بريطانيا'],
        },
        sources: [
          { label: 'GOV.UK — National Minimum Wage and National Living Wage rates', href: 'https://www.gov.uk/national-minimum-wage-rates' },
          { label: 'GOV.UK — LPC recommendations take the National Living Wage to £13.21', href: 'https://www.gov.uk/government/news/lpc-recommendations-take-the-national-living-wage-to-1321' },
          { label: 'GOV.UK — Pay and work rights (الشكوى)', href: 'https://www.gov.uk/pay-and-work-rights' },
          { label: 'GOV.UK — Estimate your Income Tax (تقدير الصافي)', href: 'https://www.gov.uk/estimate-income-tax' },
        ],
      };
    },
  },
};
