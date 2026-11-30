import { describe, it, expect, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/content', () => ({
  loadChapter: vi.fn(async (id: string) => {
    if (id === '3') {
      return {
        id: '3',
        part: 1,
        section: 'A',
        title: 'Why Do I Compare?',
        forces: ['status'],
        connections: ['1', '2'],
        visual: '3.svg',
        audio: '3.mp3',
        sections: { situation: { content: 'The raise came through.' } },
      };
    }
    if (id === '5') {
      return {
        id: '5',
        part: 1,
        section: 'A',
        title: 'Why Do I Fear Looking Incompetent?',
        forces: ['fear'],
        connections: ['1', '4'],
        visual: '5.svg',
        audio: '5.mp3',
        sections: { situation: { content: 'There is a question in the meeting.' } },
      };
    }
    if (id === '6') {
      return {
        id: '6',
        part: 1,
        section: 'A',
        title: 'Why Do I Dated?',
        forces: ['status'],
        connections: [],
        visual: '6.svg',
        audio: '6.mp3',
        publishedAt: '2026-07-21',
        sections: {
          situation: { content: 'A scene.' },
          principle: { content: 'Name the game.\n\nThen change the structure.' },
        },
      };
    }
    return null;
  }),
  listChapterIds: vi.fn(async () => ['1', '2', '3', '4', '5']),
  resolveOgImage: vi.fn(async (id: string) => `/og/mission-${id}.png`),
}));

vi.mock('@/lib/hierarchy', () => ({
  worlds: [
    {
      id: 1,
      title: 'Understanding Yourself',
      tagline: 'Know thyself',
      worldName: 'The Mirror',
      landscape: 'desert',
      accent: '#DAA520',
      regions: [
        {
          id: 'A',
          title: 'Identity',
          description: 'Who you think you are',
          emoji: '🪞',
          missions: ['1', '2', '3', '4', '5'],
        },
      ],
    },
  ],
  getWorld: () => ({
    id: 1,
    title: 'Understanding Yourself',
    regions: [
      {
        id: 'A',
        title: 'Identity',
        description: 'Who you think you are',
        emoji: '🪞',
        missions: ['1', '2', '3', '4', '5'],
      },
    ],
  }),
  availableChapterIds: new Set(['1', '2', '3', '4', '5']),
}));

vi.mock('@/lib/seo', () => ({
  SITE_URL: 'https://humandynamics.guide',
  SITE_NAME: 'Human Dynamics',
  PUBLISHER: { '@type': 'Organization', name: 'Human Dynamics' },
  truncateDescription: (s: string) => s.slice(0, 100),
}));

describe('MissionPage', () => {
  const params = Promise.resolve({ id: '1', regionId: 'A', missionId: '3' });

  describe('generateMetadata', () => {
    it('returns chapter-specific metadata for a valid mission', async () => {
      const { generateMetadata } = await import('../page');
      const meta = await generateMetadata({ params });

      expect(meta.title).toContain('Why Do I Compare?');
      expect(meta.openGraph?.images).toEqual(
        expect.arrayContaining([expect.objectContaining({ url: '/og/mission-3.png' })]),
      );
    });

    it('returns noindex metadata for a missing chapter', async () => {
      const { generateMetadata } = await import('../page');
      const meta = await generateMetadata({
        params: Promise.resolve({ id: '1', regionId: 'A', missionId: '99' }),
      });

      expect(meta.title).toContain('Coming Soon');
      expect(meta.robots).toEqual({ index: false, follow: true });
    });
  });

  describe('generateStaticParams', () => {
    it('returns params for all missions across worlds and regions', async () => {
      const { generateStaticParams } = await import('../page');
      const result = await generateStaticParams();

      expect(result).toEqual(expect.arrayContaining([{ id: '1', regionId: 'A', missionId: '3' }]));
      expect(result.length).toBe(5);
    });
  });

  describe('Article JSON-LD', () => {
    /** Render the page and return the parsed Article JSON-LD object. */
    async function articleLd(missionId: string) {
      const { default: MissionPage } = await import('../page');
      const element = (await MissionPage({
        params: Promise.resolve({ id: '1', regionId: 'A', missionId }),
      })) as any;
      const scripts = element.props.children.filter((c: any) => c?.type === 'script');
      const all = scripts.map((s: any) => JSON.parse(s.props.dangerouslySetInnerHTML.__html));
      return all.find((j: any) => j['@type'] === 'Article');
    }

    it('uses publishedAt for datePublished and dateModified when present', async () => {
      const ld = await articleLd('6');
      expect(ld.datePublished).toBe('2026-07-21');
      expect(ld.dateModified).toBe('2026-07-21');
    });

    it('omits both date keys when publishedAt is absent (never falls back to mtime)', async () => {
      const ld = await articleLd('3');
      expect(ld).not.toHaveProperty('datePublished');
      expect(ld).not.toHaveProperty('dateModified');
    });

    it('sets abstract to the first paragraph of the principle, and omits it without one', async () => {
      expect((await articleLd('6')).abstract).toBe('Name the game.');
      expect(await articleLd('3')).not.toHaveProperty('abstract');
    });
  });

  describe('MissionPage component', () => {
    it('passes nextMissionHref to MissionClient when not the last mission', async () => {
      const { default: MissionPage } = await import('../page');
      const element = await MissionPage({ params });

      // The page renders JSON-LD scripts + MissionClient
      // MissionClient should get nextMissionHref for mission '4' since '3' is at index 2
      const rendered = element as any;
      // Find the MissionClient component in the tree
      const children = rendered.props.children;
      // Last child should be MissionClient
      const missionClient = Array.isArray(children)
        ? children.find((c: any) => c?.props?.nextMissionHref !== undefined)
        : children;

      expect(missionClient.props.nextMissionHref).toBe('/worlds/1/region/A/mission/4');
    });

    it('passes next region mission href for the last mission in a region', async () => {
      const { default: MissionPage } = await import('../page');
      const element = await MissionPage({
        params: Promise.resolve({ id: '1', regionId: 'A', missionId: '5' }),
      });

      const rendered = element as any;
      const children = rendered.props.children;
      const missionClient = Array.isArray(children)
        ? children.find((c: any) => c?.props?.nextMissionHref !== undefined)
        : children;

      // Should link to the first mission of the next region (B) if available
      // If not available, should be null
      const href = missionClient.props.nextMissionHref;
      if (href) {
        expect(href).toMatch(/^\/worlds\/1\/region\/B\/mission\//);
      } else {
        expect(href).toBeNull();
      }
    });
  });
});
