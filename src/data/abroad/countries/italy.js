// Country hub data: /abroad/italy. Only `status: 'live'` topics render as links;
// `status: 'planned'` topics are roadmap data and must never render (no href).

export const country = {
  slug: 'italy',
  name: 'إيطاليا',
  section: 'abroad',
  path: '/abroad/italy',
  title: 'العمل والعيش في إيطاليا: دليل عملي للعرب',
  description:
    'دليلك العملي إلى إيطاليا: عقود العمل ومواعيد التقديم، الخطوات حتى الإقامة، وكيف تحمي نفسك من النصب. من مصادر إيطالية رسمية وبلغة بسيطة.',
  kicker: 'المغتربون · إيطاليا',
  h1: 'إيطاليا: دليلك العملي للعمل والإقامة',
  lead: 'تفكر في العمل في إيطاليا؟ ابدأ من هنا. كل صفحة تجيب عن سؤال واحد، من مصادر إيطالية رسمية.',
  updated: '2026-12-21',
  crumbs: [{ name: 'المغتربون', path: '/abroad' }],
  groups: [
    {
      id: 'work',
      title: 'العمل',
      items: [
        {
          status: 'live',
          href: '/abroad/italy/work-contracts',
          title: 'عقود عمل إيطاليا: مواعيد التقديم والخطوات',
          description: 'أيام التقديم الأربعة بتوقيت بلدك، ومن يقدّم الطلب، وكيف تتجنب النصب.',
          verified: '2026-12-21',
        },
      ],
    },
  ],
};

export default country;
