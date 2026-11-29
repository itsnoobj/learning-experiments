import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { SITE_URL } from '@/lib/seo';
import WorldsPage from '../page';
import WorldPage from '../[id]/page';
import RegionPage from '../[id]/region/[regionId]/page';

// Server components, rendered directly: async ones are awaited and the returned
// element is rendered, then the JSON-LD <script> tags are read from the DOM.

vi.mock('@/lib/hierarchy', () => {
  const world = (id: number, regions: unknown[]) => ({
    id,
    title: `World ${id}`,
    tagline: `Tagline ${id}`,
    regions,
  });
  const worlds = [
    world(1, [
      { id: 'A', title: 'Live', description: 'Live region', missions: ['1', '2', '999'] },
      { id: 'B', title: 'Soon', description: 'Soon region', missions: ['998'] },
    ]),
    world(2, []),
    world(3, [{ id: 'A', title: 'Empty', description: 'None yet', missions: ['998'] }]),
  ];
  return {
    worlds,
    getWorld: (id: string) => worlds.find((w) => String(w.id) === id),
    availableChapterIds: new Set(['1', '2']),
  };
});
vi.mock('../[id]/WorldClient', () => ({ WorldClient: () => null }));
vi.mock('../[id]/region/[regionId]/RegionClient', () => ({ RegionClient: () => null }));
vi.mock('@/modules/worlds', () => ({ WorldLandscape: () => null, ProgressSummary: () => null }));
vi.mock('@/shared/components/ThemeToggle', () => ({ ThemeToggle: () => null }));
vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

function jsonLd(container: HTMLElement) {
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
    JSON.parse(s.textContent ?? ''),
  );
}

describe('worlds JSON-LD (mocked hierarchy)', () => {
  it('index lists only worlds that have regions (world 2 has none)', () => {
    const { container } = render(<WorldsPage />);
    const [collection] = jsonLd(container);
    expect(collection['@type']).toBe('CollectionPage');
    expect(collection.mainEntity.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'World 1', url: `${SITE_URL}/worlds/1` },
      { '@type': 'ListItem', position: 2, name: 'World 3', url: `${SITE_URL}/worlds/3` },
    ]);
  });

  it('world page lists only regions with an available mission, plus breadcrumbs', async () => {
    const { container } = render(await WorldPage({ params: Promise.resolve({ id: '1' }) }));
    const [collection, breadcrumb] = jsonLd(container);
    expect(collection.mainEntity.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Live',
        url: `${SITE_URL}/worlds/1/region/A`,
      },
    ]);
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect(breadcrumb.itemListElement.map((c: { item: string }) => c.item)).toEqual([
      SITE_URL,
      `${SITE_URL}/worlds/1`,
    ]);
  });

  it('region page lists only available missions that have a title', async () => {
    const { container } = render(
      await RegionPage({ params: Promise.resolve({ id: '1', regionId: 'A' }) }),
    );
    const [collection, breadcrumb] = jsonLd(container);
    const urls = collection.mainEntity.itemListElement.map((i: { url: string }) => i.url);
    expect(urls).toEqual([
      `${SITE_URL}/worlds/1/region/A/mission/1`,
      `${SITE_URL}/worlds/1/region/A/mission/2`,
    ]);
    expect(collection.mainEntity.numberOfItems).toBe(2);
    expect(breadcrumb.itemListElement).toHaveLength(3);
  });

  it('emits no JSON-LD for an unknown world or region', async () => {
    const world = render(await WorldPage({ params: Promise.resolve({ id: '77' }) }));
    expect(jsonLd(world.container)).toEqual([]);
    const region = render(
      await RegionPage({ params: Promise.resolve({ id: '1', regionId: 'Z' }) }),
    );
    expect(jsonLd(region.container)).toEqual([]);
  });

  it('emits no JSON-LD for a world or region with nothing available', async () => {
    const world = render(await WorldPage({ params: Promise.resolve({ id: '3' }) }));
    expect(jsonLd(world.container)).toEqual([]);
    const region = render(
      await RegionPage({ params: Promise.resolve({ id: '3', regionId: 'A' }) }),
    );
    expect(jsonLd(region.container)).toEqual([]);
  });
});
