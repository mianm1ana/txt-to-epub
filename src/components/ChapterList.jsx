import { memo } from 'react';
import { buildHierarchy } from '../utils/hierarchy.js';

function ChapterList({ sections, selectedIndex, onSelect }) {
    return (
        <aside className="chapter-list" aria-label="目录">
            <div className="contents-heading"><h2>目录 <span>{sections.length || ""}</span></h2></div>

            {sections.length === 0 ? (
                <div className="contents-empty"><p>生成后显示目录</p></div>
            ): (
                buildHierarchy(sections).map(({ section, index, depth }) => (
                    <button
                        key={`${section.type}-${section.title}-${index}`}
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
                ))
            )}
        </aside>
    );
}

export default memo(ChapterList);
