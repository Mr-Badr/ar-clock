'use client';

import RouteSegmentError from '@/components/shared/RouteSegmentError';

export default function Error({ error, reset, unstable_retry }) {
  return (
    <RouteSegmentError
      error={error}
      reset={reset}
      unstable_retry={unstable_retry}
      boundary="app/learn"
      eyebrow="تعذر تجهيز الدرس الآن"
      title="لم يكتمل تحميل الدرس"
      description="أعد المحاولة لتظهر الكلمات والنطق والاختبار كاملة."
    />
  );
}
