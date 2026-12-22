import Link from 'next/link';
import { ArrowLeft, ArrowSquareOut } from '@phosphor-icons/react/ssr';

import { MoreDetails } from '@/components/kit';
import { SCHOLARSHIP_PROGRAMS } from '@/data/abroad/scholarship-programs';

import ScholarshipStatus from './ScholarshipStatus.client';
import styles from './scholarships.module.css';

function windowLine(program) {
  return program.current?.label || program.next?.label || program.last?.label || '';
}

/** Status board for /abroad/scholarships: one calm card per verified programme. */
export function ScholarshipBoard() {
  return (
    <ul className={styles.board} aria-label="المنح ومواعيد التقديم">
      {SCHOLARSHIP_PROGRAMS.map((program) => (
        <li key={program.id} className={styles.card}>
          <div className={styles.cardHead}>
            <h3 className={styles.cardTitle}>
              {program.name}
              <bdi className={styles.latin} lang="en" dir="ltr">{program.latin}</bdi>
            </h3>
            <ScholarshipStatus program={program} />
          </div>
          <p className={styles.cardMeta}>
            {program.country} · {program.levels}
          </p>
          <p className={styles.cardDate}>{windowLine(program)}</p>
          {!program.current && program.last ? <p className={styles.cardPast}>{program.last.label}</p> : null}
          <MoreDetails>
            <p>تغطي: {program.covers}.</p>
            <p>{program.note}</p>
            {program.next?.basis ? <p>{program.next.basis}</p> : null}
          </MoreDetails>
          <div className={styles.cardActions}>
            {program.guide ? (
              <Link href={program.guide} className={styles.primaryAction}>
                الدليل الكامل
                <ArrowLeft size={16} weight="bold" aria-hidden="true" />
              </Link>
            ) : null}
            <a href={program.official} className={styles.secondaryAction} target="_blank" rel="noopener noreferrer">
              الموقع الرسمي
              <ArrowSquareOut size={16} aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One programme's live status for a guide page: chip, official window line, days left. */
export function ScholarshipStatusCard({ id }) {
  const program = SCHOLARSHIP_PROGRAMS.find((item) => item.id === id);
  if (!program) throw new Error(`[abroad] unknown scholarship programme "${id}"`);
  return (
    <div className={styles.statusCard}>
      <ScholarshipStatus program={program} detail />
      <p className={styles.cardDate}>{windowLine(program)}</p>
      {!program.current && program.last ? <p className={styles.cardPast}>{program.last.label}</p> : null}
    </div>
  );
}
