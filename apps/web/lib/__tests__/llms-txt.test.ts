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

const input = {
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
  takeaways: {
    '1': 'A clear no protects a relationship. It is kinder early.\n\nSecond paragraph text.',
    '2': 'Locked takeaway.',
  } as Record<string, string>,
  updated: '2026-07-01',
};
const out = buildLlmsTxt(input);

describe('buildLlmsTxt', () => {
  it('starts with the H1 and the blockquote summary', () => {
    expect(out.split('\n').slice(0, 3)).toEqual(['# Site Name', '', '> A one-sentence summary.']);
  });

  it('writes the Updated line after the summary when a date is given, and skips it otherwise', () => {
    expect(out.split('\n').slice(3, 5)).toEqual(['', 'Updated: 2026-07-01']);
    expect(buildLlmsTxt({ ...input, updated: undefined })).not.toContain('Updated:');
  });

  it('links the top-level pages with absolute URLs', () => {
    expect(out).toContain('(https://example.test/why)');
    expect(out).toContain('(https://example.test/worlds)');
    expect(out).toContain('(https://example.test/situations)');
  });

  it('lists only available missions, with absolute URLs', () => {
    expect(out).toContain('- [First](https://example.test/worlds/0/region/A/mission/1)');
    expect(out).toContain('- [Third](https://example.test/worlds/0/region/B/mission/3)');
    expect(out).not.toContain('Second');
    expect(out).not.toContain('Locked takeaway');
    expect(out).not.toContain('Nine');
  });

  it('groups missions under a "World / Region" heading and omits empty ones', () => {
    expect(out).toContain('## World Zero / Region A\n\n- [First]');
    expect(out).toContain('## World Zero / Region B\n\n- [Third]');
    expect(out).not.toContain('Empty World');
    expect(out).not.toContain('Locked World');
  });

  it('ends a mission line with the first sentence of its takeaway', () => {
    expect(out).toContain('/mission/1): A clear no protects a relationship.\n');
    expect(out).not.toContain('kinder early');
    expect(out).not.toContain('Second paragraph');
  });

  it('lists a mission with no takeaway without a note', () => {
    expect(out).toContain('/mission/3)\n');
    expect(out).not.toContain('/mission/3):');
  });

  it('cuts a long note at a word boundary, about 160 characters', () => {
    const long = `${'word '.repeat(60)}end.`;
    const line = buildLlmsTxt({ ...input, takeaways: { '1': long } })
      .split('\n')
      .find((l) => l.includes('/mission/1)'))!;
    const note = line.split('): ')[1];
    expect(note.length).toBeLessThanOrEqual(161);
    expect(note.endsWith('word…')).toBe(true);
  });

  it('does not end a sentence inside a closing quote, and strips newlines and markdown characters', () => {
    const text = 'Confidence says "I can\nhandle it." Arrogance says *no*.\n\nMore [text](x).';
    const body = buildLlmsTxt({ ...input, takeaways: { '1': text } });
    expect(body).toContain('/mission/1): Confidence says "I can handle it." Arrogance says no.\n');
    const text2 = 'See [this](x) and `that`.\nNext.';
    const body2 = buildLlmsTxt({ ...input, takeaways: { '1': text2 } });
    expect(body2).toContain('/mission/1): See this(x) and that.\n');
  });

  it('uses the whole text when it has no sentence end', () => {
    const body = buildLlmsTxt({ ...input, takeaways: { '1': 'No full stop here' } });
    expect(body).toContain('/mission/1): No full stop here\n');
  });

  it('puts every mission on a single line', () => {
    const lines = out.split('\n').filter((l) => l.includes('/mission/'));
    expect(lines).toHaveLength(2);
  });

  it('uses absolute URLs for every link', () => {
    const urls = [...out.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(url).toMatch(/^https:\/\/example\.test\//);
  });
});
