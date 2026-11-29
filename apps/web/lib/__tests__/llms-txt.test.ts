import { describe, it, expect } from 'vitest';
import { buildLlmsTxt } from '../llms-txt';
import type { World } from '../hierarchy';

const region = (id: string, title: string, missions: string[]) => ({
  id,
  title,
  description: '',
  emoji: '',
  missions,
});
const world = (id: number, title: string, regions: ReturnType<typeof region>[]): World => ({
  id,
  title,
  tagline: '',
  worldName: '',
  landscape: '',
  accent: '',
  regions,
});

const out = buildLlmsTxt({
  siteUrl: 'https://example.test',
  siteName: 'Site Name',
  description: 'A one-sentence summary.',
  worlds: [
    world(0, 'World Zero', [region('A', 'Region A', ['1', '2']), region('B', 'Region B', ['3'])]),
    world(1, 'Empty World', []),
    world(2, 'Locked World', [region('A', 'Region L', ['9'])]),
  ],
  availableIds: new Set(['1', '3']),
  titles: { '1': 'First', '2': 'Second (locked)', '3': 'Third', '9': 'Nine (locked)' },
});

describe('buildLlmsTxt', () => {
  it('starts with the H1 and the blockquote summary', () => {
    expect(out.split('\n').slice(0, 3)).toEqual(['# Site Name', '', '> A one-sentence summary.']);
  });

  it('links the top-level pages with absolute URLs', () => {
    expect(out).toContain('(https://example.test/why)');
    expect(out).toContain('(https://example.test/worlds)');
    expect(out).toContain('(https://example.test/situations)');
  });

  it('lists only available missions, with absolute URLs and the region title', () => {
    expect(out).toContain('- [First](https://example.test/worlds/0/region/A/mission/1): Region A');
    expect(out).toContain('- [Third](https://example.test/worlds/0/region/B/mission/3): Region B');
    expect(out).not.toContain('Second');
    expect(out).not.toContain('Nine');
  });

  it('omits worlds with no available missions', () => {
    expect(out).toContain('## World Zero');
    expect(out).not.toContain('Empty World');
    expect(out).not.toContain('Locked World');
  });

  it('uses absolute URLs for every link', () => {
    const urls = [...out.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url).toMatch(/^https:\/\/example\.test\//);
  });
});
