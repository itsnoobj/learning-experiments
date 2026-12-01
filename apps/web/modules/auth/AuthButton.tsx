'use client';

import { useEffect, useState } from 'react';
import { isInAppBrowser } from '@/lib/googleIdentity';
import { GoogleSignInButton } from './GoogleSignInButton';
import { signOut, useAuth } from './useAuth';

const PILL_STYLE = {
  fontSize: '0.75rem',
  fontWeight: 600,
  color: 'var(--color-text-dim)',
  padding: '0.4rem 0.55rem',
  border: '1px solid var(--color-border)',
  borderRadius: '9999px',
  background: 'var(--color-surface)',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
} as const;

/**
 * Nav pill. Signed out: "Sign in" opens a small panel with Google's button, so
 * Google's script loads only when someone asks to sign in. Signed in: "Sign out".
 * Hidden when sign-in is not configured.
 */
export function AuthButton() {
  const { user, loading, configured } = useAuth();
  const [inApp, setInApp] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setInApp(isInAppBrowser(navigator.userAgent)), []);

  if (!configured || loading) return null;
  if (user) {
    return (
      <button type="button" onClick={signOut} style={PILL_STYLE}>
        Sign out
      </button>
    );
  }
  // In-app browsers cannot sign in; the result-screen prompt explains how to open a real browser.
  if (inApp) return null;

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-expanded={open}
        data-keep-open
        onClick={() => setOpen((o) => !o)}
        style={PILL_STYLE}
      >
        Sign in
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 0.4rem)',
            right: 0,
            padding: '0.75rem',
            borderRadius: '0.75rem',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          <GoogleSignInButton size="large" text="signin_with" />
        </div>
      )}
    </div>
  );
}
