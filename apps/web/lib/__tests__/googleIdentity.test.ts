import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const signInWithIdToken = vi.fn().mockResolvedValue({ error: null });
vi.mock('@/lib/supabase', () => ({ getSupabase: () => ({ auth: { signInWithIdToken } }) }));
vi.mock('@/shared/lib/logger', () => ({ logger: { error: vi.fn() } }));

type InitConfig = { nonce: string; callback: (r: { credential: string }) => Promise<void> };

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', 'client-123');
  // Stand-in for Google's script: it exposes window.google as soon as it is "loaded".
  vi.spyOn(document.head, 'appendChild').mockImplementation((node) => {
    queueMicrotask(() => (node as HTMLScriptElement).onload?.(new Event('load')));
    return node;
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  delete (window as { google?: unknown }).google;
  signInWithIdToken.mockClear();
});

describe('initGoogleSignIn', () => {
  it('gives Google the hash of the nonce and Supabase the raw nonce + ID token', async () => {
    const initialize = vi.fn();
    (window as { google?: unknown }).google = { accounts: { id: { initialize } } };
    const { initGoogleSignIn } = await import('../googleIdentity');

    expect(await initGoogleSignIn()).toBe(true);
    const config = initialize.mock.calls[0][0] as InitConfig;
    await config.callback({ credential: 'id-token' });

    const { nonce: raw } = signInWithIdToken.mock.calls[0][0];
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
    expect(config.nonce).toBe(hex);
    expect(signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'id-token',
      nonce: raw,
    });
  });

  it('initialises once, however many buttons ask', async () => {
    const initialize = vi.fn();
    (window as { google?: unknown }).google = { accounts: { id: { initialize } } };
    const { initGoogleSignIn } = await import('../googleIdentity');
    await Promise.all([initGoogleSignIn(), initGoogleSignIn()]);
    expect(initialize).toHaveBeenCalledTimes(1);
  });

  it('is unavailable without a client id', async () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_CLIENT_ID', '');
    const { initGoogleSignIn } = await import('../googleIdentity');
    expect(await initGoogleSignIn()).toBe(false);
  });
});

describe('isInAppBrowser', () => {
  it.each([
    ['Instagram iOS', 'Mozilla/5.0 (iPhone) AppleWebKit Mobile/15E148 Instagram 300.0'],
    ['Facebook', 'Mozilla/5.0 (Linux; Android 13) [FBAN/FB4A;FBAV/450.0]'],
    ['Android WebView', 'Mozilla/5.0 (Linux; Android 13; Pixel 7; wv) AppleWebKit Chrome/120'],
  ])('detects %s', async (_name, ua) => {
    const { isInAppBrowser } = await import('../googleIdentity');
    expect(isInAppBrowser(ua)).toBe(true);
  });

  it('lets normal Chrome and Safari through', async () => {
    const { isInAppBrowser } = await import('../googleIdentity');
    expect(isInAppBrowser('Mozilla/5.0 (Macintosh) AppleWebKit/605 Version/17 Safari/605')).toBe(
      false,
    );
    expect(isInAppBrowser('Mozilla/5.0 (Linux; Android 13; Pixel 7) Chrome/120 Mobile')).toBe(
      false,
    );
  });
});
