// Section hub data: /abroad. Groups by country → topics. Only `status: 'live'` topics render as
// links; `status: 'planned'` topics are roadmap data and must never render (they carry no href).
// Use getLiveHub() from src/lib/abroad/routes.js before passing this to <HubPage>.

export const hub = {
  section: 'abroad',
  path: '/abroad',
  title: 'دليل المغتربين العرب في أوروبا: إيطاليا وألمانيا وأكثر',
  description:
    'أدلة عملية بالعربية للعمل والعيش في أوروبا: عقود عمل إيطاليا ومواعيدها، امتحان السواقة النظري في ألمانيا، والمزيد. من مصادر رسمية وبلغة بسيطة.',
  kicker: 'المغتربون',
  h1: 'دليل المغتربين العرب',
  lead: 'إجابات واضحة عن أسئلتك العملية في أوروبا، كل سؤال في صفحة، وكل معلومة من مصدر رسمي.',
  updated: '2026-12-21',
  crumbs: [],
  featured: [
    {
      href: '/abroad/italy/work-contracts',
      title: 'عقود عمل إيطاليا',
      description: 'أيام التقديم بتوقيت بلدك، ومن يقدّم الطلب فعلاً.',
    },
    {
      href: '/abroad/germany/driving-theory-exam',
      title: 'امتحان السواقة النظري في ألمانيا',
      description: 'الامتحان بالعربي، والنقاط، والتدريب الرسمي المجاني.',
    },
  ],
  groups: [
    {
      id: 'germany',
      country: 'germany',
      title: 'ألمانيا',
      href: '/abroad/germany',
      items: [
        {
          status: 'live',
          href: '/abroad/germany/driving-theory-exam',
          title: 'امتحان السواقة النظري في ألمانيا بالعربي',
          description: 'عدد الأسئلة ونقاط الرسوب والرسوم، وهل تُستبدل رخصة بلدك.',
        },
        { status: 'planned', slug: 'germany/driving-licence-exchange', title: 'استبدال رخصة القيادة في ألمانيا' },
        { status: 'planned', slug: 'germany/family-reunification', title: 'لم الشمل في ألمانيا' },
        { status: 'planned', slug: 'germany/residence-permits', title: 'أنواع الإقامة في ألمانيا والإقامة الدائمة' },
        { status: 'planned', slug: 'germany/health-insurance', title: 'التأمين الصحي في ألمانيا' },
        { status: 'planned', slug: 'germany/bank-account', title: 'فتح حساب بنكي في ألمانيا' },
      ],
    },
    {
      id: 'italy',
      country: 'italy',
      title: 'إيطاليا',
      href: '/abroad/italy',
      items: [
        {
          status: 'live',
          href: '/abroad/italy/work-contracts',
          title: 'عقود عمل إيطاليا: مواعيد التقديم والخطوات',
          description: 'أيام التقديم الأربعة بتوقيت بلدك، وكيف تتجنب النصب.',
        },
      ],
    },
    {
      id: 'belgium',
      country: 'belgium',
      title: 'بلجيكا',
      items: [{ status: 'planned', slug: 'belgium/taxes', title: 'الضرائب في بلجيكا' }],
    },
    {
      id: 'canada',
      country: 'canada',
      title: 'كندا',
      items: [{ status: 'planned', slug: 'canada/visa-work', title: 'تأشيرة العمل في كندا' }],
    },
    {
      id: 'sweden',
      country: 'sweden',
      title: 'السويد',
      items: [{ status: 'planned', slug: 'sweden/family-reunification', title: 'لم الشمل في السويد' }],
    },
  ],
};

export default hub;
