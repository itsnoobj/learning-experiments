import { getSupabase } from '@/lib/supabase';
import { logger } from '@/shared/lib/logger';

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

type ButtonOptions = {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signin' | 'continue_with';
  shape?: 'rectangular' | 'pill';
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            nonce: string;
            ux_mode: 'popup';
          }) => void;
          renderButton: (el: HTMLElement, options: ButtonOptions) => void;
        };
      };
    };
  }
}

/** Public by design (it is in every Google sign-in page). Without it, sign-in is hidden. */
export function googleClientId(): string | undefined {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined;
}

let scriptPromise: Promise<void> | undefined;
let initPromise: Promise<boolean> | undefined;

function loadScript(): Promise<void> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = SCRIPT_SRC;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      scriptPromise = undefined; // allow a retry, e.g. after an ad blocker is turned off
      reject(new Error('Google sign-in script failed to load'));
    };
    document.head.appendChild(el);
  });
  return scriptPromise;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Loads Google's script and registers the sign-in callback once per page.
 * Google gets the SHA-256 of a random nonce, Supabase gets the raw nonce, which
 * ties the ID token to this page load. Resolves false when sign-in is unavailable.
 */
export function initGoogleSignIn(): Promise<boolean> {
  const clientId = googleClientId();
  if (!clientId) return Promise.resolve(false);
  initPromise ??= (async () => {
    await loadScript();
    const rawNonce = crypto.randomUUID();
    window.google?.accounts.id.initialize({
      client_id: clientId,
      nonce: await sha256Hex(rawNonce),
      ux_mode: 'popup',
      callback: async ({ credential }) => {
        const { error } = (await getSupabase()?.auth.signInWithIdToken({
          provider: 'google',
          token: credential,
          nonce: rawNonce,
        })) ?? { error: null };
        if (error) logger.error('Google sign-in rejected by Supabase', error);
      },
    });
    return true;
  })().catch((error) => {
    initPromise = undefined;
    logger.error('Google sign-in unavailable', error);
    return false;
  });
  return initPromise;
}

/**
 * Google's own sign-in surfaces inside webviews fail (Google blocks them). These
 * apps open links from reels. ponytail: UA sniffing misses new apps; add them here.
 */
export function isInAppBrowser(userAgent: string): boolean {
  return /FBAN|FBAV|Instagram|Line\/|Snapchat|MicroMessenger|TikTok|musical_ly|; wv\)/i.test(
    userAgent,
  );
}

export function renderGoogleButton(el: HTMLElement, options: ButtonOptions): void {
  window.google?.accounts.id.renderButton(el, { type: 'standard', shape: 'pill', ...options });
}
