import { createNovelPreset } from "./shared.js";

export const clearJadePreset = createNovelPreset({
    id: "clear-jade-novel",
    name: "霁青",
    description: "雨落得再久，天也总会晴。为那些穿过阴翳、终于见到远山的故事。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距清朗舒展。",
    sampleText: `那年秋天，林疏被一场连绵不绝的山雨困在云岭小驿，也困在自己不愿提起的旧事里。整整半月不见天光，直到某个清晨推门而出，万顷浓雾散尽，群山如洗，正安静地横在眼前。

第一部 宿雨初歇
连下十七日的秋雨，把青瓦泡得发沉，连山谷里的风都带着湿冷的潮气。驿站檐下挂满水帘，谁也不知道晴天藏在云层第几重。

第一卷 见山
困在屋里太久的人，会慢慢忘了世界原本有多宽广。直到有一缕冷而亮的光越过门槛，才惊觉阴翳原不是尽头。

第一章 云破
第一章 云破
天刚蒙蒙亮，淅沥了半个月的雨声竟不知何时停了。林疏披衣推开木门，一股带着松针与泥土气息的冷风迎面灌进来，清冽得让人精神一振。阶前青砖被雨水冲刷得泛着淡淡瓷青色，檐角悬着最后几颗将坠未坠的露珠，映出天边一角洗净了的蓝。
沿着湿滑的山径走到村口时，沉甸甸压了多日的浓雾正顺着山谷缓缓退去。先是近处几株苍翠冷杉从白茫茫里显出轮廓，紧接着，层叠的云海裂开一道明亮的缺口，阳光笔直倾泻下来，照亮了远处连绵起伏的雪峰与青黛山脊。那座山其实一直就在那里，只是被半月阴云遮得严严实实，如今云散雾收，每一道峰峦都澄澈得近在咫尺。
溪涧里水声清越，早起的山雀掠过湿润的林梢，抖落一阵细碎的亮水珠。林疏站在微凉的晨风里久久没有动，胸口那块压了整个秋天的钝石，忽然在满目清光里松动了几分。她转回身，回驿站背起早已收拾好的旧行囊。前路还长，山外的风也许依旧凛冽，可看过这样一场雨后初霁，人便有了继续往前走的气力。`, 
    css: `/* 霁青：雨后瓷色与宽阔留白，保持文字像洗净后的山光一样清晰。 */
body {
    max-width: 37em;
    margin: 0 auto;
    padding: 0 1.25em 3em;
    color: #263d38;
    font-family: serif;
    font-size: 100%;
    line-height: 1.98;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.78em 0;
    line-height: 1.98;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0.2em 0.4em 2.8em;
}

h1,
h2 {
    color: #24453e;
    font-weight: normal;
    text-indent: 0;
    overflow-wrap: break-word;
    page-break-after: avoid;
    break-after: avoid;
}

/* 部首像雨后山门，以淡青竖线收束。 */
h1.part-title {
    margin: 4em 0 2.2em;
    padding: 0.15em 0 0.15em 0.82em;
    border-left: 3px solid #78a99b;
    color: #20443c;
    font-size: 2.08em;
    letter-spacing: 0.18em;
    line-height: 1.65;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 1.35em;
    color: #578d7f;
    font-size: 0.4em;
    letter-spacing: 0.38em;
    line-height: 1.5;
}

.part-name { letter-spacing: 0.2em; }
.opening--part p { color: #46645c; line-height: 2.02; }
.opening--part::after {
    content: "";
    display: block;
    width: 3.2em;
    margin: 2.8em 0 0;
    border-top: 1px solid #9bc2b5;
}

/* 卷首用瓷器般的双细线，和部首页的方向感不同。 */
h1.volume-title {
    margin: 4.8em 0 2.4em;
    padding: 1.15em 0;
    border-top: 1px solid #a9c8bd;
    border-bottom: 1px solid #a9c8bd;
    color: #274b42;
    font-size: 1.82em;
    letter-spacing: 0.18em;
    line-height: 1.7;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin: 0 0 1.35em 0.35em;
    color: #609a8b;
    font-size: 0.48em;
    letter-spacing: 0.4em;
    line-height: 1.5;
}

.volume-name { display: inline-block; font-size: 1.14em; letter-spacing: 0.24em; }
.opening--volume p { color: #46645c; line-height: 2.02; }

h2.intro-title {
    margin: 3.4em 0 1.8em;
    padding-bottom: 0.7em;
    border-bottom: 1px solid #b9d1c7;
    color: #3b7568;
    font-size: 1.48em;
    letter-spacing: 0.3em;
    line-height: 1.55;
    text-align: left;
}

.opening--intro p { color: #45645b; line-height: 2.04; }
.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "◇";
    display: block;
    margin-top: 2.3em;
    color: #76a99b;
    font-size: 0.9em;
    text-align: center;
}

/* 正文章号简净如一枚淡色印记。 */
h2.head {
    margin: 3em 0 1.45em;
    color: #24453e;
    font-size: 1.48em;
    letter-spacing: 0.16em;
    line-height: 1.7;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin-bottom: 0.95em;
    padding: 0.22em 0.6em;
    border: 1px solid #82aa9e;
    color: #477d70;
    font-size: 0.62em;
    letter-spacing: 0.28em;
    line-height: 1.45;
}

h2.head::after {
    content: "";
    display: block;
    width: 4em;
    margin: 1em auto 0;
    border-top: 1px solid #c4d9d0;
}

@media (max-width: 480px) {
    body { padding-left: 0.8em; padding-right: 0.8em; }
    h1.part-title { font-size: 1.88em; }
    h1.volume-title { font-size: 1.65em; }
}
`,
});
