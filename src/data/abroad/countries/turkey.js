// Country hub data: /abroad/turkey. Only `status: 'live'` topics render as links;
// `status: 'planned'` topics are roadmap data and must never render (no href).

export const country = {
  slug: 'turkey',
  name: 'تركيا',
  section: 'abroad',
  path: '/abroad/turkey',
  title: 'الدراسة والعيش في تركيا: دليل عملي للعرب من مصادر رسمية',
  description:
    'دليلك العملي إلى تركيا بالعربية: المنحة التركية Türkiye Bursları بشروطها وراتبها وموعد التقديم، ثم المزيد عن الدراسة والإقامة. من المصادر التركية الرسمية.',
  kicker: 'المغتربون · تركيا',
  h1: 'تركيا: دليلك العملي بالعربية',
  lead: 'تفكر في الدراسة في تركيا؟ ابدأ من المنحة الحكومية التركية، وكل معلومة هنا من موقعها الرسمي.',
  updated: '2026-12-22',
  crumbs: [{ name: 'المغتربون', path: '/abroad' }],
  groups: [
    {
      id: 'study',
      title: 'الدراسة',
      href: '/abroad/scholarships',
      hrefLabel: 'تقويم المنح كاملاً',
      items: [
        {
          status: 'live',
          href: '/abroad/turkey/turkiye-burslari-scholarship',
          title: 'المنحة التركية 2027 (Türkiye Bursları)',
          description: 'الموعد المتوقع، شروط العمر والمعدل، الراتب الشهري، والخطوات حتى المقابلة.',
          verified: '2026-12-22',
        },
      ],
    },
  ],
};

export default country;
