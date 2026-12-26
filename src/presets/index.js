import { decodeTxt, parseBookSections } from '../utils/text.js';
import { createSectionXhtml } from '../utils/book-render.js';
import { classicPreset } from "./classic.js";
import { ripplePreset } from "./ripple.js";
import { clearJadePreset } from "./clear-jade.js";
import { longNightPreset } from "./long-night.js";
import { flowerLetterPreset } from "./flower-letter.js";

const builtins = [
    classicPreset,
    ripplePreset,
    clearJadePreset,
    longNightPreset,
    flowerLetterPreset,
];
export const PRESETS = [...builtins];
export const DEFAULT_PRESET_ID = classicPreset.id;

export function getPreset(id = DEFAULT_PRESET_ID) {
    const preset = PRESETS.find((item) => item.id === id);
    if (!preset) throw new Error(`找不到生成预设：${id}`);
    return preset;
}

// 仅给内置纯解析器产出的原始数组标记来源。纠错、合并生成新数组，不继承标记。
const sources = new WeakMap();
function sharesNovelFormat(preset) {
    return builtins.includes(preset) && preset.parse === parseBookSections && preset.renderSection === createSectionXhtml;
}

export async function parseTxtFile(file, encoding, presetId) {
    const preset = getPreset(presetId);
    const bytes = await file.arrayBuffer();
    const sections = preset.parse(decodeTxt(bytes, encoding));
    if (sharesNovelFormat(preset) && crypto.subtle) {
        // 对实际解码的字节取摘要，不依赖文件名、大小或修改时间，也不保留旧正文。
        const digest = await crypto.subtle.digest('SHA-256', bytes).catch(() => null);
        if (digest) sources.set(sections, { file, encoding, hash: new Uint8Array(digest).join(',') });
    }
    return sections;
}

export function getNovelSource(sections, presetId) {
    return sharesNovelFormat(getPreset(presetId)) ? sources.get(sections) : undefined;
}

// 与导出使用同一 XHTML 和样式，仅将外部样式表内联用于独立预览。
export function createPreviewDocument(section, presetId) {
    const preset = getPreset(presetId);
    return preset.renderSection(section, 0).replace(
        '<link rel="stylesheet" type="text/css" href="style.css"/>',
        () => `<style>${preset.css}</style>`,
    );
}
