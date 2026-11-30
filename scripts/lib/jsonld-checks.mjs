/**
 * Pure checks for built-page JSON-LD and llms.txt. No file system access: the
 * caller passes HTML/text and a `pathExists` callback, so these are unit-testable.
 * Used by scripts/check-jsonld.mjs.
 */

const ARTICLE_FIELDS = ['headline', 'datePublished', 'dateModified', 'abstract'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/;
const SCRIPT_RE = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** Parse every ld+json script block. Invalid JSON becomes an error, not a throw. */
export function extractJsonLd(html) {
  const blocks = [];
  const errors = [];
  let n = 0;
  for (const match of html.matchAll(SCRIPT_RE)) {
    n += 1;
    try {
      blocks.push(JSON.parse(match[1]));
    } catch (e) {
      errors.push(`JSON-LD block ${n} is not valid JSON (${e.message})`);
    }
  }
  return { blocks, errors };
}

/** Site-relative path ('' for home) for an absolute URL, or null if it is off-site. */
function sitePath(url, siteUrl) {
  if (!isText(url) || !url.startsWith(siteUrl)) return null;
  const rest = url.slice(siteUrl.length);
  return rest === '' || rest.startsWith('/') ? rest : null;
}

/** Positions must run 1..n; each `urlKey` value must be on-site and point at a built page. */
function checkListItems(label, items, urlKey, { siteUrl, pathExists }) {
  if (!Array.isArray(items) || items.length === 0) return [`${label} has no items`];
  const errors = [];
  items.forEach((item, i) => {
    if (item?.position !== i + 1) {
      errors.push(
        `${label} item ${i + 1}: position is ${JSON.stringify(item?.position)}, want ${i + 1}`,
      );
    }
    const url = item?.[urlKey];
    const path = sitePath(url, siteUrl);
    if (path === null) {
      errors.push(
        `${label} item ${i + 1}: ${urlKey} ${JSON.stringify(url)} does not start with ${siteUrl}`,
      );
    } else if (!pathExists(path)) {
      errors.push(`${label} item ${i + 1}: ${urlKey} ${url} has no built page`);
    }
  });
  return errors;
}

function checkArticle(a) {
  const errors = ARTICLE_FIELDS.filter((f) => !isText(a[f])).map((f) => `Article is missing ${f}`);
  for (const f of ['datePublished', 'dateModified']) {
    if (isText(a[f]) && !ISO_DATE.test(a[f]))
      errors.push(`Article ${f} is not an ISO date: ${a[f]}`);
  }
  for (const f of ['author', 'publisher']) {
    if (!isText(a[f]?.name)) errors.push(`Article is missing ${f}.name`);
  }
  return errors;
}

function checkCollectionPage(c, ctx) {
  const list = c.mainEntity;
  if (list?.['@type'] !== 'ItemList') return ['CollectionPage has no ItemList mainEntity'];
  const errors = checkListItems('ItemList', list.itemListElement, 'url', ctx);
  if (Array.isArray(list.itemListElement) && list.numberOfItems !== list.itemListElement.length) {
    errors.push(
      `ItemList numberOfItems ${list.numberOfItems} != ${list.itemListElement.length} items`,
    );
  }
  return errors;
}

/**
 * Check one built page.
 * @param {string} html
 * @param {{expect: string[], siteUrl: string, pathExists: (path: string) => boolean}} opts
 *   expect: JSON-LD @types the page must contain. pathExists takes a site path ('' = home).
 * @returns {{errors: string[], types: string[]}} types: distinct @types found on the page.
 */
export function checkJsonLdPage(html, { expect, siteUrl, pathExists }) {
  const { blocks, errors } = extractJsonLd(html);
  const ctx = { siteUrl, pathExists };
  const types = [...new Set(blocks.map((b) => b?.['@type']).filter(Boolean))];

  for (const type of expect) {
    if (!types.includes(type)) errors.push(`missing ${type} JSON-LD`);
  }
  for (const block of blocks) {
    if (block?.['@type'] === 'Article') errors.push(...checkArticle(block));
    if (block?.['@type'] === 'CollectionPage') errors.push(...checkCollectionPage(block, ctx));
    if (block?.['@type'] === 'BreadcrumbList') {
      errors.push(...checkListItems('BreadcrumbList', block.itemListElement, 'item', ctx));
    }
  }
  return { errors, types };
}

const LLMS_MAX_LINE = 300;

/** llms.txt must start with an H1, link every available mission URL, and keep lines short. */
export function checkLlmsTxt(text, missionUrls) {
  const errors = [];
  if (!text.startsWith('# ')) errors.push('llms.txt does not start with "# "');
  text.split('\n').forEach((line, i) => {
    if (line.length > LLMS_MAX_LINE) {
      errors.push(`llms.txt line ${i + 1} is ${line.length} chars (max ${LLMS_MAX_LINE})`);
    }
  });
  for (const url of missionUrls) {
    if (!text.includes(`](${url})`)) errors.push(`llms.txt has no link to ${url}`);
  }
  return errors;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Visible text of built HTML: no scripts, styles or tags, entities decoded, whitespace collapsed. */
export function visibleText(html) {
  return html
    .replace(/<(script|style|template)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, hex, dec, name) =>
      hex || dec
        ? String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10))
        : (ENTITIES[name.toLowerCase()] ?? m),
    )
    .replace(/\s+/g, ' ');
}

/**
 * Guard against the chapter body falling out of the static HTML (a
 * `useSearchParams` outside a small Suspense leaf bails the page to client
 * rendering). The first 60 characters of `bodyText` must appear as visible text;
 * JSON-LD does not count. Pass a section the Suspense fallback does not show
 * (not the principle: it is also the key takeaway, which the fallback renders).
 */
export function checkChapterBody(html, bodyText) {
  const snippet = bodyText
    ?.split(/\n{2,}/)
    .find((p) => p.trim() !== '')
    ?.trim()
    .replace(/\s+/g, ' ')
    .slice(0, 60);
  if (!snippet) return [];
  return visibleText(html).includes(snippet)
    ? []
    : [`chapter text missing from static HTML (expected "${snippet}")`];
}
