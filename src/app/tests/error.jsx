'use client';

import RouteSegmentError from '@/components/shared/RouteSegmentError';

export default function Error({ error, reset, unstable_retry }) {
  return (
    <RouteSegmentError
      error={error}
      reset={reset}
      unstable_retry={unstable_retry}
      boundary="app/tests"
      eyebrow="تعذر تجهيز الاختبار الآن"
      title="لم يكتمل تحميل صفحة الاختبار"
      description="أعد المحاولة، فإجاباتك لا تُحفظ على أي خادم."
    />
  );
}
