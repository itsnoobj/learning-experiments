import { describe, it, expect } from 'vitest';

import { articleDateFields, getKeyTakeaway } from '../articleSeo';

describe('articleDateFields', () => {
  it('sets datePublished and dateModified from publishedAt', () => {
    expect(articleDateFields('2026-07-21')).toEqual({
      datePublished: '2026-07-21',
      dateModified: '2026-07-21',
    });
  });

  it('omits both keys when publishedAt is absent', () => {
    const fields = articleDateFields(undefined);
    expect(fields).toEqual({});
    expect('datePublished' in fields).toBe(false);
    expect('dateModified' in fields).toBe(false);
  });
});

describe('getKeyTakeaway', () => {
  it('returns the first paragraph of the principle, verbatim', () => {
    const principle = { content: 'People resist loss.\n\nThe fix is a list:\n- one\n- two' };
    expect(getKeyTakeaway({ principle })).toBe('People resist loss.');
  });

  it('returns undefined when there is no principle', () => {
    expect(getKeyTakeaway({})).toBeUndefined();
  });

  it('skips leading blank paragraphs', () => {
    expect(getKeyTakeaway({ principle: { content: '\n\n  \n\nReal text.' } })).toBe('Real text.');
  });
});
