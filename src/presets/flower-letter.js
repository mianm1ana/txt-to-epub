import { createNovelPreset } from "./shared.js";

export const flowerLetterPreset = createNovelPreset({
    id: "flower-letter-novel",
    name: "花笺",
    description: "春风会替人送信，花笺里那些没有说尽的话，也总有抵达的一天。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距温和从容。",
    sampleText: `这是一个关于书信与春天的故事。人总以为错过就是没有说出口的那句话，后来才知道，真正的错过，是那句话写好了，却再也找不到该收信的人。

第一部 春信
三月的风穿过城南长街，檐下的风铃响了一整日。书铺门前的海棠开了第一朵，像谁在旧信封上按下的一点朱砂。

第一卷 海棠笺
她在祖父的木匣底层找到一叠没有寄出的花笺。纸页已经泛黄，落款处却全是同一个陌生的名字。

第一章 落款
第一章 落款
午后的书铺安静得只剩翻页声。阳光穿过雕花窗棂，停在她摊开的信纸上，她蘸了朱砂，在开头写下那个名字，又停了很久，仿佛那三个字不是写在纸上，而是写回二十年前。
窗外有人挑着新鲜的栀子花经过，香气混着墨香飘进来。她忽然想起祖父临终前说过，年轻的时候总觉得一封信慢得让人发疯，后来才明白，很多人其实并不需要回信，他们只是想知道，在这个世界上曾经有人郑重地想念过自己。
她在信末落下自己的名字，再把那叠旧花笺一封封装好。傍晚的邮差经过书铺，问她寄往何处。她报出一座很远的城市，那里的人也许已经不在，那里的一条街也许早已改了名字。可风从海棠间吹过，花落在信封上。她觉得总该试一试。`, 
    css: `/* 花笺：暖褐墨、旧胭脂与书信的克制秩序。不设纸色，交给阅读器；不依赖装饰字体。
   居中文字的字距会在行尾多留一格，下文以等量的 padding-left 或 margin-right 抵消。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.25em 3em;
    color: #3d322e;
    font-family: "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif;
    font-size: 100%;
    line-height: 1.92;
    text-align: justify;
    text-justify: inter-ideograph;
    -webkit-line-break: strict;
    -epub-line-break: strict;
    line-break: strict;
    overflow-wrap: break-word;
}

p {
    margin: 0.62em 0;
    line-height: 1.92;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 30em;
    margin: 0 auto;
    padding: 0 0.5em 2em;
}

.opening p { color: #594740; }

h1,
h2 {
    color: #5f3a35;
    font-weight: normal;
    text-indent: 0;
    overflow-wrap: break-word;
    page-break-inside: avoid;
    break-inside: avoid;
    page-break-after: avoid;
    break-after: avoid;
}

/* 部首页像信封左侧的地址栏，留出温柔而明确的起笔。 */
h1.part-title {
    margin: 1.9em 0 1.3em;
    padding: 0.1em 0 0.3em 0.8em;
    border-left: 3px solid #c98278;
    font-size: 1.9em;
    letter-spacing: 0.12em;
    line-height: 1.5;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 0.6em;
    color: #9c5049;
    font-size: 0.45em;
    letter-spacing: 0.32em;
    line-height: 1.5;
}

.opening--part::after {
    content: "";
    display: block;
    width: 3.2em;
    margin: 2em 0 0;
    border-top: 1px solid #d9aaa1;
}

/* 卷首像一页折好的笺纸，以上下细线和居中落款区分。 */
h1.volume-title {
    margin: 1.9em 0 1.5em;
    padding: 0.65em 0 0.9em 0.15em;
    border-top: 1px solid #d9ada3;
    border-bottom: 1px solid #d9ada3;
    font-size: 1.8em;
    letter-spacing: 0.15em;
    line-height: 1.5;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin: 0 0.3em 0.6em 0;
    padding-left: 0.36em;
    color: #9c5049;
    font-size: 0.5em;
    letter-spacing: 0.36em;
    line-height: 1.5;
}

/* 只有编号、没有名字时，编号就是标题。 */
.part-number:only-child,
.volume-number:only-child {
    margin: 0.2em 0 0;
    padding: 0;
    font-size: 1em;
    letter-spacing: 0.15em;
}

/* 简介像书信题头：左侧一竖，底下一横。 */
h2.intro-title {
    margin: 1.9em 0 1.3em;
    padding: 0 0 0.5em 0.7em;
    border-left: 2px solid #d18d83;
    border-bottom: 1px solid #ead2c8;
    color: #8f4e46;
    font-size: 1.4em;
    letter-spacing: 0.2em;
    line-height: 1.5;
    text-align: left;
}

.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "· · ·";
    display: block;
    margin-top: 1.8em;
    padding-left: 0.4em;
    color: #a8635a;
    font-size: 0.85em;
    letter-spacing: 0.4em;
    text-align: center;
}

/* 章号如信笺日期，朱砂色只停留在小小一笔。 */
h2.head {
    margin: 2.2em 0 1.4em;
    padding-left: 0.12em;
    font-size: 1.45em;
    letter-spacing: 0.12em;
    line-height: 1.55;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin: 0 0.2em 0.7em 0;
    padding: 0 0.4em 0.3em 0.68em;
    border-bottom: 1px solid #c98278;
    color: #9c5049;
    font-size: 0.6em;
    letter-spacing: 0.28em;
    line-height: 1.5;
}

/* 无章名时省去落款底线，免得与下方短线重叠。 */
h2.head span:only-child {
    margin: 0;
    padding: 0;
    border-bottom: 0;
    font-size: 1em;
    letter-spacing: 0.12em;
}

/* margin-left 抵消标题的 padding-left；不支持 calc 时仍按 auto 居中。 */
h2.head::after {
    content: "";
    display: block;
    width: 2em;
    margin: 0.75em auto 0;
    margin-left: calc(50% - 1.06em);
    border-top: 1px solid #e5c7bd;
}

/* 目录像一张附在信前的清单，只靠缩进和墨色分出部、卷、章。 */
nav#toc h1 {
    margin: 1.6em 0 1.2em;
    padding: 0 0 0.6em 0.3em;
    border-bottom: 1px solid #ead2c8;
    font-size: 1.5em;
    letter-spacing: 0.3em;
    line-height: 1.5;
    text-align: center;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style-type: none;
}

nav#toc ol ol { padding-left: 1.4em; }

nav#toc li {
    margin: 0;
    line-height: 1.65;
    text-align: left;
}

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: #5f3a35;
    text-decoration: none;
}

nav#toc ol ol a { color: #594740; }

@media (max-width: 480px) {
    body { padding-left: 0.8em; padding-right: 0.8em; }
    .opening { padding-left: 0; padding-right: 0; }
    h1.part-title { margin-top: 1.6em; font-size: 1.7em; }
    h1.volume-title { margin-top: 1.6em; font-size: 1.6em; }
    h2.intro-title { margin-top: 1.6em; font-size: 1.3em; }
    h2.head { margin-top: 1.8em; font-size: 1.35em; }
    .part-number,
    .volume-number { font-size: 0.52em; }
    h2.head span { font-size: 0.64em; }
    nav#toc ol ol { padding-left: 1.1em; }
}
`,
});
