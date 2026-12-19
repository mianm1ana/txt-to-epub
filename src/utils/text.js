import { normalizeSections } from './hierarchy.js';
import { SPECIAL_CHAPTER_CORE } from './headings.js';

/**
 * 读取用户选择的TXT文件,并尽量自动识别编码
 * @param {File} file - 用户上传的 .txt 文件
 * @param {string} encoding - "auto" | "utf-8" | "gb18030" 等
 * @returns {Promise<string>} 解码后的纯文本
 */
export async function decodeTxtFile(file, encoding = "auto") {
    //先把文件读成二进制ArrayBuffer
    const buffer = await file.arrayBuffer();

    //如果用户手动指定了编码,就直接用指定编码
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
 * @property {string} volumeTitle
 * @property {string} partTitle
 * @property {string[]} paragraphs
 */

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
    const lines = text
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .split("\n");

    const chineseNumber = "一二三四五六七八九十百千万零〇两0-9";
    const volumeCore = `第[${chineseNumber}]+[卷部]`;
    const extraChapterCore = `(?:番外(?:篇[${chineseNumber}]*|[${chineseNumber}]+)?|完本感言|完结感言)`;
    const chapterCore = `(?:第[${chineseNumber}]+[章节回篇]|Chapter\\s+\\d+|${SPECIAL_CHAPTER_CORE}|${extraChapterCore})`;
    const maximumHeadingLength = 80;

    // 带括号的标题格式很明确，不要求前后必须有空行。
    const decoratedVolumePattern = new RegExp(
        `^[【\\[［《]\\s*${volumeCore}[^】\\]］》]*[】\\]］》]$`,
        "i",
    );
    const decoratedChapterPattern = new RegExp(
        `^[【\\[［《]\\s*${chapterCore}[^】\\]］》]*[】\\]］》]$`,
        "i",
    );

    const exactVolumePattern = new RegExp(`^${volumeCore}$`, "i");
    const colonVolumePattern = new RegExp(`^${volumeCore}[：:]\\s*\\S.*$`, "i");
    const spacedVolumePattern = new RegExp(`^${volumeCore}\\s+\\S.*$`, "i");
    const exactChapterPattern = new RegExp(`^${chapterCore}$`, "i");
    const colonChapterPattern = new RegExp(`^${chapterCore}[：:]\\s*\\S.*$`, "i");
    const spacedChapterPattern = new RegExp(`^${chapterCore}\\s+\\S.*$`, "i");

    function isLikelyHeading(line, type, standalone = false) {
        if (line.length > maximumHeadingLength) {
            return false;
        }

        const patterns = type === "volume"
            ? {
                decorated: decoratedVolumePattern,
                exact: exactVolumePattern,
                colon: colonVolumePattern,
                spaced: spacedVolumePattern,
            }
            : {
                decorated: decoratedChapterPattern,
                exact: exactChapterPattern,
                colon: colonChapterPattern,
                spaced: spacedChapterPattern,
            };

        if (patterns.decorated.test(line)) {
            return true;
        }

        // 普通正文句子常带句号或分号，不应被当作标题。
        // 例外：顶格、前后都是空行的标题允许以单个句号结尾（如“第七十章 欲望的局限，原罪的诅咒。”）。
        const checked = standalone ? line.replace(/。$/, "") : line;
        if (/[。；;]/.test(checked)) {
            return false;
        }
        line = checked;

        if (patterns.exact.test(line) || patterns.colon.test(line)) {
            return true;
        }

        // 空格本身也是标题编号和标题正文之间的明确分隔符。
        return patterns.spaced.test(line);
    }

    /** @type {BookSection[]} */
    const sections = [];
    const beforeFirstHeading = [];

    let currentSection = null;
    let currentVolumeTitle = "";
    let foundHeading = false;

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
            volumeTitle: "",
            paragraphs: [...beforeFirstHeading],
        });
        beforeFirstHeading.length = 0;
    }

    let pendingSplitLine = null;

    for (let index = 0; index < lines.length; index += 1) {
        const rawLine = lines[index];
        let line = rawLine.trim();

        if (!line) {
            continue;
        }

        // 盗版站抓取残留：广告行直接丢弃。
        if (isScrapedJunkLine(line)) {
            continue;
        }

        // 正文中缩进的、与当前章节同名的标题（抓取站在章内/章末重复插入）直接丢弃。
        if (currentSection?.type === "chapter" && /^\s/.test(rawLine)) {
            const mirrored = normalizeHeading(line.replace(/免费阅读\.?$/, ""));
            if (mirrored === normalizeHeading(currentSection.title)) {
                continue;
            }
        }

        // “(本章未完！)”把一句话截成两半：去掉标记，与下一行正文拼回去。
        if (SPLIT_MARKER.test(line)) {
            const rest = line.replace(SPLIT_MARKER, "").trim();
            if (rest) {
                pendingSplitLine = (pendingSplitLine ?? "") + rest;
            }
            continue;
        }
        const standalone = !/^\s/.test(rawLine)
            && !lines[index - 1]?.trim()
            && !lines[index + 1]?.trim();
        const looksLikeHeading = isLikelyHeading(line, "volume") || isLikelyHeading(line, "chapter", standalone);

        if (pendingSplitLine !== null && currentSection && looksLikeHeading) {
            currentSection.paragraphs.push(pendingSplitLine);
            pendingSplitLine = null;
        }
        if (pendingSplitLine !== null && currentSection) {
            line = pendingSplitLine + line;
            pendingSplitLine = null;
            currentSection.paragraphs.push(line);
            continue;
        }

        // 长分隔线（如 “------------”）是 TXT 章节分隔的格式残留，不进正文。
        if (SEPARATOR_LINE.test(line)) {
            continue;
        }

        if (isLikelyHeading(line, "volume")) {
            const type = new RegExp(`^[【\\[［《]?\\s*第[${chineseNumber}]+部`).test(line) ? 'part' : 'volume';
            if (!foundHeading) {
                addIntroIfNeeded();
            }

            foundHeading = true;

            // 部分 TXT 会把同一个标题连续保存两次。此时保留第一条，
            // 但有正文分隔的同名卷仍按两个独立结构处理。
            if (isRepeatedEmptyHeading(type, line)) {
                continue;
            }

            currentVolumeTitle = line;
            currentSection = {
                type,
                title: line,
                volumeTitle: "",
                paragraphs: [],
            };
            sections.push(currentSection);
            continue;
        }

        if (isLikelyHeading(line, "chapter", standalone)) {
            line = line.replace(/。$/, "");
            if (!foundHeading) {
                addIntroIfNeeded();
            }

            foundHeading = true;

            // 只折叠正文开始前连续出现的同名标题，避免误删真正的同名章节。
            // NFKC 和空白归一化可兼容全角空格、全角数字等常见 TXT 差异。
            if (isRepeatedEmptyHeading("chapter", line)) {
                continue;
            }

            currentSection = {
                type: "chapter",
                title: line,
                volumeTitle: currentVolumeTitle,
                paragraphs: [],
            };
            sections.push(currentSection);
            continue;
        }

        if (!foundHeading) {
            beforeFirstHeading.push(line);
            continue;
        }

        if (currentSection) {
            currentSection.paragraphs.push(line);
        }
    }

    if (!foundHeading && beforeFirstHeading.length > 0) {
        return normalizeSections([{
            type: "chapter",
            title: "正文",
            volumeTitle: "",
            paragraphs: beforeFirstHeading,
        }]);
    }

    return normalizeSections(sections);
}
