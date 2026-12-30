import { memo, useRef } from 'react';
import { buildHierarchy } from '../utils/hierarchy.js';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator.js';

function ChapterList({ sections, selectedIndex, onSelect }) {
    const itemsRef = useRef(null);
    const indicatorRef = useRef(null);

    useSlidingIndicator(itemsRef, indicatorRef, (container, indicator) => {
        const activeBtn = container.querySelector('.chapter-button.active');
        if (!activeBtn) {
            indicator.style.opacity = '0';
            delete indicator.dataset.ready;
            return false;
        }
        indicator.style.transform = `translateY(${activeBtn.offsetTop}px)`;
        indicator.style.height = `${activeBtn.offsetHeight}px`;
        indicator.style.opacity = '1';
    }, sections, selectedIndex);

    return (
        <aside className="chapter-list" aria-label="目录">
            <div className="contents-heading"><h2>目录 <span>{sections.length || ""}</span></h2></div>

            {sections.length === 0 ? (
                <div className="contents-empty"><p>生成后显示目录</p></div>
            ) : (
                <div className="chapter-list-items" ref={itemsRef}>
                    <span className="chapter-indicator" ref={indicatorRef} aria-hidden="true" />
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
                </div>
            )}
        </aside>
    );
}

export default memo(ChapterList);
