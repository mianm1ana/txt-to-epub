import { parseBookSections } from "../utils/text.js";
import { normalizeSections } from "../utils/hierarchy.js";
import { createSectionXhtml } from "../utils/book-render.js";

const SHARED_PARSE_RULES = [
    "自动划分简介、部、卷、章节；支持部 → 卷 → 章，也支持部下直接分章、无部或无卷的小说。",
    "支持中文章号、Chapter N、番外和完本感言；更换部时重置卷归属。",
    "支持括号标题，过滤常见正文误判，合并正文开始前连续重复的同名标题。",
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
        // Local chapter edits rely on normalized ancestry. The built-in parser already guarantees it.
        parse: parse === parseBookSections ? parse : function (...args) {
            return normalizeSections(parse.apply(this, args));
        },
        renderSection,
        sampleText,
        css,
    };
}
