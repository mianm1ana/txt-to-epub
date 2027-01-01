export function editSection(sections, index, { title, type }) {
    if (!sections[index]) throw new Error('请选择要修改的章节');
    if (!title.trim()) throw new Error('标题不能为空');
    if (!['intro', 'part', 'volume', 'chapter'].includes(type)) throw new Error('无效的内容类型');
    return sections.map((section, i) => i === index ? { ...section, title: title.trim(), type } : section);
}

export function mergeWithPrevious(sections, index) {
    if (index < 1 || !sections[index]) throw new Error('第一项不能向前合并');
    const current = sections[index];
    const previous = sections[index - 1];
    return [
        ...sections.slice(0, index - 1),
        { ...previous, paragraphs: [...previous.paragraphs, current.title, ...current.paragraphs] },
        ...sections.slice(index + 1),
    ];
}

/** 以指定段落为标题拆出新章，其后的段落归入新章。 */
export function splitSection(sections, index, paragraphIndex) {
    const current = sections[index];
    const title = current?.paragraphs[paragraphIndex]?.trim();
    if (!title) throw new Error('请选择要作为新章标题的段落');
    return [
        ...sections.slice(0, index),
        { ...current, paragraphs: current.paragraphs.slice(0, paragraphIndex) },
        { type: 'chapter', title, paragraphs: current.paragraphs.slice(paragraphIndex + 1) },
        ...sections.slice(index + 1),
    ];
}
