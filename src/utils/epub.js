import { escapeXml } from "./book-render.js";
import { getNovelSource, getPreset, sharesNovelFormat } from "../presets/index.js";

import JSZip from "jszip";
import { identifyCover } from "./cover.js";
import { buildHierarchy, sectionContentKey } from "./hierarchy.js";

/**
 * 生成 EPUB 导航目录。
 * 与网页目录共用层级关系，按部 → 卷 → 章生成嵌套 ol。
 */
function createNavigationItems(sections) {
    const roots = [];
    const nodes = buildHierarchy(sections).map(entry => ({ ...entry, children: [] }));
    nodes.forEach(node => {
        (node.parentIndex === null ? roots : nodes[node.parentIndex].children).push(node);
    });
    function render(node) {
        const children = node.children.length ? `<ol>\n${node.children.map(render).join('\n')}\n</ol>` : '';
        return `<li><a href="section-${node.index + 1}.xhtml">${escapeXml(node.section.title)}</a>${children}</li>`;
    }
    return roots.map(render);
}

const sectionIdentity = section => section;

// 读取旧包的成本随包大小增长，只有足够多的章节仍在原位时才尝试复用。
function canReuseSections({ positions, count, key }, sections) {
    const minimum = Math.ceil(Math.max(count, sections.length) / 10);
    let matches = 0;
    for (let index = 0; index < sections.length; index++) {
        if (positions.get(key(sections[index])) === index && ++matches >= minimum) return true;
    }
    return false;
}

// 每本书只保留上一次导出的 Blob。调用方需按不可变数据更新章节和封面。
export function createEpubExporter() {
    let previous;
    return async function exportBook(input) {
        const { sections, presetId, cover } = input;
        const preset = getPreset(presetId);
        const renderer = preset.renderSection;
        const key = sharesNovelFormat(preset) ? sectionContentKey : sectionIdentity;
        const source = getNovelSource(sections, presetId);
        // 同一原稿、编码和字节经过相同的内置解析器，原始章节必然逐项同位等价。
        const sameOriginal = source && previous?.source && previous.count === sections.length
            && source.file === previous.source.file && source.encoding === previous.source.encoding
            && source.hash === previous.source.hash;
        let reuse;
        if (previous && previous.cover === cover && (sameOriginal ||
            (previous.presetId === presetId && previous.key === key && previous.format.has(preset)
                && previous.format.has(renderer)
                && canReuseSections(previous, sections)))) {
            try {
                // 仅加载本实例自己生成的文件，JSZip 可直接复用同压缩方式的条目。
                const { blob, positions, count } = previous;
                const zip = await JSZip.loadAsync(await blob.arrayBuffer());
                for (let number = sections.length + 1; number <= count; number++) {
                    zip.remove(`OEBPS/section-${number}.xhtml`);
                }
                if (sections.length > count) {
                    // 新增章节应排在目录和元数据之前，删除后由 buildEpub 按原顺序重写。
                    zip.remove('OEBPS/nav.xhtml');
                    zip.remove('OEBPS/content.opf');
                }
                reuse = { positions, zip, sameOriginal, key };
            } catch {
                // Blob 不可读时，仍能从原始章节完整导出。
            }
        }
        // 等待旧包期间预设也可能被替换，不能把混用渲染器的结果写回缓存。
        if (preset !== getPreset(presetId) || renderer !== preset.renderSection) return buildEpub(input);
        const result = await buildEpub(input, reuse);
        // 不让缓存延长已退出撤销历史的章节及正文的生命周期。
        const positions = new WeakMap();
        sections.forEach((section, index) => positions.set(key(section), index));
        // 自定义渲染器的闭包可能持有整本书。
        const format = new WeakSet([preset, renderer]);
        previous = { source, positions, key, format, count: sections.length, presetId, cover, blob: result.blob };
        return result;
    };
}

export function createEpub(input) {
    return buildEpub(input);
}

async function buildEpub({ title, author, sections, cover = null, presetId }, reuse) {
    const preset = getPreset(presetId);
    const zip = reuse?.zip ?? new JSZip();

    if (sections.length === 0) {
        throw new Error("TXT 文件没有可转换的内容");
    }

    // 生成唯一标识符 (EPUB 规范要求)
    const identifier = 
    typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `book-${Date.now()}`;

    const modified = new Date()
        .toISOString()
        .replace(/\.\d{3}Z$/, "Z");
    
    // === 1. mimetype (必须是第一个文件,且不能压缩) ===
    zip.file("mimetype", "application/epub+zip", {
        compression: "STORE",
    });

    // === 2. META-INF/container.xml ===
    // 告诉阅读器「真正的内容入口在 OEBPS/content.opf」
    zip.file(
        "META-INF/container.xml",
        `<?xml version="1.0" encoding="UTF-8"?>
    <container
    version="1.0"
    xmlns="urn:oasis:names:tc:opendocument:xmlns:container"
    >
    <rootfiles>
        <rootfile
        full-path="OEBPS/content.opf"
        media-type="application/oebps-package+xml"
        />
    </rootfiles>
    </container>`
    );

    // === 3. 样式表 ===
    zip.file(
        "OEBPS/style.css",
        preset.css
    );
    
    const manifestItems = [];
    const spineItems = [];

    if (cover) {
        const { mediaType, extension } = identifyCover(cover.data);
        const imagePath = `images/cover.${extension}`;
        // JPEG 和 PNG 已压缩，跳过 ZIP 的二次压缩。
        zip.file(`OEBPS/${imagePath}`, cover.data, { compression: "STORE" });
        zip.file("OEBPS/cover.xhtml", `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN" lang="zh-CN">
<head><meta charset="UTF-8"/><title>${escapeXml(title)} — 封面</title>
<style>body { margin: 0; padding: 0; text-align: center; } img { max-width: 100%; max-height: 100vh; width: auto; height: auto; }</style></head>
<body epub:type="cover"><img src="${imagePath}" alt="${escapeXml(title)} 封面"/></body>
</html>`);
        manifestItems.push(`<item id="cover-image" href="${imagePath}" media-type="${mediaType}" properties="cover-image"/>`);
        manifestItems.push('<item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>');
        spineItems.push('<itemref idref="cover-page"/>');
    }

    // === 4. 为简介、卷和章分别生成 .xhtml 文件 ===
    sections.forEach((section, index) => {
        const number = index + 1;
        const id = `section-${number}`;
        const fileName = `${id}.xhtml`;

        if (!reuse?.sameOriginal && reuse?.positions.get(reuse.key(section)) !== index) {
            zip.file(`OEBPS/${fileName}`, preset.renderSection(section, index));
        }

        manifestItems.push(
        `<item id="${id}" href="${fileName}" media-type="application/xhtml+xml"/>`
        );

        spineItems.push(`<itemref idref="${id}"/>`);

    });

    // === 5. 目录文件 nav.xhtml (EPUB3 标准目录) ===
    // 同原稿且封面未变时，目录层级和封面地标都不随排版、书名或作者变化。
    if (!reuse?.sameOriginal || !zip.file('OEBPS/nav.xhtml')) {
        if (reuse?.sameOriginal) zip.remove('OEBPS/content.opf'); // 补写缺失目录时保持条目顺序
        zip.file(
            "OEBPS/nav.xhtml",
            `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html
  xmlns="http://www.w3.org/1999/xhtml"
  xmlns:epub="http://www.idpf.org/2007/ops"
  xml:lang="zh-CN"
  lang="zh-CN"
>
  <head>
    <meta charset="UTF-8"/>
    <title>目录</title>
    <link rel="stylesheet" type="text/css" href="style.css"/>
  </head>
  <body>
    <nav epub:type="toc" id="toc">
      <h1>目录</h1>
      <ol>
        ${createNavigationItems(sections).join("\n")}
      </ol>
    </nav>
    ${cover ? '<nav epub:type="landmarks" hidden="hidden"><h2>导航</h2><ol><li><a epub:type="cover" href="cover.xhtml">封面</a></li></ol></nav>' : ""}
  </body>
</html>`
        );
    }

    // === 6. 核心元数据文件 content.opf ===
    // 包含: 书名,作者,语言,文件清单,阅读顺序
    zip.file(
        "OEBPS/content.opf",
        `<?xml version="1.0" encoding="UTF-8"?>
    <package
    xmlns="http://www.idpf.org/2007/opf"
    version="3.0"
    unique-identifier="book-id"
    xml:lang="zh-CN"
    >
    <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
        <dc:identifier id="book-id">${escapeXml(identifier)}</dc:identifier>
        <dc:title>${escapeXml(title)}</dc:title>
        <dc:creator>${escapeXml(author || "未知作者")}</dc:creator>
        <dc:language>zh-CN</dc:language>
        ${cover ? '<meta name="cover" content="cover-image"/>' : ""}
        <meta property="dcterms:modified">${modified}</meta>
    </metadata>

    <manifest>
        <item
        id="nav"
        href="nav.xhtml"
        media-type="application/xhtml+xml"
        properties="nav"
        />
        <item
        id="style"
        href="style.css"
        media-type="text/css"
        />
        ${manifestItems.join("\n")}
    </manifest>

    <spine>
        ${spineItems.join("\n")}
    </spine>
    </package>`
    );
    
    // === 7. 打包成 EPUB ===
    const blob = await zip.generateAsync({
        type: "blob",
        mimeType: "application/epub+zip",
        compression: "DEFLATE",
        compressionOptions: {
            level: 6,
        },
    });

    return {
        blob,
        partCount: sections.filter(section => section.type === "part").length,
        chapterCount: sections.filter(
            (section) => section.type === "chapter"
        ).length,
        volumeCount: sections.filter(
            (section) => section.type === "volume"
        ).length,
    };
}
