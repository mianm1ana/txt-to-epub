import { createNovelPreset } from "./shared.js";

export const classicPreset = createNovelPreset({
    id: "classic-novel",
    name: "欲语",
    description: "暗红如旧梦，红妆照故人；有些话等到想说时，只剩下泪先流。",
    styleRule: "没有标题时保留为一个正文章节；正文首行缩进两字，行距 1.8。",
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
    css: `body {
    line-height: 1.8;
    text-align: justify;
}

p {
    text-indent: 2em;
    line-height: 1.8;
    margin: 0.8em 0;
}

h1 {
    font-size: 1.5em;
    line-height: 1.2;

    text-align: center;
    text-indent: 0;

    font-weight: bold;

    margin: 1em 0;
}

/* 同一暗红色系，简介为导读页、卷首为扉页，正文保留印签。 */
.opening {
    max-width: 32em;
    margin: 0 auto;
    padding: 0 1em 2em;
}

/* 部首页：偏左的篇章扉页；卷首保持居中的细线风格。 */
h1.part-title {
    margin: 2.8em 0 1.5em;
    padding: 0.3em 0 0.3em 0.7em;
    border-left: 3px solid #8b3a3a;
    font-size: 2.2em;
    line-height: 1.6;
    text-align: left;
    color: #333;
    overflow-wrap: break-word;
    page-break-after: avoid;
    break-after: avoid;
}

.part-number {
    display: inline-block;
    margin-bottom: 1.8em;
    font-size: 0.38em;
    font-weight: normal;
    letter-spacing: 0.3em;
    color: #8b3a3a;
}

.part-name { letter-spacing: 0.12em; }
.opening--part p { color: #555; line-height: 1.9; }

h1.volume-title {
    margin: 3.5em 0 1.8em;
    padding: 0;
    font-size: 1.8em;
    line-height: 1.7;
    letter-spacing: 0.15em;
    text-align: center;
    text-indent: 0;
    color: #333;
    page-break-after: avoid;
    break-after: avoid;
}

.volume-number {
    display: inline-block;
    padding: 0 0 0.65em;
    margin-bottom: 1.6em;
    border-bottom: 1px solid #8b3a3a;
    color: #8b3a3a;
    letter-spacing: 0.35em;
    font-size: 0.5em;
    font-weight: normal;
    line-height: 1.5;
}

.volume-name {
    font-size: 1.2em;
    letter-spacing: 0.25em;
    overflow-wrap: break-word;
}

h1.volume-title::after {
    content: "";
    display: block;
    width: 1px;
    height: 1.6em;
    margin: 1em auto 0;
    border-left: 1px solid #8b3a3a;
}

.opening--volume p {
    max-width: 26em;
    margin: 1em auto;
    color: #555;
    line-height: 1.9;
}

h2.intro-title {
    margin: 2.8em 0 1.5em;
    padding-bottom: 0.7em;
    border-bottom: 1px solid #c9b5b1;
    text-align: left;
    font-size: 1.5em;
    letter-spacing: 0.25em;
}

.intro-title span {
    color: #8b3a3a;
    font-weight: normal;
    line-height: 1.5;
}

.opening--intro p {
    line-height: 1.9;
    margin: 1em 0;
}

.opening--intro p:first-of-type {
    text-indent: 0;
    color: #555;
}

.opening--intro::after {
    content: "";
    display: block;
    width: 2.8em;
    margin: 2em 0 0;
    border-top: 1px solid #8b3a3a;
}


h2 {
    margin: 2em 0 2em;

    text-align: center;
    text-indent: 0;

    font-size: 1.4em;
    font-weight: bold;

    color: #333;

    letter-spacing: 0.15em;

    line-height: 1.5;

    page-break-after: avoid;
    break-after: avoid;
}


/* 红色章节编号 */

h2.head span {
    display: inline-block;

    padding: 0.15em 0.6em;

    margin-bottom: 0.8em;

    color: #fff;

    background-color: #8b3a3a;

    font-size: 0.7em;

    font-weight: normal;

    line-height: 1.5;
}`,
});
