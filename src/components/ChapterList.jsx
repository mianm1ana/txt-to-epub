import { memo, useLayoutEffect, useRef } from 'react';
import { buildHierarchy } from '../utils/hierarchy.js';

function ChapterList({ sections, selectedIndex, onSelect }) {
    const itemsRef = useRef(null);
    const indicatorRef = useRef(null);

    useLayoutEffect(() => {
        const container = itemsRef.current;
        const indicator = indicatorRef.current;
        if (!container || !indicator) return;

        let rafId = 0;

        function positionIndicator() {
            const activeBtn = container.querySelector('.chapter-button.active');
            if (!activeBtn) {
                indicator.style.opacity = '0';
                delete indicator.dataset.ready;
                return;
            }
            indicator.style.transform = `translateY(${activeBtn.offsetTop}px)`;
            indicator.style.height = `${activeBtn.offsetHeight}px`;
            indicator.style.opacity = '1';
            if (!indicator.dataset.ready) {
                rafId = requestAnimationFrame(() => {
                    indicator.dataset.ready = 'true';
                });
            }
        }

        positionIndicator();

        const observer = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(positionIndicator)
            : null;
        observer?.observe(container);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            observer?.disconnect();
        };
    }, [sections, selectedIndex]);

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
