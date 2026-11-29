#!/usr/bin/env node
/**
 * Check the built static site (apps/web/out) for structured data and AEO files.
 * Run after `next build`. Expected pages come from content/hierarchy.json and
 * content/available.json, so adding missions needs no change here.
 *
 * Usage:  node scripts/check-jsonld.mjs
 * Exit 0 = pass, Exit 1 = errors found.
 */

import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { checkChapterBody, checkJsonLdPage, checkLlmsTxt } from './lib/jsonld-checks.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'apps', 'web', 'out');
// Same default and override as apps/web/lib/seo.ts.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://humandynamics.guide';

if (!existsSync(OUT)) {
  console.error(`✗ ${OUT} not found. Run "npm run build" in apps/web first.`);
  process.exit(1);
}

const loadJson = (name) => JSON.parse(readFileSync(join(ROOT, 'content', name), 'utf-8'));
const { worlds } = loadJson('hierarchy.json');
const available = new Set(loadJson('available.json'));

// Next emits /a/b as out/a/b.html; home is out/index.html.
const htmlFile = (path) => join(OUT, path === '' ? 'index' : path) + '.html';
const pathExists = (path) => existsSync(htmlFile(path));

/** Pages to check: { path, expect } where expect lists required JSON-LD types. */
const pages = [
  { path: '', expect: ['WebSite', 'Organization'] },
  { path: '/worlds', expect: ['CollectionPage'] },
  { path: '/situations', expect: ['CollectionPage'] },
];
const chapterIdByPath = new Map();
const missionUrls = [];
for (const world of worlds) {
  const worldPath = `/worlds/${world.id}`;
  let worldHasMissions = false;
  for (const region of world.regions) {
    const ids = region.missions.filter((m) => available.has(m));
    if (ids.length === 0) continue;
    worldHasMissions = true;
    const regionPath = `${worldPath}/region/${region.id}`;
    pages.push({ path: regionPath, expect: ['CollectionPage', 'BreadcrumbList'] });
    for (const id of ids) {
      pages.push({ path: `${regionPath}/mission/${id}`, expect: ['Article', 'BreadcrumbList'] });
      chapterIdByPath.set(`${regionPath}/mission/${id}`, id);
      missionUrls.push(`${SITE_URL}${regionPath}/mission/${id}`);
    }
  }
  if (worldHasMissions)
    pages.push({ path: worldPath, expect: ['CollectionPage', 'BreadcrumbList'] });
}

/** Opening section text per chapter. Not the principle: the Suspense fallback already shows it. */
const bodyTextOf = (id) => {
  const dir = join(ROOT, 'content', 'chapters');
  for (const part of readdirSync(dir)) {
    const file = join(dir, part, id, `${id}.json`);
    if (existsSync(file)) {
      const { sections } = JSON.parse(readFileSync(file, 'utf-8'));
      return (sections?.situation ?? sections?.story)?.content;
    }
  }
};

const failures = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);
const typeCounts = {};

for (const { path, expect } of pages) {
  const where = path === '' ? 'index.html' : `${path.slice(1)}.html`;
  if (!pathExists(path)) {
    fail(where, 'page was not built');
    continue;
  }
  const html = readFileSync(htmlFile(path), 'utf-8');
  const { errors, types } = checkJsonLdPage(html, { expect, siteUrl: SITE_URL, pathExists });
  errors.forEach((e) => fail(where, e));
  if (chapterIdByPath.has(path)) {
    checkChapterBody(html, bodyTextOf(chapterIdByPath.get(path))).forEach((e) => fail(where, e));
  }
  for (const t of types) typeCounts[t] = (typeCounts[t] ?? 0) + 1;
}

// AEO files
for (const file of ['llms.txt', 'sitemap.xml', 'robots.txt']) {
  const p = join(OUT, file);
  if (!existsSync(p)) fail(file, 'file was not built');
  else if (readFileSync(p, 'utf-8').trim() === '') fail(file, 'file is empty');
}
if (existsSync(join(OUT, 'llms.txt'))) {
  checkLlmsTxt(readFileSync(join(OUT, 'llms.txt'), 'utf-8'), missionUrls).forEach((e) =>
    fail('llms.txt', e),
  );
}

console.log(`\n🔍 Checked ${pages.length} page(s) under apps/web/out\n`);
for (const [type, n] of Object.entries(typeCounts).sort()) console.log(`  ${type}: ${n}`);
console.log(`  llms.txt mission links expected: ${missionUrls.length}\n`);

if (failures.length > 0) {
  failures.forEach((f) => console.log(`  ❌ ${f}`));
  console.log(`\n💥 FAIL — ${failures.length} problem(s). Fix the page source, then rebuild.\n`);
  process.exit(1);
}
console.log('✅ ALL CLEAR.\n');
