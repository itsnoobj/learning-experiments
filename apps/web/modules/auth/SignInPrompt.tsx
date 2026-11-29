'use client';

import { useState } from 'react';
import { signInWithGoogle, useAuth } from './useAuth';

const DISMISS_KEY = 'field-guide-signin-dismissed';

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    // Storage blocked: treat as dismissed so the prompt cannot nag on every page.
    return true;
  }
}

/** First-visit prompt. Never shown again once dismissed or signed in. */
export function SignInPrompt() {
  const { user, loading, configured } = useAuth();
  // Covers this page view; the localStorage flag covers future visits.
  const [dismissed, setDismissed] = useState(false);

  if (!configured || loading || user || dismissed || wasDismissed()) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore: the in-memory flag still hides it for this page view.
    }
    setDismissed(true);
  };

  return (
    <div
      role="dialog"
      aria-label="Sign in"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: '1rem',
        transform: 'translateX(-50%)',
        zIndex: 60,
        width: 'min(92vw, 28rem)',
        padding: '1rem',
        borderRadius: '0.75rem',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        color: 'var(--color-text)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      }}
    >
      <p style={{ margin: 0, fontSize: '0.9rem' }}>
        Sign in with Google to save your progress across devices.
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={signInWithGoogle}
          style={{
            padding: '0.45rem 0.9rem',
            borderRadius: '9999px',
            border: 'none',
            background: 'var(--color-accent, #DAA520)',
            color: '#000',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={dismiss}
          style={{
            padding: '0.45rem 0.9rem',
            borderRadius: '9999px',
            border: '1px solid var(--color-border)',
            background: 'transparent',
            color: 'var(--color-text-dim)',
            cursor: 'pointer',
          }}
        >
          Continue without login
        </button>
      </div>
    </div>
  );
}
