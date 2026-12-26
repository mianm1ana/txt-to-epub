import { normalizeSections } from './hierarchy.js';

// Both operations replace a contiguous range with one section at nextIndex.
// Only the ancestry of other sections can change; derive it again on undo.
export function recordSectionEdit(history, sections, index, nextIndex) {
    const originals = sections.slice(nextIndex, index + 1);
    return [...history.slice(-29), { index, start: nextIndex, originals }];
}

export function restoreSections(sections, { start, originals }) {
    const restored = sections.slice();
    restored.splice(start, 1, ...originals);
    return normalizeSections(restored);
}

export function editSection(sections, index, { title, type }) {
    if (!sections[index]) throw new Error('请选择要修改的章节');
    if (!title.trim()) throw new Error('标题不能为空');
    if (!['intro', 'part', 'volume', 'chapter'].includes(type)) throw new Error('无效的内容类型');
    return normalizeSections(sections.map((section, i) => i === index ? { ...section, title: title.trim(), type } : section));
}

export function mergeWithPrevious(sections, index) {
    if (index < 1 || !sections[index]) throw new Error('第一项不能向前合并');
    const current = sections[index];
    const previous = sections[index - 1];
    return normalizeSections([
        ...sections.slice(0, index - 1),
        { ...previous, paragraphs: [...previous.paragraphs, current.title, ...current.paragraphs] },
        ...sections.slice(index + 1),
    ]);
}
