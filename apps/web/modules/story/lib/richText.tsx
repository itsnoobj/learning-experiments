import type { ReactNode } from 'react';

/** One block of section body text after light markdown parsing. */
export type RichBlock =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[]; start: number };

const BULLET = /^[-*•]\s+/;
const NUMBERED = /^(\d+)[.)]\s+/;

/**
 * Splits section content into paragraphs and lists. Content is plain text with
 * a small markdown subset: blank lines split paragraphs, lines that start with
 * `- ` or `1. ` are list items, and consecutive list blocks of the same kind
 * merge into one list (authors often put a blank line between numbered items).
 */
export function parseBlocks(content: string): RichBlock[] {
  const blocks: RichBlock[] = [];

  function pushItem(kind: 'ul' | 'ol', item: string, start: number) {
    const last = blocks[blocks.length - 1];
    if (last && last.kind === kind) last.items.push(item);
    else if (kind === 'ul') blocks.push({ kind, items: [item] });
    else blocks.push({ kind, items: [item], start });
  }

  for (const para of content.split(/\n{2,}/)) {
    const lines = para
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    let text: string[] = [];
    const flushText = () => {
      if (text.length) blocks.push({ kind: 'p', text: text.join(' ') });
      text = [];
    };

    for (const line of lines) {
      const numbered = NUMBERED.exec(line);
      if (BULLET.test(line)) {
        flushText();
        pushItem('ul', line.replace(BULLET, ''), 1);
      } else if (numbered) {
        flushText();
        pushItem('ol', line.replace(NUMBERED, ''), Number(numbered[1]));
      } else {
        text.push(line);
      }
    }
    flushText();
  }
  return blocks;
}

/** Renders `**bold**` spans as `<strong>`; everything else stays plain text. */
export function renderInline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}

/** Rough reading time in whole minutes (at least 1) for the given texts. */
export function readingMinutes(texts: string[], wordsPerMinute = 220): number {
  const words = texts.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}
