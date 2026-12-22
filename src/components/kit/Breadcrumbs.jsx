import Link from 'next/link';

import styles from './Shell.module.css';

/**
 * Visible breadcrumbs (schema comes from buildPageSchema). Home first; the last crumb is the
 * current page (aria-current, not a link).
 * crumbs: [{ name, path }] WITHOUT home.
 */
export function Breadcrumbs({ crumbs }) {
  const list = (Array.isArray(crumbs) ? crumbs : []).filter((crumb) => crumb && crumb.name);
  const all = [{ name: 'الرئيسية', path: '/' }, ...list];
  return (
    <nav className={styles.crumbs} aria-label="مسار التنقل">
      <ol className={styles.crumbList}>
        {all.map((crumb, index) => {
          const isLast = index === all.length - 1;
          return (
            <li key={`${index}-${crumb.path || crumb.name}`}>
              {isLast || !crumb.path ? (
                <span aria-current={isLast ? 'page' : undefined}>{crumb.name}</span>
              ) : (
                <Link href={crumb.path}>{crumb.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
