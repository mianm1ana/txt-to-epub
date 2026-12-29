import { createNovelPreset } from "./shared.js";

export const clearJadePreset = createNovelPreset({
    id: "clear-jade-novel",
    name: "霁青",
    description: "雨落得再久，天也总会晴。为那些穿过阴翳、终于见到远山的故事。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距清朗舒展。",
    sampleText: `这是一个关于雨后远行的故事。有人把一生困在一座城里，等一场不会来的晴天；也有人明知山外仍有风雨，还是在清晨推开了门。

第一部 山色初霁
七日春雨洗过旧城。青瓦泛着冷光，石桥下的水涨得很满，城外的群山像一群沉默的巨兽，伏在薄雾的尽头。

第一卷 天游
父亲留下的地图摊在灯下，边角被雨水洇得模糊，唯有北山尽头那座早已废弃的驿站，被人用朱砂重重圈了一笔。

第一章 云开处
第一章 云开处
清晨，她背着书箱走过石桥，鞋底踏碎水面上破开的天光。河岸的柳树刚抽新芽，卖花的老人缩在檐下，把白梅一枝枝插进粗陶瓶里，像在替这个漫长的冬天收尾。
城门还没开。守门人认得她，问她要去哪里。她想了想，说去找一个从没去过的地方。那人笑了，觉得这是少年人才会说的话；可她已经很久没有把自己当成少年了。
北山的云正在散开，露出一道青白色的天隙。她把地图贴身收好，听见远处有钟声越过湿润的空气，仿佛有人在山那边叫她的名字。她没有回头。路很长，雨也未必真的停了，但她终于明白，人不是等到天晴才出发的。`, 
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
