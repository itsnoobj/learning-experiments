interface ChapterVisualProps {
  /** Path to the chapter illustration. */
  src: string;
  /** Accessible description of the illustration. */
  alt: string;
}

/**
 * Renders a chapter's hero illustration full-width in a bordered frame.
 * The art is black line work on white; in dark mode `.chapter-visual img`
 * (globals.css) inverts it so it does not glare.
 */
export function ChapterVisual({ src, alt }: ChapterVisualProps) {
  return (
    <figure className="chapter-visual">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={800} height={600} />
    </figure>
  );
}
