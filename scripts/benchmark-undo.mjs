// node --expose-gc scripts/benchmark-undo.mjs 100000 [snapshot]
import assert from 'node:assert/strict';
import { normalizeSections } from '../src/utils/hierarchy.js';
import * as edits from '../src/utils/section-edit.js';

const count = Number(process.argv[2] ?? 100000);
const snapshot = process.argv[3] === 'snapshot';
let sections = normalizeSections(Array.from({ length: count }, (_, i) => ({
  type: i ? 'chapter' : 'volume', title: `标题${i}`, paragraphs: [],
})));
let history = [];
function rename(i) {
  return edits.editSection(sections, 0, { title: `卷${i}`, type: 'volume' });
}
function heap() {
  global.gc();
  return process.memoryUsage().heapUsed / 2 ** 20;
}
for (let i = -8; i < 0; i++) sections = rename(i);
const before = heap();
const start = performance.now();
for (let i = 0; i < 30; i++) {
  const next = rename(i);
  history = snapshot ? [...history.slice(-29), { sections, index: 0 }]
    : edits.recordSectionEdit(history, sections, 0, 0);
  sections = next;
}
const editMs = performance.now() - start;
const deltaMiB = heap() - before;
assert.equal(history.length, 30);
const undoStart = performance.now();
while (history.length) {
  const entry = history.pop();
  sections = snapshot ? entry.sections : edits.restoreSections(sections, entry);
  assert.equal(sections.at(-1).volumeTitle, `卷${history.length - 1}`);
}
const undoMs = performance.now() - undoStart;
console.log({ count, snapshot, deltaMiB, editMs, undoMs });
