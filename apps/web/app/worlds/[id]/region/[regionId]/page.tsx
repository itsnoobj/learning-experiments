import { worlds, getWorld, availableChapterIds } from '@/lib/hierarchy';
import { breadcrumbListJsonLd, collectionPageJsonLd } from '@/lib/jsonld';
import { SITE_NAME } from '@/lib/seo';
import missionTitles from '../../../../../../../content/missionTitles.json';
import { RegionClient } from './RegionClient';

/**
 * Pre-render a page for every world+region combination present in the
 * hierarchy for static export. The client component reads the ids from the
 * route and renders the matching region's mission map.
 */
export function generateStaticParams() {
  const params: { id: string; regionId: string }[] = [];
  for (const world of worlds) {
    for (const region of world.regions) {
      params.push({ id: String(world.id), regionId: region.id });
    }
  }
  return params;
}

interface RegionPageProps {
  params: Promise<{ id: string; regionId: string }>;
}

/**
 * Server wrapper for the region screen. Emits CollectionPage + ItemList JSON-LD
 * of the region's available missions (coming-soon ones are skipped, as in the
 * sitemap) plus a breadcrumb; rendering is delegated to the client.
 */
export default async function RegionPage({ params }: RegionPageProps) {
  const { id, regionId } = await params;
  const world = getWorld(id);
  const region = world?.regions.find((r) => r.id === regionId);
  if (!world || !region) return <RegionClient />;

  const titles: Record<string, string> = missionTitles;
  const worldPath = `/worlds/${world.id}`;
  const path = `${worldPath}/region/${region.id}`;
  const missions = region.missions
    .filter((missionId) => availableChapterIds.has(missionId) && titles[missionId])
    .map((missionId) => ({ name: titles[missionId], path: `${path}/mission/${missionId}` }));

  if (missions.length === 0) return <RegionClient />;

  const collection = collectionPageJsonLd(
    {
      name: `${region.title} — ${world.title} — ${SITE_NAME}`,
      description: region.description,
      path,
    },
    missions,
  );
  const breadcrumb = breadcrumbListJsonLd([
    { name: 'Home', path: '' },
    { name: world.title, path: worldPath },
    { name: region.title, path },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <RegionClient />
    </>
  );
}
