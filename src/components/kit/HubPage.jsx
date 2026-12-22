import Link from 'next/link';
import { ArrowLeft, Lightning } from '@phosphor-icons/react/ssr';

import { SiteDotLinkList } from '@/components/shared/SiteDotLinkList';

import { KitFaq } from './KitFaq';
import { KitSections } from './KitBlock';
import { KitRelated } from './KitRelated';
import { KitSources } from './KitSources';
import { PageShell } from './PageShell';
import { orderHubGroups } from './hub-groups';
import { resolveIcon } from './kit-icons';
import styles from './Hub.module.css';

export { HUB_ARTICLES_LABEL, orderHubGroups } from './hub-groups';

/**
 * HubPage: section / country hub.
 * hub = { section, path, title, description, kicker?, h1, lead, updated?, crumbs,
 *   featured?: [{ href, title, description?, Icon? }]  (2–3 items),
 *   groups: [{ id?, title, href?, hrefLabel?, note?, kind?: 'tools'|'articles', items: [{ href, title, description? }],
 *              planned?: [{ title, path?, status: 'planned' }] }],
 *   sections?: kit sections rendered after the groups (real guide content), faq?, sources?, related? }
 */
// Default call to action on featured cards, per section (item.cta overrides).
const FEATURED_CTA = { tests: 'ابدأ الاختبار', cards: 'صمّم بطاقتك', learn: 'ابدأ الدرس', abroad: 'اقرأ الدليل' };

export function HubPage({ hub, islands = {} }) {
  if (!hub || !hub.path || !hub.h1) throw new Error('[kit] HubPage needs hub.path and hub.h1');
  const page = { schemaType: 'WebPage', ...hub };
  const featured = (Array.isArray(hub.featured) ? hub.featured : []).filter((item) => item?.href && item?.title).slice(0, 3);
  const groups = orderHubGroups(hub.groups);

  return (
    <PageShell page={page} progress={false}>
      {featured.length ? (
        <ul className={styles.featured} aria-label="ابدأ من هنا">
          {featured.map((item) => {
            const Icon = resolveIcon(item.Icon || item.icon, Lightning);
            return (
              <li key={item.href}>
                <Link href={item.href} className={styles.featuredLink}>
                  <span className={styles.chip} aria-hidden="true">
                    <Icon size={18} weight="duotone" />
                  </span>
                  <span>
                    <span className={styles.featuredTitle}>{item.title}</span>
                    {item.description ? <span className={styles.featuredDesc}>{item.description}</span> : null}
                    <span className={styles.featuredCta}>
                      {item.cta || FEATURED_CTA[hub.section] || 'افتح'}
                      <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className={styles.groups}>
        {groups.map((group, index) => {
          const headingId = `hub-group-${group.id || index}`;
          return (
            <section key={headingId} className={styles.group} aria-labelledby={headingId}>
              <div className={styles.groupHead}>
                <h2 id={headingId} className={styles.groupTitle}>
                  {group.title}
                  <span className={styles.groupCount}>({group.items.length})</span>
                </h2>
                {group.href ? (
                  <Link href={group.href} className={styles.groupLink}>
                    {group.hrefLabel || `دليل ${group.title} كاملاً`}
                    <ArrowLeft size={14} aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
              {group.note ? <p className={styles.groupNote}>{group.note}</p> : null}
              <SiteDotLinkList
                ariaLabel={group.title}
                items={group.items.map((item) => ({ href: item.href, label: item.title, description: item.description }))}
              />
              {group.planned?.length ? (
                <div className={styles.planned}>
                  <p className={styles.plannedHead}>قريباً</p>
                  <ul className={styles.plannedList}>
                    {group.planned.map((item) => (
                      <li key={item.path || item.title}>{item.title}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      <KitSections page={page} sections={hub.sections} islands={islands} />
      <KitFaq items={hub.faq} title={hub.faqTitle} />
      <KitSources items={hub.sources} />
      <KitRelated items={hub.related} title={hub.relatedTitle} />
    </PageShell>
  );
}
