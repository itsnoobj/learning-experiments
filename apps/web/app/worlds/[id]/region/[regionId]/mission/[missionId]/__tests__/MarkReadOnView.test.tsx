import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { act } from 'react';
import { MarkReadOnView } from '../MarkReadOnView';
import { useProgressStore } from '@/store/progressStore';

// No localStorage in this test env: use the plain (unpersisted) store.
vi.mock('zustand/middleware', () => ({ persist: (fn: unknown) => fn }));

type Callback = (entries: Array<{ isIntersecting: boolean }>) => void;
let callback: Callback | null = null;
const disconnect = vi.fn();

beforeEach(() => {
  useProgressStore.getState().reset();
  callback = null;
  disconnect.mockClear();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: Callback) {
        callback = cb;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

describe('MarkReadOnView', () => {
  it('does not mark the mission before the end of the story is in view', () => {
    render(<MarkReadOnView chapterId="92" />);
    act(() => callback?.([{ isIntersecting: false }]));
    expect(useProgressStore.getState().completedChapters).toEqual([]);
  });

  it('marks the mission done when the end of the story scrolls into view', () => {
    render(<MarkReadOnView chapterId="92" />);
    act(() => callback?.([{ isIntersecting: true }]));
    expect(useProgressStore.getState().completedChapters).toEqual(['92']);
    expect(disconnect).toHaveBeenCalled();
  });

  it('does nothing when IntersectionObserver is not available', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<MarkReadOnView chapterId="92" />);
    expect(useProgressStore.getState().completedChapters).toEqual([]);
  });
});
