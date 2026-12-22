'use client';

import { useState } from 'react';
import { Calculator } from '@phosphor-icons/react';

import {
  formatMoney,
  germanJobType,
  hoursAr,
  monthlyFromHourly,
  roundCents,
} from '@/lib/calculators/minimum-wage-data';

const HOUR_PRESETS = [10, 20, 30, 35, 40];

const JOB_TYPE_COPY = {
  minijob: {
    label: 'ميني جوب',
    note: 'راتبك تحت حد الميني جوب: لا تدفع ضريبة دخل ولا اشتراكات تأمين صحي أو بطالة من جيبك، والإجمالي يقارب الصافي (إلا إذا اخترت دفع اشتراك التقاعد).',
  },
  midijob: {
    label: 'ميدي جوب',
    note: 'راتبك في النطاق الانتقالي (Midijob): اشتراكاتك الاجتماعية أقل من المعتاد وتزيد تدريجياً مع الراتب، مع حماية تأمينية كاملة.',
  },
  regular: {
    label: 'عمل عادي',
    note: 'راتبك فوق النطاق الانتقالي: تُقتطع الاشتراكات الاجتماعية كاملة وضريبة الدخل حسب فئتك الضريبية.',
  },
};

/**
 * Hours → monthly gross at the German minimum wage.
 * @param {{ options: { key: string, label: string, hourly: number, minijob: number }[], midijobUpper: number }} props
 */
export default function MinimumWageGermanyCalculator({ options, midijobUpper }) {
  const [optionKey, setOptionKey] = useState(options[options.length - 1].key);
  const [hours, setHours] = useState('40');

  const option = options.find((o) => o.key === optionKey) || options[0];
  const weeklyHours = Math.min(60, Math.max(0, Number(String(hours).replace(',', '.')) || 0));
  const monthly = monthlyFromHourly(option.hourly, weeklyHours);
  const yearly = roundCents(option.hourly * weeklyHours * 52);
  const type = germanJobType(monthly, option.minijob, midijobUpper);
  const copy = JOB_TYPE_COPY[type];
  const compare = options.length > 1
    ? options.map((o) => ({ ...o, monthly: monthlyFromHourly(o.hourly, weeklyHours) }))
    : null;
  const maxCompare = compare ? Math.max(...compare.map((c) => c.monthly), 1) : 1;

  return (
    <div className="guide-v2-checker">
      <div className="guide-v2-checker-head">
        <span className="guide-v2-checker-icon" aria-hidden="true"><Calculator size={18} weight="bold" /></span>
        <div>
          <p className="guide-v2-checker-title">احسب راتبك الشهري بالحد الأدنى</p>
          <p className="guide-v2-checker-sub">أدخل ساعات عملك في الأسبوع، والنتيجة راتب إجمالي قبل الاقتطاعات</p>
        </div>
      </div>

      {options.length > 1 ? (
        <div className="guide-v2-checker-options" role="group" aria-label="السنة">
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              className={`guide-v2-checker-chip${o.key === optionKey ? ' is-active' : ''}`}
              aria-pressed={o.key === optionKey}
              onClick={() => setOptionKey(o.key)}
            >
              {o.label} · {formatMoney(o.hourly)} يورو
            </button>
          ))}
        </div>
      ) : null}

      <div className="guide-v2-checker-options" role="group" aria-label="ساعات شائعة">
        {HOUR_PRESETS.map((h) => (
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
        <label htmlFor="mw-de-hours">ساعات العمل في الأسبوع</label>
        <input
          id="mw-de-hours"
          type="number"
          inputMode="decimal"
          min="0"
          max="60"
          step="0.5"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder="40"
        />
      </div>

      <div className="guide-v2-checker-result is-good" aria-live="polite">
        <p className="guide-v2-checker-result-label">راتبك الإجمالي في الشهر ({option.label})</p>
        <p className="guide-v2-checker-result-value">
          <bdi dir="ltr">{formatMoney(monthly)}</bdi> يورو
        </p>
        <p className="guide-v2-checker-result-note">
          في السنة: <bdi dir="ltr">{formatMoney(yearly)}</bdi> يورو. نوع العمل: <strong>{copy.label}</strong>
          {' '}(حد الميني جوب {option.minijob} يورو، والميدي جوب حتى {midijobUpper.toLocaleString('en-US')} يورو). {copy.note}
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
                  <div className="tool-v2-hbar-fill" style={{ width: `${(c.monthly / maxCompare) * 100}%`, background: c.key === optionKey ? 'var(--green-text)' : 'var(--text-muted)' }} />
                </div>
                <span className="tool-v2-hbar-value"><bdi dir="ltr">{formatMoney(c.monthly)}</bdi> يورو</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
