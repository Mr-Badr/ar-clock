import { ArrowUpLeft, Globe, Seal } from '@phosphor-icons/react/ssr';

import styles from './Blocks.module.css';

const OFFICIAL = 'رسمي';

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * ResourceList: external resources, official first (stable order otherwise).
 * items: [{ name, url, description, badges?: ['رسمي','مجاني','بالعربية'] }]
 */
export function ResourceList({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.name && item.url);
  if (!list.length) return null;
  const sorted = list
    .map((item, index) => ({ item, index, official: (item.badges || []).includes(OFFICIAL) }))
    .sort((a, b) => Number(b.official) - Number(a.official) || a.index - b.index)
    .map(({ item, official }) => ({ ...item, official }));

  return (
    <ul className={styles.resources}>
      {sorted.map((item) => (
        <li key={item.url} className={styles.resource}>
          <a className={styles.resourceLink} href={item.url} target="_blank" rel="noopener noreferrer">
            <span className={`${styles.chip} ${item.official ? styles.toneGreen : styles.toneBlue}`} aria-hidden="true">
              {item.official ? <Seal size={18} weight="duotone" /> : <Globe size={18} weight="duotone" />}
            </span>
            <span>
              <span className={styles.resourceName}>{item.name}</span>
              {item.description ? <span className={styles.resourceDesc}>{item.description}</span> : null}
              <span className={styles.resourceHost} dir="ltr">{hostOf(item.url)}</span>
              {item.badges?.length ? (
                <span className={styles.badges}>
                  {item.badges.map((badge) => (
                    <span
                      key={badge}
                      className={`${styles.badge} ${badge === OFFICIAL ? styles.badgeOfficial : badge === 'بالعربية' ? styles.badgeArabic : ''}`}
                    >
                      {badge}
                    </span>
                  ))}
                </span>
              ) : null}
              <span className="sr-only"> (يفتح في نافذة جديدة)</span>
            </span>
            <ArrowUpLeft className={styles.resourceArrow} size={18} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
