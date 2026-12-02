import { describe, expect, it } from 'vitest';

import { shareUrl } from '../shareUrl';
import { SITE_URL } from '../seo';

describe('shareUrl', () => {
  it('uses the short /N form', () => {
    expect(shareUrl('65')).toBe(`${SITE_URL}/65`);
  });

  it('avoids /N when short-links.json remaps it to another chapter', () => {
    // content/short-links.json maps "1" to "61" for the reels campaign.
    expect(shareUrl('1')).toBe(`${SITE_URL}/story/1`);
  });
});
