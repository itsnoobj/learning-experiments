'use client';

import { useEffect, useState } from 'react';

interface EffectsToggleProps {
  reduced: boolean;
  onToggle: () => void;
}

/**
 * Button next to the mute button. Turns shake, flash, hit-stop, dust and squash
 * off ("Reduce effects"). Renders after mount, like {@link AudioToggle}.
 */
export function EffectsToggle({ reduced, onToggle }: EffectsToggleProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={reduced ? 'Turn effects on' : 'Reduce effects'}
      aria-pressed={reduced}
      title={reduced ? 'Effects off' : 'Effects on'}
      style={{
        position: 'absolute',
        top: '3.75rem',
        right: '3.25rem',
        zIndex: 20,
        width: '32px',
        height: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid var(--color-border)',
        borderRadius: '6px',
        background: 'var(--color-surface, rgba(0,0,0,0.4))',
        color: 'var(--color-text)',
        fontSize: '1rem',
        lineHeight: 1,
        cursor: 'pointer',
        opacity: reduced ? 0.45 : 0.8,
      }}
    >
      {reduced ? '○' : '✦'}
    </button>
  );
}
