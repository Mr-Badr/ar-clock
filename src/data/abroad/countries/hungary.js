// Country hub data: /abroad/hungary. Only `status: 'live'` topics render as links;
// `status: 'planned'` topics are roadmap data and must never render (no href).

export const country = {
  slug: 'hungary',
  name: 'المجر',
  section: 'abroad',
  path: '/abroad/hungary',
  title: 'الدراسة في المجر: دليل عملي للعرب من مصادر رسمية',
  description:
    'دليلك العملي إلى المجر بالعربية: منحة الحكومة المجرية Stipendium Hungaricum، آخر موعد للتقديم والدول العربية المشمولة والراتب والوثائق. من الدليل الرسمي.',
  kicker: 'المغتربون · المجر',
  h1: 'المجر: دليلك العملي بالعربية',
  lead: 'تفكر في الدراسة في المجر؟ ابدأ من المنحة الحكومية المجرية، وكل معلومة هنا من دليلها الرسمي.',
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
          href: '/abroad/hungary/stipendium-hungaricum',
          title: 'منحة المجر Stipendium Hungaricum 2027/2028',
          description: 'آخر موعد 15 يناير 2027، والدول العربية المشمولة، والراتب والسكن بالأرقام الرسمية.',
          verified: '2026-12-22',
        },
      ],
    },
  ],
};

export default country;
