import missionTitles from '../../../../content/missionTitles.json';
import { worlds, availableChapterIds } from '@/lib/hierarchy';
import { buildLlmsTxt } from '@/lib/llms-txt';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/seo';

/** Required for `output: 'export'`: pre-renders this route to `out/llms.txt`. */
export const dynamic = 'force-static';

export function GET(): Response {
  const body = buildLlmsTxt({
    siteUrl: SITE_URL,
    siteName: SITE_NAME,
    description: SITE_DESCRIPTION,
    worlds,
    availableIds: availableChapterIds,
    titles: missionTitles,
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
