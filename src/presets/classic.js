import { createNovelPreset } from "./shared.js";

export const classicPreset = createNovelPreset({
    id: "classic-novel",
    name: "欲语",
    description: "暗红如旧梦，红妆照故人；有些话等到想说时，只剩下泪先流。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距 1.85。",
    sampleText: `旧城的春风年年如期，只有人经不起久别。他带着满身烟尘走过半生烽火，以为终于赶回渡口那场约定，却只赶上她坐在别人的流年里，一身红妆，眉目如初。

第一部 长街旧梦
十年兵燹过去，城南的瓦檐换过两茬，唯有桥头那树杏花不识人间聚散，开得仍像他离家那一春。

第一卷 红妆
他走的那年，她偏爱素净衣衫，衣袖总带着淡淡皂角香。谁知再见时，最灼眼的一抹红，却隔出了最远的山河。

第一章 故人
第一章 故人
春日午后，他行过城南绸庄，隔着半敞的雕花木窗，看见她坐在临街的铜镜前理妆。她微垂着眼，指尖沾了点胭脂，轻轻点在唇瓣上，又偏过头，将一枝新折的西府海棠簪进鬓角。午后的日头斜斜落进来，照得那一身茜红衣裙流光潋滟，像极了多年前他梦里反复见过、却始终未能赴约的喜堂，明亮得教人不敢直视，细看时却早已凉透了。
他忽然想起辞城那晚的渡口。江风割面，她踮脚替他系紧披风的暗扣，指尖冻得发凉，却仰起脸笑说，往后你若立功回来，我便换上一身红衣在桥头等你。后来他在塞外烽火里辗转经年，走过倾颓的边城，埋过同袍的白骨，在无数个没有月色的寒夜里，就靠这一句话撑着往南走。他一直以为自己守住了那年江边的誓约，却忘了岁月从来不等迟归的人。
铜镜里人影微晃，她终于看见了窗外的他。手里的螺子黛停在半空，她怔了许久，才试探着轻声唤出他的名字。尾音还带着旧日里那点熟稔的软意，可话音未落，里间便有人温声唤她夫人，门外青石街上，也有稚童笑着追过一地落花。他张了张口，原想说一句回来晚了，原想问她这些年过得可好，可春风掠过街檐，轻轻拂动她鬓边海棠与明艳的红妆，积攒了十年的千言万语涌到喉头，竟一个字也说不出，只觉眼眶骤然发烫。`,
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
