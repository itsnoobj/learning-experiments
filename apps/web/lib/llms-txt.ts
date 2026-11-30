import type { World } from './hierarchy';
import { truncateDescription } from './seo';

const NOTE_MAX = 160;

interface LlmsTxtInput {
  siteUrl: string;
  siteName: string;
  /** One-sentence site summary, shown as the `>` blockquote. */
  description: string;
  worlds: World[];
  /** Mission ids that have authored content. Anything else is left out. */
  availableIds: Set<string>;
  /** Mission id to title. A mission without a title is left out. */
  titles: Record<string, string>;
  /**
   * Mission id to key takeaway (first paragraph of the chapter's `principle`).
   * Only its first sentence is used. A mission with none is listed without a note.
   */
  takeaways?: Record<string, string>;
  /** `YYYY-MM-DD` of the newest chapter. Omit when unknown: no `Updated:` line is written. */
  updated?: string;
}

/** First sentence of `text`, on one line, with characters that break a markdown link list removed. */
function toNote(text: string): string {
  const oneLine = text
    .replace(/[*`[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const first = /^.+?[.!?](?=\s|$)/.exec(oneLine)?.[0] ?? oneLine;
  return truncateDescription(first, NOTE_MAX);
}

/**
 * Build the body of `/llms.txt` (format: https://llmstxt.org).
 *
 * Lists only missions that have content, so answer engines never get a link
 * to a locked page. Missions are grouped under `## <World> / <Region>`. Each mission line ends with the
 * first sentence of its key takeaway, cut at ~160 chars.
 */
export function buildLlmsTxt({
  siteUrl,
  siteName,
  description,
  worlds,
  availableIds,
  titles,
  takeaways = {},
  updated,
}: LlmsTxtInput): string {
  const lines = [
    `# ${siteName}`,
    '',
    `> ${description}`,
    ...(updated ? ['', `Updated: ${updated}`] : []),
    '',
    '## Start here',
    '',
    `- [Why this?](${siteUrl}/why): Why we built Human Dynamics and how stories help navigate difficult situations.`,
    `- [Worlds](${siteUrl}/worlds): The map of all worlds (themes) in the guide.`,
    `- [Situations](${siteUrl}/situations): Real workplace and life situations, each linked to a story-driven lesson.`,
  ];

  for (const world of worlds) {
    for (const region of world.regions) {
      const missions = region.missions
        .filter((id) => availableIds.has(id) && titles[id])
        .map((id) => {
          const note = takeaways[id] ? toNote(takeaways[id]) : '';
          const link = `- [${titles[id]}](${siteUrl}/worlds/${world.id}/region/${region.id}/mission/${id})`;
          return note ? `${link}: ${note}` : link;
        });
      if (missions.length === 0) continue;
      lines.push('', `## ${world.title} / ${region.title}`, '', ...missions);
    }
  }

  return lines.join('\n') + '\n';
}
