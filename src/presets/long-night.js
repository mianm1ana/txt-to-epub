import { createNovelPreset } from "./shared.js";

export const longNightPreset = createNovelPreset({
    id: "long-night-novel",
    name: "长夜",
    description: "长夜未尽，星火不熄；为那些在黑暗里仍向远方走去的人。",
    styleRule: "没有标题时保留为一个正文章节；不设底色与正文色，靛蓝与星火金点缀在日间、夜间模式下都清晰可读。",
    sampleText: `极北的冬夜漫长如海，连风雪也分不清时辰。孤崖上的观星塔守了三代人，只为在星轨垂落冰原的尽头，替那些尚未归航的远行者，留住一点不肯熄灭的微光。

第一部 极夜行
十一月过后，太阳便彻底沉进冰海之下。天地之间只余漫天寒星与苍茫雪脊，唯有高塔顶端的铜灯，每夜准时亮起。

第一卷 星图
泛黄的观测簿里绘着百年星轨，扉页上只留下一行细字：航船或许会迷失在黑夜里，但引路的灯火不能。

第一章 守灯
第一章 守灯
子时将过，暴雪忽然歇了一瞬，冰海之上浮起一片沉静如墨的苍穹。陆遥拢紧厚重的毛领，顺着结满霜花的铁梯登上塔顶。四野寂寥无声，只有狂风掠过冰原时低沉的呜咽，头顶群星密密匝匝地悬在极低的天幕上，冷冽而遥远，仿佛伸手便能触到千百年前坠落的星尘。
她俯身擦净灯罩外侧凝结的冰晶，仔细拨亮灯芯。温暖的金芒穿透寒雾，沿着冰封的海面笔直投向北方无垠的暗处。七个月前，最后一支越冬探险队驶入那片未知冰域，从此音讯渺茫。岸边小镇早已有人劝她熄灯下山，说等不到的人不必再等；可陆遥望着星图上那条尚未画到终点的航线，总觉得只要光还在，远方赶路的人抬头时，便不至于以为世间只剩一片漆黑。
寒气顺着指缝钻进掌心，灯焰在风隙里轻轻摇曳，却始终没有退缩。陆遥靠着冰凉的栏杆，将目光投向水天相接的深黑尽头，在冻得发白的呼吸里静静默数着潮汐的起落。黎明还要很久才会漫过冰海，这片雪原上的长夜也远未走到尽头，可就在极北的天际线下，一点极细微、几乎与星辰混为一体的光，忽然朝着高塔的方向，轻轻闪了一下。`,
    css: `/* 长夜：不设纸色与正文色，交给阅读器的日夜模式。
   只有两种点缀色：星图靛蓝 #667aac 用于编号与导读题，星火暗金 #a28143 用于细线与微星，黑白底上都可辨。
   居中标题的字距会在行尾多出一格，以等量的左内边距抵消；编号与卷名直接继承标题字距，偏移一致，一并归中。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.25em 3em;
    font-family: "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif;
    font-size: 100%;
    line-height: 1.92;
    line-break: strict;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.7em 0;
    line-height: 1.92;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0.3em 0.45em 2.6em;
}

.opening p { line-height: 1.95; }

h1,
h2 {
    font-weight: normal;
    text-indent: 0;
    overflow-wrap: break-word;
    page-break-inside: avoid;
    break-inside: avoid;
    page-break-after: avoid;
    break-after: avoid;
}

/* 部首如夜航的方位标，轻微金线不干扰阅读。 */
h1.part-title {
    margin: 1.7em 0 1.35em;
    padding: 0 0 0.15em 0.75em;
    border-left: 2px solid #a28143;
    font-size: 1.95em;
    letter-spacing: 0.14em;
    line-height: 1.5;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 0.5em;
    color: #667aac;
    font-size: 0.42em;
    letter-spacing: 0.36em;
    line-height: 1.5;
}

.opening--part::after {
    content: "✦";
    display: block;
    margin-top: 2.2em;
    color: #a28143;
    font-size: 0.8em;
    line-height: 1.5;
    text-align: left;
}

/* 卷首置于上下细线之间，像天文台的观测卡。 */
h1.volume-title {
    margin: 2em 0 1.5em;
    padding: 0.6em 0 0.8em 0.16em;
    border-top: 1px solid #a28143;
    border-bottom: 1px solid #a28143;
    font-size: 1.8em;
    letter-spacing: 0.16em;
    line-height: 1.5;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin-bottom: 0.5em;
    color: #667aac;
    font-size: 0.46em;
    line-height: 1.5;
}

.volume-name { font-size: 1.1em; }

h2.intro-title {
    margin: 2.2em 0 1.4em;
    padding: 0 0 0.55em;
    border-bottom: 1px solid #a28143;
    font-size: 1.42em;
    letter-spacing: 0.24em;
    line-height: 1.5;
    text-align: left;
}

.intro-title span { color: #667aac; }
.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "· ✦ ·";
    display: block;
    margin-top: 2.2em;
    padding-left: 0.35em;
    color: #a28143;
    font-size: 0.78em;
    letter-spacing: 0.35em;
    line-height: 1.5;
    text-align: center;
}

/* 章节使用远处星光般的微小编号，正文始终是画面的主角。 */
h2.head {
    margin: 2.4em 0 1.5em;
    padding-left: 0.16em;
    font-size: 1.45em;
    letter-spacing: 0.16em;
    line-height: 1.55;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin-bottom: 0.4em;
    color: #667aac;
    font-size: 0.62em;
    line-height: 1.5;
}

h2.head::after {
    content: "✦";
    display: block;
    margin-top: 0.9em;
    color: #a28143;
    font-size: 0.52em;
    line-height: 1.5;
}

/* 只有编号、没有题名时，编号就是标题：放大并去掉为题名预留的间隔。 */
.part-number:only-child,
.volume-number:only-child,
h2.head span:only-child {
    margin-bottom: 0;
    font-size: 0.8em;
}

/* 目录沿用阅读器的文字色，只留一道金线，层级靠缩进区分。 */
nav#toc h1 {
    margin: 1.8em 0 1.2em;
    padding: 0 0 0.6em;
    border-bottom: 1px solid #a28143;
    font-size: 1.42em;
    letter-spacing: 0.24em;
    line-height: 1.5;
    text-align: left;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style: none;
    text-align: left;
}

nav#toc ol ol { padding-left: 1.4em; }
nav#toc li { margin: 0; line-height: 1.6; }

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: inherit;
    text-decoration: none;
}

@media (max-width: 480px) {
    body { padding-left: 0.9em; padding-right: 0.9em; }
    .opening { padding-left: 0; padding-right: 0; }
    h1.part-title { margin-top: 1.4em; font-size: 1.7em; }
    h1.volume-title { margin-top: 1.6em; font-size: 1.55em; }
    h2.head { margin-top: 2em; font-size: 1.35em; }
    nav#toc ol ol { padding-left: 1em; }
}
`,
});
