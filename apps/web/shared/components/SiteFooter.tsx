import Link from 'next/link';
import { CONTACT_EMAIL } from '@/lib/seo';

const LINK_STYLE = { color: 'var(--color-text-dim)', textDecoration: 'underline' } as const;

/** Site-wide footer: privacy policy and contact address. */
export function SiteFooter() {
  return (
    <footer
      style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '1.25rem',
        padding: '1.5rem 1rem calc(1.5rem + env(safe-area-inset-bottom))',
        fontSize: '0.8rem',
        color: 'var(--color-text-dim)',
        background: 'var(--color-bg)',
      }}
    >
      <Link href="/privacy" style={LINK_STYLE}>
        Privacy
      </Link>
      <a href={`mailto:${CONTACT_EMAIL}`} style={LINK_STYLE}>
        {CONTACT_EMAIL}
      </a>
    </footer>
  );
}
