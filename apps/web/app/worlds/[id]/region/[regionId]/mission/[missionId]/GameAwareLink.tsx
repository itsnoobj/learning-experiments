'use client';

import { Suspense, type CSSProperties } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

/** Props for {@link GameAwareLink}. */
export interface GameAwareLinkProps {
  /** Link target when the page was not opened from the game. */
  href: string;
  /** Link target when the page was opened with `?from=game`. */
  gameHref: string;
  /** Link text when not opened from the game. */
  label: string;
  /** Link text when opened with `?from=game`. Defaults to `label`. */
  gameLabel?: string;
  className?: string;
  style?: CSSProperties;
}

function FromParamLink({ href, gameHref, label, gameLabel, className, style }: GameAwareLinkProps) {
  const fromGame = useSearchParams().get('from') === 'game';
  return (
    <Link href={fromGame ? gameHref : href} className={className} style={style}>
      {fromGame ? (gameLabel ?? label) : label}
    </Link>
  );
}

/**
 * A link whose target depends on the `?from=game` search param.
 *
 * `useSearchParams` opts the nearest Suspense boundary out of static
 * rendering. Each link carries its own boundary so only the link is deferred
 * to the client; the default link is what lands in the static HTML.
 */
export function GameAwareLink(props: GameAwareLinkProps) {
  const { href, label, className, style } = props;
  return (
    <Suspense
      fallback={
        <Link href={href} className={className} style={style}>
          {label}
        </Link>
      }
    >
      <FromParamLink {...props} />
    </Suspense>
  );
}
