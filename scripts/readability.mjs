#!/usr/bin/env node
// Readability report for chapter prose: Flesch-Kincaid grade per section and
// sentences over the word limit. See .kiro/steering/writing-voice.md.
// Usage: node scripts/readability.mjs <id> [<id> ...]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'chapters');
const MAX_GRADE = 8;
const MAX_WORDS = 30;

function findChapter(id) {
  for (const part of readdirSync(ROOT)) {
    const file = join(ROOT, part, id, `${id}.json`);
    if (existsSync(file)) return file;
  }
  return null;
}

function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '')
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

function sentences(text) {
  return text
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\*\*/g, '')
    .split(/(?<=[.!?]["”’)]?)\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[a-z]/i.test(s));
}

const words = (s) => s.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));

function grade(sents) {
  const ws = sents.flatMap(words);
  if (!ws.length) return 0;
  const syl = ws.reduce((n, w) => n + syllables(w), 0);
  return 0.39 * (ws.length / sents.length) + 11.8 * (syl / ws.length) - 15.59;
}

const ids = process.argv.slice(2);
if (!ids.length) {
  console.error('usage: node scripts/readability.mjs <id> [<id> ...]');
  process.exit(2);
}

let problems = 0;
for (const id of ids) {
  const file = findChapter(id);
  if (!file) {
    console.error(`${id}: chapter not found`);
    problems++;
    continue;
  }
  const { sections } = JSON.parse(readFileSync(file, 'utf8'));
  console.log(`\nMission ${id}`);
  for (const [name, { content }] of Object.entries(sections)) {
    const sents = sentences(content);
    const g = grade(sents);
    const long = sents.filter((s) => words(s).length > MAX_WORDS);
    const flag = g > MAX_GRADE || long.length ? '  <-- fix' : '';
    if (flag) problems++;
    console.log(
      `  ${name.padEnd(11)} grade ${g.toFixed(1).padStart(4)}  ${String(sents.length).padStart(3)} sentences${flag}`,
    );
    for (const s of long) console.log(`      ${words(s).length} words: ${s}`);
  }
}
process.exit(problems ? 1 : 0);
