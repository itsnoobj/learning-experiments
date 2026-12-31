import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { StartScreen } from '../components/StartScreen';
import { ObstacleCleared } from '../components/ObstacleCleared';
import { BiomeBanner } from '../components/BiomeBanner';
import { EffectsToggle } from '../components/EffectsToggle';
import { useEffectsSetting } from '../hooks/useEffectsSetting';
import { MapPath } from '../../map/components/MapPath';

describe('StartScreen lessons shelf', () => {
  it('shows how many lessons are collected', () => {
    render(<StartScreen onStart={() => {}} collected={2} total={5} />);
    expect(screen.getByLabelText('Lessons collected: 2 of 5')).toBeTruthy();
  });

  it('hides the shelf when there is nothing to collect', () => {
    render(<StartScreen onStart={() => {}} />);
    expect(screen.queryByText('Lessons collected')).toBeNull();
  });
});

describe('ObstacleCleared count-up', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('counts from the previous total to the new one', () => {
    render(<ObstacleCleared chapterTitle="X" onDone={() => {}} collected={3} total={5} />);
    const label = screen.getByLabelText('Lessons collected: 3 of 5');
    expect(label.textContent).toContain('2');
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(label.textContent).toContain('3');
  });
});

describe('BiomeBanner', () => {
  it('announces the world and its hook', () => {
    render(<BiomeBanner name="The Mirror" hook="Know thyself" />);
    expect(screen.getByRole('status', { name: /Entering The Mirror/ })).toBeTruthy();
  });
});

describe('Reduce effects setting', () => {
  beforeEach(() => {
    // This test environment has no working localStorage, so provide one.
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('a saved choice wins over the OS setting and persists', () => {
    const { result } = renderHook(() => useEffectsSetting());
    expect(result.current.reduced).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.reduced).toBe(true);
    expect(localStorage.getItem('fg-game-reduce-effects')).toBe('1');
    const again = renderHook(() => useEffectsSetting());
    expect(again.result.current.reduced).toBe(true);
  });

  it('follows prefers-reduced-motion when nothing is saved', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { result } = renderHook(() => useEffectsSetting());
    expect(result.current.reduced).toBe(true);
  });

  it('toggle button reports its state and calls back', () => {
    const onToggle = vi.fn();
    render(<EffectsToggle reduced={false} onToggle={onToggle} />);
    const btn = screen.getByRole('button', { name: 'Reduce effects' });
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledOnce();
  });
});

describe('MapPath flow', () => {
  it('only the path into the next mission flows', () => {
    const { container } = render(
      <svg>
        <MapPath x1={0} y1={0} x2={10} y2={10} completed={false} flowing />
        <MapPath x1={0} y1={0} x2={10} y2={10} completed />
      </svg>,
    );
    const paths = container.querySelectorAll('path');
    expect(paths[0].getAttribute('class')).toContain('fg-map-flow');
    expect(paths[1].getAttribute('class')).toBeNull();
  });
});
