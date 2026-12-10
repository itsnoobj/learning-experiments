import { parseBlocks, renderInline } from '../lib/richText';

export type StorySectionType =
  'situation' | 'story' | 'contrast' | 'principle' | 'psychology' | 'trap' | 'move';

export interface StorySectionProps {
  /** Which kind of section this is; drives the header label and styling. */
  type: StorySectionType;
  /** Optional override for the section header label. */
  title?: string;
  /** Section body text; blank lines split paragraphs, `- ` / `1. ` lines make lists. */
  content: string;
  /** If true, section renders inside a collapsible `<details>` element. */
  collapsible?: boolean;
}

/** Default labels for section types when no title override is provided. */
const DEFAULT_LABELS: Record<StorySectionType, string> = {
  situation: 'The Situation',
  story: 'The Story',
  contrast: 'A Different Angle',
  principle: 'The Principle',
  psychology: 'Why It Happens',
  trap: 'The Trap',
  move: 'The Move',
};

/** Sections drawn as a highlighted card instead of plain prose. */
const CARD_SECTIONS: Partial<Record<StorySectionType, string>> = {
  principle: 'story-card story-card--principle',
  move: 'story-card story-card--move',
};

function SectionBody({ content }: { content: string }) {
  return (
    <div className="story-prose">
      {parseBlocks(content).map((block, index) => {
        if (block.kind === 'p') return <p key={index}>{renderInline(block.text)}</p>;
        const items = block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>);
        return block.kind === 'ul' ? (
          <ul key={index}>{items}</ul>
        ) : (
          <ol key={index} start={block.start === 1 ? undefined : block.start}>
            {items}
          </ol>
        );
      })}
    </div>
  );
}

/** Renders one labelled section of a chapter with type-aware styling. */
export function StorySection({ type, title, content, collapsible = false }: StorySectionProps) {
  const label = title ?? DEFAULT_LABELS[type] ?? type;
  const isPrinciple = type === 'principle';

  if (collapsible) {
    return (
      <details className="story-details">
        <summary>
          <span className="details-arrow" aria-hidden="true">
            ▶
          </span>
          <span className="story-details__label">{label}</span>
          <span className="story-details__hint" aria-hidden="true">
            Read more
          </span>
        </summary>
        <SectionBody content={content} />
      </details>
    );
  }

  return (
    <section className={`story-section ${CARD_SECTIONS[type] ?? ''}`.trim()}>
      <h2
        className="story-section__label"
        style={isPrinciple ? { color: 'var(--color-gold)' } : undefined}
      >
        {label}
      </h2>
      <SectionBody content={content} />
    </section>
  );
}
