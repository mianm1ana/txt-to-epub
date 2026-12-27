import { useState } from 'react';

export default function SectionEditor({ section, previous, disabled, onSave, onMerge, onUndo, canUndo }) {
    const [title, setTitle] = useState(section.title);
    const [type, setType] = useState(section.type);
    const dirty = title !== section.title || type !== section.type;
    return (
        <form className="section-editor" aria-label="修改章节" onSubmit={event => { event.preventDefault(); if (title.trim()) onSave({ title, type }); }}>
            <div className="editor-fields">
                <label className="field"><span>标题</span><input value={title} disabled={disabled} onChange={event => setTitle(event.target.value)} required /></label>
                <label className="field"><span>类型</span><select value={type} disabled={disabled} onChange={event => setType(event.target.value)}><option value="intro">简介</option><option value="part">部</option><option value="volume">卷</option><option value="chapter">章</option></select></label>
            </div>
            <div className="editor-actions">
                <button className="text-button" disabled={disabled || !dirty || !title.trim()} type="submit">应用</button>
                <button className="text-button" disabled={disabled || !previous || dirty} type="button" title={previous ? `并入「${previous.title}」，标题转为正文` : undefined} onClick={onMerge}>并入上一项</button>
                <button className="text-button" disabled={disabled || !canUndo || dirty} type="button" onClick={onUndo}>撤销</button>
                <span className="hint" role="status">{dirty ? '未应用，切换章节会丢弃' : ''}</span>
            </div>
        </form>
    );
}
