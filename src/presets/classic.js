import { createNovelPreset } from "./shared.js";

export const classicPreset = createNovelPreset({
    id: "classic-novel",
    name: "欲语",
    description: "暗红如旧梦，红妆照故人；有些话等到想说时，只剩下泪先流。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距 1.85。",
    sampleText: `这是一个关于迟到的故事。人总以为故乡、旧人和从前的月色都会在原地等他，直到某天回头，才发现命运早已替所有人写完了后来。

第一部 长街旧梦
旧城仍有春风，仍有杏花，却再没有那个会在桥头等他归来的少女。

第一卷 红妆
他离开那年，她还只爱穿素色的衣裳；等他归来时，才知道原来最鲜艳的红，也可以是人间最远的颜色。

第一章 故人
第一章 故人
白日里，他经过城南的绸庄，看见她坐在临街的镜前画眉。她低着头，将胭脂一点点抹上唇角，鬓边簪了一枝新开的海棠。阳光落在她的红妆上，像许多年前那场未及饮完的喜酒，明亮，却已经凉透了。
他想起离城前的那个夜晚，她站在渡口替他系紧披风，说等他功成归来，便穿红衣等他。后来他在烽火里走了很多年，见过荒芜的城池、死去的故人和无数个没有月亮的夜晚；他以为自己守住了那个约定，却不知道命运早已先他一步，把她带往了另一个人的身边。
她终于从镜中看见了他，怔了很久，才轻轻唤了一声他的名字。那一声名字还和从前一样，可她身后有人唤她夫人，门外还有孩子笑着跑过青石街。他原想告诉她，自己回来得太晚了；原想问她，这些年可曾等过。可他只是站在春风里，看着她的红妆，忽然明白物是人非，旧事皆休。欲语泪先流。`,
    css: `/* 欲语：暗朱印签与温润墨色衬线；不设纸色，交由阅读器决定底色。 */
body {
    max-width: 35em;
    margin: 0 auto;
    padding: 0 1.2em 2.5em;
    color: #2b2523;
    font-family: "Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif;
    line-height: 1.85;
    text-align: justify;
    text-justify: inter-ideograph;
    overflow-wrap: break-word;
    -webkit-line-break: strict;
    line-break: strict;
}

/* 段落靠首行缩进区分，段距只留一口气，长篇读来不断。 */
p {
    margin: 0.5em 0;
    line-height: 1.85;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

h1,
h2 {
    color: #241e1c;
    font-weight: bold;
    line-height: 1.5;
    text-align: center;
    text-indent: 0;
    page-break-after: avoid;
    break-after: avoid;
    page-break-inside: avoid;
    break-inside: avoid;
}

/* 居中标题的字距会在行末多出一格：标题以等量 padding-left 补齐，
   其中的编号和短线再以右侧留白抵消这段位移，使各行落在同一中轴。 */

/* 简介为导读页，部首为篇章页，卷首为扉页。 */
.opening {
    max-width: 32em;
    margin: 0 auto;
    padding: 0 0 2em;
}

.opening p {
    color: #544a47;
}

/* 部首：左对齐，暗红竖线贯穿编号与部名。 */
h1.part-title {
    margin: 1.8em 0 1.15em;
    padding: 0.15em 0 0.2em 0.75em;
    border-left: 3px solid #8b3a3a;
    font-size: 2em;
    letter-spacing: 0.1em;
    line-height: 1.45;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 0.45em;
    color: #8b3a3a;
    font-size: 0.42em;
    font-weight: normal;
    letter-spacing: 0.25em;
    line-height: 1.5;
}

/* 只有编号、没有部名时，编号就是标题。 */
.part-number:only-child {
    margin-bottom: 0;
    font-size: 0.8em;
}

/* 卷首：居中，编号下一道细横线，卷名下一道短竖线。 */
h1.volume-title {
    margin: 1.6em 0 1.1em;
    padding: 0 0 0 0.16em;
    font-size: 1.9em;
    letter-spacing: 0.16em;
}

.volume-number {
    display: inline-block;
    margin: 0 0.348em 1em 0;
    padding: 0 0 0.55em 0.3em;
    border-bottom: 1px solid #8b3a3a;
    color: #8b3a3a;
    font-size: 0.46em;
    font-weight: normal;
    letter-spacing: 0.3em;
    line-height: 1.5;
}

/* 只有编号、没有卷名时，编号就是标题。 */
.volume-number:only-child {
    margin: 0 0.213em 0 0;
    font-size: 0.75em;
}

h1.volume-title::after {
    content: "";
    display: block;
    width: 0;
    height: 1.2em;
    margin: 0.7em auto 0;
    padding-right: 0.16em;
    border-left: 1px solid #8b3a3a;
}

.opening--volume p {
    max-width: 26em;
    margin: 0.5em auto;
}

/* 简介：左对齐，藕灰细线起，暗红短线收。 */
h2.intro-title {
    margin: 1.6em 0 1.1em;
    padding-bottom: 0.5em;
    border-bottom: 1px solid #c9b5b1;
    font-size: 1.4em;
    letter-spacing: 0.2em;
    text-align: left;
}

.intro-title span {
    color: #8b3a3a;
    font-weight: normal;
}

.opening--intro p:first-of-type {
    text-indent: 0;
}

.opening--intro::after {
    content: "";
    display: block;
    width: 2.8em;
    margin: 1.8em 0 0;
    border-top: 1px solid #8b3a3a;
}

/* 正文章节：暗红底白字的印签章号，下接章名。 */
h2.head {
    margin: 1.8em 0 1.4em;
    padding-left: 0.1em;
    font-size: 1.4em;
    letter-spacing: 0.1em;
}

/* 左侧内边距多出一个字距，使印面文字左右等距。 */
h2.head span {
    display: inline-block;
    margin: 0 0.156em 0.8em 0;
    padding: 0.2em 0.6em 0.2em 0.8em;
    border-radius: 2px;
    background-color: #8b3a3a;
    color: #fff;
    font-size: 0.64em;
    font-weight: normal;
    letter-spacing: 0.2em;
    line-height: 1.4;
}

h2.head span:only-child {
    margin-bottom: 0;
}

/* 目录：只用缩进表示部、卷、章的层级。 */
nav#toc h1 {
    margin: 1.6em 0 1em;
    padding: 0 0 0.5em 0.3em;
    border-bottom: 1px solid #c9b5b1;
    font-size: 1.4em;
    letter-spacing: 0.3em;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style: none;
}

nav#toc li {
    margin: 0;
    line-height: 1.6;
    text-align: left;
}

nav#toc li ol {
    margin-bottom: 0.4em;
    padding-left: 1.5em;
}

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: inherit;
    text-decoration: none;
}

@media (max-width: 480px) {
    body {
        padding-left: 0.9em;
        padding-right: 0.9em;
    }

    h1.part-title { font-size: 1.75em; }
    h1.volume-title { font-size: 1.65em; }
    h2.head { font-size: 1.3em; }
}
`,
});
