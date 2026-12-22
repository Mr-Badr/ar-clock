import { HubPage, buildKitMetadata } from '@/components/kit';
import { TESTS_CATALOG, hub as rawHub } from '@/data/tests/hub';

// The catalog keeps `path` + `status`; HubPage wants linked items (href) for live tests and
// unlinked "قريباً" entries for planned ones, and featured entries as objects, not slugs.
const toItem = (test) =>
  test.status === 'live'
    ? { href: test.path, title: test.title, description: test.description }
    : { title: test.title, description: test.description, status: 'planned' };

const hub = {
  ...rawHub,
  featured: TESTS_CATALOG.filter((test) => test.status === 'live').map(toItem),
  groups: rawHub.groups.map((group) => ({ ...group, items: group.items.map(toItem) })),
};

export const metadata = buildKitMetadata(hub);

export default function TestsHubPage() {
  return <HubPage hub={hub} />;
}
