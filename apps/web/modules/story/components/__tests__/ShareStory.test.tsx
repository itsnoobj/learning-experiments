import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { ShareStory } from '../ShareStory';

const props = {
  title: 'Why Do I Compare?',
  takeaway: 'Comparison steals joy.',
  url: 'https://x.test/s/3',
};

function setNav(share: unknown, clipboard: unknown) {
  Object.defineProperty(navigator, 'share', { value: share, configurable: true });
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
}

async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button'));
  });
}

describe('ShareStory', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    setNav(undefined, undefined);
  });

  it('calls navigator.share with title, text and url, and no files', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    setNav(share, { writeText });
    render(<ShareStory {...props} />);
    await click();
    expect(share).toHaveBeenCalledWith({
      title: 'Why Do I Compare?',
      text: 'Why Do I Compare?\n\nComparison steals joy.',
      url: 'https://x.test/s/3',
    });
    expect(share.mock.calls[0][0]).not.toHaveProperty('files');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('ignores AbortError: no copy, no label change', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'));
    const writeText = vi.fn();
    setNav(share, { writeText });
    render(<ShareStory {...props} />);
    await click();
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByText('Share')).toBeInTheDocument();
  });

  it('copies when share throws a non-abort error', async () => {
    const share = vi.fn().mockRejectedValue(new Error('boom'));
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNav(share, { writeText });
    render(<ShareStory {...props} />);
    await click();
    expect(writeText).toHaveBeenCalledOnce();
    expect(screen.getByText('Link copied')).toBeInTheDocument();
  });

  it('copies title, takeaway and url without navigator.share, then reverts after 2s', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNav(undefined, { writeText });
    render(<ShareStory {...props} />);
    await click();
    expect(writeText).toHaveBeenCalledWith(
      'Why Do I Compare?\n\nComparison steals joy.\n\nhttps://x.test/s/3',
    );
    expect(screen.getByText('Link copied')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('Share')).toBeInTheDocument();
  });

  it('does not throw when the clipboard is missing', async () => {
    setNav(undefined, undefined);
    render(<ShareStory {...props} />);
    await expect(click()).resolves.not.toThrow();
    expect(screen.getByText('Share')).toBeInTheDocument();
  });
});
