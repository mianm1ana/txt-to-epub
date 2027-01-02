import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import JSZip from 'jszip';
import { decodeTxt, parseBookSections } from '../src/utils/text.js';
import { getPreset } from '../src/presets/index.js';
import { buildHierarchy } from '../src/utils/hierarchy.js';
import { editSection, mergeWithPrevious } from '../src/utils/section-edit.js';
import { createEpub } from '../src/utils/epub.js';

function ancestry(sections, index) {
    const entries = buildHierarchy(sections);
    let part = '';
    let volume = '';
    for (let cur = entries[index].parentIndex; cur !== null; cur = entries[cur].parentIndex) {
        const s = entries[cur].section;
        if (s.type === 'volume') volume = s.title;
        if (s.type === 'part') part = s.title;
    }
    return { part, volume };
}

const manuscript = new File([
    await readFile(new URL('./fixtures/three-level-book.txt', import.meta.url)),
], 'three-level-book.txt');
const preset = getPreset();
const sections = preset.parse(decodeTxt(await manuscript.arrayBuffer()));
const hierarchy = buildHierarchy(sections);
assert.deepEqual(sections.map(s => s.type), ['intro', 'part', 'volume', 'chapter', 'volume', 'chapter', 'part', 'chapter', 'volume', 'chapter']);
const parents = [null, null, 1, 2, 1, 4, null, 6, 6, 8];
assert.deepEqual(hierarchy.map(e => e.parentIndex), parents);
assert.deepEqual(hierarchy.map(e => e.depth), [0, 0, 1, 2, 1, 2, 0, 1, 1, 2]);
assert.equal(ancestry(sections, 7).volume, '');
assert.equal(ancestry(sections, 9).part, '第二部 归途');
assert.equal(ancestry(sections, 3).part, '【第一部：山河】');
assert.equal(ancestry(sections, 2).volume, '');
assert.deepEqual(sections[1].paragraphs, ['部的开场说明。']);

const changed = editSection(sections, 6, { type: 'part', title: '新部<&' });
assert.equal(ancestry(changed, 9).part, '新部<&');
assert.equal(ancestry(changed, 3).part, sections[1].title);
const demoted = editSection(sections, 6, { type: 'volume', title: '新卷' });
assert.equal(ancestry(demoted, 7).part, sections[1].title);
assert.equal(ancestry(demoted, 7).volume, '新卷');
const reset = editSection(sections, 6, { type: 'intro', title: '补充简介' });
assert.equal(ancestry(reset, 7).part, '');
assert.equal(ancestry(reset, 7).volume, '');
assert.equal(ancestry(reset, 9).part, '');
const promoted = editSection(sections, 4, { type: 'part', title: '新部' });
assert.equal(ancestry(promoted, 5).part, '新部');
assert.equal(ancestry(promoted, 5).volume, '');
const merged = mergeWithPrevious(sections, 6);
assert.equal(ancestry(merged, 6).part, sections[1].title);
assert.equal(ancestry(merged, 6).volume, '第二卷 风起');
assert.ok(merged[5].paragraphs.includes('第二部 归途'));
assert.equal(ancestry(sections, 7).part, '第二部 归途');

const special = parseBookSections('第一部\n第一部电影是正文。\n第一卷 第一部的故事\n第一章\n正文');
assert.deepEqual(special.map(s => s.type), ['part', 'volume', 'chapter']);
assert.deepEqual(special[0].paragraphs, ['第一部电影是正文。']);
for (const [text, expectedTypes, expectedParents] of [
    ['第一章\n正文', ['chapter'], [null]],
    ['第一卷\n第一章\n正文', ['volume', 'chapter'], [null, 0]],
    ['第一部\n第一章\n正文', ['part', 'chapter'], [null, 0]],
    ['第一部\n第二部\n第一卷', ['part', 'part', 'volume'], [null, null, 1]],
]) {
    const parsed = parseBookSections(text);
    assert.deepEqual(parsed.map(s => s.type), expectedTypes);
    assert.deepEqual(buildHierarchy(parsed).map(e => e.parentIndex), expectedParents);
}

const coverBytes = await readFile(new URL('../public/favicon-anime.png', import.meta.url));
const { blob, partCount, volumeCount, chapterCount } = await createEpub({
    title: '三级目录测试', sections: changed, presetId: preset.id,
    cover: { data: new Uint8Array(coverBytes) },
});
assert.deepEqual([partCount, volumeCount, chapterCount], [2, 3, 4]);
const zip = await JSZip.loadAsync(await blob.arrayBuffer());
assert.deepEqual(await zip.file('OEBPS/images/cover.png').async('nodebuffer'), coverBytes);
assert.match(await zip.file('OEBPS/section-10.xhtml').async('string'), /正文丁。/);
const nav = await zip.file('OEBPS/nav.xhtml').async('string');
// Read actual nested <li> ancestry in exported navigation, using section IDs.
const stack = [];
const actualParents = [];
for (const token of nav.matchAll(/<li>|<\/li>|<a href="section-(\d+)\.xhtml"/g)) {
    if (token[0] === '<li>') stack.push(null);
    else if (token[0] === '</li>') stack.pop();
    else {
        const index = Number(token[1]) - 1;
        actualParents[index] = stack.length > 1 ? stack.at(-2) : null;
        stack[stack.length - 1] = index;
    }
}
assert.deepEqual(actualParents, parents);
assert.ok(nav.includes('新部&lt;&amp;'));
assert.match(await zip.file('OEBPS/section-2.xhtml').async('string'), /class="part-title"/);
assert.match(await zip.file('OEBPS/section-3.xhtml').async('string'), /class="volume-title"/);
const opf = await zip.file('OEBPS/content.opf').async('string');
assert.deepEqual([...opf.matchAll(/<itemref idref="section-(\d+)"/g)].map(m => Number(m[1])), sections.map((_, i) => i + 1));
assert.match(nav, /epub:type="cover" href="cover\.xhtml"/);
assert.match(nav, /epub:type="bodymatter" href="section-2\.xhtml"/);
for (const [index, { type }] of changed.entries()) {
    const xhtml = await zip.file(`OEBPS/section-${index + 1}.xhtml`).async('string');
    assert.equal(xhtml.match(/<section [^>]*epub:type="(\w+)"/)?.[1], type === 'intro' ? undefined : type);
}
for (const [types, bodyStart] of [[['chapter'], '1'], [['intro', 'chapter'], '2'], [['intro'], undefined]]) {
    const { blob } = await createEpub({ sections: types.map(type => ({ type, title: '标题', paragraphs: ['正文'] })) });
    const landmarks = await (await JSZip.loadAsync(await blob.arrayBuffer())).file('OEBPS/nav.xhtml').async('string');
    assert.equal(landmarks.match(/epub:type="bodymatter" href="section-(\d+)\.xhtml"/)?.[1], bodyStart);
    assert.doesNotMatch(landmarks, /epub:type="cover"/);
    assert.equal(landmarks.includes('epub:type="landmarks"'), bodyStart !== undefined);
}
console.log('三级解析、缺省层级、重复名称、纠错与导出嵌套关系验证通过');
