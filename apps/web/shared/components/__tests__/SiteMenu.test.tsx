import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// AuthButton renders nothing without Supabase; stub it so the item is present.
vi.mock('@/modules/auth', () => ({
  AuthButton: () => (
    <>
      <button type="button">Sign in</button>
      <button type="button" data-keep-open>
        Sign in panel
      </button>
    </>
  ),
}));

import { SiteMenu } from '../SiteMenu';

// jsdom has no media queries, so the base CSS hides the toggle (desktop layout).

describe('SiteMenu', () => {
  it('renders the three items once each', () => {
    render(<SiteMenu />);
    expect(screen.getByRole('link', { name: 'Why this?' })).toHaveAttribute('href', '/why');
    expect(screen.getByRole('link', { name: 'Community waitlist' })).toHaveAttribute(
      'href',
      '/community',
    );
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('toggles open and closed from the Menu button', () => {
    render(<SiteMenu />);
    const toggle = screen.getByLabelText('Menu');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape and on outside click', () => {
    render(<SiteMenu />);
    const toggle = screen.getByLabelText('Menu');
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    fireEvent.pointerDown(document.body);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when a link or button inside is clicked', () => {
    render(<SiteMenu />);
    const toggle = screen.getByLabelText('Menu');
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('link', { name: 'Why this?' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays open when a data-keep-open button is clicked (Sign in panel)', () => {
    render(<SiteMenu />);
    const toggle = screen.getByLabelText('Menu');
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in panel' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });
});
