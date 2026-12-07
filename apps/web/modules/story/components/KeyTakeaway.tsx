import { renderInline } from '../lib/richText';

export interface KeyTakeawayProps {
  /** The takeaway sentence(s), taken from the chapter's existing principle text. */
  text: string;
}

/** Short answer-first summary shown right under the chapter title. */
export function KeyTakeaway({ text }: KeyTakeawayProps) {
  return (
    <aside aria-label="Key takeaway" className="story-takeaway">
      <p className="story-takeaway__label">Key takeaway</p>
      <p className="story-takeaway__text">{renderInline(text)}</p>
    </aside>
  );
}
