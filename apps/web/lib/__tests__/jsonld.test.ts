import { describe, it, expect } from 'vitest';
import { breadcrumbListJsonLd, collectionPageJsonLd } from '../jsonld';
import { SITE_URL, PUBLISHER } from '../seo';

describe('collectionPageJsonLd', () => {
  const items = [
    { name: 'First', path: '/a/1' },
    { name: 'Second', path: '/a/2' },
  ];

  it('builds a CollectionPage with an absolute url and the publisher', () => {
    const ld = collectionPageJsonLd({ name: 'Page', description: 'About', path: '/a' }, items);
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('CollectionPage');
    expect(ld.url).toBe(`${SITE_URL}/a`);
    expect(ld.description).toBe('About');
    expect(ld.publisher).toEqual(PUBLISHER);
  });

  it('numbers list items from 1 and makes their urls absolute', () => {
    const { mainEntity } = collectionPageJsonLd({ name: 'Page', path: '/a' }, items);
    expect(mainEntity['@type']).toBe('ItemList');
    expect(mainEntity.numberOfItems).toBe(2);
    expect(mainEntity.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'First', url: `${SITE_URL}/a/1` },
      { '@type': 'ListItem', position: 2, name: 'Second', url: `${SITE_URL}/a/2` },
    ]);
  });

  it('omits description when none is given and handles an empty list', () => {
    const ld = collectionPageJsonLd({ name: 'Page', path: '/a' }, []);
    expect('description' in ld).toBe(false);
    expect(ld.mainEntity.numberOfItems).toBe(0);
    expect(ld.mainEntity.itemListElement).toEqual([]);
  });
});

describe('breadcrumbListJsonLd', () => {
  it('numbers crumbs from 1 and maps the home path to the bare site url', () => {
    const ld = breadcrumbListJsonLd([
      { name: 'Home', path: '' },
      { name: 'World', path: '/worlds/1' },
    ]);
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'World', item: `${SITE_URL}/worlds/1` },
    ]);
  });
});
