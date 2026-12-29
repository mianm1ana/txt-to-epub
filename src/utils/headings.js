/** 中文/阿拉伯数字字符类，解析与排版共用。 */
export const CHINESE_NUMBER = "一二三四五六七八九十百千万零〇两0-9";

/** 除“第X章”外可以单独作为章节标题的关键词，解析与排版共用。 */
export const SPECIAL_CHAPTER_CORE = "序章|序幕|序言|自序|楔子|引子|前言|终章|终幕|后记|尾声|Prologue|Epilogue|Interlude(?:\\s+\\d+)?";

/** 番外与完本感言，解析与排版共用。 */
export const EXTRA_CHAPTER_CORE = `(?:番外(?:篇[${CHINESE_NUMBER}]*|[${CHINESE_NUMBER}]+)?|完本感言|完结感言)`;

/** 卷 / 部标题核心（含英文 Volume / Vol. / Part）。 */
export const VOLUME_CORE = `(?:第\\s*[${CHINESE_NUMBER}]+\\s*[卷部]|Volume\\s+\\d+|Vol\\.?\\s*\\d+|Part\\s+\\d+)`;

/** 章节标题核心（含中文章号、Chapter N、特殊章节与番外）。 */
export const CHAPTER_CORE = `(?:第\\s*[${CHINESE_NUMBER}]+\\s*[章节回篇]|Chapter\\s+\\d+|${SPECIAL_CHAPTER_CORE}|${EXTRA_CHAPTER_CORE})`;

/** 网文 TXT 常见的章节前缀（如“正文 第一章”“VIP卷 第100章”）。 */
export const CHAPTER_PREFIX = "(?:正文卷?|VIP卷|公众卷)\\s+";

/** 标题编号与副标题之间允许的分隔符（不含中文句号，避免误伤正文）。 */
export const HEADING_SEPARATOR = "[：:、.\\-—–]";

const BRACKETED_HEADING_PATTERN = /^[【[［《]\s*(.*?)\s*[】\]］》]$/;
const FRAMED_HEADING_PATTERN = /^([=*\-—~])\1+\s*(.*?)\s*\1{2,}$/;

/** 剥离标题外层对称装饰符（如 === 第一章 ===、*** 序幕 ***）。 */
export function unwrapFramedHeading(title) {
    const match = title.match(FRAMED_HEADING_PATTERN);
    return match ? match[2].trim() : null;
}

/** 剥离标题外层成对括号或对称分隔符，供解析和排版共用。 */
export function unwrapHeadingDecorations(title) {
    const bracketed = title.match(BRACKETED_HEADING_PATTERN);
    if (bracketed) {
        return bracketed[1].trim();
    }
    const framed = unwrapFramedHeading(title);
    if (framed !== null) {
        return framed;
    }
    return title;
}
