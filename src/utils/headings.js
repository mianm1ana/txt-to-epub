/** 中文/阿拉伯数字字符类（含全角数字），解析与排版共用。 */
export const CHINESE_NUMBER = "一二三四五六七八九十百千万零〇两0-9０-９";

const SPECIAL_CHAPTER_CORE = "序章|序幕|序言|自序|楔子|引子|前言|终章|终幕|后记|尾声|Prologue|Epilogue|Interlude(?:\\s+\\d+)?";

const EXTRA_CHAPTER_CORE = `(?:番外(?:篇[${CHINESE_NUMBER}]*|[${CHINESE_NUMBER}]+)?|完本感言|完结感言)`;

/** 卷 / 部标题核心（含英文 Volume / Vol. / Part）。 */
export const VOLUME_CORE = `(?:第\\s*[${CHINESE_NUMBER}]+\\s*[卷部]|Volume\\s+\\d+|Vol\\.?\\s*\\d+|Part\\s+\\d+)`;

/** 章节标题核心（含中文章号、Chapter N、特殊章节与番外）。 */
export const CHAPTER_CORE = `(?:第\\s*[${CHINESE_NUMBER}]+\\s*[章节回篇]|Chapter\\s+\\d+|${SPECIAL_CHAPTER_CORE}|${EXTRA_CHAPTER_CORE})`;

/** 网文 TXT 常见的章节前缀（如“正文 第一章”“VIP卷 第100章”）。 */
export const CHAPTER_PREFIX = "(?:正文卷?|VIP卷|公众卷)\\s+";

/** 标题编号与副标题之间允许的分隔符（不含中文句号，避免误伤正文）。 */
export const HEADING_SEPARATOR = "[：:、.\\-—–]";

const COMPACT_BRACKET_PATTERN = /^(?:【\s*(.*?)\s*】|\[\s*(.*?)\s*\]|［\s*(.*?)\s*］)$/;
const BRACKETED_HEADING_PATTERN = /^(?:【\s*(.*?)\s*】|\[\s*(.*?)\s*\]|［\s*(.*?)\s*］|《\s*(.*?)\s*》)$/;
const FRAMED_HEADING_PATTERN = /^([=*\-—~])\1+\s*(.*?)\s*\1{2,}$/;

function unwrapFramedHeading(title) {
    const match = title.match(FRAMED_HEADING_PATTERN);
    return match ? match[2].trim() : null;
}

/** 剥离成对非书名号括号（【…】、[…]、［…］），供紧凑括号标题匹配。 */
export function unwrapCompactBracketHeading(title) {
    const match = title.match(COMPACT_BRACKET_PATTERN);
    return match ? (match[1] ?? match[2] ?? match[3]).trim() : null;
}

/** 剥离标题外层成对括号或对称分隔符，供解析和排版共用。 */
export function unwrapHeadingDecorations(title) {
    const bracketed = title.match(BRACKETED_HEADING_PATTERN);
    if (bracketed) {
        return (bracketed[1] ?? bracketed[2] ?? bracketed[3] ?? bracketed[4]).trim();
    }
    const framed = unwrapFramedHeading(title);
    if (framed !== null) {
        return framed;
    }
    return title;
}
