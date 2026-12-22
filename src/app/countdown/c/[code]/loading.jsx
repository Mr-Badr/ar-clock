export default function Loading() {
  return (
    <div style={{ maxWidth: '46rem', margin: '0 auto', padding: '5rem 1rem' }} aria-busy="true" aria-live="polite">
      <div
        style={{
          minHeight: '24rem',
          borderRadius: '1.25rem',
          background: 'var(--bg-surface-2)',
          border: '1px solid var(--border-subtle)',
        }}
      />
      <span className="sr-only">جارٍ تحميل العداد…</span>
    </div>
  );
}
