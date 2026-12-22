// Server component: the five traits as icon cards (server-rendered SEO text, no JS).
// Registered on the page as islands={{ bigFiveTraits: <TraitCards /> }}.
import { BIG_FIVE_FACTORS, BIG_FIVE_FACTOR_INFO } from '@/data/tests/big-five-items';
import { TRAIT_ICONS_SSR } from './trait-icons';
import styles from './TraitCards.module.css';

export default function TraitCards() {
  return (
    <ul className={styles.grid}>
      {BIG_FIVE_FACTORS.map((factor) => {
        const info = BIG_FIVE_FACTOR_INFO[factor];
        const Icon = TRAIT_ICONS_SSR[factor];
        return (
          <li key={factor} className={styles.card} data-color={info.color}>
            <span className={styles.chip} aria-hidden="true">
              <Icon size={22} weight="duotone" />
            </span>
            <div className={styles.text}>
              <h3 className={styles.name}>{info.name}</h3>
              <p className={styles.line}>{info.oneLine}</p>
              <p className={styles.poles}>
                <span className="sr-only">طرفا السمة: </span>
                <span>{info.lowPole}</span>
                <span aria-hidden="true" className={styles.poleLine} />
                <span>{info.highPole}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
