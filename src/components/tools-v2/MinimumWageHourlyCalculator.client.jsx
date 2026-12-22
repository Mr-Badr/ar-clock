'use client';

import { useState } from 'react';
import { Calculator } from '@phosphor-icons/react';

import { formatMoney, hoursAr, monthlyFromHourly, roundCents } from '@/lib/calculators/minimum-wage-data';

/**
 * Hours + age band → monthly gross at a statutory hourly minimum wage (any country).
 * @param {{
 *   periods: { key: string, label: string, bands: Record<string, number> }[],
 *   bands: { key: string, label: string }[],
 *   currency: string,
 *   presets: number[],
 *   defaultHours: number,
 *   extraNote?: string,
 * }} props
 */
export default function MinimumWageHourlyCalculator({ periods, bands, currency, presets, defaultHours, extraNote = '' }) {
  const [periodKey, setPeriodKey] = useState(periods[periods.length - 1].key);
  const [bandKey, setBandKey] = useState(bands[0].key);
  const [hours, setHours] = useState(String(defaultHours));

  const period = periods.find((p) => p.key === periodKey) || periods[0];
  const hourly = period.bands[bandKey] ?? period.bands[bands[0].key];
  const weeklyHours = Math.min(60, Math.max(0, Number(String(hours).replace(',', '.')) || 0));
  const monthly = monthlyFromHourly(hourly, weeklyHours);
  const yearly = roundCents(hourly * weeklyHours * 52);
  const band = bands.find((b) => b.key === bandKey) || bands[0];
  const compare = periods.length > 1
    ? periods.map((p) => ({ ...p, monthly: monthlyFromHourly(p.bands[bandKey] ?? 0, weeklyHours) }))
    : null;
  const maxCompare = compare ? Math.max(...compare.map((c) => c.monthly), 1) : 1;

  return (
    <div className="guide-v2-checker">
      <div className="guide-v2-checker-head">
        <span className="guide-v2-checker-icon" aria-hidden="true"><Calculator size={18} weight="bold" /></span>
        <div>
          <p className="guide-v2-checker-title">احسب راتبك الشهري بالحد الأدنى</p>
          <p className="guide-v2-checker-sub">اختر عمرك وساعات عملك في الأسبوع، والنتيجة راتب إجمالي قبل الاقتطاعات</p>
        </div>
      </div>

      {periods.length > 1 ? (
        <div className="guide-v2-checker-options" role="group" aria-label="الفترة">
          {periods.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`guide-v2-checker-chip${p.key === periodKey ? ' is-active' : ''}`}
              aria-pressed={p.key === periodKey}
              onClick={() => setPeriodKey(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="guide-v2-checker-options" role="group" aria-label="عمرك">
        {bands.map((b) => (
          <button
            key={b.key}
            type="button"
            className={`guide-v2-checker-chip${b.key === bandKey ? ' is-active' : ''}`}
            aria-pressed={b.key === bandKey}
            onClick={() => setBandKey(b.key)}
          >
            {b.label}
          </button>
        ))}
      </div>

      <div className="guide-v2-checker-options" role="group" aria-label="ساعات شائعة">
        {presets.map((h) => (
          <button
            key={h}
            type="button"
            className={`guide-v2-checker-chip${weeklyHours === h ? ' is-active' : ''}`}
            aria-pressed={weeklyHours === h}
            onClick={() => setHours(String(h))}
          >
            {hoursAr(h)}
          </button>
        ))}
      </div>

      <div className="tool-v2-field" style={{ marginBottom: 'var(--space-5)' }}>
        <label htmlFor="mw-hours">ساعات العمل في الأسبوع</label>
        <input
          id="mw-hours"
          type="number"
          inputMode="decimal"
          min="0"
          max="60"
          step="0.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder={String(defaultHours)}
        />
      </div>

      <div className="guide-v2-checker-result is-good" aria-live="polite">
        <p className="guide-v2-checker-result-label">راتبك الإجمالي في الشهر ({band.label}، {period.label})</p>
        <p className="guide-v2-checker-result-value">
          <bdi dir="ltr">{formatMoney(monthly)}</bdi> {currency}
        </p>
        <p className="guide-v2-checker-result-note">
          أجر الساعة <bdi dir="ltr">{formatMoney(hourly)}</bdi> {currency}، وفي السنة <bdi dir="ltr">{formatMoney(yearly)}</bdi> {currency}.
          {extraNote ? ` ${extraNote}` : ''}
        </p>
      </div>

      {compare ? (
        <div className="tool-v2-chart-card" style={{ marginTop: 'var(--space-4)' }}>
          <div className="tool-v2-chart-head">
            <h3>نفس الساعات قبل الزيادة وبعدها</h3>
          </div>
          <div className="tool-v2-hbar-list">
            {compare.map((c) => (
              <div className="tool-v2-hbar-row" key={c.key}>
                <span className="tool-v2-hbar-label">{c.label}</span>
                <div className="tool-v2-hbar-track">
                  <div className="tool-v2-hbar-fill" style={{ width: `${(c.monthly / maxCompare) * 100}%`, background: c.key === periodKey ? 'var(--green-text)' : 'var(--text-muted)' }} />
                </div>
                <span className="tool-v2-hbar-value"><bdi dir="ltr">{formatMoney(c.monthly)}</bdi> {currency}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
