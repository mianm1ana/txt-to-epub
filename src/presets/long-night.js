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
    css: `/* 长夜：不设纸色与正文色，交给阅读器的日夜模式；只用中明度的星图靛蓝与星火金作点缀，黑白底上都可读。 */
body {
    max-width: 37em;
    margin: 0 auto;
    padding: 0 1.25em 3.2em;
    font-family: serif;
    font-size: 100%;
    line-height: 1.94;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.8em 0;
    line-height: 1.94;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0.3em 0.45em 3em;
}

h1,
h2 {
    font-weight: normal;
    text-indent: 0;
    overflow-wrap: break-word;
    page-break-after: avoid;
    break-after: avoid;
}

/* 部首如夜航的方位标，轻微金线不干扰阅读。 */
h1.part-title {
    margin: 4.4em 0 2.2em;
    padding: 0.8em 0 0.8em 0.95em;
    border-left: 2px solid #b08d4a;
    font-size: 2.04em;
    letter-spacing: 0.2em;
    line-height: 1.64;
    text-align: left;
}

.part-number {
    display: inline-block;
    margin-bottom: 1.45em;
    color: #5a6fa0;
    font-size: 0.38em;
    letter-spacing: 0.42em;
    line-height: 1.5;
}

.part-name { letter-spacing: 0.2em; }
.opening--part p { line-height: 2; }
.opening--part::after {
    content: "✦";
    display: block;
    margin-top: 2.8em;
    color: #b08d4a;
    font-size: 0.8em;
    text-align: left;
}

/* 卷首置于细框中，像天文台的观测卡。 */
h1.volume-title {
    margin: 4.8em 0 2.5em;
    padding: 1.35em 0.7em;
    border-top: 1px solid #a8894f;
    border-bottom: 1px solid #a8894f;
    font-size: 1.8em;
    letter-spacing: 0.18em;
    line-height: 1.7;
    text-align: center;
}

.volume-number {
    display: inline-block;
    margin: 0 0 1.35em 0.4em;
    color: #5a6fa0;
    font-size: 0.46em;
    letter-spacing: 0.43em;
    line-height: 1.5;
}

.volume-name { display: inline-block; font-size: 1.15em; letter-spacing: 0.24em; }
.opening--volume p { line-height: 2; }

h2.intro-title {
    margin: 3.6em 0 1.9em;
    padding: 0 0 0.7em;
    border-bottom: 1px solid #a8894f;
    color: #5a6fa0;
    font-size: 1.46em;
    letter-spacing: 0.3em;
    line-height: 1.55;
    text-align: left;
}

.opening--intro p { line-height: 2; }
.opening--intro p:first-of-type { text-indent: 0; }
.opening--intro::after {
    content: "·  ✦  ·";
    display: block;
    margin-top: 2.4em;
    color: #b08d4a;
    font-size: 0.78em;
    letter-spacing: 0.35em;
    text-align: center;
}

/* 章节使用远处星光般的微小编号，正文始终是画面的主角。 */
h2.head {
    margin: 3em 0 1.5em;
    font-size: 1.48em;
    letter-spacing: 0.16em;
    line-height: 1.7;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin-bottom: 0.98em;
    color: #5a6fa0;
    font-size: 0.62em;
    letter-spacing: 0.38em;
    line-height: 1.45;
}

h2.head::after {
    content: "✦";
    display: block;
    margin: 0.95em auto 0;
    color: #b08d4a;
    font-size: 0.55em;
}

@media (max-width: 480px) {
    body { padding-left: 0.8em; padding-right: 0.8em; }
    h1.part-title { font-size: 1.86em; }
    h1.volume-title { font-size: 1.63em; }
}
`,
});
