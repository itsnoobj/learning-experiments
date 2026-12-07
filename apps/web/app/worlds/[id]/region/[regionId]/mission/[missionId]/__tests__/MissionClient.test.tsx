import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MissionClient } from '../MissionClient';
import type { LoadedChapter } from '@/lib/content';

const search = vi.hoisted(() => ({ suspend: false, query: '' }));

vi.mock('next/navigation', () => ({
  useSearchParams: () => {
    // A never-resolving promise makes Suspense show its fallback, like the static export does.
    if (search.suspend) throw new Promise(() => {});
    return new URLSearchParams(search.query);
  },
}));

const chapter: LoadedChapter = {
  id: '3',
  part: 1,
  section: 'A',
  title: 'Why Do I Compare?',
  forces: ['status'],
  connections: ['1', '2'],
  visual: '3.svg',
  audio: '3.mp3',
  sections: {
    situation: { content: 'The raise came through.' },
    story: { content: 'A story about comparison.' },
    principle: { content: 'Comparison steals joy.' },
  },
};

const baseProps = {
  chapter,
  worldId: '1',
  regionId: 'A',
  missionId: '3',
  nextMissionHref: '/worlds/1/region/A/mission/4',
};

describe('MissionClient', () => {
  it('renders the chapter title', () => {
    render(<MissionClient {...baseProps} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Why Do I Compare?' }),
    ).toBeInTheDocument();
  });

  it('shows the principle text as the key takeaway', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('complementary', { name: 'Key takeaway' })).toHaveTextContent(
      'Comparison steals joy.',
    );
  });

  it('omits the takeaway when the chapter has no principle', () => {
    const sections = { situation: chapter.sections.situation };
    render(<MissionClient {...baseProps} chapter={{ ...chapter, sections }} />);
    expect(screen.queryByRole('complementary', { name: 'Key takeaway' })).not.toBeInTheDocument();
  });

  it('renders one Share button, at the end of the page', () => {
    render(<MissionClient {...baseProps} />);
    const share = screen.getByRole('button', { name: /share/i });
    expect(screen.getByRole('navigation', { name: 'What to do next' })).toContainElement(share);
  });

  it('puts the title and takeaway before the illustration', () => {
    render(<MissionClient {...baseProps} />);
    const h1 = screen.getByRole('heading', { level: 1 });
    const img = screen.getByRole('img', { name: /Why Do I Compare\?/ });
    expect(h1.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows the reading time', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByText('1 min read')).toBeInTheDocument();
  });

  it('gives the home link an accessible name', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders the quiz link', () => {
    render(<MissionClient {...baseProps} />);
    const quizLink = screen.getByRole('link', { name: /test your understanding/i });
    expect(quizLink).toBeInTheDocument();
    expect(quizLink).toHaveAttribute('href', '/worlds/1/region/A/mission/3/quiz');
  });

  it('renders the next story link when nextMissionHref is provided', () => {
    render(<MissionClient {...baseProps} />);
    const nextLink = screen.getByRole('link', { name: /next story/i });
    expect(nextLink).toBeInTheDocument();
    expect(nextLink).toHaveAttribute('href', '/worlds/1/region/A/mission/4');
  });

  it('does not render next story link when nextMissionHref is null', () => {
    render(<MissionClient {...baseProps} nextMissionHref={null} />);
    expect(screen.queryByRole('link', { name: /next story/i })).not.toBeInTheDocument();
  });

  it('renders the mission map link', () => {
    render(<MissionClient {...baseProps} />);
    const mapLink = screen.getByRole('link', { name: /mission map/i });
    expect(mapLink).toBeInTheDocument();
    expect(mapLink).toHaveAttribute('href', '/worlds/1/region/A');
  });

  it('renders the back nav link to map', () => {
    render(<MissionClient {...baseProps} />);
    const backLink = screen.getByRole('link', { name: '← Map' });
    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute('href', '/worlds/1/region/A');
  });

  it('shows chapter number in nav', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByText('Chapter 3')).toBeInTheDocument();
  });
});

describe('MissionClient while the search params are suspended (what the static HTML contains)', () => {
  it('still renders the full chapter body and the default links', () => {
    search.suspend = true;
    try {
      render(<MissionClient {...baseProps} />);
      expect(screen.getByRole('heading', { level: 1, name: 'Why Do I Compare?' })).toBeVisible();
      expect(screen.getByRole('complementary', { name: 'Key takeaway' })).toHaveTextContent(
        'Comparison steals joy.',
      );
      expect(screen.getByText('The raise came through.')).toBeInTheDocument();
      expect(screen.getByText('A story about comparison.')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: '← Map' })).toHaveAttribute(
        'href',
        '/worlds/1/region/A',
      );
      expect(screen.getByRole('link', { name: /test your understanding/i })).toHaveAttribute(
        'href',
        '/worlds/1/region/A/mission/3/quiz',
      );
      expect(screen.getByRole('link', { name: /next story/i })).toHaveAttribute(
        'href',
        '/worlds/1/region/A/mission/4',
      );
      expect(screen.getByRole('link', { name: /mission map/i })).toHaveAttribute(
        'href',
        '/worlds/1/region/A',
      );
    } finally {
      search.suspend = false;
    }
  });
});

describe('MissionClient (from=game)', () => {
  beforeEach(() => {
    search.query = 'from=game';
  });
  afterEach(() => {
    search.query = '';
  });

  it('shows a "← Game" back link to the resumed game instead of "← Map"', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('link', { name: '← Game' })).toHaveAttribute('href', '/game?resume=1');
    expect(screen.queryByRole('link', { name: '← Map' })).not.toBeInTheDocument();
  });

  it('carries from=game to the quiz and next story links', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('link', { name: /test your understanding/i })).toHaveAttribute(
      'href',
      '/worlds/1/region/A/mission/3/quiz?from=game',
    );
    expect(screen.getByRole('link', { name: /next story/i })).toHaveAttribute(
      'href',
      '/worlds/1/region/A/mission/4?from=game',
    );
  });

  it('replaces the mission map button with "Back to Game"', () => {
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('link', { name: /back to game/i })).toHaveAttribute(
      'href',
      '/game?resume=1',
    );
    expect(screen.queryByRole('link', { name: /mission map/i })).not.toBeInTheDocument();
  });

  it('ignores other values of the from param', () => {
    search.query = 'from=elsewhere';
    render(<MissionClient {...baseProps} />);
    expect(screen.getByRole('link', { name: '← Map' })).toBeInTheDocument();
  });
});
