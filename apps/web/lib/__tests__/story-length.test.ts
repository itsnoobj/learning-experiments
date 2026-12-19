import { describe, it, expect } from 'vitest';
// Plain node module shared with scripts/check-missions.mjs.
import { countWords, MAX_STORY_WORDS } from '../../../../scripts/lib/story-length.mjs';

describe('countWords', () => {
  it('counts words split on any whitespace', () => {
    expect(countWords('One two\n\nthree   four')).toBe(4);
  });

  it('returns 0 for empty or missing text', () => {
    expect(countWords('')).toBe(0);
    expect(countWords(undefined)).toBe(0);
  });

  it('caps stories at 450 words', () => {
    expect(MAX_STORY_WORDS).toBe(450);
  });
});
