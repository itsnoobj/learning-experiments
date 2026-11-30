import type { World } from './hierarchy';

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
}

/**
 * Build the body of `/llms.txt` (format: https://llmstxt.org).
 *
 * Lists only missions that have content, so answer engines never get a link
 * to a locked page. Each mission line ends with its region title.
 */
export function buildLlmsTxt({
  siteUrl,
  siteName,
  description,
  worlds,
  availableIds,
  titles,
}: LlmsTxtInput): string {
  const lines = [
    `# ${siteName}`,
    '',
    `> ${description}`,
    '',
    '## Start here',
    '',
    `- [Why this?](${siteUrl}/why): Why we built Human Dynamics and how stories help navigate difficult situations.`,
    `- [Worlds](${siteUrl}/worlds): The map of all worlds (themes) in the guide.`,
    `- [Situations](${siteUrl}/situations): Real workplace and life situations, each linked to a story-driven lesson.`,
  ];

  for (const world of worlds) {
    const missions = world.regions.flatMap((region) =>
      region.missions
        .filter((id) => availableIds.has(id) && titles[id])
        .map(
          (id) =>
            `- [${titles[id]}](${siteUrl}/worlds/${world.id}/region/${region.id}/mission/${id}): ${region.title}`,
        ),
    );
    if (missions.length === 0) continue;
    lines.push('', `## ${world.title}`, '', ...missions);
  }

  return lines.join('\n') + '\n';
}
