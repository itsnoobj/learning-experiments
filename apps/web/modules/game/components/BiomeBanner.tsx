'use client';

export interface BiomeBannerProps {
  /** World name, e.g. "The Mirror". */
  name: string;
  /** One-line hook for the world, e.g. "Know thyself". */
  hook: string;
}

/**
 * Title card shown for a moment when the run enters a world. Pointer events
 * pass through so it never blocks a jump. The animation is a fade only, and it
 * is removed under prefers-reduced-motion.
 */
export function BiomeBanner({ name, hook }: BiomeBannerProps) {
  return (
    <div
      role="status"
      aria-label={`Entering ${name}. ${hook}`}
      style={{
        position: 'absolute',
        top: '22%',
        left: 0,
        right: 0,
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 8,
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
        animation: 'fg-biome-banner 2.6s ease-in-out both',
      }}
    >
      <div
        style={{
          color: 'var(--color-gold)',
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.3em',
        }}
      >
        Entering
      </div>
      <div
        style={{
          marginTop: '0.35rem',
          color: 'var(--color-text)',
          fontSize: '1.6rem',
          fontWeight: 700,
          letterSpacing: '-0.01em',
          textShadow: '0 2px 10px rgba(0,0,0,0.35)',
        }}
      >
        {name}
      </div>
      <div
        style={{
          marginTop: '0.2rem',
          color: 'var(--color-text-dim)',
          fontSize: '0.95rem',
          fontStyle: 'italic',
        }}
      >
        {hook}
      </div>
      <style>{`
        @keyframes fg-biome-banner {
          0% { opacity: 0; transform: translateY(8px); }
          15%, 75% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-4px); }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-label^="Entering"] { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
