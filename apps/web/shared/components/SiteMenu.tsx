'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AuthButton } from '@/modules/auth';
import { WaitlistLink } from '@/modules/community';

// Inline styles cannot do media queries or :focus-visible, so these live here.
// One set of items is rendered. At >=900px they are the inline pill row; below
// that they sit in a dropdown opened by the "⋯" pill. Selectors are scoped
// under .site-menu so the inline pill styles of the children are untouched.
const CSS = `
.site-menu { position: fixed; top: 1rem; right: 6.5rem; z-index: 50; }
.site-menu-items { display: flex; gap: 0.3rem; }
.site-menu-toggle { display: none; }
@media (max-width: 899px) {
  .site-menu-toggle {
    display: inline-flex; align-items: center; justify-content: center;
    min-height: 36px; min-width: 36px; cursor: pointer;
    font-size: 0.9rem; font-weight: 600; line-height: 1;
    color: var(--color-text-dim); background: var(--color-surface);
    border: 1px solid var(--color-border); border-radius: 9999px; padding: 0 0.7rem;
  }
  .site-menu-items {
    display: none; position: absolute; top: calc(100% + 0.4rem); right: 0;
    flex-direction: column; gap: 0.25rem; padding: 0.4rem;
    min-width: 11rem; max-width: calc(100vw - 7.5rem);
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: 0.75rem; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
  }
  .site-menu[data-open="true"] .site-menu-items { display: flex; }
  .site-menu-items > :not(style) { display: flex; align-items: center; min-height: 40px; }
}
.site-menu-toggle:focus-visible,
.site-menu-items a:focus-visible,
.site-menu-items button:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
`;

/**
 * Global header links ("Why this?", waitlist, sign in/out). Pills inline from
 * 900px up; below that, one "⋯" pill that opens a dropdown so the cluster does
 * not cover the story page's own top bar on phones.
 */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <nav ref={ref} className="site-menu" data-open={open} aria-label="Site">
      <style>{CSS}</style>
      <button
        type="button"
        className="site-menu-toggle"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="site-menu-items"
        onClick={() => setOpen((o) => !o)}
      >
        ⋯
      </button>
      {/* Any link or button click inside (navigate, sign out) closes the menu, except buttons
          marked data-keep-open (the Sign in toggle opens a panel that must stay visible). */}
      <div
        id="site-menu-items"
        className="site-menu-items"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a, button:not([data-keep-open])')) setOpen(false);
        }}
      >
        <Link
          href="/why"
          style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'var(--color-text-dim)',
            textDecoration: 'none',
            padding: '0.4rem 0.55rem',
            border: '1px solid var(--color-border)',
            borderRadius: '9999px',
            background: 'var(--color-surface)',
            whiteSpace: 'nowrap',
          }}
        >
          Why this?
        </Link>
        <WaitlistLink />
        <AuthButton />
      </div>
    </nav>
  );
}
