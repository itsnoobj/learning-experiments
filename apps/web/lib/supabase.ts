import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;

/**
 * Shared browser Supabase client, or `null` when the env vars are missing
 * (local dev, tests). Callers must treat `null` as "signed out / offline":
 * the site stays fully playable without a backend.
 */
export function getSupabase(): SupabaseClient | null {
  if (client === undefined) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    // PKCE: the OAuth return carries a one-time ?code, not tokens in the URL
    // (history, screenshots, shared links). Needed here since there is no server.
    client = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;
  }
  return client;
}
