import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CONTACT_EMAIL } from '@/lib/seo';
import { SiteFooter } from '../SiteFooter';

describe('SiteFooter', () => {
  it('links to the privacy page and the contact email', () => {
    render(<SiteFooter />);
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${CONTACT_EMAIL}`,
    );
  });
});
