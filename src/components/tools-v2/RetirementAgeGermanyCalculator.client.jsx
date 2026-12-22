'use client';

import { useState } from 'react';
import { CalendarCheck } from '@phosphor-icons/react';

import {
  LATE_BONUS_PER_MONTH,
  MIN_BIRTH_YEAR,
  ageAr,
  dateAr,
  germanRetirementOptions,
  monthsUntil,
} from '@/lib/calculators/retirement-age-germany';

const YEAR_PRESETS = [5, 20, 35, 45];

const OPTION_COPY = {
  regular: { title: 'المعاش العادي (Regelaltersrente)', need: 'يكفي 5 سنوات اشتراك' },
  'long-insured': { title: 'معاش 35 سنة اشتراك (langjährig Versicherte)', need: '35 سنة اشتراك على الأقل' },
  disabled: { title: 'معاش ذوي الإعاقة الشديدة (schwerbehinderte Menschen)', need: '35 سنة + إعاقة معترف بها (50 درجة فأكثر)' },
  'long-service': { title: 'معاش 45 سنة اشتراك (besonders langjährig)', need: '45 سنة اشتراك، بلا خصم' },
};

function durationAr(months) {
  if (months == null) return '';
  if (months === 0) return 'هذا الشهر';
  const y = Math.floor(months / 12);
  const m = months % 12;
  const ys = y === 0 ? '' : y === 1 ? 'سنة' : y === 2 ? 'سنتين' : y <= 10 ? `${y} سنوات` : `${y} سنة`;
  const ms = m === 0 ? '' : m === 1 ? 'شهر' : m === 2 ? 'شهرين' : m <= 10 ? `${m} أشهر` : `${m} شهراً`;
  return `بعد ${[ys, ms].filter(Boolean).join(' و')}`;
}

/** @param {{ todayIso: string }} props */
export default function RetirementAgeGermanyCalculator({ todayIso }) {
  const [birth, setBirth] = useState('1975-06-15');
  const [years, setYears] = useState('35');
  const [disabled, setDisabled] = useState(false);

  const insuredYears = Math.min(60, Math.max(0, Number(String(years).replace(',', '.')) || 0));
  const result = germanRetirementOptions({ birthIso: birth, insuredYears, disabled });
  const tooOld = /^\d{4}/.test(birth) && Number(birth.slice(0, 4)) < MIN_BIRTH_YEAR;
  const regularOpt = result?.options.find((o) => o.key === 'regular');
  const earliestRow = result
    ? result.options
      .filter((o) => o.eligible)
      .map((o) => ({ ...o, first: o.earliestStart || o.start }))
      .sort((a, b) => a.first.localeCompare(b.first))[0]
    : null;

  return (
    <div className="guide-v2-checker">
      <div className="guide-v2-checker-head">
        <span className="guide-v2-checker-icon" aria-hidden="true"><CalendarCheck size={18} weight="bold" /></span>
        <div>
          <p className="guide-v2-checker-title">احسب سن تقاعدك وتاريخ أول معاش</p>
          <p className="guide-v2-checker-sub">تاريخ ميلادك وسنوات اشتراكك في التأمين التقاعدي الألماني</p>
        </div>
      </div>

      <div className="tool-v2-field" style={{ marginBottom: 'var(--space-4)' }}>
        <label htmlFor="ra-de-birth">تاريخ الميلاد</label>
        <input id="ra-de-birth" type="date" min={`${MIN_BIRTH_YEAR}-01-01`} max={todayIso} value={birth} onChange={(e) => setBirth(e.target.value)} />
      </div>

      <div className="guide-v2-checker-options" role="group" aria-label="سنوات الاشتراك">
        {YEAR_PRESETS.map((y) => (
          <button key={y} type="button" className={`guide-v2-checker-chip${insuredYears === y ? ' is-active' : ''}`} aria-pressed={insuredYears === y} onClick={() => setYears(String(y))}>
            {y} سنة
          </button>
        ))}
      </div>
      <div className="tool-v2-field" style={{ marginBottom: 'var(--space-4)' }}>
        <label htmlFor="ra-de-years">سنوات الاشتراك المتوقعة حتى التقاعد</label>
        <input id="ra-de-years" type="number" inputMode="numeric" min="0" max="60" step="1" value={years} onChange={(e) => setYears(e.target.value)} />
      </div>

      <label className="guide-v2-checker-chip" style={{ display: 'inline-flex', gap: 'var(--space-2)', alignItems: 'center', marginBottom: 'var(--space-5)', cursor: 'pointer' }}>
        <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} />
        لدي إعاقة شديدة معترف بها (Schwerbehindertenausweis)
      </label>

      {tooOld ? (
        <div className="guide-v2-checker-result" aria-live="polite">
          <p className="guide-v2-checker-result-note">الحاسبة لمواليد {MIN_BIRTH_YEAR} وما بعدها. من وُلد قبل ذلك بلغ سن التقاعد العادي، وموعده بالشهر في جدول القانون (المصادر أسفل الصفحة).</p>
        </div>
      ) : result && regularOpt ? (
        <>
          <div className={`guide-v2-checker-result${regularOpt.eligible ? ' is-good' : ''}`} aria-live="polite">
            <p className="guide-v2-checker-result-label">سن تقاعدك العادي</p>
            <p className="guide-v2-checker-result-value">{ageAr(result.regular)}</p>
            <p className="guide-v2-checker-result-note">
              {regularOpt.eligible ? (
                <>أول معاش بلا خصم: <strong>{dateAr(result.regularStart)}</strong> ({durationAr(monthsUntil(todayIso, result.regularStart))}).
                  {earliestRow && earliestRow.first < result.regularStart ? <> وأبكر موعد ممكن لك: <strong>{dateAr(earliestRow.first)}</strong>.</> : null}</>
              ) : (
                <>تحتاج 5 سنوات اشتراك على الأقل لتستحق أي معاش تقاعد. حين تبلغها يبدأ معاشك العادي في <strong>{dateAr(result.regularStart)}</strong>.</>
              )}
            </p>
          </div>

          <ul style={{ marginTop: 'var(--space-4)', listStyle: 'none', padding: 0 }}>
            {result.options.filter((o) => o.eligible).map((o) => (
              <li key={o.key} className="tool-v2-plain-block" style={{ marginBottom: 'var(--space-3)' }}>
                <h3>{OPTION_COPY[o.key].title}</h3>
                <p style={{ margin: 0 }}>
                  {OPTION_COPY[o.key].need}. بلا خصم من سن <strong>{ageAr(o.age)}</strong>: معاشك يبدأ <strong>{dateAr(o.start)}</strong>.
                  {o.earliestStart ? (
                    <> مبكراً من سن {ageAr(o.earliestAge)}: يبدأ <strong>{dateAr(o.earliestStart)}</strong> مع خصم{' '}
                      <strong style={{ color: 'var(--red-text)' }}><bdi dir="ltr">{o.deductionPct}%</bdi></strong> من معاشك مدى الحياة ({o.earlyMonths} شهراً × 0.3%).</>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
          <p className="guide-v2-checker-result-note" style={{ marginTop: 'var(--space-2)' }}>
            وإذا أجّلت معاشك بعد سن التقاعد العادي يزيد <bdi dir="ltr">{LATE_BONUS_PER_MONTH}%</bdi> عن كل شهر تأخير.
          </p>
        </>
      ) : (
        <div className="guide-v2-checker-result" aria-live="polite">
          <p className="guide-v2-checker-result-note">أدخل تاريخ ميلاد صحيحاً.</p>
        </div>
      )}
    </div>
  );
}
