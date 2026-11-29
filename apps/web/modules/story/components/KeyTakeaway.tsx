export interface KeyTakeawayProps {
  /** The takeaway sentence(s), taken from the chapter's existing principle text. */
  text: string;
}

/** Short answer-first summary shown right under the chapter title. */
export function KeyTakeaway({ text }: KeyTakeawayProps) {
  return (
    <aside
      aria-label="Key takeaway"
      style={{
        margin: '0 0 var(--spacing-xl, 2.5rem)',
        padding: '0.75rem 1rem',
        borderLeft: '3px solid var(--color-gold, #c9a84c)',
        background: 'var(--color-surface, rgba(255,255,255,0.03))',
      }}
    >
      <p
        style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: 'var(--color-gold, #c9a84c)',
          margin: '0 0 var(--spacing-sm, 0.5rem)',
        }}
      >
        Key takeaway
      </p>
      <p style={{ fontSize: '1.05rem', lineHeight: 1.6, margin: 0, color: 'var(--color-text)' }}>
        {text}
      </p>
    </aside>
  );
}
