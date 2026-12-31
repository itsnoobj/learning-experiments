'use client';

import { useCallback, useEffect, useState } from 'react';

const KEY = 'fg-game-reduce-effects';

export interface EffectsSetting {
  /** True when shake, flash, hit-stop, dust and squash are off. */
  reduced: boolean;
  toggle: () => void;
}

/**
 * "Reduce effects" setting. An explicit choice saved in localStorage wins;
 * with no saved choice it follows the OS `prefers-reduced-motion` setting.
 * Starts as false on the server and first render to avoid a hydration mismatch.
 */
export function useEffectsSetting(): EffectsSetting {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {
      /* private mode: fall through to the OS setting */
    }
    if (saved !== null) {
      setReduced(saved === '1');
    } else if (typeof window.matchMedia === 'function') {
      setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
  }, []);

  const toggle = useCallback(() => {
    setReduced((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(KEY, next ? '1' : '0');
      } catch {
        /* noop */
      }
      return next;
    });
  }, []);

  return { reduced, toggle };
}
