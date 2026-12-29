import { createNovelPreset } from "./shared.js";

export const ripplePreset = createNovelPreset({
    id: "ripple-novel",
    name: "微澜",
    description: "水墨青绿与舒展留白，像一阵风掠过静水，让故事从一圈微澜里慢慢醒来。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距舒展为 1.95。",
    sampleText: `苕溪深处有一座临水画阁，十年来水波不兴，草木自生。直到某个梅雨初歇的傍晚，一叶陌生的乌篷船误入芦苇深处，桨声轻落，惊动了一整湖沉睡的青绿。

第一部 烟水人间
溪畔人家习惯按水色分四时。春水微碧，夏水沉绿，待到白鹭栖满浅滩，整条溪便静得像一幅尚未落款的青绿长卷。

第一卷 听舟
沈砚在溪边修了七年古画，早已惯于同虫蛀的旧纸和寂静相对，以为往后余生，也不过如此一寸一寸慢慢过去。

第一章 惊荷
第一章 惊荷
午后骤雨来得急，去得也快。沈砚推开水阁的竹窗透气，湿润的草木香混着凉意扑面而来，檐角水珠滴进满池荷叶，叮咚作响，把一池浓绿敲出细碎的回音。远处芦苇荡里浮起一层薄薄的白雾，水色与天光交融在一处，天地间只剩下极轻的流水声，安稳得叫人忘了今夕何年。
就在这时，雾气深处忽然传来一声极缓的摇橹响。一叶窄窄的乌篷小舟拨开垂柳，慢慢滑进水阁下的浅湾。船头立着个穿月白长衫的年轻人，怀里用油布仔细护着一卷长画，肩头早已被方才那阵斜雨打湿。他抬起眼，望见二楼窗前静立的沈砚，先是一怔，旋即隔着一湾青水微微颔首，眉眼间带着长途跋涉后的倦意，却清朗得像刚洗过的玉。
小舟轻靠青苔石阶，船夫收了竹篙，问这处可是修补旧画的临溪阁。年轻人踏上湿漉漉的台阶，解开怀中油布时，一滴积在荷叶上的雨水恰巧坠落，在寂静无声的湖面漾开一圈极淡的涟漪。沈砚站在窗边看着那圈水纹慢慢荡远，漫过半池青萍，竟有片刻失神。七年来波澜不惊的日子，好像就从这一滴落水里，悄无声息地醒了过来。`,
    css: `/* 微澜：为长篇中文小说保留安静、通透的呼吸感。 */

body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.1em 2.5em;
    color: #283431;
    line-height: 1.95;
    text-align: justify;
    text-justify: inter-ideograph;
}

p {
    margin: 0.7em 0;
    line-height: 1.95;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

/* 让简介、部与卷各自像翻开新的一页，又不依赖重背景。 */
.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0 0.25em 2.4em;
}

h1,
h2 {
    color: #25332f;
    text-indent: 0;
    font-weight: normal;
    page-break-after: avoid;
    break-after: avoid;
    overflow-wrap: break-word;
}

h1.part-title {
    margin: 3.8em 0 2.1em;
    text-align: center;
    font-size: 2.15em;
    line-height: 1.55;
    letter-spacing: 0.2em;
}

.part-number,
.volume-number {
    display: inline-block;
    color: #5f827a;
    font-family: serif;
    font-size: 0.38em;
    font-weight: normal;
    letter-spacing: 0.42em;
    line-height: 1.5;
}

.part-number {
    margin: 0 0 1.7em 0.42em;
    padding-bottom: 0.9em;
    border-bottom: 1px solid #9eb9b1;
}

.part-name {
    display: inline-block;
    letter-spacing: 0.2em;
}

.opening--part p {
    color: #4d5c57;
    line-height: 2;
}

.opening--part::after,
.opening--volume::after {
    content: "~";
    display: block;
    margin-top: 2.4em;
    color: #7b9d94;
    font-size: 1.25em;
    letter-spacing: 0.4em;
    text-align: center;
}

h1.volume-title {
    margin: 4.6em 0 2.3em;
    text-align: center;
    font-size: 1.85em;
    line-height: 1.75;
    letter-spacing: 0.16em;
}

.volume-number {
    margin: 0 0 1.5em 0.42em;
    padding: 0.28em 0.1em 0.78em 0.52em;
    border-bottom: 1px solid #5f827a;
}

.volume-name {
    display: inline-block;
    font-size: 1.15em;
    letter-spacing: 0.24em;
}

.opening--volume p {
    max-width: 27em;
    margin: 1em auto;
    color: #4d5c57;
    line-height: 2;
}

h2.intro-title {
    margin: 3.3em 0 1.6em;
    padding: 0 0 0.75em 0.85em;
    border-left: 2px solid #5f827a;
    border-bottom: 1px solid #c4d2cb;
    color: #52746c;
    font-size: 1.45em;
    letter-spacing: 0.32em;
    line-height: 1.5;
    text-align: left;
}

.opening--intro p {
    color: #4d5c57;
    line-height: 2;
}

.opening--intro p:first-of-type {
    text-indent: 0;
}

.opening--intro::after {
    content: "· · ·";
    display: block;
    margin-top: 2.1em;
    color: #77978f;
    letter-spacing: 0.38em;
    text-align: center;
}

/* 章节标题保持克制：章号像水位标记，标题在其下安静落定。 */
h2.head {
    margin: 2.7em 0 1.2em;
    color: #273631;
    font-size: 1.48em;
    letter-spacing: 0.16em;
    line-height: 1.7;
    text-align: center;
}

h2.head span {
    display: inline-block;
    margin-bottom: 1em;
    padding: 0.25em 0.1em 0.62em 0.48em;
    border-bottom: 1px solid #7a9c93;
    color: #52746c;
    font-size: 0.62em;
    font-weight: normal;
    letter-spacing: 0.42em;
    line-height: 1.45;
}

h2.head::after {
    content: "";
    display: block;
    width: 2.8em;
    margin: 0.9em auto 0;
    border-top: 1px solid #c4d2cb;
}

@media (max-width: 480px) {
    body {
        padding-left: 0.75em;
        padding-right: 0.75em;
    }

    h1.part-title {
        font-size: 1.95em;
    }
}
`,
});
