import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { SITE_URL } from '@/lib/seo';
import { worlds, availableChapterIds } from '@/lib/hierarchy';
import RegionPage from '../[id]/region/[regionId]/page';

vi.mock('../[id]/region/[regionId]/RegionClient', () => ({ RegionClient: () => null }));

// Every real region page: ItemList = exactly the region's available missions, in order.
describe('region page JSON-LD (real content)', () => {
  // A region with no available missions yet renders no ItemList, so there is nothing to assert.
  const regions = worlds
    .flatMap((w) => w.regions.map((r) => ({ world: w, region: r })))
    .filter(({ region }) => region.missions.some((m) => availableChapterIds.has(m)));

  it.each(regions.map(({ world, region }) => [`${world.id}/${region.id}`, world, region] as const))(
    'region %s lists its available missions with absolute urls',
    async (_label, world, region) => {
      const { container } = render(
        await RegionPage({
          params: Promise.resolve({ id: String(world.id), regionId: region.id }),
        }),
      );
      const [collection] = [
        ...container.querySelectorAll('script[type="application/ld+json"]'),
      ].map((s) => JSON.parse(s.textContent ?? ''));
      const items = collection.mainEntity.itemListElement;
      const expected = region.missions.filter((m) => availableChapterIds.has(m));
      expect(items.map((i: { url: string }) => i.url)).toEqual(
        expected.map((m) => `${SITE_URL}/worlds/${world.id}/region/${region.id}/mission/${m}`),
      );
      expect(items.map((i: { position: number }) => i.position)).toEqual(
        expected.map((_, i) => i + 1),
      );
      for (const item of items) expect(item.name).toBeTruthy();
    },
  );
});
