import shortLinks from '../../../content/short-links.json';

import { SITE_URL } from './seo';

/**
 * Short URL to share for a chapter: `/65` instead of `/worlds/2/region/D/mission/65`.
 * `/N` opens chapter N unless `short-links.json` remaps N (reels use `/1` for chapter 61),
 * so a remapped id falls back to `/story/N`, which always opens chapter N.
 */
export function shareUrl(chapterId: string): string {
  const target = (shortLinks as Record<string, string>)[chapterId];
  return target && target !== chapterId
    ? `${SITE_URL}/story/${chapterId}`
    : `${SITE_URL}/${chapterId}`;
}
