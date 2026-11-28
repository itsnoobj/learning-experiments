'use client';

import { signInWithGoogle, signOut, useAuth } from './useAuth';

/** Nav pill: "Sign in" / "Sign out". Hidden when Supabase is not configured. */
export function AuthButton() {
  const { user, loading, configured } = useAuth();
  if (!configured || loading) return null;

  return (
    <button
      type="button"
      onClick={user ? signOut : signInWithGoogle}
      style={{
        marginLeft: '0.5rem',
        fontSize: '0.75rem',
        fontWeight: 600,
        color: 'var(--color-text-dim)',
        padding: '0.4rem 0.7rem',
        border: '1px solid var(--color-border)',
        borderRadius: '9999px',
        background: 'var(--color-surface)',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
      }}
    >
      {user ? 'Sign out' : 'Sign in'}
    </button>
  );
}
