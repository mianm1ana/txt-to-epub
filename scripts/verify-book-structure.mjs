import assert from "node:assert/strict";
import JSZip from "jszip";

import { createEpub } from "../src/utils/epub.js";
import { parseBookSections } from "../src/utils/text.js";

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
assert.equal(volumeSections[2].volumeTitle, "第一卷 风起");
assert.equal(volumeSections[5].volumeTitle, "第二卷 归途");

const withoutVolumes = parseBookSections(`无卷小说简介
第一章 开始
这是第一章的正文。
第二章 继续
这是第二章的正文。`);

assert.deepEqual(
    withoutVolumes.map((section) => section.type),
    ["intro", "chapter", "chapter"],
);
assert.equal(withoutVolumes[1].volumeTitle, "");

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
assert.equal(bracketedVolume[2].volumeTitle, "【第一卷：戏中人】");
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
assert.equal(partAsVolume[2].partTitle, "【第一部：戏中人】");
assert.equal(partAsVolume[2].volumeTitle, "");
assert.deepEqual(partAsVolume[2].paragraphs, [
    "第一部电影只是正文中的普通说法",
]);
assert.equal(partAsVolume[3].title, "第二部 终局");
assert.equal(partAsVolume[4].partTitle, "第二部 终局");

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

// 缩进正文保留原文；同首字、兼容字符、组合符和免费阅读后缀仍按完整章名判断。
const indented = parseBookSections(`第一章 Café
　　他看了看。
　　“第一章 Café”
　　第一个故事。
　　第一章　Ｃａｆｅ\u0301免费阅读.
　　免费阅读
Chapter 2
　　ＣＨＡＰＴＥＲ　２免费阅读
　　第二段。`);
assert.deepEqual(indented.map(section => section.paragraphs), [
    ["他看了看。", "“第一章 Café”", "第一个故事。", "免费阅读"],
    ["第二段。"],
]);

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

// 广告有整行、前缀和任意位置三种匹配方式；拼接跨过广告，但不跨过装饰标题。
const splitAroundHeading = parseBookSections(`第一章 开始
前半（本章未完）
站点提醒您：看完记得收藏本书
。.
后半
已加入书签的书
下载免费读物
最后一句（本章未完）
［cHaPtEr 2］
正文`);
assert.deepEqual(splitAroundHeading.map(({ title, paragraphs }) => [title, paragraphs]), [
    ["第一章 开始", ["前半后半", "已加入书签的书", "下载免费读物", "最后一句"]],
    ["［cHaPtEr 2］", ["正文"]],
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
    partTitle: "",
    volumeTitle: "",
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

console.log("简介、卷、章解析与 EPUB 结构验证通过");
