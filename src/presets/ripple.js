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

/* 不设底色，纸色交给阅读器；字体只作回退，不嵌入。 */
body {
    max-width: 36em;
    margin: 0 auto;
    padding: 0 1.1em 2.5em;
    color: #283431;
    font-family: "Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", "STSong", "SimSun", serif;
    line-height: 1.95;
    text-align: justify;
    text-justify: inter-ideograph;
    -webkit-line-break: strict;
    line-break: strict;
}

p {
    margin: 0.6em 0;
    line-height: 1.95;
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

/* 让简介、部与卷各自像翻开新的一页，又不依赖重背景。 */
.opening {
    max-width: 31em;
    margin: 0 auto;
    padding: 0 0.25em 2em;
}

.opening p {
    color: #4d5c57;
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

/*
 * 光学居中：字距会在每行末尾多留一格，使文字偏左。
 * 标题以等量 padding-left 抵消；编号自带字距，左内边距多加一格，
 * 再用 margin-right 抵去标题的补偿（标题字距 ÷ 编号字号）。
 */
h1.part-title,
h1.volume-title,
h2.head {
    text-align: center;
}

.part-number,
.volume-number,
h2.head span {
    display: inline-block;
    color: #456a61;
    font-weight: normal;
    letter-spacing: 0.3em;
    line-height: 1.5;
}

/* 部首：编号下一道浅青水线，部名在其下舒展。 */
h1.part-title {
    margin: 2.2em 0 1.1em;
    padding-left: 0.16em;
    font-size: 2.05em;
    line-height: 1.45;
    letter-spacing: 0.16em;
}

.part-number {
    margin: 0 0.364em 0.9em 0;
    padding: 0 0.8em 0.7em 1.1em;
    border-bottom: 1px solid #9eb9b1;
    font-size: 0.44em;
}

/* 卷首：底细线更短更深，与部首的浅水线区分。 */
h1.volume-title {
    margin: 2.3em 0 1.1em;
    padding-left: 0.14em;
    font-size: 1.8em;
    line-height: 1.5;
    letter-spacing: 0.14em;
}

.volume-number {
    margin: 0 0.28em 0.8em 0;
    padding: 0 0.2em 0.5em 0.5em;
    border-bottom: 1px solid #5f827a;
    font-size: 0.5em;
}

.opening--volume p {
    max-width: 25em;
    margin: 0.6em auto;
    padding: 0 0.75em;
}

/* 导语末的一痕水纹。 */
.opening--part::after,
.opening--volume::after {
    content: "~";
    display: block;
    margin-top: 1.4em;
    color: #55756d;
    font-size: 1.1em;
    line-height: 1.5;
    text-align: center;
}

h2.intro-title {
    margin: 2.2em 0 1.1em;
    padding: 0 0 0.5em 0.75em;
    border-left: 2px solid #5f827a;
    border-bottom: 1px solid #c4d2cb;
    color: #456a61;
    font-size: 1.4em;
    letter-spacing: 0.24em;
    line-height: 1.5;
    text-align: left;
}

.opening--intro p:first-of-type {
    text-indent: 0;
}

.opening--intro::after {
    content: "· · ·";
    display: block;
    margin-top: 1.6em;
    padding-left: 0.3em;
    color: #55756d;
    letter-spacing: 0.3em;
    line-height: 1.5;
    text-align: center;
}

/* 章节标题保持克制：章号像水位标记，标题在其下安静落定。 */
h2.head {
    margin: 2.1em 0 1.2em;
    padding-left: 0.12em;
    font-size: 1.45em;
    letter-spacing: 0.12em;
    line-height: 1.5;
}

h2.head span {
    margin: 0 0.194em 0.65em 0;
    padding: 0 0.2em 0.45em 0.5em;
    border-bottom: 1px solid #7a9c93;
    font-size: 0.62em;
}

h2.head::after {
    content: "";
    display: block;
    position: relative;
    left: -0.06em;
    width: 2.4em;
    margin: 0.7em auto 0;
    border-top: 1px solid #c4d2cb;
}

/* 只有编号、没有名字时，编号本身就是标题：放大并收起多余间距。 */
.part-number:only-child {
    margin: 0 0.229em 0 0;
    font-size: 0.7em;
}

.volume-number:only-child {
    margin: 0 0.187em 0 0;
    font-size: 0.75em;
}

h2.head span:only-child {
    margin: 0 0.141em 0 0;
    padding-bottom: 0;
    border-bottom: 0;
    font-size: 0.85em;
}

/* 目录：只用缩进与字色分出部、卷、章。 */
nav#toc {
    max-width: 31em;
    margin: 0 auto;
    text-align: left;
}

nav#toc h1 {
    margin: 1.6em 0 1em;
    padding: 0 0 0.5em 0.3em;
    border-bottom: 1px solid #c4d2cb;
    font-size: 1.45em;
    letter-spacing: 0.3em;
    line-height: 1.5;
    text-align: center;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style-type: none;
}

nav#toc ol ol {
    margin: 0 0 0.5em;
    padding-left: 1.25em;
}

nav#toc li {
    margin: 0;
    padding: 0;
}

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: #283431;
    line-height: 1.6;
    text-decoration: none;
}

nav#toc ol ol a {
    color: #456a61;
}

@media (max-width: 480px) {
    body {
        padding-left: 0.75em;
        padding-right: 0.75em;
    }

    h1.part-title {
        margin-top: 1.9em;
        font-size: 1.8em;
    }

    h1.volume-title {
        margin-top: 2em;
        font-size: 1.62em;
    }

    h2.head {
        margin-top: 1.8em;
        font-size: 1.36em;
    }

    .opening--volume p {
        padding: 0 0.5em;
    }
}
`,
});
