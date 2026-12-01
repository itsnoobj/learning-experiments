import { describe, it, expect } from 'vitest';
// Plain node module shared with scripts/check-missions.mjs.
import {
  countSentences,
  MAX_SITUATION_SENTENCES,
} from '../../../../scripts/lib/situation-length.mjs';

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

  it('warns only above the threshold (boundary)', () => {
    const make = (n: number) => Array.from({ length: n }, (_, i) => `Sentence ${i + 1}.`).join(' ');
    expect(MAX_SITUATION_SENTENCES).toBe(12);
    expect(countSentences(make(MAX_SITUATION_SENTENCES)) > MAX_SITUATION_SENTENCES).toBe(false);
    expect(countSentences(make(MAX_SITUATION_SENTENCES + 1)) > MAX_SITUATION_SENTENCES).toBe(true);
    // The old 4-sentence limit no longer warns.
    expect(countSentences(make(5)) > MAX_SITUATION_SENTENCES).toBe(false);
  });
});
