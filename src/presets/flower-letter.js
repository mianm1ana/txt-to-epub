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
    css: `/* 花笺：暖象牙纸、淡胭脂和书信的克制秩序，不依赖装饰字体。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.25em 3em;
    color: #493c37;
    font-family: serif;
    font-size: 100%;
    line-height: 1.92;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.78em 0;
    line-height: 1.92;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 30em;
    margin: 0 auto;
    padding: 0.25em 0.5em 2.9em;
}

h1,
h2 {
    color: #653f3a;
    font-weight: normal;
    text-indent: 0;
    overflow-wrap: break-word;
    page-break-after: avoid;
    break-after: avoid;
}

/* 部首页像信封左侧的地址栏，留出温柔而明确的起笔。 */
h1.part-title {
    margin: 4.1em 0 2.3em;
    padding: 0.25em 0 0.25em 0.85em;
    border-left: 3px solid #c98278;
    color: #70443e;
    font-size: 2.05em;
    letter-spacing: 0.16em;
    line-height: 1.65;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 1.3em;
    color: #b8655d;
    font-size: 0.4em;
    letter-spacing: 0.38em;
    line-height: 1.5;
}

.part-name { letter-spacing: 0.19em; }
.opening--part p { color: #705d56; line-height: 1.98; }
.opening--part::after {
    content: "";
    display: block;
    width: 3.3em;
    margin: 2.8em 0 0;
    border-top: 1px solid #d9aaa1;
}

/* 卷首像一页折好的笺纸，以上下细线和居中落款区分。 */
h1.volume-title {
    margin: 4.8em 0 2.45em;
    padding: 1.05em 0;
    border-top: 1px solid #d9ada3;
    border-bottom: 1px solid #d9ada3;
    color: #6b433d;
    font-size: 1.82em;
    letter-spacing: 0.17em;
    line-height: 1.7;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin: 0 0 1.35em 0.38em;
    color: #b96760;
    font-size: 0.47em;
    letter-spacing: 0.4em;
    line-height: 1.5;
}

.volume-name { display: inline-block; font-size: 1.14em; letter-spacing: 0.24em; }
.opening--volume p { color: #705d56; line-height: 1.98; }

h2.intro-title {
    margin: 3.5em 0 1.8em;
    padding: 0 0 0.7em 0.75em;
    border-left: 2px solid #d18d83;
    border-bottom: 1px solid #ead2c8;
    color: #9b584f;
    font-size: 1.45em;
    letter-spacing: 0.3em;
    line-height: 1.55;
    text-align: left;
}

.opening--intro p { color: #705d56; line-height: 1.99; }
.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "· · ·";
    display: block;
    margin-top: 2.35em;
    color: #c9857c;
    font-size: 0.85em;
    letter-spacing: 0.45em;
    text-align: center;
}

/* 章号如信笺日期，朱砂色只停留在小小一笔。 */
h2.head {
    margin: 3em 0 1.45em;
    color: #68413b;
    font-size: 1.48em;
    letter-spacing: 0.15em;
    line-height: 1.7;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin-bottom: 0.95em;
    padding: 0.22em 0.55em 0.26em;
    border-bottom: 1px solid #cc877d;
    color: #ae5e57;
    font-size: 0.62em;
    letter-spacing: 0.32em;
    line-height: 1.45;
}

h2.head::after {
    content: "";
    display: block;
    width: 2.8em;
    margin: 1em auto 0;
    border-top: 1px solid #e5c7bd;
}

@media (max-width: 480px) {
    body { padding-left: 0.8em; padding-right: 0.8em; }
    h1.part-title { font-size: 1.87em; }
    h1.volume-title { font-size: 1.64em; }
}
`,
});
