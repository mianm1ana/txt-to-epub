// Parents are resolved by position, never by title: repeated volume names are valid.
export function buildHierarchy(sections) {
    let part = null;
    let volume = null;
    return sections.map((section, index) => {
        if (section.type === 'intro' || section.type === 'part') {
            part = null;
            volume = null;
        }
        const parent = section.type === 'chapter' ? volume || part
            : section.type === 'volume' ? part : null;
        const partTitle = part?.section.title || '';
        const volumeTitle = section.type === 'chapter' ? volume?.section.title || '' : '';
        const entry = {
            index,
            parentIndex: parent?.index ?? null,
            depth: parent ? parent.depth + 1 : 0,
            // Undo snapshots can share immutable sections whose ancestry hasn't changed.
            section: section.partTitle === partTitle && section.volumeTitle === volumeTitle
                ? section
                : { ...section, partTitle, volumeTitle },
        };
        if (section.type === 'part') part = entry;
        if (section.type === 'volume') volume = entry;
        return entry;
    });
}

// 内置 XHTML 不读取 partTitle / volumeTitle。仅在规范化产生的副本间共享
// 空标记，不引用原章节；编辑标题、类型或正文时的新对象自然获得新标记。
const contentKeys = new WeakMap();
export function sectionContentKey(section) {
    if (!contentKeys.has(section)) contentKeys.set(section, {});
    return contentKeys.get(section);
}

export function normalizeSections(sections) {
    return buildHierarchy(sections).map(({ section, index }) => {
        const original = sections[index];
        if (section !== original) contentKeys.set(section, sectionContentKey(original));
        return section;
    });
}
