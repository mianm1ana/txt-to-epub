// node --expose-gc scripts/benchmark-merge-history.mjs 10000 [originals|compact] [backward]
import assert from 'node:assert/strict';
import { normalizeSections } from '../src/utils/hierarchy.js';
import { normalizedEdits, recordSectionEdit } from '../src/utils/section-edit.js';

const size = Number(process.argv[2] ?? 1000);
const originals = process.argv[3] === 'originals';
const backward = process.argv[4] === 'backward';
let sections = normalizeSections(Array.from({ length: 61 }, (_, i) => ({
  type: 'chapter', title: `标题${i}`, paragraphs: Array(size).fill(`正文${i}`),
})));
let history = [];
function heap() {
  global.gc();
  return process.memoryUsage().heapUsed / 2 ** 20;
}
const before = heap();
for (let i = 0; i < 60; i++) {
  const index = backward ? sections.length - 1 : 1;
  const next = normalizedEdits.mergeWithPrevious(sections, index);
  history = originals
    ? [...history.slice(-29), { index, start: index - 1, originals: sections.slice(index - 1, index + 1) }]
    : recordSectionEdit(history, sections, index, index - 1);
  sections = next;
}
const deltaMiB = heap() - before;
assert.equal(history.length, 30);
const times = [];
while (history.length) {
  const entry = history.pop();
  const start = performance.now();
  sections = normalizedEdits.restoreSections(sections, entry);
  times.push(performance.now() - start);
  assert.equal(sections.at(backward ? -1 : 0).paragraphs.length, (31 + history.length) * (size + 1) - 1);
  assert.equal(sections[entry.index].paragraphs[0], `正文${backward ? entry.index : 31 + history.length}`);
}
times.sort((a, b) => a - b);
console.log({ size, originals, backward, deltaMiB, undoMs: times.reduce((a, b) => a + b), p95Ms: times[28], maxMs: times[29] });
