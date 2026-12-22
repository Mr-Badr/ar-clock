// Country hub data: /abroad/germany. Only `status: 'live'` topics render as links;
// `status: 'planned'` topics are roadmap data (from the /abroad brief) and must never render.

export const country = {
  slug: 'germany',
  name: 'ألمانيا',
  section: 'abroad',
  path: '/abroad/germany',
  title: 'العيش في ألمانيا: دليل عملي للعرب من مصادر رسمية',
  description:
    'دليلك العملي إلى ألمانيا بالعربية: امتحان السواقة النظري واستبدال رخصتك، ثم الإقامة والمال والعمل. كل معلومة من مصدر ألماني رسمي وبلغة بسيطة.',
  kicker: 'المغتربون · ألمانيا',
  h1: 'ألمانيا: دليلك العملي بالعربية',
  lead: 'وصلت إلى ألمانيا أو تخطط لذلك؟ هنا إجابات واضحة عن أسئلتك العملية، كل واحدة في صفحة، ومن القانون الألماني نفسه.',
  updated: '2026-12-21',
  crumbs: [{ name: 'المغتربون', path: '/abroad' }],
  groups: [
    {
      id: 'driving',
      title: 'القيادة',
      items: [
        {
          status: 'live',
          href: '/abroad/germany/driving-theory-exam',
          title: 'امتحان السواقة النظري في ألمانيا بالعربي',
          description: 'عدد الأسئلة ونقاط الرسوب والرسوم، وكيف تتدرب رسمياً ومجاناً.',
          verified: '2026-12-21',
        },
        {
          status: 'planned',
          slug: 'driving-licence-exchange',
          title: 'استبدال رخصة القيادة في ألمانيا',
          description: 'الخطوات والأوراق لتحويل رخصة بلدك إلى رخصة ألمانية.',
        },
      ],
    },
    {
      id: 'residence',
      title: 'الإقامة',
      items: [
        {
          status: 'planned',
          slug: 'residence-permits',
          title: 'أنواع الإقامة في ألمانيا والإقامة الدائمة',
          description: 'أنواع تصاريح الإقامة وشروط الإقامة الدائمة.',
        },
        {
          status: 'planned',
          slug: 'family-reunification',
          title: 'لم الشمل في ألمانيا',
          description: 'من يحق له لم الشمل، والشروط والخطوات.',
        },
      ],
    },
    {
      id: 'money',
      title: 'المال والتأمين',
      items: [
        {
          status: 'planned',
          slug: 'health-insurance',
          title: 'التأمين الصحي في ألمانيا',
          description: 'الحكومي أم الخاص، وكم يكلفك.',
        },
        {
          status: 'planned',
          slug: 'bank-account',
          title: 'فتح حساب بنكي في ألمانيا',
          description: 'الأوراق المطلوبة وأسهل الطرق للقادم الجديد.',
        },
      ],
    },
  ],
};

export default country;
