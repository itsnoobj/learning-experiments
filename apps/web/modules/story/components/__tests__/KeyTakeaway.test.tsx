import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { KeyTakeaway } from '../KeyTakeaway';

describe('KeyTakeaway', () => {
  it('is a labelled aside showing the text', () => {
    render(<KeyTakeaway text="People don't resist change. They resist loss." />);
    const aside = screen.getByRole('complementary', { name: 'Key takeaway' });
    expect(aside).toHaveTextContent("People don't resist change. They resist loss.");
    expect(aside).toHaveTextContent(/^Key takeaway/);
  });
});
