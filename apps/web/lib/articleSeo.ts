/**
 * Pure helpers for the mission page's Article JSON-LD and "Key takeaway" block.
 * No server-only imports, so client components can use them too.
 */

/**
 * `datePublished` / `dateModified` for Article JSON-LD. Both keys are omitted
 * when the chapter has no `publishedAt`: we have no trustworthy source for them
 * (file mtime is the checkout time in CI). `dateModified` equals `publishedAt`
 * because content has no separate edit date.
 */
export function articleDateFields(
  publishedAt?: string,
): { datePublished: string; dateModified: string } | Record<string, never> {
  return publishedAt ? { datePublished: publishedAt, dateModified: publishedAt } : {};
}

/**
 * The chapter's key takeaway: the first paragraph of its existing `principle`
 * section, verbatim. Returns `undefined` when there is no principle text.
 */
export function getKeyTakeaway(sections: { principle?: { content: string } }): string | undefined {
  const first = sections.principle?.content.split(/\n{2,}/).find((p) => p.trim().length > 0);
  return first?.trim();
}
