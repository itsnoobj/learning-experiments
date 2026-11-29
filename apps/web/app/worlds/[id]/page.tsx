import { worlds, getWorld, availableChapterIds } from '@/lib/hierarchy';
import { breadcrumbListJsonLd, collectionPageJsonLd } from '@/lib/jsonld';
import { SITE_NAME } from '@/lib/seo';
import { WorldClient } from './WorldClient';

/**
 * Pre-render a page for every world (ids 1-10) for static export. The client
 * component reads the id from the route and renders the matching world.
 */
export function generateStaticParams() {
  return worlds.map((world) => ({ id: String(world.id) }));
}

interface WorldPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Server wrapper for the world screen. Emits CollectionPage + ItemList JSON-LD
 * of the world's regions that have at least one available mission, plus a
 * breadcrumb; rendering is delegated to the client.
 */
export default async function WorldPage({ params }: WorldPageProps) {
  const { id } = await params;
  const world = getWorld(id);
  if (!world) return <WorldClient />;

  const path = `/worlds/${world.id}`;
  const regions = world.regions
    .filter((region) => region.missions.some((m) => availableChapterIds.has(m)))
    .map((region) => ({ name: region.title, path: `${path}/region/${region.id}` }));

  // Coming-soon world: nothing to list, and the sitemap omits it too.
  if (regions.length === 0) return <WorldClient />;

  const collection = collectionPageJsonLd(
    { name: `${world.title} — ${SITE_NAME}`, description: world.tagline, path },
    regions,
  );
  const breadcrumb = breadcrumbListJsonLd([
    { name: 'Home', path: '' },
    { name: world.title, path },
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
      <WorldClient />
    </>
  );
}
