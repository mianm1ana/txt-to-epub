import { useState } from 'react';

// 整本书可能只有一章，限制列表长度以免一次渲染数万段。
const MAXIMUM_VISIBLE_PARAGRAPHS = 50;

function findParagraphs(paragraphs, query) {
    const matches = [];
    for (let index = 0; index < paragraphs.length; index++) {
        if (!paragraphs[index].includes(query)) continue;
        if (matches.length === MAXIMUM_VISIBLE_PARAGRAPHS) return { matches, truncated: true };
        matches.push({ index, text: paragraphs[index] });
    }
    return { matches, truncated: false };
}

function SplitPicker({ paragraphs, disabled, onSplit }) {
    const [query, setQuery] = useState('');
    const { matches, truncated } = findParagraphs(paragraphs, query.trim());

    return (
        <div className="split-picker">
            <label className="field"><span>选择作为新章标题的段落</span><input type="search" value={query} disabled={disabled} placeholder="输入文字查找" onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }} /></label>
            {matches.length > 0 ? (
                <ul className="split-options">
                    {matches.map(({ index, text }) => (
                        <li key={index}><button type="button" disabled={disabled} title={text.slice(0, 200)} onClick={() => onSplit(index)}>{text.slice(0, 200)}</button></li>
                    ))}
                </ul>
            ) : <p className="cover-hint">没有匹配的段落</p>}
            {truncated && <p className="cover-hint">仅显示前 {MAXIMUM_VISIBLE_PARAGRAPHS} 段，输入文字缩小范围</p>}
        </div>
    );
}

export default function SectionEditor({ section, previous, disabled, onSave, onMerge, onSplit, onUndo, canUndo }) {
    const [splitting, setSplitting] = useState(false);
    const [title, setTitle] = useState(section.title);
    const [type, setType] = useState(section.type);
    const trimmedTitle = title.trim();
    const dirty = trimmedTitle !== section.title || type !== section.type;
    const canSave = !disabled && dirty && trimmedTitle !== '';

    function handleSubmit(event) {
        event.preventDefault();
        if (canSave) onSave({ title: trimmedTitle, type });
    }

    return (
        <form className="section-editor" aria-label="修改章节" onSubmit={handleSubmit}>
            <div className="editor-fields">
                <label className="field"><span>标题</span><input value={title} disabled={disabled} onChange={event => setTitle(event.target.value)} required /></label>
                <label className="field"><span>类型</span><select value={type} disabled={disabled} onChange={event => setType(event.target.value)}><option value="intro">简介</option><option value="part">部</option><option value="volume">卷</option><option value="chapter">章</option></select></label>
            </div>
            <div className="editor-actions">
                <button className="convert-button" disabled={!canSave} type="submit">应用</button>
                <button className="download-button" disabled={disabled || !previous || dirty} type="button" onClick={onMerge}>并入上一项</button>
                <button className="download-button" disabled={disabled || section.paragraphs.length === 0 || dirty} type="button" aria-expanded={splitting && !dirty} onClick={() => setSplitting(value => !value)}>拆出新章</button>
                <button className="download-button" disabled={disabled || !canUndo || dirty} type="button" onClick={onUndo}>撤销</button>
            </div>
            {splitting && !dirty && <SplitPicker paragraphs={section.paragraphs} disabled={disabled} onSplit={onSplit} />}
            <p className="cover-hint" role="status">{dirty ? '未应用，切换章节会丢弃' : previous ? `并入「${previous.title}」后，标题转为正文` : ''}</p>
        </form>
    );
}
