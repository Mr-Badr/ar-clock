import { getHijriStartStatus } from '@/lib/holidays/hijri-start-status';

const UPDATED_FORMATTER = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-latn', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

function formatUpdated(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : UPDATED_FORMATTER.format(d);
}

const CHIP_CLASS = {
  expected: 'badge badge-warning',
  tonight: 'badge badge-accent',
  settled: 'badge badge-success',
};

/**
 * Status of a Hijri date right under the countdown: متوقع / تحري الهلال الليلة /
 * حُسم بالرؤية, the deciding sighting evening, a jump to the per-country table,
 * and the visible "آخر تحديث" date (same value as the WebPage dateModified).
 */
export default function HijriStatusLine({ hijriMonth, hijriYear, todayIso, targetIso, updatedAt, hasCountryTable }) {
  const status = getHijriStartStatus({ hijriMonth, hijriYear, todayIso, targetIso });
  if (!status) return null;
  const updatedLabel = formatUpdated(updatedAt);

  return (
    <p
      role="status"
      style={{
        margin: '0 0 var(--space-8)',
        fontSize: 'var(--text-sm)',
        lineHeight: 'var(--leading-relaxed)',
        color: 'var(--text-secondary)',
        textAlign: 'center',
      }}
    >
      <span className={CHIP_CLASS[status.state]} style={{ marginInlineEnd: 'var(--space-2)' }}>{status.chipAr}</span>
      {status.textAr}
      {hasCountryTable ? (
        <>
          {' '}
          <a href="#country-h" style={{ color: 'var(--text-link)', fontWeight: 'var(--font-semibold)' }}>
            الموعد في كل دولة
          </a>
        </>
      ) : null}
      {updatedLabel ? (
        <span style={{ display: 'block', marginTop: 'var(--space-1)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
          آخر تحديث: <time dateTime={String(updatedAt).slice(0, 10)}>{updatedLabel}</time>
        </span>
      ) : null}
    </p>
  );
}
