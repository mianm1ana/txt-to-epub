import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { editSection, mergeWithPrevious, recordSectionEdit, restoreSections } from '../src/utils/section-edit.js';
import { normalizeSections } from '../src/utils/hierarchy.js';
import { createEpub } from '../src/utils/epub.js';
const original = [
  { type: 'volume', title: '第一卷', paragraphs: [], volumeTitle: '' },
  { type: 'chapter', title: '第一章', paragraphs: ['甲'], volumeTitle: '第一卷' },
  { type: 'chapter', title: '误拆标题', paragraphs: ['乙'], volumeTitle: '第一卷' },
  { type: 'volume', title: '第二卷', paragraphs: [], volumeTitle: '' },
  { type: 'chapter', title: '第二章', paragraphs: ['丙'], volumeTitle: '第二卷' },
];
const snapshot = JSON.stringify(original);
const renamed = editSection(original, 0, { title: '新卷<&', type: 'volume' });
assert.equal(renamed[1].volumeTitle, '新卷<&');
assert.equal(renamed[4].volumeTitle, '第二卷');
const revised = editSection(renamed, 0, { title: '再改卷名', type: 'volume' });
assert.notEqual(revised[1], renamed[1]);
assert.equal(revised[1].volumeTitle, '再改卷名');
assert.equal(renamed[1].volumeTitle, '新卷<&');
assert.equal(revised[4], renamed[4]);
const merged = mergeWithPrevious(renamed, 2);
assert.equal(merged[3], renamed[4]);
assert.deepEqual(renamed[1].paragraphs, ['甲']);
assert.deepEqual(merged[1].paragraphs, ['甲', '误拆标题', '乙']);
assert.equal(merged.length, 4);
assert.equal(JSON.stringify(original), snapshot);
const intro = editSection(original, 0, { title: '简介', type: 'intro' });
assert.equal(intro[1].volumeTitle, '');
const promoted = editSection(original, 1, { title: '新卷', type: 'volume' });
assert.equal(promoted[2].volumeTitle, '新卷');
const demoted = editSection(original, 3, { title: '普通章', type: 'chapter' });
assert.equal(demoted[4].volumeTitle, '第一卷');
assert.equal(mergeWithPrevious(original, 3)[3].volumeTitle, '第一卷');
assert.throws(() => mergeWithPrevious(original, 0), /第一项不能向前合并/);
assert.throws(() => editSection(original, 1, { title: ' ', type: 'chapter' }), /标题不能为空/);
assert.throws(() => editSection(original, 1, { title: '标题', type: 'bad' }), /无效的内容类型/);
const { blob, chapterCount } = await createEpub({ title: '纠错测试', sections: merged });
assert.equal(chapterCount, 2);
const zip = await JSZip.loadAsync(await blob.arrayBuffer());
const nav = await zip.file('OEBPS/nav.xhtml').async('string');
assert.ok(nav.includes('新卷&lt;&amp;'));
assert.ok(!nav.includes('误拆标题'));
const chapter = await zip.file('OEBPS/section-2.xhtml').async('string');
assert.ok(chapter.includes('<p>甲</p>\n<p>误拆标题</p>\n<p>乙</p>'));
// Use full snapshots as an independent oracle, including three evicted edits.
let sections = normalizeSections(original);
let history = [];
const snapshots = [];
function apply(index, values) {
  const nextIndex = values ? index : index - 1;
  const next = values ? editSection(sections, index, values) : mergeWithPrevious(sections, index);
  snapshots.push({ index, sections: structuredClone(sections) });
  history = recordSectionEdit(history, sections, index, nextIndex);
  sections = next;
}
for (let i = 0; i < 29; i++) apply(0, { title: `部${i}`, type: 'part' });
apply(1, { title: '第二卷', type: 'volume' });
apply(3); // Remove a volume boundary and reparent the following chapter.
apply(1, { title: '前言', type: 'intro' });
apply(3); // Merge the last section into an already merged section.
assert.equal(history.length, 30);
while (history.length) {
  const expected = snapshots.pop();
  const entry = history.pop();
  assert.equal(entry.index, expected.index);
  sections = restoreSections(sections, entry);
  assert.deepEqual(sections, expected.sections);
}
assert.equal(snapshots.length, 3);
const restoredBook = await createEpub({ title: '纠错测试', sections });
const restoredZip = await JSZip.loadAsync(await restoredBook.blob.arrayBuffer());
const restoredNav = await restoredZip.file('OEBPS/nav.xhtml').async('string');
assert.ok(restoredNav.includes('部2') && restoredNav.includes('误拆标题'));
assert.equal(restoredBook.chapterCount, 3);
console.log('章节改名、类型、卷归属、合并、30 次混合撤销及 EPUB 导出验证通过');
