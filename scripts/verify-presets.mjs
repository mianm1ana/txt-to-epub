import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { PRESETS, DEFAULT_PRESET_ID, getPreset, parseTxtFile, createPreviewDocument } from '../src/presets/index.js';
import { createEpub, createEpubExporter } from '../src/utils/epub.js';
import { mock } from 'node:test';
import { editSection, mergeWithPrevious } from '../src/utils/section-edit.js';
import { parseBookSections } from '../src/utils/text.js';

assert.equal(new Set(PRESETS.map(p => p.id)).size, PRESETS.length);
assert.equal(getPreset().id, DEFAULT_PRESET_ID);
assert.throws(() => getPreset('missing'), /找不到生成预设/);
for (const preset of PRESETS) {
    const sections = preset.parse(preset.sampleText);
    assert.deepEqual(sections.map(s => s.type), ['intro', 'part', 'volume', 'chapter']);
    assert.deepEqual(sections, parseBookSections(preset.sampleText));
    assert.equal(sections[3].paragraphs.length, 3);
    const book = { title: '预设测试', sections, presetId: preset.id };
    const { blob } = await createEpub(book);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    assert.equal(await zip.file('OEBPS/style.css').async('string'), preset.css);
    for (const [i, section] of sections.entries()) {
        assert.equal(await zip.file(`OEBPS/section-${i + 1}.xhtml`).async('string'), preset.renderSection(section, i));
        const preview = createPreviewDocument(section, preset.id);
        assert.ok(preview.includes(`<style>${preset.css}</style>`));
        assert.equal(preview.replace(`<style>${preset.css}</style>`, '<link rel="stylesheet" type="text/css" href="style.css"/>'), preset.renderSection(section, 0));
    }
    assert.match(createPreviewDocument(sections[1], preset.id), /class="part-title"/);
    assert.match(createPreviewDocument(sections[2], preset.id), /class="volume-title"/);
    assert.match(createPreviewDocument(sections[3], preset.id), /<span>第一章<\/span>/);
    const unsafe = { type: 'chapter', title: '<script>标题</script>', paragraphs: ['<img onerror="alert(1)"> & 正文'] };
    const preview = createPreviewDocument(unsafe, preset.id);
    assert.doesNotMatch(preview, /<script>|<img onerror/);
    assert.match(preview, /&lt;img onerror=/);
}
const sections = getPreset().parse('第一章 开始\n测试正文');
const implicit = await createEpub({ title: '默认', sections });
const explicit = await createEpub({ title: '默认', sections, presetId: DEFAULT_PRESET_ID });
const a = await JSZip.loadAsync(await implicit.blob.arrayBuffer());
const b = await JSZip.loadAsync(await explicit.blob.arrayBuffer());
for (const path of ['OEBPS/style.css', 'OEBPS/section-1.xhtml', 'OEBPS/nav.xhtml']) {
    assert.equal(await a.file(path).async('string'), await b.file(path).async('string'));
}
await assert.rejects(createEpub({ title: '测试', sections, presetId: 'missing' }), /找不到生成预设/);

for (const [title, number, name] of [['【第一卷：风起】', '第一卷', '风起'], ['第二部 归途', '第二部', '归途'], ['第三卷', '第三卷', '']]) {
    const type = title.includes('部') ? 'part' : 'volume';
    const html = getPreset().renderSection({ type, title, paragraphs: [] }, 0);
    assert.ok(html.includes(`<span class="${type}-number">${number}</span>`));
    if (name) assert.ok(html.includes(`<span class="${type}-name">${name}</span>`));
    else assert.ok(!html.includes(`class="${type}-name"`));
}
// 每次与冷导出逐条比较，只有标识符和修改时间允许不同。
const exportBook = createEpubExporter();
const cover = { data: new Uint8Array([255, 216, 255, 224, 0, 2, 255, 217]) };
const chapters = getPreset().parse('第一章 开始\n甲\n第二章 继续\n乙\n第三章 转折\n丙\n第四章 结尾\n丁');
const book = { title: '旧书名', sections: chapters, cover, presetId: DEFAULT_PRESET_ID };
const renamed = { ...book, title: '新<&书名', author: '甲&乙' };
const edited = editSection(chapters, 1, { type: 'chapter', title: '第二章 修订<&' });
const bookIntro = { ...chapters[0], type: 'intro', title: '简介' };
const tail = mergeWithPrevious(chapters, 3);
const shifted = [bookIntro, ...tail];
const twice = mergeWithPrevious(tail, 2);
const restored = [...chapters.slice(0, 2), ...chapters.slice(2).map(section => ({ ...section }))];
const render = mock.method(getPreset(), 'renderSection');
let lastId;
for (const input of [
    book, renamed, { ...renamed, author: '丙' },
    { ...book, sections: edited }, book, // 修改、撤销
    { ...book, sections: editSection(chapters, 1, { type: 'volume', title: '第一卷' }) }, book,
    { ...book, sections: mergeWithPrevious(chapters, 1) }, book,
    // 撤销后未导出就合并另一章：简介可复用，第三章引用相同但位置不同。
    { ...book, sections: mergeWithPrevious([bookIntro, ...chapters], 2) },
    { ...book, sections: shifted }, book,
    { ...book, sections: tail }, { ...renamed, sections: restored }, // 撤销时重建被合并的两章
    { ...book, sections: twice }, book, // 两次合并后才导出，一次删掉或补回两项
    { ...book, presetId: PRESETS[1].id }, book,
    { ...book, cover: { data: new Uint8Array([...cover.data, 1]) } },
    { ...book, cover: null }, { ...renamed, cover: null },
    { ...book, sections: getPreset().parse('第一章 新书\n不同正文\n第二章 续\n三\n第三章 转\n四\n第四章 终\n五') },
]) {
    render.mock.resetCalls();
    const result = await exportBook(input);
    if (input.sections === edited) {
        assert.deepEqual(render.mock.calls.map(call => call.arguments[1]), [1]);
    }
    if (input.sections === shifted) {
        assert.deepEqual(render.mock.calls.map(call => call.arguments[1]), [1, 2, 3]);
    }
    if (input.sections === restored) {
        assert.deepEqual(render.mock.calls.map(call => call.arguments[1]), [2, 3]);
    }
    if (input.sections === twice) {
        assert.deepEqual(render.mock.calls.map(call => call.arguments[1]), [1]);
    }
    await compareWithCold(input, result);
}
render.mock.restore();

function readZipLocalNames(bytes) {
    const view = new DataView(bytes);
    const names = [];
    const decoder = new TextDecoder();
    for (let offset = 0; offset + 30 <= bytes.byteLength && view.getUint32(offset, true) === 0x04034b50; ) {
        const flags = view.getUint16(offset + 6, true);
        assert.equal(flags & 0x08, 0, 'unexpected ZIP data descriptor');
        const compressedSize = view.getUint32(offset + 18, true);
        const nameLength = view.getUint16(offset + 26, true);
        const extraLength = view.getUint16(offset + 28, true);
        names.push(decoder.decode(bytes.slice(offset + 30, offset + 30 + nameLength)));
        offset += 30 + nameLength + extraLength + compressedSize;
    }
    return names;
}

async function compareWithCold(input, result) {
    const bytes = await result.blob.arrayBuffer();
    assert.equal(new DataView(bytes).getUint16(8, true), 0);
    assert.equal(new TextDecoder().decode(bytes.slice(30, 38)), 'mimetype');
    const actual = await JSZip.loadAsync(bytes, { checkCRC32: true });
    const expectedBytes = await (await createEpub(input)).blob.arrayBuffer();
    const expected = await JSZip.loadAsync(expectedBytes);
    assert.deepEqual(readZipLocalNames(bytes), readZipLocalNames(expectedBytes));
    assert.deepEqual(Object.keys(actual.files), Object.keys(expected.files));
    for (const path of Object.keys(expected.files)) {
        if (expected.files[path].dir) continue;
        if (path === 'OEBPS/content.opf') {
            const opf = await actual.file(path).async('string');
            const id = opf.match(/<dc:identifier[^>]*>([^<]+)/)[1];
            assert.notEqual(id, lastId);
            lastId = id;
            const stable = xml => xml.replace(/(<dc:identifier[^>]*>|<meta property="dcterms:modified">)[^<]+/g, '$1');
            assert.equal(stable(opf), stable(await expected.file(path).async('string')));
        } else {
            assert.deepEqual(await actual.file(path).async('uint8array'), await expected.file(path).async('uint8array'), path);
        }
    }
}

// 切排版后必须重读，只有完全相同的原稿才加载旧包。模拟同一文件句柄返回等长的新内容。
let text = getPreset().sampleText;
const file = { arrayBuffer: async () => new TextEncoder().encode(text).buffer };
const regenerate = createEpubExporter();
let lastBlob;
async function checkSwitch(input, expectReuse) {
    const read = lastBlob && mock.method(lastBlob, 'arrayBuffer');
    const result = await regenerate(input);
    if (read) {
        assert.equal(read.mock.callCount(), Number(expectReuse));
        read.mock.restore();
    }
    await compareWithCold(input, result);
    lastBlob = result.blob;
}
async function original(preset, source = file, encoding = 'auto') {
    const sections = await parseTxtFile(source, encoding, preset);
    return { ...book, title: preset.name, author: preset.id, presetId: preset.id, sections };
}
for (const preset of PRESETS) await checkSwitch(await original(preset), true);
const [first, second] = PRESETS;
const pristine = await original(first);
await checkSwitch(pristine, true);
await checkSwitch({ ...pristine, sections: editSection(pristine.sections, 3, { type: 'chapter', title: '修订' }) }, true);
await checkSwitch(await original(second), false); // 不沿用纠错
await checkSwitch(pristine, true);
await checkSwitch({ ...pristine, sections: mergeWithPrevious(pristine.sections, 3) }, true);
await checkSwitch(pristine, true); // 撤销合并
await checkSwitch(await original(second), true);
text = text.replace('第一章', '第九章');
await checkSwitch(await original(first), false);
await checkSwitch(await original(second, file, 'utf-8'), false);
await checkSwitch(await original(first, { ...file }, 'utf-8'), false);
await checkSwitch(await original(second), false);
await checkSwitch({ ...await original(first), cover: null }, true);
await checkSwitch({ ...await original(second), cover: null }, true);
// 同时切换预设与变更封面：同扩展名替换和移除走复用，新增或跨格式走冷导出。
const jpgCoverA = { data: new Uint8Array([255, 216, 255, 224, 0, 2, 1, 255, 217]) };
const jpgCoverB = { data: new Uint8Array([255, 216, 255, 224, 0, 2, 2, 255, 217]) };
const pngCoverA = { data: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]) };
const pngCoverB = { data: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 2]) };
await checkSwitch({ ...await original(first), cover: jpgCoverA }, false); // 无图 → JPG
await checkSwitch({ ...await original(second), cover: jpgCoverB }, true); // 切预设 + 同格式 JPG 替换
await checkSwitch({ ...await original(first), cover: pngCoverA }, false); // 切预设 + JPG → PNG 跨格式
await checkSwitch({ ...await original(second), cover: pngCoverB }, true); // 切预设 + 同格式 PNG 替换
await checkSwitch({ ...await original(first), cover: null }, true); // 切预设 + 移除 PNG
await checkSwitch({ ...await original(second), cover: pngCoverA }, false); // 切预设 + 无图 → PNG
await checkSwitch({ ...await original(first), cover: jpgCoverA }, false); // 切预设 + PNG → JPG 跨格式
await checkSwitch({ ...await original(second), cover: null }, true); // 切预设 + 移除 JPG
const digestFailure = mock.method(crypto.subtle, 'digest', async () => { throw new Error('摘要不可用'); });
try {
    await checkSwitch({ ...await original(first), cover: null }, false);
} finally {
    digestFailure.mock.restore();
}
await checkSwitch({ ...await original(second), cover: null }, false);
const customPreset = { ...first, id: 'custom' };
PRESETS.push(customPreset);
try {
    await checkSwitch({ ...await original(customPreset), cover: null }, false);
    customPreset.renderSection = (section, index) => first.renderSection(section, index).replace('</body>', '<p>自定义</p></body>');
    await checkSwitch({ ...await original(customPreset), cover: null }, false);
    await checkSwitch({ ...await original(first), cover: null }, false);
} finally {
    PRESETS.pop();
}
// 封面替换/移除与改名、局部编辑、合并、撤销组合，以及大图配短书阈值。
const coverExporter = createEpubExporter();
let prevCoverBlob;
async function checkCoverStep(input, expectReuse, expectedRenderedIndices) {
    const read = prevCoverBlob && mock.method(prevCoverBlob, 'arrayBuffer');
    const stepRender = mock.method(getPreset(input.presetId), 'renderSection');
    try {
        const result = await coverExporter(input);
        if (read) assert.equal(read.mock.callCount(), Number(expectReuse));
        if (expectedRenderedIndices) {
            assert.deepEqual(stepRender.mock.calls.map(call => call.arguments[1]), expectedRenderedIndices);
        }
        await compareWithCold(input, result);
        prevCoverBlob = result.blob;
    } finally {
        read?.mock.restore();
        stepRender.mock.restore();
    }
}
await checkCoverStep({ ...book, cover: jpgCoverA }, false, [0, 1, 2, 3]);
await checkCoverStep({ ...renamed, cover: jpgCoverB }, true, []);
await checkCoverStep({ ...book, sections: edited, cover: jpgCoverA }, true, [1]);
await checkCoverStep({ ...book, sections: tail, cover: null }, true, [1, 2]);
await checkCoverStep({ ...book, sections: restored, cover: null }, true, [2, 3]);
await checkCoverStep({ ...book, cover: pngCoverA }, false, [0, 1, 2, 3]);
await checkCoverStep({ ...book, sections: tail, cover: pngCoverB }, true, [2]);
await checkCoverStep({ ...book, sections: restored, cover: pngCoverA }, true, [2, 3]);
await checkCoverStep({ ...book, cover: jpgCoverA }, false, [0, 1, 2, 3]);
await checkCoverStep({ ...book, cover: null }, true, []);
await assert.rejects(coverExporter({ ...book, cover: { data: new Uint8Array([1, 2, 3]) } }), /JPG 或 PNG/);
await checkCoverStep({ ...renamed, cover: null }, true, []); // 失败不破坏上次缓存

// 极大旧封面配短书时不读取旧包；章节足够多时允许复用。
const largeJpg = new Uint8Array(2 * 1024 * 1024);
largeJpg.set([255, 216, 255, 224]);
largeJpg[largeJpg.length - 2] = 255;
largeJpg[largeJpg.length - 1] = 217;
const largeCover = { data: largeJpg };
const many = getPreset().parse(Array.from({ length: 20 }, (_, i) => `第${i + 1}章 标题\n正文`).join('\n'));
const largeCoverExporter = createEpubExporter();
for (const next of [{ ...book, cover: jpgCoverA }, { ...book, cover: null }]) {
    const prev = await largeCoverExporter({ ...book, cover: largeCover });
    const read = mock.method(prev.blob, 'arrayBuffer');
    const res = await largeCoverExporter(next);
    assert.equal(read.mock.callCount(), 0);
    read.mock.restore();
    await compareWithCold(next, res);
}
for (const next of [{ ...book, sections: many, cover: jpgCoverA }, { ...book, sections: many, cover: null }]) {
    const prev = await largeCoverExporter({ ...book, sections: many, cover: largeCover });
    const read = mock.method(prev.blob, 'arrayBuffer');
    const res = await largeCoverExporter(next);
    assert.equal(read.mock.callCount(), 1);
    read.mock.restore();
    await compareWithCold(next, res);
}
const largeSwitchExporter = createEpubExporter();
const smallOrig = await original(first);
const smallOrigRes = await largeSwitchExporter({ ...smallOrig, cover: largeCover });
const readSmallOrig = mock.method(smallOrigRes.blob, 'arrayBuffer');
const smallOrigSwitched = await largeSwitchExporter({ ...await original(second), cover: null });
assert.equal(readSmallOrig.mock.callCount(), 0);
readSmallOrig.mock.restore();
await compareWithCold({ ...await original(second), cover: null }, smallOrigSwitched);

// 开头合并、仅一章留在原位和整本替换都不值得读取旧包。
for (const changed of [mergeWithPrevious(many, 1), mergeWithPrevious(many, 2), many.map(s => ({ ...s }))]) {
    const original = await exportBook({ ...book, sections: many });
    const read = mock.method(original.blob, 'arrayBuffer');
    await exportBook({ ...book, sections: changed });
    assert.equal(read.mock.callCount(), 0);
    read.mock.restore();
}
const unreadable = await exportBook(book);
let attemptedReuse = false;
unreadable.blob.arrayBuffer = async () => {
    attemptedReuse = true;
    throw new Error('读取失败');
};
const fallback = await exportBook(renamed);
assert.ok(attemptedReuse);
assert.ok((await JSZip.loadAsync(await fallback.blob.arrayBuffer())).file('OEBPS/section-1.xhtml'));
console.log('预设注册、解析、默认兼容、排版预览与重复导出一致性验证通过');
