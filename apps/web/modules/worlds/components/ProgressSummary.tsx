'use client';

import { useProgressStore } from '@/store/progressStore';
import { getProgressStats } from '@/lib/progressStats';
import { useHydrated } from '@/shared/lib/useHydrated';
import type { World } from '@/lib/hierarchy';

/** Props for {@link ProgressSummary}. */
export interface ProgressSummaryProps {
  worlds: World[];
}

/** Total progress line for the worlds page, e.g. "12 of 40 stories". */
export function ProgressSummary({ worlds }: ProgressSummaryProps) {
  const completedChapters = useProgressStore((state) => state.completedChapters);
  const hydrated = useHydrated();
  const { total } = getProgressStats(worlds, completedChapters);

  return (
    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', margin: '0.5rem 0 0' }}>
      {hydrated ? `${total.done} of ${total.total} stories` : '\u00A0'}
    </p>
  );
}
