/**
 * Page-level schema.org JSON-LD builders (collection pages and breadcrumbs).
 *
 * Pure functions: callers pass site-relative paths (`/worlds/1`, or `''` for the
 * home page) and the builders return absolute URLs. Callers decide which items
 * exist; these builders list exactly what they are given.
 */
import { SITE_URL, PUBLISHER } from './seo';

/** A named page, addressed by its site-relative path. */
export interface JsonLdLink {
  name: string;
  /** Site-relative path starting with `/`, or `''` for the home page. */
  path: string;
}

/** `CollectionPage` whose `mainEntity` is an `ItemList` of the given links (positions start at 1). */
export function collectionPageJsonLd(
  page: JsonLdLink & { description?: string },
  items: JsonLdLink[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page.name,
    ...(page.description ? { description: page.description } : {}),
    url: `${SITE_URL}${page.path}`,
    publisher: PUBLISHER,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: `${SITE_URL}${item.path}`,
      })),
    },
  };
}

/** `BreadcrumbList` for a trail ordered from the home page to the current page. */
export function breadcrumbListJsonLd(trail: JsonLdLink[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}
