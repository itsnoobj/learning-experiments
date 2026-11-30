import missionTitles from '../../../../content/missionTitles.json';
import { worlds, availableChapterIds } from '@/lib/hierarchy';
import { loadChapter } from '@/lib/content';
import { getKeyTakeaway } from '@/lib/articleSeo';
import { buildLlmsTxt } from '@/lib/llms-txt';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/seo';

/** Required for `output: 'export'`: pre-renders this route to `out/llms.txt`. */
export const dynamic = 'force-static';

export async function GET(): Promise<Response> {
  const chapters = await Promise.all([...availableChapterIds].map((id) => loadChapter(id)));
  const takeaways: Record<string, string> = {};
  let updated: string | undefined;
  for (const chapter of chapters) {
    if (!chapter) continue;
    const text = getKeyTakeaway(chapter.sections);
    if (text) takeaways[chapter.id] = text;
    // ISO dates compare correctly as strings.
    if (chapter.publishedAt && (!updated || chapter.publishedAt > updated)) {
      updated = chapter.publishedAt;
    }
  }
  const body = buildLlmsTxt({
    siteUrl: SITE_URL,
    siteName: SITE_NAME,
    description: SITE_DESCRIPTION,
    worlds,
    availableIds: availableChapterIds,
    titles: missionTitles,
    takeaways,
    updated,
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
