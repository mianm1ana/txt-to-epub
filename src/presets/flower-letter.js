import { createNovelPreset } from "./shared.js";

export const flowerLetterPreset = createNovelPreset({
    id: "flower-letter-novel",
    name: "花笺",
    description: "春风会替人送信，花笺里那些没有说尽的话，也总有抵达的一天。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距温和从容。",
    sampleText: `山长水阔的岁月里，书信是人世间最温柔的慢。她习惯在每个草木初萌的时节裁一页花笺，把没来得及当面讲完的心事折进信封，交给一路向北的春风。

第一部 尺素
小院里的晚梨开过三度，信箱漆色淡了一层，唯有抽屉里按节气排好的旧回信，始终带着墨香与远方的晴雨。

第一卷 寄春
真正舍不得草草写完的信，往往提笔最迟。怕言辞太浅，盛不下经年挂念，又怕字句太重，惊扰了千里之外的寻常朝暮。

第一章 归鸿
第一章 归鸿
谷雨前后的午后最是清润，窗外晚梨落得纷纷扬扬，几片薄雪似的花瓣被微风送进书斋，恰好停在摊开的宣纸边角。许清禾研好半砚淡墨，取出一张印着浅浅丁香纹的粉笺，在抬头写下那个熟稔的名字。墨迹缓缓渗进纸纹，像把这半个春天的软风与日影，一并收进了方寸素纸里。
她写院墙新抽的藤蔓，写街角茶铺换了今年头采的明前茶，也写前几夜听见檐下燕子归巢时，忽然想起他们最后一次并肩走过长堤的傍晚。许多细碎的念想平日里散在琐碎光阴中，唯独落到信纸上，才显出温热的重量。写到末行时，天色已微微向晚，她想了想，又在落款旁轻轻添上一句，今年花期比往年迟些，若你归来，兴许还赶得上。
封好火漆走出院门，暮色正温柔地漫过长巷深檐。熟悉的绿衣邮差骑车穿过飘着花香的小街，远远看见她，便笑着摇响清脆的车铃，从帆布邮袋里抽出一封盖着远方邮戳的信递到她手里。信封微厚，边角已被长途摩挲得有些发软，上面熟悉而清隽的字迹映着晚霞，一行行温柔地落在眼底。春风拂过肩头，她捏着那封迟来却终究抵达的回信，站在满地梨花里，忍不住弯起唇角。`,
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
