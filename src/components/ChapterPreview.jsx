import { memo } from 'react';
import { createPreviewDocument } from '../presets/index.js';

function ChapterPreview({ section, presetId }) {
    return (
        <iframe
            className="sheet chapter-frame"
            title={`章节预览：${section.title}`}
            sandbox=""
            srcDoc={createPreviewDocument(section, presetId)}
        />
    );
}

export default memo(ChapterPreview);
