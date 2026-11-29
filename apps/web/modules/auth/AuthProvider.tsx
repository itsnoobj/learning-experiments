'use client';

import { useEffect, type ReactNode } from 'react';
import { mergeIds, syncProgress } from '@/lib/progressSync';
import { useProgressStore } from '@/store/progressStore';
import { SignInPrompt } from './SignInPrompt';
import { useAuth } from './useAuth';

/**
 * Keeps the local progress store and the user's remote row in sync while
 * signed in, and mounts the first-visit sign-in prompt. Signed out: does nothing.
 */
export function AuthProvider({ children }: { children?: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    // Ids last known to be in sync; skips the store update that our own merge causes.
    let lastSynced = '';

    const sync = async (local: string[]) => {
      const merged = await syncProgress(userId, local);
      if (!active || !merged) return;
      // Re-union with the live store: a story completed while the request was in
      // flight must not be overwritten by this (older) result.
      const next = mergeIds(useProgressStore.getState().completedChapters, merged);
      lastSynced = next.join(',');
      useProgressStore.setState({ completedChapters: next });
    };

    void sync(useProgressStore.getState().completedChapters);

    const unsubscribe = useProgressStore.subscribe((state, prev) => {
      if (state.completedChapters === prev.completedChapters) return;
      if (state.completedChapters.join(',') === lastSynced) return;
      void sync(state.completedChapters);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId]);

  return (
    <>
      {children}
      <SignInPrompt />
    </>
  );
}
