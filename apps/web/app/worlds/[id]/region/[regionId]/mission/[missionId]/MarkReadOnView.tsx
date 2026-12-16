'use client';

import { useEffect, useRef } from 'react';
import { useProgressStore } from '@/store/progressStore';

/** Props for {@link MarkReadOnView}. */
export interface MarkReadOnViewProps {
  /** Mission/chapter id to mark done. */
  chapterId: string;
}

/**
 * Invisible marker placed after the story. When it scrolls into view, the
 * reader has reached the end, so the mission counts as done (same as finishing
 * the quiz). Signed in, AuthProvider syncs the change to the user's profile.
 */
export function MarkReadOnView({ chapterId }: MarkReadOnViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const completeChapter = useProgressStore((state) => state.completeChapter);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        completeChapter(chapterId);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [chapterId, completeChapter]);

  return <div ref={ref} aria-hidden="true" data-testid="mark-read" />;
}
