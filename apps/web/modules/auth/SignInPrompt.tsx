'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isInAppBrowser } from '@/lib/googleIdentity';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useAuth } from './useAuth';

const PILL_STYLE = {
  padding: '0.45rem 0.9rem',
  borderRadius: '9999px',
  border: 'none',
  background: 'var(--color-accent, #DAA520)',
  color: '#000',
  fontWeight: 600,
  cursor: 'pointer',
} as const;

const DISMISS_KEY = 'field-guide-signin-dismissed';

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    // Storage blocked: treat as dismissed so the prompt cannot nag on every page.
    return true;
  }
}

/** Only the mission result screen: the prompt must not cover a story someone is still reading. */
const RESULT_PATH = /\/result\/?$/;

/** Shown after a finished story. Never shown again once dismissed or signed in. */
export function SignInPrompt() {
  const { user, loading, configured } = useAuth();
  // Covers this page view; the localStorage flag covers future visits.
  const [dismissed, setDismissed] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [copied, setCopied] = useState(false);
  const pathname = usePathname();
  useEffect(() => setInApp(isInAppBrowser(navigator.userAgent)), []);

  if (!pathname || !RESULT_PATH.test(pathname)) return null;
  if (!configured || loading || user || dismissed || wasDismissed()) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Clipboard blocked: the message above still tells them what to do.
    }
  };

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
      {inApp && (
        <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>
          Google sign-in does not work inside this app. Copy the link and open it in Chrome or
          Safari.
        </p>
      )}
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        {inApp ? (
          <button type="button" onClick={copyLink} style={PILL_STYLE}>
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        ) : (
          <GoogleSignInButton size="large" text="signin_with" />
        )}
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
