import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { buildHierarchy } from '../src/utils/hierarchy.js';
import { editSection, mergeWithPrevious } from '../src/utils/section-edit.js';
import { createEpub } from '../src/utils/epub.js';

function volumeTitle(sections, index) {
  const entries = buildHierarchy(sections);
  const parent = entries[index].parentIndex;
  return parent !== null && entries[parent].section.type === 'volume' ? entries[parent].section.title : '';
}

const original = [
  { type: 'volume', title: '第一卷', paragraphs: [] },
  { type: 'chapter', title: '第一章', paragraphs: ['甲'] },
  { type: 'chapter', title: '误拆标题', paragraphs: ['乙'] },
  { type: 'volume', title: '第二卷', paragraphs: [] },
  { type: 'chapter', title: '第二章', paragraphs: ['丙'] },
];
const snapshot = JSON.stringify(original);
const renamed = editSection(original, 0, { title: '新卷<&', type: 'volume' });
assert.equal(volumeTitle(renamed, 1), '新卷<&');
assert.equal(volumeTitle(renamed, 4), '第二卷');
const revised = editSection(renamed, 0, { title: '再改卷名', type: 'volume' });
assert.equal(revised[1], renamed[1]);
assert.equal(volumeTitle(revised, 1), '再改卷名');
assert.equal(volumeTitle(renamed, 1), '新卷<&');
assert.equal(revised[4], renamed[4]);
const merged = mergeWithPrevious(renamed, 2);
assert.equal(merged[3], renamed[4]);
assert.deepEqual(renamed[1].paragraphs, ['甲']);
assert.deepEqual(merged[1].paragraphs, ['甲', '误拆标题', '乙']);
assert.equal(merged.length, 4);
assert.equal(JSON.stringify(original), snapshot);
const intro = editSection(original, 0, { title: '简介', type: 'intro' });
assert.equal(volumeTitle(intro, 1), '');
const promoted = editSection(original, 1, { title: '新卷', type: 'volume' });
assert.equal(volumeTitle(promoted, 2), '新卷');
const demoted = editSection(original, 3, { title: '普通章', type: 'chapter' });
assert.equal(volumeTitle(demoted, 4), '第一卷');
assert.equal(volumeTitle(mergeWithPrevious(original, 3), 3), '第一卷');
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
console.log('章节改名、类型、卷归属、合并保留内容及 EPUB 导出验证通过');
