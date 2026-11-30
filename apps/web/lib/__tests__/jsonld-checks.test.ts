import { describe, it, expect } from 'vitest';
// Plain node module shared with scripts/check-jsonld.mjs.
import {
  checkChapterBody,
  checkJsonLdPage,
  checkLlmsTxt,
  visibleText,
} from '../../../../scripts/lib/jsonld-checks.mjs';
import { breadcrumbListJsonLd, collectionPageJsonLd } from '../jsonld';
import { SITE_URL } from '../seo';

const built = new Set(['', '/worlds/0', '/worlds/0/region/A', '/worlds/0/region/A/mission/1']);
const pathExists = (p: string) => built.has(p);
const opts = (expectTypes: string[]) => ({ expect: expectTypes, siteUrl: SITE_URL, pathExists });

const page = (...blocks: unknown[]) =>
  `<html><head>${blocks
    .map(
      (b) =>
        `<script type="application/ld+json">${typeof b === 'string' ? b : JSON.stringify(b)}</script>`,
    )
    .join('')}</head></html>`;

const article = {
  '@type': 'Article',
  headline: 'Why',
  datePublished: '2026-07-21',
  dateModified: '2026-07-21',
  abstract: 'Short answer.',
  author: { '@type': 'Organization', name: 'Human Dynamics' },
  publisher: { '@type': 'Organization', name: 'Human Dynamics' },
};
const crumbs = breadcrumbListJsonLd([
  { name: 'Home', path: '' },
  { name: 'World', path: '/worlds/0' },
]);

describe('checkJsonLdPage', () => {
  it('passes a valid Article + BreadcrumbList page', () => {
    const r = checkJsonLdPage(page(article, crumbs), opts(['Article', 'BreadcrumbList']));
    expect(r.errors).toEqual([]);
    expect(r.types).toEqual(['Article', 'BreadcrumbList']);
  });

  it('passes a valid CollectionPage built by the real builder', () => {
    const c = collectionPageJsonLd({ name: 'W', path: '/worlds/0' }, [
      { name: 'A', path: '/worlds/0/region/A' },
    ]);
    expect(checkJsonLdPage(page(c), opts(['CollectionPage'])).errors).toEqual([]);
  });

  it('fails when the expected Article is missing', () => {
    const r = checkJsonLdPage(page(crumbs), opts(['Article', 'BreadcrumbList']));
    expect(r.errors).toContain('missing Article JSON-LD');
  });

  it('fails when an Article field is missing', () => {
    const rest: Record<string, unknown> = { ...article };
    delete rest.datePublished;
    const r = checkJsonLdPage(page(rest, crumbs), opts(['Article']));
    expect(r.errors).toContain('Article is missing datePublished');
  });

  it('fails on invalid JSON', () => {
    const r = checkJsonLdPage(page('{"@type": "Article",}', crumbs), opts(['BreadcrumbList']));
    expect(r.errors.some((e) => e.includes('not valid JSON'))).toBe(true);
  });

  it('fails when an ItemList position is out of sequence', () => {
    const c = collectionPageJsonLd({ name: 'W', path: '/worlds/0' }, [
      { name: 'A', path: '/worlds/0/region/A' },
    ]);
    c.mainEntity.itemListElement[0].position = 2;
    const r = checkJsonLdPage(page(c), opts(['CollectionPage']));
    expect(r.errors.some((e) => e.includes('position is 2, want 1'))).toBe(true);
  });

  it('fails on a relative url', () => {
    const c = collectionPageJsonLd({ name: 'W', path: '/worlds/0' }, [
      { name: 'A', path: '/worlds/0/region/A' },
    ]);
    c.mainEntity.itemListElement[0].url = '/worlds/0/region/A';
    const r = checkJsonLdPage(page(c), opts(['CollectionPage']));
    expect(r.errors.some((e) => e.includes(`does not start with ${SITE_URL}`))).toBe(true);
  });

  it('fails when a url points to a page that was not built', () => {
    const c = collectionPageJsonLd({ name: 'W', path: '/worlds/0' }, [
      { name: 'A', path: '/worlds/0/region/Z' },
    ]);
    const r = checkJsonLdPage(page(c), opts(['CollectionPage']));
    expect(r.errors.some((e) => e.includes('has no built page'))).toBe(true);
  });
});

describe('checkLlmsTxt', () => {
  const url = `${SITE_URL}/worlds/0/region/A/mission/1`;

  it('passes when it starts with # and links every mission', () => {
    expect(checkLlmsTxt(`# Guide\n\n- [One](${url}): x\n`, [url])).toEqual([]);
  });

  it('fails without a heading or a mission link', () => {
    expect(checkLlmsTxt('Guide\n', [url])).toHaveLength(2);
  });

  it('fails when a line is longer than 300 characters', () => {
    const errors = checkLlmsTxt(`# Guide\n\n- [One](${url}): ${'x'.repeat(300)}\n`, [url]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('line 3');
  });
});

describe('checkChapterBody', () => {
  const situation =
    "You're in a negotiation where both sides would benefit from sharing.\n\nSecond paragraph.";
  const withBody = `<html><body><h1>Title</h1><p>You&#x27;re in a negotiation where  both sides
    would benefit from sharing.</p></body></html>`;
  // Same page as the Suspense fallback: title and takeaway only, plus the text inside JSON-LD.
  const fallbackOnly = `<html><head><script type="application/ld+json">{"description":"You're in a negotiation where both sides would benefit from sharing."}</script></head><body><h1>Title</h1><aside>Key takeaway</aside></body></html>`;

  it('passes when the first 60 characters are visible text (entities and whitespace normalized)', () => {
    expect(checkChapterBody(withBody, situation)).toEqual([]);
  });

  it('fails when only the fallback is rendered, even if JSON-LD holds the text', () => {
    const errors = checkChapterBody(fallbackOnly, situation);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('chapter text missing from static HTML');
  });

  it('skips chapters without the section', () => {
    expect(checkChapterBody(fallbackOnly, undefined)).toEqual([]);
  });
});

describe('visibleText', () => {
  it('drops scripts, styles and tags, and decodes entities', () => {
    const html = '<style>p{}</style><script>var a</script><p>A &amp; B&nbsp;&#39;c&#x27;</p>';
    expect(visibleText(html).trim()).toBe("A & B 'c'");
  });
});
