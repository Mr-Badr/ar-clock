"use client";

import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarPlus,
  ClipboardText,
  FlagCheckered,
  PencilLine,
  ShareNetwork,
  Sun,
} from '@phosphor-icons/react';
import { toast } from 'sonner';

import {
  allEvents,
  computeUniversityStatus,
  formatGregorian,
  formatGregorianRange,
  formatHijri,
  formatHijriRange,
  getUniversityCalendar,
} from '@/lib/calculators/university-calendar';

import styles from './UniversityCalendar.module.css';

const KIND_ICONS = {
  study: BookOpen,
  holiday: Sun,
  exam: PencilLine,
  registration: ClipboardText,
  end: FlagCheckered,
};

function dayWord(n) {
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return `${n} أيام`;
  return `${n} يوماً`;
}

function unitWord(n) {
  if (n === 1) return 'يوم';
  if (n === 2) return 'يومان';
  if (n >= 3 && n <= 10) return 'أيام';
  return 'يوماً';
}

function buildIcs(uni) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//miqatona.com//${uni.abbr} 1448//AR`, 'CALSCALE:GREGORIAN'];
  for (const event of allEvents(uni)) {
    const last = event.end || event.start;
    const [y, m, d] = last.split('-').map(Number);
    const after = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); // DTEND is exclusive
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uni.slug}-${event.id}-1448@miqatona.com`,
      `DTSTART;VALUE=DATE:${event.start.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${after.replace(/-/g, '')}`,
      `SUMMARY:${event.label} (${uni.name})`,
      `DESCRIPTION:${formatHijriRange(event.hStart, event.hEnd)}${event.note ? ` - ${event.note}` : ''}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function downloadIcs(uni) {
  const blob = new Blob([buildIcs(uni)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `تقويم-${uni.abbr}-1448.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.success('تم تحميل الملف. افتحه من جوالك لتضاف المواعيد إلى تقويمك');
}

async function share(title, text) {
  const url = typeof window !== 'undefined' ? window.location.href : '';
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return; } catch { /* cancelled */ }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); toast.success('تم النسخ، الصقه لمن تريد'); }
  catch { toast.error('تعذر النسخ'); }
}

/**
 * Live countdown + full term list for one university. Everything renders on the server with the
 * official dates; after mount the component adds today's state (past / now / next) and the day
 * counts. Every slot keeps its size so nothing jumps when the state arrives.
 */
export default function UniversityCalendarLive({ slug }) {
  const uni = getUniversityCalendar(slug);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!uni) return undefined;
    const tick = () => setStatus(computeUniversityStatus(uni, new Date()));
    tick();
    const timer = setInterval(tick, 60 * 1000);
    return () => clearInterval(timer);
  }, [uni]);

  if (!uni) return null;

  const keyEvents = allEvents(uni).filter((event) => event.key);
  const labelCounts = keyEvents.reduce((acc, event) => ({ ...acc, [event.label]: (acc[event.label] || 0) + 1 }), {});
  const chipLabel = (event) => (labelCounts[event.label] > 1 ? `${event.label} (${event.semesterKey === 'second' ? 'الفصل الثاني' : 'الفصل الأول'})` : event.label);
  const next = status?.nextKey || null;
  const shareText = next
    ? `باقي ${dayWord(next.days)} على ${next.label} في ${uni.name}`
    : `تقويم ${uni.name} 1448`;

  function rowState(event) {
    if (!status) return undefined;
    if (next && event.id === next.id) return 'next';
    return status.statusById[event.id];
  }

  return (
    <div>
      <div className={styles.nowCard} aria-live="polite">
        <span className={styles.nowEyebrow}>باقي على الموعد القادم في {uni.shortName}</span>
        {status === null ? (
          <>
            <div className={styles.nowCount}><span className={styles.nowNumber} aria-hidden="true">&nbsp;</span></div>
            <span className={styles.nowLabel}>نحسب الأيام المتبقية…</span>
          </>
        ) : next ? (
          <>
            <div className={styles.nowCount}>
              {next.days === 0 ? (
                <span className={styles.nowNumber}>اليوم</span>
              ) : (
                <>
                  <span className={styles.nowNumber}>{next.days}</span>
                  <span className={styles.nowUnit}>{unitWord(next.days)}</span>
                </>
              )}
            </div>
            <span className={styles.nowLabel}>{next.label}</span>
            <span className={styles.nowDates}>
              {formatGregorianRange(next.start, next.end)} · {formatHijriRange(next.hStart, next.hEnd)}
              {next.note ? ` · ${next.note}` : ''}
            </span>
          </>
        ) : (
          <>
            <span className={styles.nowLabel}>لا مواعيد قادمة منشورة حالياً</span>
            <span className={styles.nowDates}>
              {uni.pendingNote || 'انتهت مواعيد هذا العام الجامعي. سنضيف تقويم العام القادم عند نشره.'}
            </span>
          </>
        )}
        {status?.ongoing?.length ? (
          <div className={styles.ongoing}>
            {status.ongoing.map((event) => (
              <span key={event.id} className={styles.ongoingPill}>
                <span className={styles.pulse} aria-hidden="true" />
                جارٍ الآن: {event.label} حتى {formatGregorian(event.end)}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className={styles.milestones}>
        {keyEvents.map((event) => {
          const state = status ? status.statusById[event.id] : undefined;
          const days = status && state === 'upcoming' ? status.milestones.find((m) => m.id === event.id)?.days : null;
          return (
            <div key={event.id} className={styles.milestone} data-state={state}>
              <span className={styles.milestoneLabel}>{chipLabel(event)}</span>
              <span className={styles.milestoneValue}>
                {state === 'past' ? 'انتهى' : state === 'ongoing' ? 'جارٍ الآن' : days != null ? <>{days} <small className={styles.milestoneUnit}>{unitWord(days)}</small></> : '\u00a0'}
              </span>
              <span className={styles.milestoneDate}>{formatGregorian(event.start)}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={() => downloadIcs(uni)}>
          <CalendarPlus size={18} weight="bold" aria-hidden="true" /> أضف المواعيد لتقويم جوالك
        </button>
        <button type="button" className={`${styles.action} ${styles.actionPrimary}`} onClick={() => share(`تقويم ${uni.name}`, shareText)}>
          <ShareNetwork size={18} weight="bold" aria-hidden="true" /> شارك مع زملائك
        </button>
      </div>

      <div id="calendar-table" className={styles.section}>
        <h2>كل مواعيد العام الجامعي 1448 في {uni.shortName}</h2>
        <p className={styles.sectionLead}>
          التاريخ الميلادي ثم الهجري كما نشرتهما الجامعة. المواعيد التي مضت تظهر باهتة، والموعد القادم مظلل.
        </p>
        {uni.semesters.map((semester) => (
          <div key={semester.key} className={styles.semester}>
            <h3 className={styles.semesterTitle}>{semester.title}</h3>
            <ol className={styles.rows}>
              {semester.events.map((event) => {
                const Icon = KIND_ICONS[event.kind] || BookOpen;
                const state = rowState(event);
                return (
                  <li key={event.id} className={styles.row} data-kind={event.kind} data-state={state}>
                    <span className={styles.icon} aria-hidden="true"><Icon size={18} weight="duotone" /></span>
                    <div className={styles.rowBody}>
                      <div className={styles.rowLabel}>{event.label}</div>
                      <div className={styles.rowDates}>
                        <span>{formatGregorianRange(event.start, event.end)}</span>
                        <span className={styles.rowHijri}>{event.hEnd ? formatHijriRange(event.hStart, event.hEnd) : formatHijri(event.hStart)}</span>
                      </div>
                      {event.note ? <div className={styles.rowNote}>{event.note}</div> : null}
                    </div>
                    {state === 'next' || state === 'ongoing' ? (
                      <span className={styles.statusPill}>{state === 'next' ? 'القادم' : 'الآن'}</span>
                    ) : null}
                    {state === 'past' ? <span className={styles.srOnly}>(انتهى)</span> : null}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
        {uni.pendingNote ? <p className={styles.pending}>{uni.pendingNote}</p> : null}
      </div>
    </div>
  );
}
