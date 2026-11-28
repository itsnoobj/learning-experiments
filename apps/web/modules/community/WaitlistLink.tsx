import Link from 'next/link';

// Inline styles cannot do media queries or :focus-visible, so these live here.
// The short label keeps the nav from overflowing a 320px screen.
const CSS = `
.waitlist-link-short { display: none; }
@media (max-width: 480px) {
  .waitlist-link-long { display: none; }
  .waitlist-link-short { display: inline; }
}
.waitlist-link:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
`;

/** Nav pill that links to the community waitlist page. Styled like the "Why this?" pill. */
export function WaitlistLink() {
  return (
    <>
      <style>{CSS}</style>
      <Link
        href="/community"
        className="waitlist-link"
        aria-label="Community waitlist"
        style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          color: 'var(--color-text-dim)',
          textDecoration: 'none',
          padding: '0.4rem 0.7rem',
          marginLeft: '0.4rem',
          border: '1px solid var(--color-border)',
          borderRadius: '9999px',
          background: 'var(--color-surface)',
          whiteSpace: 'nowrap',
        }}
      >
        <span className="waitlist-link-long">Community waitlist</span>
        <span className="waitlist-link-short">Waitlist</span>
      </Link>
    </>
  );
}
