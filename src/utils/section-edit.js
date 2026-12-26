import { normalizeSections } from './hierarchy.js';

// Both operations replace a contiguous range with one section at nextIndex.
// Only the ancestry of other sections can change; derive it again on undo.
export function recordSectionEdit(history, sections, index, nextIndex) {
    const entry = { index, start: nextIndex, originals: sections.slice(nextIndex, index + 1) };
    if (nextIndex === index - 1) {
        // The immutable merged body already holds both arrays' contents.
        entry.split = sections[nextIndex].paragraphs.length;
        entry.originals = entry.originals.map(section => ({ ...section, paragraphs: undefined }));
    }
    return [...history.slice(-29), entry];
}

function createEdits(normalized) {
    function restoreSections(sections, { start, originals, split }) {
        if (split !== undefined) {
            // LIFO undo guarantees that the inserted title is still at split.
            const body = sections[start].paragraphs;
            originals = [
                { ...originals[0], paragraphs: body.slice(0, split) },
                { ...originals[1], paragraphs: body.slice(split + 1) },
            ];
        }
        const restored = sections.slice();
        restored.splice(start, 1, ...originals);
        if (normalized && sections[start]?.type === 'chapter' && originals.every(s => s.type === 'chapter')) {
            return restored;
        }
        return normalizeSections(restored);
    }

    function editSection(sections, index, { title, type }) {
        if (!sections[index]) throw new Error('请选择要修改的章节');
        if (!title.trim()) throw new Error('标题不能为空');
        if (!['intro', 'part', 'volume', 'chapter'].includes(type)) throw new Error('无效的内容类型');
        const edited = { ...sections[index], title: title.trim(), type };
        if (normalized && sections[index].type === 'chapter' && type === 'chapter') {
            const next = sections.slice();
            next[index] = edited;
            return next;
        }
        return normalizeSections(sections.map((section, i) => i === index ? edited : section));
    }

    function mergeWithPrevious(sections, index) {
        if (index < 1 || !sections[index]) throw new Error('第一项不能向前合并');
        const current = sections[index];
        const previous = sections[index - 1];
        const merged = { ...previous, paragraphs: [...previous.paragraphs, current.title, ...current.paragraphs] };
        if (normalized && previous.type === 'chapter' && current.type === 'chapter') {
            const next = sections.slice();
            next.splice(index - 1, 2, merged);
            return next;
        }
        return normalizeSections([...sections.slice(0, index - 1), merged, ...sections.slice(index + 1)]);
    }

    return { editSection, mergeWithPrevious, restoreSections };
}

// General callers may supply stale ancestry anywhere in the book.
export const { editSection, mergeWithPrevious, restoreSections } = createEdits(false);
// Only for immutable normalized books and their own LIFO history. Chapters
// never establish or reset ancestry, so chapter-only replacements are local.
export const normalizedEdits = createEdits(true);
