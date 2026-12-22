// Pure hub-group logic (no React/CSS) so tests can import it.
export const HUB_ARTICLES_LABEL = 'المقالات';

const isLive = (item) => Boolean(item && item.href && item.title && item.status !== 'planned');
const isPlanned = (item) => Boolean(item && item.title && (item.status === 'planned' || !item.href));

/**
 * orderHubGroups: tool/calculator groups first, the editorial group last and always labelled
 * "المقالات" (.claude/rules/tools-hub-pattern.md); several article groups merge into one.
 * Each group gets live `items` (linked) and `planned` (muted "قريباً", not linked, not
 * counted). Groups with no live item are dropped.
 */
export function orderHubGroups(groups) {
  const normalized = (Array.isArray(groups) ? groups : [])
    .filter((group) => group && group.title)
    .map((group) => {
      const all = [...(Array.isArray(group.items) ? group.items : []), ...(Array.isArray(group.planned) ? group.planned : [])];
      return { ...group, items: all.filter(isLive), planned: all.filter((item) => !isLive(item) && isPlanned(item)) };
    });
  const tools = normalized.filter((group) => group.kind !== 'articles' && group.items.length);
  const articles = normalized.filter((group) => group.kind === 'articles');
  const articleItems = articles.flatMap((group) => group.items);
  if (!articleItems.length) return tools;
  return [
    ...tools,
    {
      id: 'articles',
      kind: 'articles',
      title: HUB_ARTICLES_LABEL,
      note: articles.find((group) => group.note)?.note,
      items: articleItems,
      planned: articles.flatMap((group) => group.planned),
    },
  ];
}
