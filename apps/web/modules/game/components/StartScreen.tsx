'use client';

export interface StartScreenProps {
  /** Invoked when the player taps / presses space to start. */
  onStart: () => void;
  /** Chapters the player has already solved (visible growth). */
  collected?: number;
  /** Chapters available in the runner. */
  total?: number;
}

/**
 * Transparent overlay on the game canvas showing just "TAP TO RUN" / "SPACE to
 * start". The game world (ground, clouds, hills, player) is fully visible
 * behind this — no separate screen, no blocking overlay.
 */
export function StartScreen({ onStart, collected = 0, total = 0 }: StartScreenProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Tap to run"
      onClick={onStart}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onStart();
        }
      }}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        color: 'var(--color-text)',
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
        textAlign: 'center',
        cursor: 'pointer',
        zIndex: 10,
        padding: '1.5rem',
      }}
    >
      <span
        className="fg-game-pulse"
        style={{
          color: 'var(--color-gold)',
          fontSize: '1.6rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          textShadow: '0 2px 8px rgba(0,0,0,0.6)',
        }}
      >
        Tap to Run
      </span>

      <span
        className="fg-game-space-hint"
        style={{
          marginTop: '0.5rem',
          color: 'var(--color-text-dim)',
          fontSize: '0.8rem',
          letterSpacing: '0.04em',
          textShadow: '0 1px 4px rgba(0,0,0,0.5)',
        }}
      >
        or <strong style={{ fontWeight: 600 }}>SPACE</strong> to start
      </span>

      {total > 0 && (
        <div
          aria-label={`Lessons collected: ${collected} of ${total}`}
          style={{
            marginTop: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.4rem',
            color: 'var(--color-text-dim)',
            fontSize: '0.75rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span>Lessons collected</span>
          <span aria-hidden="true" style={{ display: 'flex', gap: '0.45rem' }}>
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: '2px solid var(--color-gold)',
                  background: i < collected ? 'var(--color-gold)' : 'transparent',
                }}
              />
            ))}
          </span>
        </div>
      )}

      <style>{`
        .fg-game-pulse {
          animation: fg-game-pulse 1.3s ease-in-out infinite;
        }
        @keyframes fg-game-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.04); }
        }
        .fg-game-space-hint {
          display: none;
        }
        @media (min-width: 1024px) {
          .fg-game-space-hint {
            display: block;
          }
        }
      `}</style>
    </div>
  );
}
