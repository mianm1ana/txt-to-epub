import PresetPreview from "./PresetPreview.jsx";

function BookForm({
    id,
    fileName,
    presetId,
    onPresetChange,
    hasBook,
    bookRevision,
    cover,
    coverLoading,
    coverError,
    onCoverChange,
    onRemoveCover,
    title,
    author,
    encoding,
    converting,
    onFileChange,
    onEncodingChange,
    onTitleChange,
    onAuthorChange,
    onGenerate,
}) {
    return (
        <form className="form" id={id} onSubmit={onGenerate}>
            <section className="row">
                <h2>原稿</h2>
                <div className="source">
                    <label className="file-field">
                        <span className={fileName ? "file-name" : "file-name is-empty"}>{fileName || "选择 TXT 文件"}</span>
                        {fileName && <small>更换</small>}
                        <input
                            type="file"
                            accept=".txt,text/plain"
                            aria-label="TXT 文件"
                            disabled={converting}
                            onChange={onFileChange}
                        />
                    </label>
                    <label className="field">
                        <span>编码</span>
                        <select value={encoding} disabled={converting} onChange={onEncodingChange}>
                            <option value="auto">自动</option>
                            <option value="utf-8">UTF-8</option>
                            <option value="gb18030">GBK / GB18030</option>
                        </select>
                    </label>
                </div>
            </section>

            <section className="row">
                <h2>署名</h2>
                <div className="fields">
                    <label className="field">
                        <span>书名</span>
                        <input
                            type="text"
                            value={title}
                            disabled={converting}
                            onChange={(event) => onTitleChange(event.target.value)}
                            placeholder="默认用文件名"
                        />
                    </label>
                    <label className="field">
                        <span>作者</span>
                        <input
                            type="text"
                            value={author}
                            disabled={converting}
                            onChange={(event) => onAuthorChange(event.target.value)}
                            placeholder="可不填"
                        />
                    </label>
                </div>
            </section>

            <section className="row">
                <h2>封面</h2>
                <div className="cover">
                    {cover && <img src={cover.previewUrl} alt="封面预览" />}
                    <div className="cover-main">
                        <label className="file-field">
                            <span className={cover ? "file-name" : "file-name is-empty"}>{cover ? cover.name : "选择图片"}</span>
                            <small>{cover ? "更换" : "可选，JPG / PNG，10 MB 内"}</small>
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                aria-label="封面图片"
                                disabled={converting || coverLoading}
                                onChange={onCoverChange}
                            />
                        </label>
                        {cover && <button type="button" className="text-button" disabled={converting || coverLoading} onClick={onRemoveCover}>移除</button>}
                        {coverLoading && <p className="hint" role="status">读取中</p>}
                        {coverError && <p className="hint hint--error" role="alert">{coverError}</p>}
                    </div>
                </div>
            </section>

            <PresetPreview
                presetId={presetId}
                onPresetChange={onPresetChange}
                disabled={converting}
                hasBook={hasBook}
                bookRevision={bookRevision}
            />
        </form>
    );
}

export default BookForm;
