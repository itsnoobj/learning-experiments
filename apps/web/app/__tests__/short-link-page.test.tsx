import { beforeEach, describe, expect, it, vi } from 'vitest';

const { storyPage, storyMetadata } = vi.hoisted(() => ({
  storyPage: vi.fn(async () => 'story-jsx'),
  storyMetadata: vi.fn(async () => ({ title: 'story meta' })),
}));
vi.mock('../story/[id]/page', () => ({ default: storyPage, generateMetadata: storyMetadata }));
vi.mock('@/lib/content', () => ({ listChapterIds: async () => ['5', '61', 'draft-x'] }));

import ShortLinkPage, { generateMetadata, generateStaticParams } from '../[short]/page';

const params = (short: string) => ({ params: Promise.resolve({ short }) });
const calledWithId = async (fn: typeof storyPage) =>
  (await (fn.mock.calls.at(-1) as unknown as [{ params: Promise<{ id: string }> }])[0].params).id;

beforeEach(() => vi.clearAllMocks());

describe('/[short]', () => {
  it('maps a listed short link to its chapter (/1 -> 61)', async () => {
    await ShortLinkPage(params('1'));
    expect(await calledWithId(storyPage)).toBe('61');
    await generateMetadata(params('1'));
    expect(await calledWithId(storyMetadata as unknown as typeof storyPage)).toBe('61');
  });

  it('opens the chapter with the same number when unlisted', async () => {
    await ShortLinkPage(params('5'));
    expect(await calledWithId(storyPage)).toBe('5');
  });

  it('pre-renders listed links and numeric chapter ids only', async () => {
    const shorts = (await generateStaticParams()).map((p) => p.short);
    expect(shorts.sort()).toEqual(['1', '5', '61']);
  });
});
