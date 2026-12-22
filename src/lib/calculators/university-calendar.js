/**
 * Saudi university academic calendars, academic year 1448 AH (2026-2027).
 *
 * Every date below is copied from the university's own official calendar (page or PDF, see
 * `source` on each university) and was checked on `CHECKED_ON`. Nothing is estimated: if a
 * university has not published a semester, that semester is simply absent and the page says so
 * (`pendingNote`). Hijri dates are the university's own printed Hijri dates, stored as
 * 'YYYY-MM-DD' (Umm al-Qura) and formatted for display below.
 *
 * Event fields:
 *   id      unique within the university
 *   label   Arabic label shown to the reader
 *   kind    'study' | 'holiday' | 'exam' | 'registration' | 'end'
 *   start   ISO Gregorian date (YYYY-MM-DD)
 *   end     optional ISO end date for ranges (inclusive)
 *   hStart  Hijri start 'YYYY-MM-DD'
 *   hEnd    optional Hijri end
 *   note    optional short qualifier ("بعد نهاية دوام الخميس")
 *   key     true for the milestones shown as countdown chips
 *
 * NOTE ON THE HARDCODED YEAR: like saudi-school-calendar.js, the Hijri academic year (1448) is a
 * factual identifier here. Refresh this file when the universities publish 1449.
 */

export const CHECKED_ON = '2026-12-22';
export const ACADEMIC_YEAR_LABEL = '1448هـ (2026–2027م)';

export const UNIVERSITY_CALENDARS = [
  {
    slug: 'kau',
    name: 'جامعة الملك عبدالعزيز',
    shortName: 'جامعة المؤسس',
    city: 'جدة',
    abbr: 'KAU',
    source: {
      label: 'جامعة الملك عبدالعزيز: التقويم الأكاديمي للعام الجامعي 1448/1449هـ',
      href: 'https://www.kau.edu.sa/ar/academic-calendar',
      publishedLabel: 'آخر تحديث على صفحة الجامعة: 19 أكتوبر 2026',
    },
    semesters: [
      {
        key: 'first',
        title: 'الفصل الدراسي الأول',
        events: [
          { id: 's1-start', label: 'بداية الدراسة', kind: 'study', start: '2026-08-30', hStart: '1448-03-17' },
          { id: 's1-national', label: 'إجازة اليوم الوطني', kind: 'holiday', start: '2026-09-23', end: '2026-09-24', hStart: '1448-04-12', hEnd: '1448-04-13' },
          { id: 's1-autumn', label: 'بداية إجازة الخريف', kind: 'holiday', start: '2026-11-19', hStart: '1448-06-09', note: 'بعد نهاية دوام الخميس' },
          { id: 's1-resume', label: 'العودة بعد إجازة الخريف', kind: 'study', start: '2026-11-29', hStart: '1448-06-19' },
          { id: 's1-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2026-12-20', end: '2027-01-05', hStart: '1448-07-11', hEnd: '1448-07-27', key: true },
          { id: 's1-makeup', label: 'الاختبارات البديلة وإغلاق الفصل', kind: 'exam', start: '2027-01-06', end: '2027-01-07', hStart: '1448-07-28', hEnd: '1448-07-29' },
          { id: 's1-midyear', label: 'بداية إجازة منتصف العام', kind: 'holiday', start: '2027-01-07', hStart: '1448-07-29', note: 'بعد نهاية دوام الخميس', key: true },
        ],
      },
      {
        key: 'second',
        title: 'الفصل الدراسي الثاني',
        events: [
          { id: 's2-start', label: 'بداية الفصل الدراسي الثاني', kind: 'study', start: '2027-01-17', hStart: '1448-08-09', key: true },
          { id: 's2-founding', label: 'إجازة يوم التأسيس', kind: 'holiday', start: '2027-02-21', end: '2027-02-22', hStart: '1448-09-14', hEnd: '1448-09-15' },
          { id: 's2-fitr', label: 'بداية إجازة عيد الفطر', kind: 'holiday', start: '2027-02-25', hStart: '1448-09-18', note: 'بعد نهاية دوام الخميس', key: true },
          { id: 's2-fitr-back', label: 'العودة بعد إجازة عيد الفطر', kind: 'study', start: '2027-03-14', hStart: '1448-10-06' },
          { id: 's2-extra', label: 'إجازة إضافية', kind: 'holiday', start: '2027-03-21', hStart: '1448-10-13' },
          { id: 's2-adha', label: 'بداية إجازة عيد الأضحى', kind: 'holiday', start: '2027-04-29', hStart: '1448-11-22', note: 'بعد نهاية دوام الخميس', key: true },
          { id: 's2-adha-back', label: 'العودة بعد إجازة عيد الأضحى', kind: 'study', start: '2027-05-23', hStart: '1448-12-17' },
          { id: 's2-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2027-06-06', end: '2027-06-24', hStart: '1449-01-01', hEnd: '1449-01-19', key: true },
          { id: 's2-makeup', label: 'الاختبارات البديلة وإغلاق الفصل', kind: 'exam', start: '2027-06-27', end: '2027-07-01', hStart: '1449-01-22', hEnd: '1449-01-26' },
          { id: 's2-yearend', label: 'بداية إجازة نهاية العام', kind: 'end', start: '2027-07-01', hStart: '1449-01-26', note: 'بعد نهاية دوام الخميس', key: true },
        ],
      },
    ],
    nextYearStart: { start: '2027-08-29', hStart: '1449-03-27' },
  },
  {
    slug: 'uqu',
    name: 'جامعة أم القرى',
    shortName: 'جامعة أم القرى',
    city: 'مكة المكرمة',
    abbr: 'UQU',
    source: {
      label: 'جامعة أم القرى (عمادة القبول والتسجيل): التقويم الدراسي للعام 1448/1449هـ',
      href: 'https://uqu.edu.sa/App/News/179147',
      publishedLabel: 'نشرته الجامعة في 29 يوليو 2026',
    },
    semesters: [
      {
        key: 'first',
        title: 'الفصل الدراسي الأول',
        events: [
          { id: 's1-start', label: 'بداية الدراسة', kind: 'study', start: '2026-08-23', hStart: '1448-03-10' },
          { id: 's1-postpone', label: 'تأجيل الدراسة', kind: 'registration', start: '2026-08-23', end: '2026-08-29', hStart: '1448-03-10', hEnd: '1448-03-16' },
          { id: 's1-apology', label: 'الاعتذار عن الدراسة', kind: 'registration', start: '2026-08-30', end: '2026-10-31', hStart: '1448-03-17', hEnd: '1448-05-20' },
          { id: 's1-national', label: 'إجازة اليوم الوطني', kind: 'holiday', start: '2026-09-23', end: '2026-09-24', hStart: '1448-04-12', hEnd: '1448-04-13' },
          { id: 's1-midterms', label: 'الاختبارات النصفية', kind: 'exam', start: '2026-10-11', end: '2026-10-22', hStart: '1448-04-30', hEnd: '1448-05-11' },
          { id: 's1-withdraw', label: 'الانسحاب من مقرر دراسي', kind: 'registration', start: '2026-11-01', end: '2026-11-07', hStart: '1448-05-21', hEnd: '1448-05-27' },
          { id: 's1-autumn', label: 'إجازة الخريف', kind: 'holiday', start: '2026-11-19', end: '2026-11-28', hStart: '1448-06-09', hEnd: '1448-06-18', note: 'تبدأ بعد نهاية دوام الخميس' },
          { id: 's1-general', label: 'اختبارات المتطلبات العامة والمقررات العملية', kind: 'exam', start: '2026-12-13', end: '2026-12-24', hStart: '1448-07-04', hEnd: '1448-07-15', note: 'مع استمرار الدراسة' },
          { id: 's1-readmit', label: 'طلب إعادة القيد للفصل الثاني', kind: 'registration', start: '2026-12-20', end: '2027-01-21', hStart: '1448-07-11', hEnd: '1448-08-13' },
          { id: 's1-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2026-12-27', end: '2027-01-07', hStart: '1448-07-18', hEnd: '1448-07-29', key: true },
          { id: 's1-midyear', label: 'إجازة منتصف العام', kind: 'holiday', start: '2027-01-07', end: '2027-01-16', hStart: '1448-07-29', hEnd: '1448-08-08', note: 'تبدأ بعد نهاية دوام الخميس', key: true },
        ],
      },
      {
        key: 'second',
        title: 'الفصل الدراسي الثاني',
        events: [
          { id: 's2-start', label: 'بداية الفصل الدراسي الثاني', kind: 'study', start: '2027-01-17', hStart: '1448-08-09', key: true },
          { id: 's2-postpone', label: 'تأجيل الدراسة', kind: 'registration', start: '2027-01-17', end: '2027-01-23', hStart: '1448-08-09', hEnd: '1448-08-15' },
          { id: 's2-apology', label: 'الاعتذار عن الدراسة', kind: 'registration', start: '2027-01-24', end: '2027-04-17', hStart: '1448-08-16', hEnd: '1448-11-10' },
          { id: 's2-founding', label: 'إجازة يوم التأسيس', kind: 'holiday', start: '2027-02-21', end: '2027-02-22', hStart: '1448-09-14', hEnd: '1448-09-15' },
          { id: 's2-fitr', label: 'إجازة عيد الفطر', kind: 'holiday', start: '2027-02-23', end: '2027-03-13', hStart: '1448-09-16', hEnd: '1448-10-05', key: true },
          { id: 's2-transfer', label: 'طلب التحويل بين الكليات والأقسام', kind: 'registration', start: '2027-03-28', end: '2027-04-10', hStart: '1448-10-20', hEnd: '1448-11-03' },
          { id: 's2-midterms', label: 'الاختبارات النصفية', kind: 'exam', start: '2027-03-28', end: '2027-04-08', hStart: '1448-10-20', hEnd: '1448-11-01' },
          { id: 's2-withdraw', label: 'الانسحاب من مقرر دراسي', kind: 'registration', start: '2027-04-18', end: '2027-04-24', hStart: '1448-11-11', hEnd: '1448-11-17' },
          { id: 's2-placement', label: 'إدخال رغبات التسكين لطلبة السنة الأولى والتأهيلية', kind: 'registration', start: '2027-04-25', end: '2027-05-01', hStart: '1448-11-18', hEnd: '1448-11-24' },
          { id: 's2-adha', label: 'إجازة عيد الأضحى', kind: 'holiday', start: '2027-05-03', end: '2027-05-22', hStart: '1448-11-26', hEnd: '1448-12-16', note: 'تبدأ بعد نهاية دوام الاثنين', key: true },
          { id: 's2-general', label: 'اختبارات المتطلبات العامة والمقررات العملية', kind: 'exam', start: '2027-05-30', end: '2027-06-10', hStart: '1448-12-24', hEnd: '1449-01-05', note: 'مع استمرار الدراسة' },
          { id: 's2-summer-readmit', label: 'طلب إعادة القيد للفصل الصيفي (إن وجد)', kind: 'registration', start: '2027-06-06', end: '2027-06-29', hStart: '1449-01-01', hEnd: '1449-01-24' },
          { id: 's2-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2027-06-13', end: '2027-06-24', hStart: '1449-01-08', hEnd: '1449-01-19', key: true },
          { id: 's2-yearend', label: 'بداية إجازة نهاية العام', kind: 'end', start: '2027-06-24', hStart: '1449-01-19', note: 'بعد نهاية دوام الخميس', key: true },
          { id: 's2-external', label: 'طلبات التحويل الخارجي إلى الجامعة', kind: 'registration', start: '2027-06-24', end: '2027-07-03', hStart: '1449-01-19', hEnd: '1449-01-28' },
        ],
      },
    ],
  },
  {
    slug: 'imamu',
    name: 'جامعة الإمام محمد بن سعود الإسلامية',
    shortName: 'جامعة الإمام',
    city: 'الرياض',
    abbr: 'IMSIU',
    source: {
      label: 'جامعة الإمام (عمادة القبول والتسجيل): التقويم الدراسي للعام الجامعي 1448/1449هـ (PDF)',
      href: 'https://units.imamu.edu.sa/deanships/admission/Documents/Calendar_1448.pdf',
      publishedLabel: 'ملف رسمي منشور على صفحة التقويم الجامعي للعمادة',
    },
    semesters: [
      {
        key: 'first',
        title: 'الفصل الدراسي الأول',
        events: [
          { id: 's1-start', label: 'بداية الدراسة', kind: 'study', start: '2026-08-23', hStart: '1448-03-10' },
          { id: 's1-withdraw', label: 'الاعتذار عن الفصل والانسحاب من مقرر أو مقررين', kind: 'registration', start: '2026-08-30', end: '2026-12-12', hStart: '1448-03-17', hEnd: '1448-07-03', note: 'الدبلوم والبكالوريوس' },
          { id: 's1-national', label: 'إجازة اليوم الوطني', kind: 'holiday', start: '2026-09-23', end: '2026-09-24', hStart: '1448-04-12', hEnd: '1448-04-13' },
          { id: 's1-extra-1', label: 'إجازة إضافية مطولة', kind: 'holiday', start: '2026-10-25', hStart: '1448-05-14' },
          { id: 's1-autumn', label: 'بداية إجازة الخريف', kind: 'holiday', start: '2026-11-19', hStart: '1448-06-09', note: 'بعد نهاية دوام الخميس' },
          { id: 's1-extra-2', label: 'إجازة إضافية مطولة', kind: 'holiday', start: '2026-11-29', hStart: '1448-06-19' },
          { id: 's1-resume', label: 'العودة بعد إجازة الخريف', kind: 'study', start: '2026-11-30', hStart: '1448-06-20' },
          { id: 's1-finals', label: 'بداية الاختبارات النهائية', kind: 'exam', start: '2026-12-27', hStart: '1448-07-18', key: true },
          { id: 's1-midyear', label: 'إجازة منتصف العام', kind: 'holiday', start: '2027-01-07', end: '2027-01-16', hStart: '1448-07-29', hEnd: '1448-08-08', note: 'تبدأ بعد نهاية دوام الخميس', key: true },
        ],
      },
      {
        key: 'second',
        title: 'الفصل الدراسي الثاني',
        events: [
          { id: 's2-readmit', label: 'إعادة القيد للمنقطعين غير المستجدين', kind: 'registration', start: '2026-12-20', end: '2027-01-16', hStart: '1448-07-11', hEnd: '1448-08-08' },
          { id: 's2-register', label: 'تسجيل المقررات عبر الخدمات الذاتية', kind: 'registration', start: '2026-12-20', end: '2027-01-02', hStart: '1448-07-11', hEnd: '1448-07-24' },
          { id: 's2-transfer', label: 'التحويل بين الكليات والأقسام', kind: 'registration', start: '2026-12-27', end: '2027-01-09', hStart: '1448-07-18', hEnd: '1448-08-01' },
          { id: 's2-postpone', label: 'التأجيل (الدبلوم والبكالوريوس والدراسات العليا)', kind: 'registration', start: '2027-01-10', end: '2027-01-23', hStart: '1448-08-02', hEnd: '1448-08-15' },
          { id: 's2-late-register', label: 'التسجيل الإلحاقي للحالات المتعثرة', kind: 'registration', start: '2027-01-14', end: '2027-01-16', hStart: '1448-08-06', hEnd: '1448-08-08' },
          { id: 's2-start', label: 'بداية الفصل الدراسي الثاني', kind: 'study', start: '2027-01-17', hStart: '1448-08-09', key: true },
          { id: 's2-alt-exams', label: 'الاختبارات البديلة والتكميلية للفصل الأول', kind: 'exam', start: '2027-01-17', end: '2027-01-21', hStart: '1448-08-09', hEnd: '1448-08-13' },
          { id: 's2-withdraw', label: 'الاعتذار عن الفصل والانسحاب من مقرر أو مقررين', kind: 'registration', start: '2027-01-24', end: '2027-05-22', hStart: '1448-08-16', hEnd: '1448-12-16', note: 'الدبلوم والبكالوريوس' },
          { id: 's2-founding', label: 'إجازة يوم التأسيس', kind: 'holiday', start: '2027-02-21', end: '2027-02-22', hStart: '1448-09-14', hEnd: '1448-09-15' },
          { id: 's2-fitr', label: 'بداية إجازة عيد الفطر', kind: 'holiday', start: '2027-02-25', hStart: '1448-09-18', note: 'بعد نهاية دوام الخميس', key: true },
          { id: 's2-fitr-back', label: 'العودة بعد إجازة عيد الفطر', kind: 'study', start: '2027-03-14', hStart: '1448-10-06' },
          { id: 's2-extra', label: 'إجازة إضافية مطولة', kind: 'holiday', start: '2027-04-11', hStart: '1448-11-04' },
          { id: 's2-adha', label: 'بداية إجازة عيد الأضحى', kind: 'holiday', start: '2027-05-06', hStart: '1448-11-29', note: 'بعد نهاية دوام الخميس', key: true },
          { id: 's2-adha-back', label: 'العودة بعد إجازة عيد الأضحى', kind: 'study', start: '2027-05-23', hStart: '1448-12-17' },
          { id: 's2-finals', label: 'بداية الاختبارات النهائية', kind: 'exam', start: '2027-06-06', hStart: '1449-01-01', key: true },
          { id: 's2-yearend', label: 'بداية إجازة نهاية العام للطلاب والطالبات', kind: 'end', start: '2027-06-17', hStart: '1449-01-12', note: 'بعد نهاية دوام الخميس', key: true },
        ],
      },
    ],
    nextYearStart: { start: '2027-08-22', hStart: '1449-03-20' },
  },
  {
    slug: 'kfupm',
    name: 'جامعة الملك فهد للبترول والمعادن',
    shortName: 'جامعة البترول',
    city: 'الظهران',
    abbr: 'KFUPM',
    source: {
      label: 'جامعة الملك فهد للبترول والمعادن (عمادة القبول والتسجيل): تقويم الفصلين 261 و262',
      href: 'https://registrar.kfupm.edu.sa/academic-calendar/next-semester',
      secondaryHref: 'https://registrar.kfupm.edu.sa/academic-calendar/current-semester/',
      publishedLabel: 'صفحتا تقويم الفصل الحالي والقادم على موقع العمادة',
    },
    semesters: [
      {
        key: 'first',
        title: 'الفصل الدراسي الأول (261)',
        events: [
          { id: 's1-start', label: 'بداية الدراسة وتأكيد التسجيل', kind: 'study', start: '2026-08-19', hStart: '1448-03-06' },
          { id: 's1-national', label: 'إجازة اليوم الوطني', kind: 'holiday', start: '2026-09-23', end: '2026-09-24', hStart: '1448-04-12', hEnd: '1448-04-13' },
          { id: 's1-midbreak', label: 'إجازة منتصف الفصل', kind: 'holiday', start: '2026-10-20', end: '2026-10-22', hStart: '1448-05-09', hEnd: '1448-05-11' },
          { id: 's1-early-reg', label: 'التسجيل المبكر للفصل الثاني (262) والصيفي (263)', kind: 'registration', start: '2026-11-07', end: '2026-11-15', hStart: '1448-05-27', hEnd: '1448-06-05' },
          { id: 's1-autumn', label: 'إجازة الخريف', kind: 'holiday', start: '2026-11-22', end: '2026-11-23', hStart: '1448-06-12', hEnd: '1448-06-13' },
          { id: 's1-lastday', label: 'آخر يوم دراسي', kind: 'study', start: '2026-12-10', hStart: '1448-07-01' },
          { id: 's1-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2026-12-13', end: '2026-12-24', hStart: '1448-07-04', hEnd: '1448-07-15', key: true },
          { id: 's1-grades', label: 'آخر موعد لرصد الدرجات وتاريخ التخرج الرسمي', kind: 'end', start: '2026-12-26', hStart: '1448-07-17' },
        ],
      },
      {
        key: 'second',
        title: 'الفصل الدراسي الثاني (262)',
        events: [
          { id: 's2-start', label: 'بداية الفصل الدراسي الثاني وتأكيد التسجيل', kind: 'study', start: '2027-01-10', hStart: '1448-08-02', key: true },
          { id: 's2-add', label: 'آخر يوم لتأكيد التسجيل وإضافة المقررات', kind: 'registration', start: '2027-01-12', hStart: '1448-08-04', note: 'حتى 11:59 مساءً' },
          { id: 's2-drop', label: 'آخر يوم لحذف مقرر دون أن يظهر في السجل', kind: 'registration', start: '2027-01-21', hStart: '1448-08-13' },
          { id: 's2-founding', label: 'إجازة يوم التأسيس', kind: 'holiday', start: '2027-02-21', end: '2027-02-22', hStart: '1448-09-14', hEnd: '1448-09-15' },
          { id: 's2-fitr', label: 'إجازة عيد الفطر', kind: 'holiday', start: '2027-02-28', end: '2027-03-11', hStart: '1448-09-21', hEnd: '1448-10-03', key: true },
          { id: 's2-fitr-back', label: 'العودة بعد إجازة رمضان والعيد', kind: 'study', start: '2027-03-14', hStart: '1448-10-06' },
          { id: 's2-drop-w', label: 'آخر يوم للانسحاب من مقرر بتقدير W', kind: 'registration', start: '2027-04-01', hStart: '1448-10-24' },
          { id: 's2-early-reg', label: 'التسجيل المبكر للفصل الأول 271', kind: 'registration', start: '2027-04-17', end: '2027-04-29', hStart: '1448-11-10', hEnd: '1448-11-22' },
          { id: 's2-adha', label: 'إجازة عيد الأضحى', kind: 'holiday', start: '2027-05-09', end: '2027-05-20', hStart: '1448-12-03', hEnd: '1448-12-14', key: true },
          { id: 's2-adha-back', label: 'العودة بعد إجازة عيد الأضحى', kind: 'study', start: '2027-05-23', hStart: '1448-12-17' },
          { id: 's2-lastday', label: 'آخر يوم دراسي', kind: 'study', start: '2027-05-24', hStart: '1448-12-18' },
          { id: 's2-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2027-05-25', end: '2027-06-06', hStart: '1448-12-19', hEnd: '1449-01-01', key: true },
          { id: 's2-grades', label: 'آخر موعد لرصد الدرجات وتاريخ التخرج الرسمي', kind: 'end', start: '2027-06-08', hStart: '1449-01-03', key: true },
          { id: 's2-summer', label: 'بداية التدريب التعاوني والصيفي وتأكيد تسجيل الفصل الصيفي 263', kind: 'registration', start: '2027-06-20', hStart: '1449-01-15' },
        ],
      },
    ],
  },
  {
    slug: 'ksu',
    name: 'جامعة الملك سعود',
    shortName: 'جامعة الملك سعود',
    city: 'الرياض',
    abbr: 'KSU',
    source: {
      label: 'جامعة الملك سعود: التقويم الدراسي للعام الجامعي 1448هـ',
      href: 'https://ksu.edu.sa/academic-calendar',
      publishedLabel: 'نشرته الجامعة في 26 أبريل 2026، وآخر تحديث 24 أغسطس 2026',
    },
    pendingNote:
      'نشرت جامعة الملك سعود مواعيد الفصل الأول فقط على صفحتها الرسمية. مواعيد الفصل الثاني لم تظهر بعد، وسنضيفها هنا فور نشرها.',
    semesters: [
      {
        key: 'first',
        title: 'الفصل الدراسي الأول',
        events: [
          { id: 's1-start', label: 'بداية الدراسة', kind: 'study', start: '2026-08-23', hStart: '1448-03-10' },
          { id: 's1-national', label: 'إجازة اليوم الوطني', kind: 'holiday', start: '2026-09-23', hStart: '1448-04-12' },
          { id: 's1-autumn', label: 'بداية إجازة الخريف', kind: 'holiday', start: '2026-11-22', hStart: '1448-06-12' },
          { id: 's1-resume', label: 'العودة بعد إجازة الخريف', kind: 'study', start: '2026-11-29', hStart: '1448-06-19' },
          { id: 's1-finals', label: 'الاختبارات النهائية', kind: 'exam', start: '2026-12-13', end: '2026-12-26', hStart: '1448-07-04', hEnd: '1448-07-17', key: true },
          { id: 's1-midyear', label: 'إجازة منتصف العام', kind: 'holiday', start: '2026-12-27', end: '2027-01-09', hStart: '1448-07-18', hEnd: '1448-08-01', key: true },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------------------------

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const AR_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

function parts(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}

/** Day number since epoch for a YYYY-MM-DD string (timezone-free). */
export function isoToDayNumber(iso) {
  const { y, m, d } = parts(iso);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}

export function weekdayOf(iso) {
  const { y, m, d } = parts(iso);
  return AR_WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function formatGregorian(iso, { withWeekday = false } = {}) {
  const { y, m, d } = parts(iso);
  const text = `${d} ${AR_MONTHS[m - 1]} ${y}`;
  return withWeekday ? `${weekdayOf(iso)} ${text}` : text;
}

export function formatHijri(hIso) {
  const { y, m, d } = parts(hIso);
  return `${d} ${HIJRI_MONTHS[m - 1]} ${y}هـ`;
}

export function formatGregorianRange(start, end) {
  if (!end || end === start) return formatGregorian(start, { withWeekday: true });
  const a = parts(start);
  const b = parts(end);
  if (a.y === b.y && a.m === b.m) return `${a.d} إلى ${b.d} ${AR_MONTHS[b.m - 1]} ${b.y}`;
  if (a.y === b.y) return `${a.d} ${AR_MONTHS[a.m - 1]} إلى ${b.d} ${AR_MONTHS[b.m - 1]} ${b.y}`;
  return `${formatGregorian(start)} إلى ${formatGregorian(end)}`;
}

export function formatHijriRange(hStart, hEnd) {
  if (!hEnd || hEnd === hStart) return formatHijri(hStart);
  const a = parts(hStart);
  const b = parts(hEnd);
  if (a.y === b.y && a.m === b.m) return `${a.d} إلى ${b.d} ${HIJRI_MONTHS[b.m - 1]} ${b.y}هـ`;
  if (a.y === b.y) return `${a.d} ${HIJRI_MONTHS[a.m - 1]} إلى ${b.d} ${HIJRI_MONTHS[b.m - 1]} ${b.y}هـ`;
  return `${formatHijri(hStart)} إلى ${formatHijri(hEnd)}`;
}

// ---------------------------------------------------------------------------------------------
// Lookup + status
// ---------------------------------------------------------------------------------------------

export function getUniversityCalendar(slug) {
  return UNIVERSITY_CALENDARS.find((uni) => uni.slug === slug) || null;
}

export function allEvents(uni) {
  return uni.semesters
    .flatMap((semester) => semester.events.map((event) => ({ ...event, semesterKey: semester.key, semesterTitle: semester.title })))
    .sort((a, b) => (a.start === b.start ? 0 : a.start < b.start ? -1 : 1));
}

export function findEvent(uni, id) {
  return allEvents(uni).find((event) => event.id === id) || null;
}

/** Today's date (YYYY-MM-DD) in Saudi Arabia, where every calendar here applies. */
export function riyadhTodayIso(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** 'past' | 'ongoing' | 'upcoming' for one event on a given Saudi calendar day. */
export function eventStatus(event, todayIso) {
  const end = event.end || event.start;
  if (todayIso > end) return 'past';
  if (todayIso >= event.start) return 'ongoing';
  return 'upcoming';
}

export function daysUntil(iso, todayIso) {
  return isoToDayNumber(iso) - isoToDayNumber(todayIso);
}

/**
 * Live status for one university on a given instant.
 * - `next`: the first event that has not started yet (never a past one).
 * - `ongoing`: ranged events in progress today.
 * - `nextKey`: the first upcoming key milestone (semester start, finals, Eid, year end), the
 *   headline countdown; falls back to `next` when no key milestone is left.
 * - `milestones`: upcoming key events with their day counts (for countdown chips).
 * - `finished`: true when every published event is in the past.
 */
export function computeUniversityStatus(uni, now = new Date()) {
  const todayIso = typeof now === 'string' ? now : riyadhTodayIso(now);
  const events = allEvents(uni);
  const statusById = Object.fromEntries(events.map((event) => [event.id, eventStatus(event, todayIso)]));
  const upcoming = events.filter((event) => statusById[event.id] === 'upcoming');
  const next = upcoming[0] || null;
  const ongoing = events.filter((event) => statusById[event.id] === 'ongoing' && event.end && event.end !== event.start);
  const milestones = upcoming.filter((event) => event.key).map((event) => ({ ...event, days: daysUntil(event.start, todayIso) }));
  return {
    todayIso,
    statusById,
    next: next ? { ...next, days: daysUntil(next.start, todayIso) } : null,
    nextKey: milestones[0] || (next ? { ...next, days: daysUntil(next.start, todayIso) } : null),
    ongoing,
    milestones,
    finished: upcoming.length === 0 && ongoing.length === 0,
  };
}

// ---------------------------------------------------------------------------------------------
// Page content helpers (server-rendered answer + FAQ), all derived from the data above
// ---------------------------------------------------------------------------------------------

function describeEvent(event) {
  const when = event.end && event.end !== event.start
    ? `من ${formatGregorian(event.start, { withWeekday: true })} إلى ${formatGregorian(event.end, { withWeekday: true })}`
    : `${formatGregorian(event.start, { withWeekday: true })}`;
  const hijri = formatHijriRange(event.hStart, event.hEnd);
  return `${when} (${hijri})${event.note ? `، ${event.note}` : ''}`;
}

export function buildUniversityFaq(uni) {
  const s2 = findEvent(uni, 's2-start');
  const finals1 = findEvent(uni, 's1-finals');
  const finals2 = findEvent(uni, 's2-finals');
  const midyear = findEvent(uni, 's1-midyear');
  const fitr = findEvent(uni, 's2-fitr');
  const adha = findEvent(uni, 's2-adha');
  const yearEnd = findEvent(uni, 's2-yearend') || findEvent(uni, 's2-grades');
  const items = [];

  if (s2) {
    items.push({
      question: `متى يبدأ الفصل الدراسي الثاني في ${uni.name} 1448؟`,
      answer: `يبدأ الفصل الدراسي الثاني في ${uni.name} يوم ${describeEvent(s2)}، حسب التقويم الرسمي المنشور على موقع الجامعة.`,
    });
  } else if (uni.pendingNote) {
    items.push({
      question: `متى يبدأ الفصل الدراسي الثاني في ${uni.name} 1448؟`,
      answer: `${uni.pendingNote} آخر موعد منشور حتى الآن هو نهاية إجازة منتصف العام ${midyear ? `يوم ${formatGregorian(midyear.end || midyear.start, { withWeekday: true })} (${formatHijri(midyear.hEnd || midyear.hStart)})` : ''}.`,
    });
  }
  if (finals1) {
    items.push({
      question: `متى اختبارات الفصل الأول النهائية في ${uni.name}؟`,
      answer: `${finals1.label} للفصل الأول ${describeEvent(finals1)}.`,
    });
  }
  if (midyear) {
    items.push({
      question: `متى إجازة منتصف العام في ${uni.name}؟`,
      answer: `${midyear.label}: ${describeEvent(midyear)}.`,
    });
  }
  if (fitr) {
    items.push({
      question: `متى إجازة عيد الفطر في ${uni.name} 1448؟`,
      answer: `${fitr.label}: ${describeEvent(fitr)}. هذا موعد الجامعة نفسها، وقد يختلف عن إجازة المدارس.`,
    });
  }
  if (adha) {
    items.push({
      question: `متى إجازة عيد الأضحى في ${uni.name}؟`,
      answer: `${adha.label}: ${describeEvent(adha)}.`,
    });
  }
  if (finals2) {
    items.push({
      question: `متى الاختبارات النهائية للفصل الثاني في ${uni.name}؟`,
      answer: `${finals2.label} للفصل الثاني ${describeEvent(finals2)}.`,
    });
  }
  if (yearEnd) {
    items.push({
      question: `متى تنتهي الدراسة في ${uni.name} 1448؟`,
      answer: `${yearEnd.label}: ${describeEvent(yearEnd)}.${uni.nextYearStart ? ` وتبدأ دراسة العام التالي يوم ${formatGregorian(uni.nextYearStart.start, { withWeekday: true })} (${formatHijri(uni.nextYearStart.hStart)}).` : ''}`,
    });
  }
  items.push({
    question: `هل هذه المواعيد رسمية؟`,
    answer: `نعم. كل موعد هنا منقول من التقويم الذي نشرته ${uni.name} نفسها (الرابط في قسم المصادر)، وراجعناه يوم ${formatGregorian(CHECKED_ON)}. إذا أعلنت الجامعة تعديلاً فالمرجع هو إعلانها.`,
  });
  return items;
}

/** One-paragraph direct answer for the top of the page (static facts, no "today" logic). */
export function buildUniversityAnswer(uni) {
  const s2 = findEvent(uni, 's2-start');
  const finals2 = findEvent(uni, 's2-finals');
  const yearEnd = findEvent(uni, 's2-yearend') || findEvent(uni, 's2-grades');
  if (!s2) {
    const midyear = findEvent(uni, 's1-midyear');
    return `${uni.pendingNote}${midyear ? ` إجازة منتصف العام ${describeEvent(midyear)}.` : ''}`;
  }
  const bits = [`يبدأ الفصل الدراسي الثاني في ${uni.name} يوم ${formatGregorian(s2.start, { withWeekday: true })} (${formatHijri(s2.hStart)}).`];
  if (finals2) bits.push(`${finals2.label} ${finals2.end ? `من ${formatGregorian(finals2.start)} إلى ${formatGregorian(finals2.end)}` : `يوم ${formatGregorian(finals2.start, { withWeekday: true })}`}.`);
  if (yearEnd) bits.push(`${yearEnd.label} ${formatGregorian(yearEnd.start, { withWeekday: true })}.`);
  return bits.join(' ');
}

// ---------------------------------------------------------------------------------------------
// Route entries (spread into CALCULATOR_ROUTES in data.js)
// ---------------------------------------------------------------------------------------------

export const UNIVERSITY_CALENDAR_HUB_PATH = '/tools/education/university-calendar';

export function universityRouteSlug(slug) {
  return `university-calendar-${slug}`;
}

export const UNIVERSITY_CALENDAR_ROUTE_ENTRIES = [
  {
    slug: 'university-calendar',
    href: UNIVERSITY_CALENDAR_HUB_PATH,
    cluster: 'education',
    shortLabel: 'التقويم الجامعي 1448',
    title: 'التقويم الجامعي 1448 في السعودية: مواعيد الجامعات مع عد تنازلي',
    heroTitle: 'التقويم الجامعي 1448 | بداية الفصل الثاني والاختبارات في الجامعات السعودية',
    description:
      'التقويم الجامعي 1448 لأكبر الجامعات السعودية: بداية الفصل الثاني، الاختبارات النهائية، إجازات العيد ونهاية العام، بالهجري والميلادي مع عد تنازلي.',
    accent: 'var(--calc-cat-education)',
    accentSoft: 'color-mix(in srgb, var(--calc-cat-education) 12%, var(--bg-surface-2))',
    badge: 'تعليم / تقويم جامعي',
    keywords: [
      'التقويم الجامعي 1448',
      'تقويم جامعي',
      'التقويم الأكاديمي 1448',
      'متى يبدأ الفصل الدراسي الثاني 1448 للجامعات',
      'بداية الفصل الثاني للجامعات السعودية',
      'التقويم الجامعي للفصل الثاني 1448',
      'متى الاختبارات النهائية للجامعات',
      'إجازة عيد الفطر للجامعات 1448',
      'كم باقي على الفصل الدراسي الثاني',
    ],
  },
  ...UNIVERSITY_CALENDARS.map((uni) => ({
    slug: universityRouteSlug(uni.slug),
    href: `${UNIVERSITY_CALENDAR_HUB_PATH}/${uni.slug}`,
    cluster: 'education',
    shortLabel: `تقويم ${uni.name}`,
    title: `تقويم ${uni.name} 1448: مواعيد الفصلين والاختبارات`,
    heroTitle: findEvent(uni, 's2-start')
      ? `تقويم ${uni.name} 1448 | متى يبدأ الفصل الثاني وكم باقي`
      : `تقويم ${uni.name} 1448 | الاختبارات وإجازة منتصف العام`,
    description: findEvent(uni, 's2-start')
      ? `التقويم الأكاديمي ل${uni.name} 1448: بداية الفصل الثاني ${formatGregorian(findEvent(uni, 's2-start').start)}، الاختبارات، إجازات الأعياد ونهاية العام بالهجري والميلادي مع عد تنازلي.`
      : `التقويم الأكاديمي ل${uni.name} 1448: مواعيد الفصل الأول والاختبارات النهائية وإجازة منتصف العام بالهجري والميلادي مع عد تنازلي، من صفحة الجامعة الرسمية.`,
    accent: 'var(--calc-cat-education)',
    accentSoft: 'color-mix(in srgb, var(--calc-cat-education) 12%, var(--bg-surface-2))',
    badge: 'تعليم / تقويم جامعي',
    keywords: [
      `تقويم ${uni.name} 1448`,
      `التقويم الأكاديمي ${uni.name}`,
      `تقويم ${uni.shortName} الأكاديمي`,
      `متى يبدأ الفصل الثاني ${uni.name}`,
      `اختبارات ${uni.name} النهائية`,
      `إجازة ${uni.name}`,
      `${uni.abbr} academic calendar 1448`,
    ],
  })),
];
