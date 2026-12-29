import { createNovelPreset } from "./shared.js";

export const longNightPreset = createNovelPreset({
    id: "long-night-novel",
    name: "长夜",
    description: "长夜未尽，星火不熄；为那些在黑暗里仍向远方走去的人。",
    styleRule: "没有标题时保留为一个正文章节；不设底色与正文色，靛蓝与星火金点缀在日间、夜间模式下都清晰可读。",
    sampleText: `这是一个关于长夜与灯火的故事。世界快要熄灭的时候，总会有一些并不强大的人，站在风里，替别人把火种藏进掌心。

第一部 北山无眠
山顶的旧天文台荒废多年，圆顶生了锈，松林在夜风里起伏，像黑色的潮水一遍遍拍打山脊。

第一卷 观星人
父亲的观测簿写满了陌生星名，最后一页只有一行字：如果北方的星熄灭了，不要相信黎明还会自己来。

第一章 星火
第一章 星火
深夜，整座山忽然断了电。她点亮桌上的煤油灯，火光映在铜制望远镜上，微弱得像一颗掉进尘埃里的星。
山下的城镇也一片漆黑。很久以前，人们说北山的天文台能看见世界尽头的战争；如今战争真的越过了北方的荒原，可城里的人还是按时吃饭、睡觉、抱怨天气，仿佛那些遥远的事永远不会落到自己头上。她想起父亲守在这里的那些夜晚。他说真正可怕的不是黑暗，而是人们在黑暗里彼此松开了手。那时候她觉得这话像老人的唠叨，现在才知道，有些话要等一个人站在风口上，才会听懂。
凌晨将近，云层裂开一道缝，第一颗星从天幕深处亮起来。她推开天文台的门，寒风灌进衣领，吹得灯焰几乎熄灭；她用手护住它，望向山下无边的黑。长夜仍未结束。可总得有人先亮着。`, 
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
