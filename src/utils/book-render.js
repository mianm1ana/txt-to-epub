import { SPECIAL_CHAPTER_CORE } from './headings.js';

// eslint-disable-next-line no-control-regex
const invalidXmlChars = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
const needsXmlEscape = new RegExp(`${invalidXmlChars.source}|[&<>"']`);

/**
 * 把文本里的特殊字符转成XML/HTML安全写法
 * 防止书名,章节名,正文里的<> & ” ’ 破坏EPUB的XML结构
 */
export function escapeXml(value = "") {
    let text = String(value);
    if (!needsXmlEscape.test(text)) return text;

    text = text.replace(invalidXmlChars, "");
    // 只替换实际出现的字符，先处理 &，避免二次转义后面生成的实体。
    if (text.includes("&")) text = text.replace(/&/g, "&amp;");
    if (text.includes("<")) text = text.replace(/</g, "&lt;");
    if (text.includes(">")) text = text.replace(/>/g, "&gt;");
    if (text.includes('"')) text = text.replace(/"/g, "&quot;");
    if (text.includes("'")) text = text.replace(/'/g, "&apos;");
    return text;
}

/**
 * 根据内容类型生成标题。
 * 章节标题可拆成“章节编号 + 标题”，用于红色编号样式。
 */
function createSectionHeading(section) {
    if (section.type === "volume" || section.type === "part") {
        const prefix = section.type;
        const title = section.title.replace(/^[【[［《]\s*(.*?)\s*[】\]］》]$/, "$1");
        const match = title.match(/^(第[一二三四五六七八九十百千万零〇两0-9]+[卷部])(?:[：:]\s*|\s+)?(.*)$/);
        if (match) {
            const subtitle = match[2].trim();
            return `<h1 class="${prefix}-title"><span class="${prefix}-number">${escapeXml(match[1])}</span>${subtitle ? `<br/><span class="${prefix}-name">${escapeXml(subtitle)}</span>` : ""}</h1>`;
        }
        return `<h1 class="${prefix}-title">${escapeXml(section.title)}</h1>`;
    }

    if (section.type === "chapter") {
        const title = section.title.replace(/^[【[［《]\s*(.*?)\s*[】\]］》]$/, "$1");
        const chapterTitlePattern = /^(第[一二三四五六七八九十百千万零〇两0-9]+[章节回篇]|Chapter\s+\d+)(?:[：:]\s*|\s+)?(.*)$/i;
        const specialChapterTitlePattern = new RegExp(`^(${SPECIAL_CHAPTER_CORE}|番外(?:篇[一二三四五六七八九十百千万零〇两0-9]*|[一二三四五六七八九十百千万零〇两0-9]+)?|完本感言|完结感言)(?:[：:]\\s*|\\s+)?(.*)$`, "i");
        const match =
            title.match(chapterTitlePattern) ||
            title.match(specialChapterTitlePattern);

        if (match) {
            const chapterNumber = escapeXml(match[1]);
            const subtitle = escapeXml(match[2].trim());
            const subtitleHtml = subtitle ? `<br/>${subtitle}` : "";

            return `<h2 class="head"><span>${chapterNumber}</span>${subtitleHtml}</h2>`;
        }

        return `<h2 class="head">${escapeXml(section.title)}</h2>`;
    }

    return `<h2 class="intro-title"><span>${escapeXml(section.title)}</span></h2>`;
}

/**
 * 把简介、卷或章转成 EPUB 需要的 XHTML 文件内容。
 * 卷使用 h1，简介和章使用 h2。
 * @param {{type: string, title: string, paragraphs: string[]}} section
 * @param {number} index - 内容序号（从 0 开始）
 */
export function createSectionXhtml(section, index) {
    const paragraphs = section.paragraphs
        .map((paragraph) => `<p>${escapeXml(paragraph)}</p>`)
        .join("\n");

    const heading = createSectionHeading(section);

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html
  xmlns="http://www.w3.org/1999/xhtml"
  xml:lang="zh-CN"
  lang="zh-CN"
>
  <head>
    <meta charset="UTF-8"/>
    <title>${escapeXml(section.title)}</title>
    <link rel="stylesheet" type="text/css" href="style.css"/>
  </head>
  <body>
    <section id="section-${index + 1}"${['intro', 'part', 'volume'].includes(section.type) ? ` class="opening opening--${section.type}"` : ""}>
      ${heading}
      ${paragraphs}
    </section>
  </body>
</html>`;
}
