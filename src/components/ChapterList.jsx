import { memo, useMemo } from 'react';
import { buildHierarchy } from '../utils/hierarchy.js';
import Icon from './Icon.jsx';

const GROUP_SIZE = 100;

const ChapterGroup = memo(function ChapterGroup({ rows, selectedIndex, onSelect }) {
    // Merges shift indices. Only equal titles within this group need a tie-breaker.
    const occurrences = new Map();
    function nextKey(title) {
        const count = occurrences.get(title) ?? 0;
        occurrences.set(title, count + 1);
        return `${count}:${title}`;
    }

    return (
        <div className="chapter-group">
            {rows.map(({ section, index, depth }) => (
                <button
                    key={nextKey(section.title)}
                    type="button"
                    className={[
                        "chapter-button",
                        `chapter-button--${section.type}`,
                        `chapter-button--depth-${depth}`,
                        index === selectedIndex ? "active" : "",
                    ].filter(Boolean).join(" ")}
                    onClick={() => onSelect(index)}
                    aria-current={index === selectedIndex ? 'true' : undefined}
                    title={section.title}
                >
                    {section.title}
                </button>
            ))}
        </div>
    );
});

function ChapterList({ sections, selectedIndex, onSelect }) {
    const groups = useMemo(() => {
        // Resolve parents across group boundaries before splitting the list.
        const rows = buildHierarchy(sections);
        const groups = [];
        for (let i = 0; i < rows.length; i += GROUP_SIZE) {
            groups.push(rows.slice(i, i + GROUP_SIZE));
        }
        return groups;
    }, [sections]);
    const selectedGroup = Math.floor(selectedIndex / GROUP_SIZE);

    return (
        <aside className="chapter-list" aria-label="章节目录">
            <div className="contents-heading"><h2>章节目录 <span>{String(sections.length).padStart(2, "0")}</span></h2></div>

            {sections.length === 0 ? (
                <div className="contents-empty"><Icon name="list" /><p>生成后显示目录</p></div>
            ): (
                groups.map((rows, groupIndex) => (
                    <ChapterGroup
                        key={rows[0].index}
                        rows={rows}
                        selectedIndex={groupIndex === selectedGroup ? selectedIndex : -1}
                        onSelect={onSelect}
                    />
                ))
            )}
        </aside>
    );
}

export default memo(ChapterList);
