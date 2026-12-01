import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

type AuthCallback = (event: string, session: { user: { id: string } } | null) => void;

// Fake Supabase auth: tests push a session through `emit`, like a real auth event.
let authCallback: AuthCallback | null = null;
const signOutFn = vi.fn().mockResolvedValue({ error: null });
const unsubscribe = vi.fn();
let hasClient = true;

vi.mock('@/lib/supabase', () => ({
  getSupabase: () =>
    hasClient
      ? {
          auth: {
            signOut: signOutFn,
            onAuthStateChange: (cb: AuthCallback) => {
              authCallback = cb;
              return { data: { subscription: { unsubscribe } } };
            },
          },
        }
      : null,
}));

// Google's script is not loaded in tests: the button just records that it was rendered.
const renderGoogleButton = vi.fn();
vi.mock('@/lib/googleIdentity', async (importActual) => ({
  ...(await importActual<typeof import('@/lib/googleIdentity')>()),
  googleClientId: () => 'test-client',
  initGoogleSignIn: async () => true,
  renderGoogleButton: (...args: unknown[]) => renderGoogleButton(...args),
}));

let pathname: string | null = '/worlds/0/region/A/mission/1/result';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

// Same pass-through as store/__tests__/progressStore.test.ts: no persisted storage needed.
vi.mock('zustand/middleware', () => ({ persist: (fn: unknown) => fn }));

const syncProgress = vi.fn();
vi.mock('@/lib/progressSync', async (importActual) => ({
  ...(await importActual<typeof import('@/lib/progressSync')>()),
  syncProgress: (...args: unknown[]) => syncProgress(...args),
}));
vi.mock('@/shared/lib/logger', () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

import { AuthButton, AuthProvider, SignInPrompt } from '../index';
import { useProgressStore } from '@/store/progressStore';

const DISMISS_KEY = 'field-guide-signin-dismissed';

function emit(session: { user: { id: string } } | null) {
  act(() => authCallback?.('INITIAL_SESSION', session));
}

// Some Node versions leave jsdom's localStorage undefined; an in-memory stub keeps
// this suite independent of the runtime.
function stubLocalStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  });
}

beforeEach(() => {
  vi.unstubAllGlobals();
  stubLocalStorage();
  vi.clearAllMocks();
  authCallback = null;
  hasClient = true;
  pathname = '/worlds/0/region/A/mission/1/result';
  useProgressStore.setState({ completedChapters: [], score: 0, currentChapter: undefined });
  syncProgress.mockImplementation(async (_id: string, local: string[]) => local);
});

describe('AuthButton', () => {
  it('renders nothing without a supabase client', () => {
    hasClient = false;
    const { container } = render(<AuthButton />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows Sign in when signed out; Google loads only after it is pressed', async () => {
    render(<AuthButton />);
    emit(null);
    expect(renderGoogleButton).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(renderGoogleButton).toHaveBeenCalledTimes(1));
  });

  it('is hidden signed out inside an in-app browser', () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Instagram 300.0' });
    render(<AuthButton />);
    emit(null);
    expect(screen.queryByRole('button', { name: 'Sign in' })).not.toBeInTheDocument();
  });

  it('shows Sign out when signed in and signs out on click', () => {
    render(<AuthButton />);
    emit({ user: { id: 'u1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(signOutFn).toHaveBeenCalled();
  });

  it('unsubscribes on unmount', () => {
    const { unmount } = render(<AuthButton />);
    unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });
});

describe('SignInPrompt', () => {
  const text = 'Sign in with Google to save your progress across devices.';

  it('shows on first visit when signed out', async () => {
    render(<SignInPrompt />);
    emit(null);
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it('is hidden before the auth state is known', () => {
    render(<SignInPrompt />);
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it('is hidden when signed in', () => {
    render(<SignInPrompt />);
    emit({ user: { id: 'u1' } });
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it('is hidden without a supabase client', () => {
    hasClient = false;
    render(<SignInPrompt />);
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it('"Continue without login" dismisses and persists the dismissal', async () => {
    const { unmount } = render(<SignInPrompt />);
    emit(null);
    fireEvent.click(await screen.findByRole('button', { name: 'Continue without login' }));
    expect(screen.queryByText(text)).not.toBeInTheDocument();
    expect(localStorage.getItem(DISMISS_KEY)).toBe('1');

    unmount();
    render(<SignInPrompt />);
    emit(null);
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  it("renders Google's button", async () => {
    render(<SignInPrompt />);
    emit(null);
    await screen.findByText(text);
    await waitFor(() => expect(renderGoogleButton).toHaveBeenCalledTimes(1));
  });

  it.each(['/', '/worlds/0/region/A/mission/1', '/worlds/0/region/A/mission/1/quiz', null])(
    'is hidden while a story is still being read (%s)',
    (path) => {
      pathname = path;
      render(<SignInPrompt />);
      emit(null);
      expect(screen.queryByText(text)).not.toBeInTheDocument();
    },
  );

  it('shows on the legacy /result page too', async () => {
    pathname = '/result';
    render(<SignInPrompt />);
    emit(null);
    expect(await screen.findByText(text)).toBeInTheDocument();
  });

  it('in an in-app browser offers Copy link instead of the Google button', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 Instagram 300.0' });
    render(<SignInPrompt />);
    emit(null);
    expect(await screen.findByRole('button', { name: 'Copy link' })).toBeInTheDocument();
    expect(renderGoogleButton).not.toHaveBeenCalled();
  });
});

describe('AuthProvider', () => {
  it('renders its children', () => {
    render(
      <AuthProvider>
        <p>child</p>
      </AuthProvider>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
  });

  it('does not sync while signed out', () => {
    render(<AuthProvider>x</AuthProvider>);
    emit(null);
    act(() => useProgressStore.getState().completeChapter('1'));
    expect(syncProgress).not.toHaveBeenCalled();
  });

  it('on login merges remote ids into the local store', async () => {
    useProgressStore.setState({ completedChapters: ['1'] });
    syncProgress.mockResolvedValue(['1', '2']);
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(useProgressStore.getState().completedChapters).toEqual(['1', '2']));
    expect(syncProgress).toHaveBeenCalledWith('u1', ['1']);
  });

  it('does not re-sync in a loop after applying the merge', async () => {
    syncProgress.mockResolvedValue(['2']);
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(useProgressStore.getState().completedChapters).toEqual(['2']));
    await act(async () => {});
    expect(syncProgress).toHaveBeenCalledTimes(1);
  });

  it('syncs later completions while signed in', async () => {
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(syncProgress).toHaveBeenCalledTimes(1));
    act(() => useProgressStore.getState().completeChapter('7'));
    await waitFor(() => expect(syncProgress).toHaveBeenCalledTimes(2));
    expect(syncProgress).toHaveBeenLastCalledWith('u1', ['7']);
  });

  it('keeps local progress when the sync fails (null)', async () => {
    useProgressStore.setState({ completedChapters: ['1'] });
    syncProgress.mockResolvedValue(null);
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(syncProgress).toHaveBeenCalled());
    expect(useProgressStore.getState().completedChapters).toEqual(['1']);
  });

  it('keeps a story completed while the sync was in flight', async () => {
    let resolve!: (ids: string[]) => void;
    syncProgress.mockReturnValueOnce(new Promise<string[]>((r) => (resolve = r)));
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(syncProgress).toHaveBeenCalledTimes(1));
    act(() => useProgressStore.getState().completeChapter('5'));
    await act(async () => resolve(['2']));
    expect(useProgressStore.getState().completedChapters.sort()).toEqual(['2', '5']);
  });

  it('stops syncing after sign out', async () => {
    render(<AuthProvider>x</AuthProvider>);
    emit({ user: { id: 'u1' } });
    await waitFor(() => expect(syncProgress).toHaveBeenCalledTimes(1));
    emit(null);
    act(() => useProgressStore.getState().completeChapter('9'));
    await act(async () => {});
    expect(syncProgress).toHaveBeenCalledTimes(1);
  });
});
