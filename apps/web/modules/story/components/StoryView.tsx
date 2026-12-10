import type { ReactNode } from 'react';

import { KeyTakeaway } from './KeyTakeaway';
import { StorySection } from './StorySection';
import type { StorySectionType } from './StorySection';

/** A single section's data (without the type key, which comes from the object key). */
interface SectionData {
  title?: string;
  content: string;
}

/** Sections as an object keyed by section type. */
type StorySections = Partial<Record<StorySectionType, SectionData>>;

interface StoryViewProps {
  /** Chapter title rendered as the page heading. */
  title: string;
  /** Sections keyed by type that make up the chapter body. */
  sections: StorySections;
  /** Optional answer-first summary rendered under the title. */
  takeaway?: string;
  /** Small labels shown above the title, such as the chapter number and reading time. */
  meta?: string[];
  /** Illustration, audio and other media shown between the header and the sections. */
  media?: ReactNode;
}

/** Canonical rendering order for section types. */
const SECTION_ORDER: StorySectionType[] = [
  'situation',
  'story',
  'contrast',
  'principle',
  'psychology',
  'trap',
  'move',
];

/** Sections that are collapsible (deeper content, not the core read). "The Move" stays open: it is the payoff. */
const COLLAPSIBLE_SECTIONS: Set<StorySectionType> = new Set(['contrast', 'psychology']);

/**
 * The takeaway is the first paragraph of the principle. Drop that paragraph
 * from the principle section so the reader does not read it twice.
 */
function withoutTakeaway(content: string, takeaway?: string): string {
  if (!takeaway) return content;
  const paragraphs = content.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  if (paragraphs[0]?.trim() !== takeaway.trim()) return content;
  return paragraphs.slice(1).join('\n\n');
}

/** Renders a chapter header (meta, title, takeaway, media) and its ordered story sections. */
export function StoryView({ title, sections = {}, takeaway, meta, media }: StoryViewProps) {
  return (
    <article className="story">
      <header className="story-header">
        {meta && meta.length > 0 && (
          <p className="story-meta">
            {meta.map((item, i) => (
              <span key={item}>
                {i > 0 && <span aria-hidden="true"> · </span>}
                <span>{item}</span>
              </span>
            ))}
          </p>
        )}
        <h1 className="story-title">{title}</h1>
        {takeaway && <KeyTakeaway text={takeaway} />}
      </header>
      {media && <div className="story-media">{media}</div>}
      {SECTION_ORDER.map((type) => {
        const section = sections[type];
        if (!section) return null;
        const content =
          type === 'principle' ? withoutTakeaway(section.content, takeaway) : section.content;
        if (!content.trim()) return null;
        return (
          <StorySection
            key={type}
            type={type}
            title={section.title}
            content={content}
            collapsible={COLLAPSIBLE_SECTIONS.has(type)}
          />
        );
      })}
    </article>
  );
}
