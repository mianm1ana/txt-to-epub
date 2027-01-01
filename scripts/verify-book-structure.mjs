import assert from "node:assert/strict";
import JSZip from "jszip";

import { createEpub } from "../src/utils/epub.js";
import { buildHierarchy } from "../src/utils/hierarchy.js";
import { decodeTxt, parseBookSections } from "../src/utils/text.js";

// 编码识别：正常文件结果不变，个别坏字节不拖累整本书。
const encodingSample = "第一章 雪夜\n　　他推开门，外面下着雪。\n";
const utf8 = [...new TextEncoder().encode(encodingSample)];
const utf16 = (littleEndian) => {
    const view = new DataView(new ArrayBuffer(encodingSample.length * 2 + 2));
    [0xFEFF, ...Array.from(encodingSample, (char) => char.charCodeAt(0))]
        .forEach((code, index) => view.setUint16(index * 2, code, littleEndian));
    return view.buffer;
};
const decode = (bytes, encoding) => decodeTxt(new Uint8Array(bytes).buffer, encoding);
assert.equal(decode(utf8), encodingSample);
assert.equal(decode([0xEF, 0xBB, 0xBF, ...utf8]), encodingSample);
assert.equal(decode([...utf8, 0xFF]), `${encodingSample}\uFFFD`);
assert.equal(decodeTxt(utf16(true)), encodingSample);
assert.equal(decodeTxt(utf16(false)), encodingSample);
assert.equal(decode([]), "");
// “第一章 雪夜”的 GBK 字节，短文件与跨统计分块的长文件都要识别。
const gbk = [0xB5, 0xDA, 0xD2, 0xBB, 0xD5, 0xC2, 0x20, 0xD1, 0xA9, 0xD2, 0xB9, 0x0A];
assert.equal(decode(gbk), "第一章 雪夜\n");
assert.equal(decode(Array(10000).fill(gbk).flat()), "第一章 雪夜\n".repeat(10000));
const longUtf8 = Array(3000).fill(utf8).flat();
assert.equal(decode([...longUtf8, 0xFF]), `${encodingSample.repeat(3000)}\uFFFD`);
assert.equal(decode([0xB2, 0xC4, 0xA4, 0x40, 0xB3, 0xB9], "big5"), "第一章");

function ancestry(sections, index) {
    const entries = buildHierarchy(sections);
    let part = "";
    let volume = "";
    for (let cur = entries[index].parentIndex; cur !== null; cur = entries[cur].parentIndex) {
        const s = entries[cur].section;
        if (s.type === "volume") volume = s.title;
        if (s.type === "part") part = s.title;
    }
    return { part, volume };
}

const withVolumes = `这是简介第一段
这是简介第二段

第一卷 风起
本卷说明

第一章 初见
这是第一章的正文。

第二章 离开
这是第二章的正文。

第二卷 归途
第三章 重逢
这是第三章的正文。`;

const volumeSections = parseBookSections(withVolumes);

assert.deepEqual(
    volumeSections.map((section) => section.type),
    ["intro", "volume", "chapter", "chapter", "volume", "chapter"],
);
assert.deepEqual(volumeSections[0].paragraphs, ["这是简介第一段", "这是简介第二段"]);
assert.deepEqual(volumeSections[1].paragraphs, ["本卷说明"]);
assert.equal(ancestry(volumeSections, 2).volume, "第一卷 风起");
assert.equal(ancestry(volumeSections, 5).volume, "第二卷 归途");

const withoutVolumes = parseBookSections(`无卷小说简介
第一章 开始
这是第一章的正文。
第二章 继续
这是第二章的正文。`);

assert.deepEqual(
    withoutVolumes.map((section) => section.type),
    ["intro", "chapter", "chapter"],
);
assert.equal(ancestry(withoutVolumes, 1).volume, "");

const bracketedVolume = parseBookSections(`书名：我不是戏神
作者：三九音域
状态：完结
评分：9.9

简介：
赤色流星划过天际后，人类文明陷入停滞。

========================================

【第一卷：戏中人】

第1章 戏鬼回家
“我……是谁？”`);

assert.deepEqual(
    bracketedVolume.map((section) => section.type),
    ["intro", "volume", "chapter"],
);
assert.equal(bracketedVolume[1].title, "【第一卷：戏中人】");
assert.equal(ancestry(bracketedVolume, 2).volume, "【第一卷：戏中人】");
assert.equal(bracketedVolume[2].title, "第1章 戏鬼回家");

const partAsVolume = parseBookSections(`故事简介

【第一部：戏中人】

第一章 开场
第一部电影只是正文中的普通说法

第二部 终局
第二章 落幕
正文内容`);

assert.deepEqual(
    partAsVolume.map((section) => section.type),
    ["intro", "part", "chapter", "part", "chapter"],
);
assert.equal(partAsVolume[1].title, "【第一部：戏中人】");
assert.equal(ancestry(partAsVolume, 2).part, "【第一部：戏中人】");
assert.equal(ancestry(partAsVolume, 2).volume, "");
assert.deepEqual(partAsVolume[2].paragraphs, [
    "第一部电影只是正文中的普通说法",
]);
assert.equal(partAsVolume[3].title, "第二部 终局");
assert.equal(ancestry(partAsVolume, 4).part, "第二部 终局");

const volumeMentionsInBody = parseBookSections(`第一章 开始
这是正常正文
第五卷这个字眼只是正文内容
第5章这个字眼也只是正文内容
第二章 继续
这是第二章正文`);

assert.deepEqual(
    volumeMentionsInBody.map((section) => section.type),
    ["chapter", "chapter"],
);
assert.deepEqual(volumeMentionsInBody[0].paragraphs, [
    "这是正常正文",
    "第五卷这个字眼只是正文内容",
    "第5章这个字眼也只是正文内容",
]);

const extraChapters = parseBookSections(`第一章 正文
普通章节内容
番外一
第一篇番外内容
番外：后来
第二篇番外内容
完本感言
感谢所有读者`);

assert.deepEqual(
    extraChapters.map((section) => section.title),
    ["第一章 正文", "番外一", "番外：后来", "完本感言"],
);
assert.ok(extraChapters.every((section) => section.type === "chapter"));

const repeatedChapterHeading = parseBookSections(`第642章 四强，七情的女儿
　　第642章 四强，七情的女儿
这是第642章的正文。

第643章 继续
这是第643章的正文。`);

assert.deepEqual(
    repeatedChapterHeading.map((section) => section.title),
    ["第642章 四强，七情的女儿", "第643章 继续"],
);
assert.deepEqual(
    repeatedChapterHeading[0].paragraphs,
    ["这是第642章的正文。"],
);

// 已经出现正文后再次遇到同名标题，仍应保留为独立章节。
const separatedSameTitle = parseBookSections(`第一章 重逢
第一段正文
第一章 重逢
第二段正文`);

assert.equal(separatedSameTitle.length, 2);
assert.deepEqual(separatedSameTitle[0].paragraphs, ["第一段正文"]);
assert.deepEqual(separatedSameTitle[1].paragraphs, ["第二段正文"]);

const { blob: extraChapterBlob } = await createEpub({
    title: "番外测试",
    author: "测试作者",
    sections: extraChapters,
});
const extraChapterZip = await JSZip.loadAsync(await extraChapterBlob.arrayBuffer());
const extraChapterXhtml = await extraChapterZip
    .file("OEBPS/section-2.xhtml")
    .async("string");
const closingNoteXhtml = await extraChapterZip
    .file("OEBPS/section-4.xhtml")
    .async("string");

assert.match(
    extraChapterXhtml,
    /<h2 class="head"><span>番外一<\/span><\/h2>/,
);
assert.match(
    closingNoteXhtml,
    /<h2 class="head"><span>完本感言<\/span><\/h2>/,
);

// 序幕 / 终幕 / 终章 / 完结感言，以及顶格独立成行、以句号结尾的标题。
const specialHeadings = parseBookSections(`------------

序幕 债务人

    序幕正文。

------------

第七十章 欲望的局限，原罪的诅咒。

    正文里的句子。
第七十一章 这一句只是正文。
    还是正文。

终幕 来跳舞吧

    终幕正文。

终章 我们

    终章正文。

完结感言

    感谢。`);

assert.deepEqual(
    specialHeadings.map((section) => section.title),
    ["序幕 债务人", "第七十章 欲望的局限，原罪的诅咒", "终幕 来跳舞吧", "终章 我们", "完结感言"],
);
assert.deepEqual(specialHeadings[1].paragraphs, [
    "正文里的句子。",
    "第七十一章 这一句只是正文。",
    "还是正文。",
]);
// 分隔线不残留在正文里。
assert.deepEqual(specialHeadings[0].paragraphs, ["序幕正文。"]);

// 抓取站残留：广告行、章内重复标题、“(本章未完！)”截断。
const scraped = parseBookSections(`第七十一章 不死者俱乐部

    “不死者……俱乐部。”

    第七十一章 不死者俱乐部

    已加入书签

    下载免费读

    点击下载本站APP,海量，免费畅读！

    忽然，耐萨尼尔(本章未完！)

    第七十一章 不死者俱乐部

    陈述着，“这是代号。”

    为您提供大神Andlao的《无尽债务》最快更新，为了您下次还能查看到本书的最快更新

    第七十一章 不死者俱乐部免费阅读.

第七十二章 夜族
正文`);

assert.deepEqual(
    scraped.map((section) => section.title),
    ["第七十一章 不死者俱乐部", "第七十二章 夜族"],
);
assert.deepEqual(scraped[0].paragraphs, [
    "“不死者……俱乐部。”",
    "忽然，耐萨尼尔陈述着，“这是代号。”",
]);

// 混合换行、空白邻行、换章后重复标题及没有末尾换行的最后一段。
const mixed = parseBookSections("\r\n第一章 开始。\r　\n  第一章 开始\r甲\r\n第二章 继续\n  第二章 继续免费阅读.\r乙");
assert.deepEqual(mixed.map(({ title, paragraphs }) => [title, paragraphs]), [
    ["第一章 开始", ["甲"]],
    ["第二章 继续", ["乙"]],
]);

const withoutHeadings = parseBookSections("只有正文第一段\n只有正文第二段");
assert.deepEqual(withoutHeadings, [{
    type: "chapter",
    title: "正文",
    paragraphs: ["只有正文第一段", "只有正文第二段"],
}]);

const { blob, chapterCount, volumeCount } = await createEpub({
    title: "结构测试",
    author: "测试作者",
    sections: volumeSections,
});

assert.equal(chapterCount, 3);
assert.equal(volumeCount, 2);

const zip = await JSZip.loadAsync(await blob.arrayBuffer());
const introXhtml = await zip.file("OEBPS/section-1.xhtml").async("string");
const volumeXhtml = await zip.file("OEBPS/section-2.xhtml").async("string");
const chapterXhtml = await zip.file("OEBPS/section-3.xhtml").async("string");
const navigation = await zip.file("OEBPS/nav.xhtml").async("string");
const stylesheet = await zip.file("OEBPS/style.css").async("string");

assert.match(introXhtml, /<h2 class="intro-title"><span>简介<\/span><\/h2>/);
assert.match(volumeXhtml, /<h1 class="volume-title"><span class="volume-number">第一卷<\/span><br\/><span class="volume-name">风起<\/span><\/h1>/);
assert.match(
    chapterXhtml,
    /<h2 class="head"><span>第一章<\/span><br\/>初见<\/h2>/,
);
assert.match(
    navigation,
    /第一卷 风起<\/a><ol>(?:(?!<\/ol>)[\s\S])*第一章 初见(?:(?!<\/ol>)[\s\S])*第二章 离开(?:(?!<\/ol>)[\s\S])*<\/ol>/,
);
assert.match(stylesheet, /body\s*{[^}]*text-align:\s*justify;/);
assert.match(stylesheet, /p\s*{[^}]*text-indent:\s*2em;/);
assert.match(stylesheet, /h1\.volume-title::after\s*{[^}]*border-left:/);
assert.match(stylesheet, /h2\.head span\s*{[^}]*background-color:\s*#8b3a3a;/);

// Regression: pendingSplitLine at EOF, before first heading, and across separator lines
const splitEdgeSections = parseBookSections(
    "简介前半（本章未完！）\n简介后半\n第一章：风起\n正文前\f后\n句子前半（本章未完！）\n------------\n句子后半\n尾段（本章未完！）",
);
assert.deepEqual(splitEdgeSections.map((s) => s.type), ["intro", "chapter"]);
assert.deepEqual(splitEdgeSections[0].paragraphs, ["简介前半简介后半"]);
assert.deepEqual(splitEdgeSections[1].paragraphs, ["正文前\f后", "句子前半句子后半", "尾段"]);

// Regression: XML 1.0 control char stripping & chapter colon/bracket heading rendering
const edgeEpub = await createEpub({
    title: "边界\f测试",
    author: "作者",
    sections: [
        ...splitEdgeSections,
        { type: "chapter", title: "【第二章：归途】", paragraphs: ["正\u0000文"] },
    ],
});
const edgeZip = await JSZip.loadAsync(await edgeEpub.blob.arrayBuffer());
const edgeChapter1 = await edgeZip.file("OEBPS/section-2.xhtml").async("string");
const edgeChapter2 = await edgeZip.file("OEBPS/section-3.xhtml").async("string");
const edgeOpf = await edgeZip.file("OEBPS/content.opf").async("string");
assert.ok(!edgeChapter1.includes("\f"));
assert.ok(edgeChapter1.includes("<p>正文前后</p>"));
assert.match(edgeChapter1, /<h2 class="head"><span>第一章<\/span><br\/>风起<\/h2>/);
assert.match(edgeChapter2, /<h2 class="head"><span>第二章<\/span><br\/>归途<\/h2>/);
assert.ok(!edgeChapter2.includes("\u0000"));
assert.ok(!edgeOpf.includes("\f"));

// 第一层低误伤标题变体：网文前缀、章号空格、常见分隔符、对称装饰符、英文轻小说卷/章，以及误切防护。
const variantSections = parseBookSections(`Part 1: Awakening
=== Vol.1 风起 ===
Prologue: Rain
开篇内容。
***
正文 第一章、初见
第一段正文。
1. 任务列表不应被误切
一、条件列表也不应被误切
「第一章写得不错」
VIP卷 第 2 章 - 归途
第二段正文。
=== 第3章.落幕 ===
Interlude 1
插曲正文。
Epilogue
尾声正文。`);

assert.deepEqual(
    variantSections.map((section) => [section.type, section.title]),
    [
        ["part", "Part 1: Awakening"],
        ["volume", "=== Vol.1 风起 ==="],
        ["chapter", "Prologue: Rain"],
        ["chapter", "正文 第一章、初见"],
        ["chapter", "VIP卷 第 2 章 - 归途"],
        ["chapter", "=== 第3章.落幕 ==="],
        ["chapter", "Interlude 1"],
        ["chapter", "Epilogue"],
    ],
);
assert.equal(ancestry(variantSections, 1).part, "Part 1: Awakening");
assert.equal(ancestry(variantSections, 2).volume, "=== Vol.1 风起 ===");
assert.deepEqual(variantSections[2].paragraphs, ["开篇内容。", "***"]);
assert.deepEqual(variantSections[3].paragraphs, [
    "第一段正文。",
    "1. 任务列表不应被误切",
    "一、条件列表也不应被误切",
    "「第一章写得不错」",
]);

const variantEpub = await createEpub({
    title: "变体标题测试",
    author: "测试作者",
    sections: variantSections,
});
const variantZip = await JSZip.loadAsync(await variantEpub.blob.arrayBuffer());
assert.match(
    await variantZip.file("OEBPS/section-1.xhtml").async("string"),
    /<h1 class="part-title"><span class="part-number">Part 1<\/span><br\/><span class="part-name">Awakening<\/span><\/h1>/,
);
assert.match(
    await variantZip.file("OEBPS/section-2.xhtml").async("string"),
    /<h1 class="volume-title"><span class="volume-number">Vol\.1<\/span><br\/><span class="volume-name">风起<\/span><\/h1>/,
);
assert.match(
    await variantZip.file("OEBPS/section-4.xhtml").async("string"),
    /<h2 class="head"><span>第一章<\/span><br\/>初见<\/h2>/,
);
assert.match(
    await variantZip.file("OEBPS/section-5.xhtml").async("string"),
    /<h2 class="head"><span>第 2 章<\/span><br\/>归途<\/h2>/,
);
assert.match(
    await variantZip.file("OEBPS/section-6.xhtml").async("string"),
    /<h2 class="head"><span>第3章<\/span><br\/>落幕<\/h2>/,
);
assert.match(
    await variantZip.file("OEBPS/section-8.xhtml").async("string"),
    /<h2 class="head"><span>Epilogue<\/span><\/h2>/,
);

// 回归测试：括号误切防护、分隔线/广告行后独立句号标题、镜像句号标题、全角数字、装饰框句号与空书名兜底。
const guarded = parseBookSections(`第一章 开始
他买了一本新书。
《第一部电影上映了。》
《尾声之歌》
【第一章写得太好了。】
【第二章》
继续正文。`);
assert.equal(guarded.length, 1);
assert.deepEqual(guarded[0].paragraphs, [
    "他买了一本新书。",
    "《第一部电影上映了。》",
    "《尾声之歌》",
    "【第一章写得太好了。】",
    "【第二章》",
    "继续正文。",
]);

const compactBracketed = parseBookSections(`【第一卷戏中人】
【第一章风起】
正文甲
[第二章云涌]
正文乙
【番外旧事】
正文丙`);
assert.deepEqual(
    compactBracketed.map((s) => [s.type, s.title]),
    [
        ["volume", "【第一卷戏中人】"],
        ["chapter", "【第一章风起】"],
        ["chapter", "[第二章云涌]"],
        ["chapter", "【番外旧事】"],
    ],
);

const afterDiscard = parseBookSections(`正文

------------
第七十章 欲望的局限，原罪的诅咒。

    正文一。
    第七十章 欲望的局限，原罪的诅咒。

    已加入书签
第七十一章 另一段诅咒。

    正文二。

=== 第七十二章 装饰框句号。 ===

    正文三。

第１卷 全角卷
第１章 全角章
    正文四。`);
assert.deepEqual(
    afterDiscard.map((s) => [s.type, s.title]),
    [
        ["intro", "简介"],
        ["chapter", "第七十章 欲望的局限，原罪的诅咒"],
        ["chapter", "第七十一章 另一段诅咒"],
        ["chapter", "=== 第七十二章 装饰框句号 ==="],
        ["volume", "第１卷 全角卷"],
        ["chapter", "第１章 全角章"],
    ],
);
assert.deepEqual(afterDiscard[1].paragraphs, ["正文一。"]);

const emptyTitleEpub = await createEpub({ title: null, author: "   ", sections: guarded });
const emptyTitleZip = await JSZip.loadAsync(await emptyTitleEpub.blob.arrayBuffer());
const emptyTitleOpf = await emptyTitleZip.file("OEBPS/content.opf").async("string");
assert.match(emptyTitleOpf, /<dc:title>未命名书籍<\/dc:title>/);
assert.match(emptyTitleOpf, /<dc:creator>未知作者<\/dc:creator>/);

console.log("简介、卷、章解析与 EPUB 结构验证通过");
