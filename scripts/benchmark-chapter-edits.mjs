// node scripts/benchmark-chapter-edits.mjs [count]
import assert from 'node:assert/strict';
import { normalizeSections } from '../src/utils/hierarchy.js';
import * as edits from '../src/utils/section-edit.js';

const count = Number(process.argv[2] ?? 100000);
const book = normalizeSections(Array.from({ length: count }, (_, i) => ({
  type: i ? 'chapter' : 'volume', title: `标题${i}`, paragraphs: ['正文'],
})));
const index = Math.floor(count / 2);
function run(api, merge) {
  let sections = book;
  let history = [];
  const start = performance.now();
  for (let i = 0; i < 30; i++) {
    const next = merge ? api.mergeWithPrevious(sections, index)
      : api.editSection(sections, index, { title: `改名${i}`, type: 'chapter' });
    history = edits.recordSectionEdit(history, sections, index, merge ? index - 1 : index);
    sections = next;
  }
  const middle = performance.now();
  while (history.length) sections = api.restoreSections(sections, history.pop());
  const end = performance.now();
  assert.deepEqual(sections, book);
  return [middle - start, end - middle];
}
for (const [name, api] of Object.entries({ full: edits, local: edits.normalizedEdits })) {
  if (!api) continue;
  for (const merge of [false, true]) {
    run(api, merge);
    const runs = Array.from({ length: 5 }, () => run(api, merge));
    const median = i => runs.map(pair => pair[i]).sort((a, b) => a - b)[2];
    console.log(name, merge ? 'merge' : 'rename', { count, edit30Ms: median(0), undo30Ms: median(1) });
  }
}
