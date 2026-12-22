import { SiteRelatedCardGrid } from '@/components/shared/SiteRelatedCardGrid';

import styles from './Shell.module.css';

/**
 * KitRelated: same-site next steps (SiteRelatedCardGrid, small title-only cards).
 * items: [{ href, title, description?, Icon? }]
 */
export function KitRelated({ items, title = 'اقرأ أيضاً' }) {
  const list = (Array.isArray(items) ? items : []).filter((item) => item && item.href && item.title);
  if (!list.length) return null;
  return (
    <div className={styles.endBlock}>
      <SiteRelatedCardGrid
        heading={title}
        headingId="kit-related-title"
        items={list.map((item) => ({ href: item.href, label: item.title, ...(item.Icon ? { Icon: item.Icon } : {}) }))}
      />
    </div>
  );
}
