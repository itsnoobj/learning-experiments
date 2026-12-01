'use client';

import { useEffect, useRef, useState } from 'react';
import { initGoogleSignIn, renderGoogleButton } from '@/lib/googleIdentity';

type Props = { size: 'large' | 'medium'; text: 'signin_with' | 'signin' };

/** Google's official sign-in button. Falls back to a short message if Google's script is blocked. */
export function GoogleSignInButton({ size, text }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void initGoogleSignIn().then((ok) => {
      if (!active) return;
      if (ok && ref.current) renderGoogleButton(ref.current, { size, text });
      else setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [size, text]);

  if (failed) {
    return (
      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>
        Google sign-in could not load.
      </span>
    );
  }
  return <div ref={ref} />;
}
