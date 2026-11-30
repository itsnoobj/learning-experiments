import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WaitlistLink } from '../WaitlistLink';

describe('WaitlistLink', () => {
  it('links to /community', () => {
    render(<WaitlistLink />);
    expect(screen.getByRole('link', { name: 'Community waitlist' })).toHaveAttribute(
      'href',
      '/community',
    );
  });
});
