'use client';

import RouteSegmentError from '@/components/shared/RouteSegmentError';

export default function Error({ error, reset, unstable_retry }) {
  return (
    <RouteSegmentError
      error={error}
      reset={reset}
      unstable_retry={unstable_retry}
      boundary="app/cards"
      eyebrow="تعذر تجهيز البطاقات الآن"
      title="لم يكتمل تحميل صانع البطاقات"
      description="أعد المحاولة لتصمم بطاقتك وترسلها."
    />
  );
}
