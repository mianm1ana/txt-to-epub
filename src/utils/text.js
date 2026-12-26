import { normalizeSections } from './hierarchy.js';
import { SPECIAL_CHAPTER_CORE } from './headings.js';

/**
 * 读取用户选择的TXT文件,并尽量自动识别编码
 * @param {File} file - 用户上传的 .txt 文件
 * @param {string} encoding - "auto" | "utf-8" | "gb18030" 等
 * @returns {Promise<string>} 解码后的纯文本
 */
export async function decodeTxtFile(file, encoding = "auto") {
    const buffer = await file.arrayBuffer();

    if (encoding !== "auto") {
        return new TextDecoder(encoding).decode(buffer);
    }

    //自动模式: 优先尝试UTF-8(fatal: true 表示遇到非法字节就报错)
    try {
        return new TextDecoder("utf-8", {
            fatal: true,
        }).decode(buffer);
    } catch {
        // UTF-8 失败,就按中文最常见的GB18030(兼容GBK) 解码
        return new TextDecoder("gb18030").decode(buffer);
    }
}

// 常见盗版站/抓取工具插入的广告行。
const SCRAPED_JUNK_LINE = /^(?:点击下载本站APP|已加入书签$|下载免费读$|为您提供大神.+最快更新|。\.$)/;
const SPLIT_MARKER = /[（(]本章未完[！!]?[）)]/;
// 只拦截长分隔线，保留 “***” “——” 这类场景转换符。
const SEPARATOR_LINE = /^[-=_]{6,}$/;

function isScrapedJunkLine(line) {
    return SCRAPED_JUNK_LINE.test(line) || line.includes("提醒您：看完记得收藏");
}

/**
 * @typedef {Object} BookSection
 * @property {"intro" | "part" | "volume" | "chapter"} type
 * @property {string} title
 * @property {string} volumeTitle
 * @property {string} partTitle
 * @property {string[]} paragraphs
 */

const CHINESE_NUMBER = "一二三四五六七八九十百千万零〇两0-9";
const VOLUME_CORE = `第[${CHINESE_NUMBER}]+[卷部]`;
const EXTRA_CHAPTER_CORE = `(?:番外(?:篇[${CHINESE_NUMBER}]*|[${CHINESE_NUMBER}]+)?|完本感言|完结感言)`;
const CHAPTER_CORE = `(?:第[${CHINESE_NUMBER}]+[章节回篇]|Chapter\\s+\\d+|${SPECIAL_CHAPTER_CORE}|${EXTRA_CHAPTER_CORE})`;
const MAXIMUM_HEADING_LENGTH = 80;
const HEADING_OPEN = "[【\\[［《]";
const HEADING_START = new RegExp(`^(?:${HEADING_OPEN}|${VOLUME_CORE}|${CHAPTER_CORE})`, "i");
const PART_HEADING_PATTERN = new RegExp(`^${HEADING_OPEN}?\\s*第[${CHINESE_NUMBER}]+部`);

function createHeadingPatterns(core) {
    return {
        // 带括号的标题格式很明确，不要求前后必须有空行。
        decorated: new RegExp(`^${HEADING_OPEN}\\s*${core}[^】\\]］》]*[】\\]］》]$`, "i"),
        exact: new RegExp(`^${core}$`, "i"),
        colon: new RegExp(`^${core}[：:]\\s*\\S.*$`, "i"),
        spaced: new RegExp(`^${core}\\s+\\S.*$`, "i"),
    };
}

const HEADING_PATTERNS = {
    volume: createHeadingPatterns(VOLUME_CORE),
    chapter: createHeadingPatterns(CHAPTER_CORE),
};

function isLikelyHeading(line, type, standalone = false) {
    const patterns = HEADING_PATTERNS[type];

    if (patterns.decorated.test(line)) {
        return true;
    }

    // 普通正文句子常带句号或分号，不应被当作标题。
    // 例外：顶格、前后都是空行的标题允许以单个句号结尾（如“第七十章 欲望的局限，原罪的诅咒。”）。
    const checked = standalone ? line.replace(/。$/, "") : line;
    if (/[。；;]/.test(checked)) {
        return false;
    }

    if (patterns.exact.test(checked) || patterns.colon.test(checked)) {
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
        previousBlank = !line;

        if (!line) {
            continue;
        }

        // 盗版站抓取残留：广告行直接丢弃。
        if (isScrapedJunkLine(line)) {
            continue;
        }

        // 正文中缩进的、与当前章节同名的标题（抓取站在章内/章末重复插入）直接丢弃。
        if (currentSection?.type === "chapter" && /^\s/.test(rawLine)) {
            chapterKey ??= normalizeHeading(currentSection.title);
            // 基本汉字和常用开引号不会因 NFKC、后续组合符或本地化小写而改变。
            // 首字不同就不必归一化整段；即使整行是“免费阅读”，去掉后也不可能匹配非空章名。
            const differentStart = line[0] !== chapterKey[0] && /^[\u4e00-\u9fff“‘「『]/.test(line);
            if (!differentStart && normalizeHeading(line.replace(/免费阅读\.?$/, "")) === chapterKey) {
                continue;
            }
        }

        // 长分隔线（如 “------------”）是 TXT 章节分隔的格式残留，不进正文。
        if (SEPARATOR_LINE.test(line)) {
            continue;
        }

        // “(本章未完！)”把一句话截成两半：去掉标记，与下一行正文拼回去。
        if (SPLIT_MARKER.test(line)) {
            const rest = line.replace(SPLIT_MARKER, "").trim();
            if (rest) {
                pendingSplitLine = (pendingSplitLine ?? "") + rest;
            }
            continue;
        }

        const candidate = line.length <= MAXIMUM_HEADING_LENGTH && HEADING_START.test(line);
        const standalone = candidate && !/^\s/.test(rawLine)
            && precededByBlank && !nextLine.trim();
        const isVolumeHeading = candidate && isLikelyHeading(line, "volume");
        const isChapterHeading = candidate && !isVolumeHeading && isLikelyHeading(line, "chapter", standalone);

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
            const type = PART_HEADING_PATTERN.test(line) ? "part" : "volume";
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
            line = line.replace(/。$/, "");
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
        return normalizeSections([{
            type: "chapter",
            title: "正文",
            paragraphs: beforeFirstHeading,
        }]);
    }

    return normalizeSections(sections);
}
