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
    css: `/* 霁青：雨后瓷色与从容留白。文字沉稳，线条轻浅，主次由此分明。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.25em 3em;
    color: #263d38;
    font-family: "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif;
    font-size: 100%;
    line-height: 1.94;
    line-break: strict;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.7em 0;
    line-height: 1.94;
    text-indent: 2em;
    overflow-wrap: break-word;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0.2em 0.4em 2.4em;
}

.opening p { color: #46645c; }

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
    margin: 2.2em 0 1.5em;
    padding: 0.1em 0 0.1em 0.8em;
    border-left: 3px solid #78a99b;
    color: #20443c;
    font-size: 2em;
    letter-spacing: 0.14em;
    line-height: 1.5;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 0.5em;
    color: #3b7568;
    font-size: 0.44em;
    letter-spacing: 0.3em;
    line-height: 1.5;
}

.opening--part::after {
    content: "";
    display: block;
    width: 3.2em;
    margin: 2.2em 0 0;
    border-top: 1px solid #9bc2b5;
    page-break-before: avoid;
    break-before: avoid;
}

/*
 * 居中标题的字距会在每行末尾多留一格，使文字偏左。
 * 编号与题名都继承标题的字距，因此左侧补上同样一格，各行便一起回到正中。
 */

/* 卷首用青瓷函签般的双细线，和部首页的方向感不同。 */
h1.volume-title {
    margin: 2.4em 0 1.6em;
    padding: 0.8em 0 0.8em 0.16em;
    border-top: 1px solid #a9c8bd;
    border-bottom: 1px solid #a9c8bd;
    color: #274b42;
    font-size: 1.8em;
    letter-spacing: 0.16em;
    line-height: 1.5;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin-bottom: 0.4em;
    color: #3b7568;
    font-size: 0.5em;
    line-height: 1.5;
}

.volume-name { font-size: 1.1em; }

/* 只有编号而无题名时，编号即是标题，恢复应有的字号。 */
.part-number:only-child,
.volume-number:only-child {
    margin-bottom: 0;
    font-size: 1em;
    letter-spacing: inherit;
}

h2.intro-title {
    margin: 2.2em 0 1.4em;
    padding-bottom: 0.6em;
    border-bottom: 1px solid #b9d1c7;
    color: #3b7568;
    font-size: 1.45em;
    letter-spacing: 0.24em;
    line-height: 1.5;
    text-align: left;
}

.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "◇";
    display: block;
    margin-top: 2em;
    color: #3b7568;
    font-size: 0.75em;
    line-height: 1.5;
    text-align: center;
    page-break-before: avoid;
    break-before: avoid;
}

/* 正文章号简净如一枚淡色印记，方框只勾线、不填色。 */
h2.head {
    margin: 2.2em 0 1.5em;
    padding-left: 0.12em;
    font-size: 1.45em;
    letter-spacing: 0.12em;
    line-height: 1.55;
    text-align: center;
}

/* 左内边距多出的一格抵消框内末字字距；右外边距抵消标题自身的左补偿。 */
h2.head span {
    display: inline-block;
    margin: 0 0.19em 0.7em 0;
    padding: 0.2em 0.6em 0.2em 0.79em;
    border: 1px solid #82aa9e;
    color: #3b7568;
    font-size: 0.64em;
    line-height: 1.45;
}

/* 没有题名时方框独自成题，略放大；两处补偿随字号换算。 */
h2.head span:only-child {
    margin: 0 0.14em 0.2em 0;
    padding-left: 0.74em;
    font-size: 0.85em;
}

h2.head::after {
    content: "";
    display: block;
    position: relative;
    left: -0.06em;
    width: 2.8em;
    margin: 0.8em auto 0;
    border-top: 1px solid #b9d1c7;
}

/* 目录：以缩进和深浅分层，不加线框，长目录也清爽。 */
nav#toc { text-align: left; }

nav#toc h1 {
    margin: 1.6em 0 1em;
    padding-bottom: 0.6em;
    border-bottom: 1px solid #b9d1c7;
    color: #3b7568;
    font-size: 1.45em;
    letter-spacing: 0.24em;
    line-height: 1.5;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style: none;
}

nav#toc ol ol {
    margin: 0 0 0.6em;
    padding-left: 1.4em;
}

nav#toc li { margin: 0; line-height: 1.6; }

nav#toc a {
    display: block;
    padding: 0.3em 0;
    color: #24453e;
    text-decoration: none;
    overflow-wrap: break-word;
}

nav#toc ol ol a { color: #46645c; }

@media (max-width: 480px) {
    body { padding-left: 0.8em; padding-right: 0.8em; }
    .opening { padding-left: 0; padding-right: 0; }
    h1.part-title { font-size: 1.7em; }
    h1.volume-title { font-size: 1.55em; }
    h2.intro-title,
    h2.head { font-size: 1.35em; }
    nav#toc ol ol { padding-left: 1em; }
}
`,
});
