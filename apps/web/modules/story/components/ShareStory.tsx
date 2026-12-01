'use client';

import { useEffect, useRef, useState } from 'react';

// Inline styles cannot do :focus-visible, so it lives here (same as WaitlistLink).
const CSS = `
.share-story:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
`;

const COPIED_MS = 2000;

interface ShareStoryProps {
  title: string;
  takeaway: string;
  /** Absolute canonical URL of the story. */
  url: string;
}

/** Pill button: opens the native share sheet, or copies the text and link when there is none. */
export function ShareStory({ title, takeaway, url }: ShareStoryProps) {
  // A chapter without a principle has no takeaway; skip it instead of leaving a blank gap.
  const body = [title, takeaway].filter(Boolean).join('\n\n');
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyToClipboard() {
    if (typeof navigator.clipboard?.writeText !== 'function') return;
    try {
      await navigator.clipboard.writeText(`${body}\n\n${url}`);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  async function handleClick() {
    // No `files`: attaching an image makes WhatsApp/iOS drop the link preview.
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: body, url });
        return;
      } catch (err) {
        if ((err as { name?: string } | null)?.name === 'AbortError') return;
      }
    }
    await copyToClipboard();
  }

  return (
    <>
      <style>{CSS}</style>
      <button
        type="button"
        className="share-story"
        onClick={handleClick}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          minHeight: '40px',
          padding: '0.4rem 0.9rem',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: 'var(--color-text)',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '9999px',
          cursor: 'pointer',
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
          <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
        </svg>
        <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
      </button>
    </>
  );
}
