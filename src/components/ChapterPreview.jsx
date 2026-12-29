import { memo } from 'react';
import { createPreviewDocument } from '../presets/index.js';

function ChapterPreview({ section, presetId, sectionKey }) {
    return (
        <section className="chapter-preview">
            {section ? (
                <div key={sectionKey} className="chapter-preview-sheet">
                    <iframe
                        className="chapter-preview-frame"
                        title={`章节预览：${section.title}`}
                        sandbox=""
                        srcDoc={createPreviewDocument(section, presetId)}
                    />
                </div>
            ) : <div className="reading-empty"><span className="empty-number" aria-hidden="true">Aa</span><h2>下一页，是你的故事。</h2></div>}
        </section>
    );
}

export default memo(ChapterPreview);
