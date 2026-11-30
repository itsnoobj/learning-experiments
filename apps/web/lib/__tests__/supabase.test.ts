import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('getSupabase', () => {
  it('returns null when env vars are missing', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    const { getSupabase } = await import('../supabase');
    expect(getSupabase()).toBeNull();
  });

  it('returns one shared client when env vars are set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon-key');
    const { getSupabase } = await import('../supabase');
    const a = getSupabase();
    expect(a).not.toBeNull();
    expect(getSupabase()).toBe(a);
  });
});
