import {
    CHAPTER_CORE,
    CHAPTER_PREFIX,
    CHINESE_NUMBER,
    HEADING_SEPARATOR,
    VOLUME_CORE,
    unwrapCompactBracketHeading,
    unwrapHeadingDecorations,
} from './headings.js';

// 实际是 GBK 的文本按 UTF-8 解码时，替换字符占非 ASCII 字符的大半；
// 只是夹带少量坏字节的 UTF-8 文本远低于此。
const MAXIMUM_REPLACEMENT_RATIO = 0.1;

function isMostlyUtf8(bytes) {
    const decoder = new TextDecoder("utf-8");
    const chunkSize = 1 << 16;
    let replaced = 0;
    let nonAscii = 0;
    // 分块统计，避免为试探编码多保留一份全文。
    for (let start = 0; start < bytes.length; start += chunkSize) {
        const chunk = decoder.decode(bytes.subarray(start, start + chunkSize), { stream: true });
        for (let index = 0; index < chunk.length; index++) {
            const code = chunk.charCodeAt(index);
            if (code > 0x7F) nonAscii++;
            if (code === 0xFFFD) replaced++;
        }
    }
    return replaced <= nonAscii * MAXIMUM_REPLACEMENT_RATIO;
}

/**
 * 解码 TXT，并尽量自动识别编码
 * @param {ArrayBuffer} buffer - 用户上传的 .txt 文件内容
 * @param {string} encoding - "auto" 或 TextDecoder 支持的编码名
 * @returns {string} 解码后的纯文本
 */
export function decodeTxt(buffer, encoding = "auto") {
    if (encoding !== "auto") {
        return new TextDecoder(encoding).decode(buffer);
    }

    const bytes = new Uint8Array(buffer);
    if (bytes[0] === 0xFF && bytes[1] === 0xFE) return new TextDecoder("utf-16le").decode(buffer);
    if (bytes[0] === 0xFE && bytes[1] === 0xFF) return new TextDecoder("utf-16be").decode(buffer);

    // fatal: true 表示遇到非法字节就报错
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    } catch {
        // 少量坏字节不应让整本书乱码；其余按中文最常见的 GB18030（兼容 GBK）解码。
        return new TextDecoder(isMostlyUtf8(bytes) ? "utf-8" : "gb18030").decode(buffer);
    }
}

// 常见盗版站/抓取工具插入的广告行。
const SCRAPED_JUNK_PATTERNS = [
    /^点击下载本站APP/,
    /^已加入书签$/,
    /^下载免费读$/,
    /^为您提供大神.+最快更新/,
    /提醒您：看完记得收藏/,
    /^。\.$/,
];
const SPLIT_MARKER = /[（(]本章未完[！!]?[）)]/;
// 只拦截长分隔线，保留 “***” “——” 这类场景转换符。
const SEPARATOR_LINE = /^[-=_]{6,}$/;

function isScrapedJunkLine(line) {
    return SCRAPED_JUNK_PATTERNS.some((pattern) => pattern.test(line));
}

/**
 * @typedef {Object} BookSection
 * @property {"intro" | "part" | "volume" | "chapter"} type
 * @property {string} title
 * @property {string[]} paragraphs
 */

const MAXIMUM_HEADING_LENGTH = 80;
const PART_HEADING_PATTERN = new RegExp(`^(?:第\\s*[${CHINESE_NUMBER}]+\\s*部|Part\\s+\\d+)`, "i");

function createHeadingPatterns(core, prefix = "") {
    const optionalPrefix = prefix ? `(?:${prefix})?` : "";
    return {
        compact: new RegExp(`^${optionalPrefix}${core}(?:$|(?<![A-Za-z]).*)`, "i"),
        exact: new RegExp(`^${optionalPrefix}${core}$`, "i"),
        separated: new RegExp(`^${optionalPrefix}${core}\\s*${HEADING_SEPARATOR}\\s*\\S.*$`, "i"),
        spaced: new RegExp(`^${optionalPrefix}${core}\\s+\\S.*$`, "i"),
    };
}

const HEADING_PATTERNS = {
    volume: createHeadingPatterns(VOLUME_CORE),
    chapter: createHeadingPatterns(CHAPTER_CORE, CHAPTER_PREFIX),
};

function isLikelyHeading(line, type, standalone = false) {
    if (line.length > MAXIMUM_HEADING_LENGTH) {
        return false;
    }

    const patterns = HEADING_PATTERNS[type];
    const compact = unwrapCompactBracketHeading(line);
    if (compact !== null) {
        const checkedCompact = standalone ? compact.replace(/。$/, "") : compact;
        return Boolean(checkedCompact) && !/[。；;]/.test(checkedCompact) && patterns.compact.test(checkedCompact);
    }

    const candidate = unwrapHeadingDecorations(line);
    if (!candidate) {
        return false;
    }

    // 普通正文句子常带句号或分号，不应被当作标题。
    // 例外：顶格、前后都是空行的标题允许以单个句号结尾（如“第七十章 欲望的局限，原罪的诅咒。”）。
    const checked = standalone ? candidate.replace(/。$/, "") : candidate;
    if (/[。；;]/.test(checked)) {
        return false;
    }

    if (patterns.exact.test(checked) || patterns.separated.test(checked)) {
        return true;
    }

    // 空格本身也是标题编号和标题正文之间的明确分隔符。
    return patterns.spaced.test(checked);
}

/**
 * 把整本 TXT 拆成“简介 / 部 / 卷 / 章”。
 *
 * 规则：
 * 1. 第一个卷或章标题之前的内容是简介。
 * 2. “第X部”是部，“第X卷”是卷。
 * 3. “第X章/节/回/篇”、Chapter N、序章等是章节。
 * 4. 没有任何结构标题时，整本书作为一个“正文”章节。
 *
 * @param {string} text - 整本书的纯文本
 * @returns {BookSection[]}
 */
export function parseBookSections(text) {
    // 只保留一行前瞻，避免同时分配换行归一化后的全文和整本书的行数组。
    const newline = /\r\n?|\n/g;
    let start = 0;
    function readLine() {
        if (start >= text.length) return "";
        const match = newline.exec(text);
        const line = text.slice(start, match?.index ?? text.length);
        start = match ? newline.lastIndex : text.length;
        return line;
    }

    /** @type {BookSection[]} */
    const sections = [];
    const beforeFirstHeading = [];

    let currentSection = null;

    function normalizeHeading(title) {
        return title
            .normalize("NFKC")
            .replace(/\s+/g, " ")
            .trim()
            .toLocaleLowerCase();
    }

    function isRepeatedEmptyHeading(type, title) {
        return currentSection?.type === type
            && currentSection.paragraphs.length === 0
            && normalizeHeading(currentSection.title) === normalizeHeading(title);
    }

    function addIntroIfNeeded() {
        if (beforeFirstHeading.length === 0) {
            return;
        }

        sections.push({
            type: "intro",
            title: "简介",
            paragraphs: [...beforeFirstHeading],
        });
        beforeFirstHeading.length = 0;
    }

    function appendParagraph(paragraph) {
        if (currentSection) {
            currentSection.paragraphs.push(paragraph);
        } else {
            beforeFirstHeading.push(paragraph);
        }
    }

    let pendingSplitLine = null;

    let chapterKey;
    let nextLine = readLine();
    let previousBlank = true;
    while (nextLine || start < text.length) {
        const rawLine = nextLine;
        nextLine = readLine();
        let line = rawLine.trim();
        const precededByBlank = previousBlank;

        if (!line) {
            previousBlank = true;
            continue;
        }

        // 盗版站抓取残留：广告行直接丢弃。
        if (isScrapedJunkLine(line)) {
            continue;
        }

        // 正文中缩进的、与当前章节同名的标题（抓取站在章内/章末重复插入）直接丢弃。
        if (currentSection?.type === "chapter" && /^\s/.test(rawLine)) {
            const mirrored = normalizeHeading(line.replace(/免费阅读\.?$/, "").replace(/。$/, ""));
            chapterKey ??= normalizeHeading(currentSection.title);
            if (mirrored === chapterKey) {
                continue;
            }
        }

        // 长分隔线（如 “------------”）是 TXT 章节分隔的格式残留，不进正文。
        if (SEPARATOR_LINE.test(line)) {
            continue;
        }

        previousBlank = false;

        // “(本章未完！)”把一句话截成两半：去掉标记，与下一行正文拼回去。
        if (SPLIT_MARKER.test(line)) {
            const rest = line.replace(SPLIT_MARKER, "").trim();
            if (rest) {
                pendingSplitLine = (pendingSplitLine ?? "") + rest;
            }
            continue;
        }

        const standalone = !/^\s/.test(rawLine)
            && precededByBlank && !nextLine.trim();
        const isVolumeHeading = isLikelyHeading(line, "volume");
        const isChapterHeading = !isVolumeHeading && isLikelyHeading(line, "chapter", standalone);

        if (pendingSplitLine !== null) {
            if (isVolumeHeading || isChapterHeading) {
                appendParagraph(pendingSplitLine);
                pendingSplitLine = null;
            } else {
                appendParagraph(pendingSplitLine + line);
                pendingSplitLine = null;
                continue;
            }
        }

        if (isVolumeHeading) {
            const type = PART_HEADING_PATTERN.test(unwrapHeadingDecorations(line)) ? "part" : "volume";
            addIntroIfNeeded();

            // 部分 TXT 会把同一个标题连续保存两次。此时保留第一条，
            // 但有正文分隔的同名卷仍按两个独立结构处理。
            if (isRepeatedEmptyHeading(type, line)) {
                continue;
            }

            currentSection = {
                type,
                title: line,
                paragraphs: [],
            };
            sections.push(currentSection);
            continue;
        }

        if (isChapterHeading) {
            line = line.replace(/。(?=\s*(?:[=*\-—~]{2,}|[】\]］》])?$)/, "");
            addIntroIfNeeded();

            // 只折叠正文开始前连续出现的同名标题，避免误删真正的同名章节。
            // NFKC 和空白归一化可兼容全角空格、全角数字等常见 TXT 差异。
            if (isRepeatedEmptyHeading("chapter", line)) {
                continue;
            }

            chapterKey = undefined;
            currentSection = {
                type: "chapter",
                title: line,
                paragraphs: [],
            };
            sections.push(currentSection);
            continue;
        }

        appendParagraph(line);
    }

    if (pendingSplitLine !== null) {
        appendParagraph(pendingSplitLine);
    }

    if (!currentSection && beforeFirstHeading.length > 0) {
        return [{
            type: "chapter",
            title: "正文",
            paragraphs: beforeFirstHeading,
        }];
    }

    return sections;
}
