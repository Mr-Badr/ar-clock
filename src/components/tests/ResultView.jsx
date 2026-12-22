'use client';

// Result screen = the product. Order: type portrait (who you are in one line) → five animated
// bars (the whole picture) → actions (share / story image / retake) → one expandable card per
// trait (top-2 portrait traits open). `friend` = scores from a shared link, drawn as a thin
// second bar. Bars grow from 0 after mount; CSS disables the transition for reduced motion.
import { forwardRef, useEffect, useState } from 'react';
import { BIG_FIVE_FACTORS, BIG_FIVE_FACTOR_INFO } from '@/data/tests/big-five-items';
import { BAND_LABELS, BIG_FIVE_RESULTS } from '@/data/tests/big-five-results';
import { bandFor, getPortrait } from '@/lib/tests/big-five';
import { TRAIT_ICONS } from './trait-icons.client';
import styles from './PersonalityTest.module.css';

function Bar({ percent, variant, grown }) {
  return (
    <div className={styles.barTrack} data-variant={variant} aria-hidden="true">
      <div className={styles.barFill} style={{ inlineSize: grown ? `${Math.max(2, percent)}%` : '0%' }} />
    </div>
  );
}

const ResultView = forwardRef(function ResultView(
  { percents, friend, kicker, intro, showDetails = true, children },
  ref,
) {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const portrait = getPortrait(percents);

  return (
    <div className={styles.result}>
      <header className={styles.portrait}>
        <p className={styles.portraitKicker}>{kicker}</p>
        <h3 ref={ref} tabIndex={-1} className={styles.portraitName}>
          {portrait.name}
        </h3>
        <p className={styles.portraitTagline}>{portrait.tagline}</p>
      </header>

      {intro ? <p className={styles.resultIntro}>{intro}</p> : null}

      <ul className={styles.bars}>
        {BIG_FIVE_FACTORS.map((factor, i) => {
          const info = BIG_FIVE_FACTOR_INFO[factor];
          const Icon = TRAIT_ICONS[factor];
          const percent = percents[factor];
          const band = bandFor(percent);
          const friendPercent = friend?.[factor];
          return (
            <li key={factor} className={styles.barRow} data-color={info.color} style={{ '--bar-delay': `${i * 90}ms` }}>
              <div className={styles.barHead}>
                <span className={styles.barName}>
                  <span className={styles.traitChip} aria-hidden="true">
                    <Icon size={18} weight="duotone" />
                  </span>
                  {info.name}
                </span>
                <span className={styles.barValue} aria-hidden="true">
                  <bdi className={styles.barNumber}>{percent}</bdi>
                  <span className={styles.barBand}>{BAND_LABELS[band]}</span>
                </span>
              </div>
              <Bar percent={percent} variant="self" grown={grown} />
              {Number.isInteger(friendPercent) ? (
                <div className={styles.friendRow} aria-hidden="true">
                  <Bar percent={friendPercent} variant="friend" grown={grown} />
                  <span className={styles.friendLabel}>
                    صديقك <bdi>{friendPercent}</bdi>
                  </span>
                </div>
              ) : null}
              <span className="sr-only">
                {`${info.name}: ${percent} من 100، ${BAND_LABELS[band]}`}
                {Number.isInteger(friendPercent) ? `. صديقك: ${friendPercent}` : ''}
              </span>
            </li>
          );
        })}
      </ul>

      {children}

      {showDetails ? (
        <div className={styles.details}>
          <p className={styles.detailsTitle}>اقرأ نفسك سمةً سمة</p>
          {BIG_FIVE_FACTORS.map((factor) => {
            const band = bandFor(percents[factor]);
            const text = BIG_FIVE_RESULTS[factor][band];
            const info = BIG_FIVE_FACTOR_INFO[factor];
            const Icon = TRAIT_ICONS[factor];
            return (
              <details
                key={factor}
                className={styles.trait}
                data-color={info.color}
                open={portrait.factors.includes(factor) || undefined}
              >
                <summary className={styles.traitSummaryRow}>
                  <span className={styles.traitChip} aria-hidden="true">
                    <Icon size={20} weight="duotone" />
                  </span>
                  <span className={styles.traitHead}>
                    <span className={styles.traitKicker}>
                      {info.name} · {BAND_LABELS[band]} · <bdi>{percents[factor]}</bdi>
                    </span>
                    <span className={styles.traitTitle}>{text.title}</span>
                  </span>
                  <span className={styles.traitToggle} aria-hidden="true" />
                </summary>
                <div className={styles.traitBody}>
                  <p className={styles.traitSummary}>{text.summary}</p>
                  <div className={styles.traitLists}>
                    <div>
                      <p className={styles.listTitle}>نقاط قوتك</p>
                      <ul className={styles.list} data-tone="do">
                        {text.strengths.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className={styles.listTitle}>انتبه إلى</p>
                      <ul className={styles.list} data-tone="watch">
                        {text.watchOuts.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <dl className={styles.contexts}>
                    <div>
                      <dt>في العمل</dt>
                      <dd>{text.atWork}</dd>
                    </div>
                    <div>
                      <dt>في علاقاتك</dt>
                      <dd>{text.inRelationships}</dd>
                    </div>
                  </dl>
                </div>
              </details>
            );
          })}
        </div>
      ) : null}
    </div>
  );
});

export default ResultView;
