'use client';

import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { googleClientId } from '@/lib/googleIdentity';
import { getSupabase } from '@/lib/supabase';

export async function signOut(): Promise<void> {
  await getSupabase()?.auth.signOut();
}

/**
 * Current Supabase user. `loading` stays true until the first auth event
 * (supabase-js always emits INITIAL_SESSION), so UI can avoid flashing a
 * signed-out state for a signed-in user. Without a Supabase client or Google client id: signed out, not loading, `configured` false.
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
    setConfigured(Boolean(googleClientId()));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { user, loading, configured };
}
