import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressSummary } from '../components/ProgressSummary';

vi.mock('@/store/progressStore', () => ({
  useProgressStore: (sel: (s: { completedChapters: string[] }) => unknown) =>
    sel({ completedChapters: ['1', '2', '99'] }),
}));

vi.mock('@/lib/hierarchy', () => ({
  availableChapterIds: new Set(['1', '2', '3', '4']),
}));

const worlds = [
  {
    id: 1,
    title: 'W',
    worldName: 'W',
    tagline: '',
    landscape: '',
    accent: '#000',
    regions: [{ id: 'A', title: 'A', description: '', emoji: '', missions: ['1', '2', '3', '4'] }],
  },
];

describe('ProgressSummary', () => {
  it('shows the total completed stories out of available stories', () => {
    render(<ProgressSummary worlds={worlds} />);
    expect(screen.getByText('2 of 4 stories')).toBeInTheDocument();
  });
});
