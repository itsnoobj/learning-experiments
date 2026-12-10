import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';

import { parseBlocks, readingMinutes, renderInline } from '../richText';

describe('parseBlocks', () => {
  it('splits paragraphs on blank lines', () => {
    expect(parseBlocks('One.\n\nTwo.')).toEqual([
      { kind: 'p', text: 'One.' },
      { kind: 'p', text: 'Two.' },
    ]);
  });

  it('turns dash lines into one bullet list', () => {
    expect(parseBlocks('Intro:\n- a\n- b')).toEqual([
      { kind: 'p', text: 'Intro:' },
      { kind: 'ul', items: ['a', 'b'] },
    ]);
  });

  it('merges numbered items split by blank lines into one ordered list', () => {
    expect(parseBlocks('1. a\n\n2. b\n\nAfter.')).toEqual([
      { kind: 'ol', items: ['a', 'b'], start: 1 },
      { kind: 'p', text: 'After.' },
    ]);
  });

  it('keeps the start number of a list that does not begin at 1', () => {
    expect(parseBlocks('3. c')).toEqual([{ kind: 'ol', items: ['c'], start: 3 }]);
  });

  it('joins wrapped lines of a plain paragraph with a space', () => {
    expect(parseBlocks('line one\nline two')).toEqual([{ kind: 'p', text: 'line one line two' }]);
  });
});

describe('renderInline', () => {
  it('returns plain text unchanged', () => {
    expect(renderInline('plain')).toBe('plain');
  });

  it('renders **bold** as strong', () => {
    const { container } = render(<p>{renderInline('a **b** c')}</p>);
    expect(container.querySelector('strong')).toHaveTextContent('b');
    expect(container).toHaveTextContent('a b c');
  });
});

describe('readingMinutes', () => {
  it('rounds to whole minutes with a floor of 1', () => {
    expect(readingMinutes(['one two'])).toBe(1);
    expect(readingMinutes([Array(660).fill('w').join(' ')])).toBe(3);
  });
});
