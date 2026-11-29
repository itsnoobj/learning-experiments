'use client';

import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase';

/**
 * Start the Google OAuth redirect. No-op without a Supabase client.
 * redirectTo is origin + path only: a leftover "#" in location.href made the
 * return URL "/##access_token=..." which supabase-js could not parse.
 */
export async function signInWithGoogle(): Promise<void> {
  await getSupabase()?.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
  });
}

export async function signOut(): Promise<void> {
  await getSupabase()?.auth.signOut();
}

/**
 * Current Supabase user. `loading` stays true until the first auth event
 * (supabase-js always emits INITIAL_SESSION), so UI can avoid flashing a
 * signed-out state for a signed-in user. Without a client: signed out, not loading.
 */
export function useAuth(): { user: User | null; loading: boolean; configured: boolean } {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    setConfigured(true);
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { user, loading, configured };
}
