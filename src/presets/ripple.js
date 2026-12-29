import { createNovelPreset } from "./shared.js";

export const ripplePreset = createNovelPreset({
    id: "ripple-novel",
    name: "微澜",
    description: "水墨青绿与舒展留白，像一阵风掠过静水，让故事从一圈微澜里慢慢醒来。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距舒展为 1.95。",
    sampleText: `这是一个关于河流与远行的故事。有人从一座城出发，也有人在水声里等他归来；命运最初只是轻轻碰了碰水面，后来才漫成各自的一生。

第一部 春水北去
城外的河在初春解冻，去年泊在渡口的船，一夜之间都要向远方去了。

第一卷 夜航
临别前，母亲替他缝好了行囊，什么都没有多说，只在最底下放了一盏小小的青瓷灯。

第一章 离岸
第一章 离岸
暮色落进河湾时，他站在船尾，看见整座小城被雨后的水汽轻轻托着。岸边卖茶的姑娘正收起最后一面幌子，渡口的老船夫把缆绳一圈圈解开，像是在替谁松开一段不肯散去的往事。
他想起自己年少时曾无数次坐在这里，看大船从眼前经过，以为河的那一边有一个更盛大、更明亮的世界。如今真的要走了，他却忽然觉得，原来人离开故乡时带走的并不是行囊，而是那些再也无人替你记得的细小事情——河岸的柳色，巷口的灯，还有母亲没有说完的那句话。
船缓缓离岸，桨叶划破暮色，水面起了一圈微澜。他没有回头；但那一圈微澜在身后扩散，仿佛整条河都记得，一个少年曾在这样的夜晚，向自己的命运出发。`,
    css: `/* 微澜：为长篇中文小说保留安静、通透的呼吸感。 */

/* 不设底色，纸色交给阅读器；字体只作回退，不嵌入。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.1em 2.5em;
    color: #283431;
    font-family: "Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "STSong", "SimSun", serif;
    line-height: 1.95;
    text-align: justify;
    text-justify: inter-ideograph;
    -webkit-line-break: strict;
    line-break: strict;
}

p {
    margin: 0.6em 0;
    line-height: 1.95;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

/* 让简介、部与卷各自像翻开新的一页，又不依赖重背景。 */
.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0 0.25em 2em;
}

.opening p {
    color: #4d5c57;
}

h1,
h2 {
    color: #25332f;
    text-indent: 0;
    font-weight: normal;
    page-break-after: avoid;
    break-after: avoid;
    overflow-wrap: break-word;
}

/*
 * 光学居中：字距会在每行末尾多留一格，使文字偏左。
 * 标题以等量 padding-left 抵消；编号自带字距，左内边距多加一格，
 * 再用 margin-right 抵去标题的补偿（标题字距 ÷ 编号字号）。
 */
h1.part-title,
h1.volume-title,
h2.head {
    text-align: center;
}

.part-number,
.volume-number,
h2.head span {
    display: inline-block;
    color: #456a61;
    font-weight: normal;
    letter-spacing: 0.3em;
    line-height: 1.5;
}

/* 部首：编号下一道浅青水线，部名在其下舒展。 */
h1.part-title {
    margin: 2.2em 0 1.1em;
    padding-left: 0.16em;
    font-size: 2.05em;
    line-height: 1.45;
    letter-spacing: 0.16em;
}

.part-number {
    margin: 0 0.364em 0.9em 0;
    padding: 0 0.8em 0.7em 1.1em;
    border-bottom: 1px solid #9eb9b1;
    font-size: 0.44em;
}

/* 卷首：底细线更短更深，与部首的浅水线区分。 */
h1.volume-title {
    margin: 2.3em 0 1.1em;
    padding-left: 0.14em;
    font-size: 1.8em;
    line-height: 1.5;
    letter-spacing: 0.14em;
}

.volume-number {
    margin: 0 0.28em 0.8em 0;
    padding: 0 0.2em 0.5em 0.5em;
    border-bottom: 1px solid #5f827a;
    font-size: 0.5em;
}

.opening--volume p {
    max-width: 25em;
    margin: 0.6em auto;
    padding: 0 0.75em;
}

/* 导语末的一痕水纹。 */
.opening--part::after,
.opening--volume::after {
    content: "~";
    display: block;
    margin-top: 1.4em;
    color: #55756d;
    font-size: 1.1em;
    line-height: 1.5;
    text-align: center;
}

h2.intro-title {
    margin: 2.2em 0 1.1em;
    padding: 0 0 0.5em 0.75em;
    border-left: 2px solid #5f827a;
    border-bottom: 1px solid #c4d2cb;
    color: #456a61;
    font-size: 1.4em;
    letter-spacing: 0.24em;
    line-height: 1.5;
    text-align: left;
}

.opening--intro p:first-of-type {
    text-indent: 0;
}

.opening--intro::after {
    content: "· · ·";
    display: block;
    margin-top: 1.6em;
    padding-left: 0.3em;
    color: #55756d;
    letter-spacing: 0.3em;
    line-height: 1.5;
    text-align: center;
}

/* 章节标题保持克制：章号像水位标记，标题在其下安静落定。 */
h2.head {
    margin: 2.1em 0 1.2em;
    padding-left: 0.12em;
    font-size: 1.45em;
    letter-spacing: 0.12em;
    line-height: 1.5;
}

h2.head span {
    margin: 0 0.194em 0.65em 0;
    padding: 0 0.2em 0.45em 0.5em;
    border-bottom: 1px solid #7a9c93;
    font-size: 0.62em;
}

h2.head::after {
    content: "";
    display: block;
    position: relative;
    left: -0.06em;
    width: 2.4em;
    margin: 0.7em auto 0;
    border-top: 1px solid #c4d2cb;
}

/* 只有编号、没有名字时，编号本身就是标题：放大并收起多余间距。 */
.part-number:only-child {
    margin: 0 0.229em 0 0;
    font-size: 0.7em;
}

.volume-number:only-child {
    margin: 0 0.187em 0 0;
    font-size: 0.75em;
}

h2.head span:only-child {
    margin: 0 0.141em 0 0;
    padding-bottom: 0;
    border-bottom: 0;
    font-size: 0.85em;
}

/* 目录：只用缩进与字色分出部、卷、章。 */
nav#toc {
    max-width: 31em;
    margin: 0 auto;
    text-align: left;
}

nav#toc h1 {
    margin: 1.6em 0 1em;
    padding: 0 0 0.5em 0.3em;
    border-bottom: 1px solid #c4d2cb;
    font-size: 1.45em;
    letter-spacing: 0.3em;
    line-height: 1.5;
    text-align: center;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style-type: none;
}

nav#toc ol ol {
    margin: 0 0 0.5em;
    padding-left: 1.25em;
}

nav#toc li {
    margin: 0;
    padding: 0;
}

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: #283431;
    line-height: 1.6;
    text-decoration: none;
}

nav#toc ol ol a {
    color: #456a61;
}

@media (max-width: 480px) {
    body {
        padding-left: 0.75em;
        padding-right: 0.75em;
    }

    h1.part-title {
        margin-top: 1.9em;
        font-size: 1.8em;
    }

    h1.volume-title {
        margin-top: 2em;
        font-size: 1.62em;
    }

    h2.head {
        margin-top: 1.8em;
        font-size: 1.36em;
    }

    .opening--volume p {
        padding: 0 0.5em;
    }
}
`,
});
