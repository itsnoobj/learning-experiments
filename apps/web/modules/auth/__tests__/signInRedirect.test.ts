import { afterEach, describe, expect, it, vi } from 'vitest';

const signInWithOAuth = vi.fn().mockResolvedValue({ error: null });
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ auth: { signInWithOAuth } }) }));

afterEach(() => {
  signInWithOAuth.mockClear();
  window.history.replaceState(null, '', '/');
});

describe('signInWithGoogle redirectTo', () => {
  it('drops a leftover "#" so the returned token is not parsed as "##access_token"', async () => {
    // Regression: after a first login the URL keeps a bare "#"; reusing location.href as
    // redirectTo produced "/##access_token=..." and the session was never detected.
    window.history.replaceState(null, '', '/worlds#');
    const { signInWithGoogle } = await import('../useAuth');
    await signInWithGoogle();
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/worlds` },
    });
  });

  it('drops query strings too', async () => {
    window.history.replaceState(null, '', '/worlds?from=game');
    const { signInWithGoogle } = await import('../useAuth');
    await signInWithGoogle();
    expect(signInWithOAuth.mock.calls[0][0].options.redirectTo).toBe(
      `${window.location.origin}/worlds`,
    );
  });
});
