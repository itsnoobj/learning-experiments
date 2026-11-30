import { describe, it, expect } from 'vitest';
// Plain node module shared with scripts/check-missions.mjs.
import { countSentences } from '../../../../scripts/lib/situation-length.mjs';

describe('countSentences', () => {
  it('counts plain sentences', () => {
    expect(countSentences('One. Two! Three? Four.')).toBe(4);
  });

  it('counts unterminated trailing text and empty input', () => {
    expect(countSentences('One. Two')).toBe(2);
    expect(countSentences('')).toBe(0);
    expect(countSentences(undefined)).toBe(0);
  });

  it('does not split on abbreviations, initials or decimals', () => {
    expect(countSentences('Mr. Smith paid 3.5 dollars. J. R. Smith left.')).toBe(2);
    expect(countSentences('We met St. Paul at no. 5 today.')).toBe(1);
  });

  it('handles closing quotes and lowercase continuations', () => {
    expect(countSentences('He said "stop." Then he left.')).toBe(2);
    expect(countSentences('"Why?" she asked. "Because."')).toBe(2);
    expect(countSentences('"Why?" she asked quietly.')).toBe(1);
  });
});
