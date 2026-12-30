import { parseBookSections } from "../utils/text.js";
import { createSectionXhtml } from "../utils/book-render.js";

const SHARED_PARSE_RULES = [
    "自动划分简介、部、卷、章节；没有标题时保留为一个正文章节。支持部 → 卷 → 章，也支持部下直接分章、无部或无卷的小说。",
    "支持中文章号（含“正文/VIP卷”前缀）、Part/Volume/Vol./Chapter N、Prologue/Epilogue、番外和完本感言；更换部时重置卷归属。",
    "支持括号与对称装饰符标题（如【…】、=== … ===），过滤常见正文误判，合并正文开始前连续重复的同名标题。",
];

const SHARED_BASE_CSS = `body {
    margin: 0 auto;
    font-size: 100%;
    text-align: justify;
    text-justify: inter-ideograph;
    overflow-wrap: break-word;
    -webkit-line-break: strict;
    line-break: strict;
}

p {
    text-indent: 2em;
    orphans: 2;
    widows: 2;
}

.opening {
    margin: 0 auto;
}

.opening--intro p:first-of-type {
    text-indent: 0;
}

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

.part-number,
.volume-number,
h2.head span {
    display: inline-block;
}

nav#toc h1 {
    line-height: 1.5;
}

nav#toc ol {
    margin: 0;
    padding: 0;
    list-style: none;
    text-align: left;
}

nav#toc ol ol {
    padding-left: 1.4em;
}

nav#toc li {
    margin: 0;
    line-height: 1.6;
}

nav#toc a {
    display: block;
    padding: 0.25em 0;
    color: inherit;
    text-decoration: none;
}
`;

export function createNovelPreset({
    id,
    name,
    description,
    styleRule,
    sampleText,
    css,
}) {
    return {
        id,
        name,
        description,
        rules: [...SHARED_PARSE_RULES, styleRule],
        parse: parseBookSections,
        renderSection: createSectionXhtml,
        sampleText,
        css: `${SHARED_BASE_CSS}\n${css}`,
    };
}
