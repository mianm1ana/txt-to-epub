import { memo } from 'react';
import { buildHierarchy } from '../utils/hierarchy.js';

function ChapterList({ sections, selectedIndex, onSelect }) {
    return (
        <nav className="chapter-list" aria-label="目录">
            {buildHierarchy(sections).map(({ section, index, depth }) => (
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
            ))}
        </nav>
    );
}

export default memo(ChapterList);
