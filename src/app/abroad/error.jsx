'use client';

import RouteSegmentError from '@/components/shared/RouteSegmentError';

export default function Error({ error, reset, unstable_retry }) {
  return (
    <RouteSegmentError
      error={error}
      reset={reset}
      unstable_retry={unstable_retry}
      boundary="app/abroad"
      eyebrow="تعذر تجهيز دليل المغتربين الآن"
      title="لم يكتمل تحميل صفحة دليل المغتربين"
      description="أعد المحاولة لتصل إلى المعلومة كاملة من مصادرها."
    />
  );
}
