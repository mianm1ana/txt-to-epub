import { parseBookSections } from "../utils/text.js";
import { createSectionXhtml } from "../utils/book-render.js";

const SHARED_PARSE_RULES = [
    "自动划分简介、部、卷、章节；支持部 → 卷 → 章，也支持部下直接分章、无部或无卷的小说。",
    "支持中文章号（含“正文/VIP卷”前缀）、Part/Volume/Vol./Chapter N、Prologue/Epilogue、番外和完本感言；更换部时重置卷归属。",
    "支持括号与对称装饰符标题（如【…】、=== … ===），过滤常见正文误判，合并正文开始前连续重复的同名标题。",
];

export function createNovelPreset({
    id,
    name,
    description,
    styleRule,
    sampleText,
    css,
    parse = parseBookSections,
    renderSection = createSectionXhtml,
}) {
    return {
        id,
        name,
        description,
        rules: [...SHARED_PARSE_RULES, styleRule],
        parse,
        renderSection,
        sampleText,
        css,
    };
}
