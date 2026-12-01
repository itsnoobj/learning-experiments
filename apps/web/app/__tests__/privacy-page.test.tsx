import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CONTACT_EMAIL } from '@/lib/seo';
import PrivacyPage from '../privacy/page';

describe('PrivacyPage', () => {
  it('states what is collected and how to delete it', () => {
    render(<PrivacyPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
    for (const title of [
      'If you sign in with Google',
      'If you join the community waitlist',
      'Delete your data',
    ])
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/@gmail\.com/);
    expect(document.body.textContent).toContain(CONTACT_EMAIL);
    expect(document.body.textContent).not.toMatch(/github issue|github\.com/i);
  });
});
