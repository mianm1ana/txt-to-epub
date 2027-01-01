import { useState } from "react";
import { PRESETS, getPreset } from "../presets/index.js";
import Icon from "./Icon.jsx";

function BookForm({
    fileName,
    presetId,
    onPresetChange,
    cover,
    coverLoading,
    coverError,
    onCoverChange,
    onRemoveCover,
    title,
    author,
    encoding,
    converting,
    downloaded,
    canGenerate,
    canDownload,
    status,
    statusTone,
    onFileChange,
    onEncodingChange,
    onTitleChange,
    onAuthorChange,
    onGenerate,
    onDownload
}) {
    const [dragOver, setDragOver] = useState(false);
    const hasCoverContent = Boolean(cover || coverLoading || coverError);
    const autoCoverKey = cover ? `cover-${cover.previewUrl}` : coverLoading ? "loading" : coverError ? `err-${coverError}` : "empty";
    const [coverToggle, setCoverToggle] = useState({ key: autoCoverKey, open: hasCoverContent });
    const coverExpanded = coverToggle.key === autoCoverKey ? coverToggle.open : hasCoverContent;

    function handleUploadDragEnter() {
        if (converting) return;
        setDragOver(true);
    }

    function handleUploadDragLeave(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) {
            setDragOver(false);
        }
    }

    function handleUploadDrop() {
        setDragOver(false);
    }

    return (
        <form className="form" onSubmit={onGenerate}>
            <h2 className="form-heading">原稿</h2>
            <fieldset className="form-group" aria-label="原稿">
                <label
                    className={`field upload-field${dragOver ? " is-dragover" : ""}`}
                    onDragEnter={handleUploadDragEnter}
                    onDragLeave={handleUploadDragLeave}
                    onDrop={handleUploadDrop}
                >
                    <span className={`upload-prompt${fileName ? " is-loaded" : ""}`}>
                        <Icon name="upload" />
                        <strong key={fileName || "empty"} className={fileName ? "file-settle" : undefined}>
                            {fileName || "选择原稿"}
                        </strong>
                        <small>{fileName ? "更换" : "TXT"}</small>
                    </span>

                    <input
                        type="file"
                        accept=".txt,text/plain"
                        aria-label="TXT 文件"
                        disabled={converting}
                        onChange={onFileChange}
                    />
                </label>
                <label className="field">
                    <span>版式</span>
                    <select value={presetId} disabled={converting} onChange={(event) => onPresetChange(event.target.value)} aria-describedby="preset-description">
                        {PRESETS.map((preset) => <option key={preset.id} value={preset.id}>{preset.name}</option>)}
                    </select>
                </label>
                <p className="cover-hint" id="preset-description">{getPreset(presetId).description}</p>
                <label className="field">
                    <span>编码</span>

                    <select
                        value={encoding}
                        disabled={converting}
                        onChange={onEncodingChange}
                    >
                        <option value="auto">自动</option>
                        <option value="utf-8">UTF-8</option>
                        <option value="gb18030">GBK / GB18030</option>
                        <option value="big5">Big5（繁体）</option>
                        <option value="utf-16le">UTF-16 LE</option>
                        <option value="utf-16be">UTF-16 BE</option>
                    </select>
                </label>
            </fieldset>

            <fieldset className="form-group" aria-label="署名">
                <label className="field">
                    <span>书名</span>

                    <input
                        type="text"
                        value={title}
                        disabled={converting}
                        onChange={(event) => {
                            onTitleChange(event.target.value);
                        }}
                        placeholder="默认用文件名"
                    />
                </label>

                <label className="field">
                    <span>作者</span>

                    <input
                        type="text"
                        value={author}
                        disabled={converting}
                        onChange={(event) => {
                            onAuthorChange(event.target.value);
                        }}
                        placeholder="可不填"
                    />
                </label>
            </fieldset>

            <div className="cover-field">
                <button
                    type="button"
                    className="cover-summary"
                    aria-expanded={coverExpanded}
                    aria-controls="cover-content-panel"
                    onClick={() => setCoverToggle({ key: autoCoverKey, open: !coverExpanded })}
                >
                    <span>封面</span>
                    <Icon name="chevron" />
                </button>
                <div
                    className={`collapsible${coverExpanded ? " is-open" : ""}`}
                    id="cover-content-panel"
                    aria-hidden={!coverExpanded}
                    inert={!coverExpanded || undefined}
                >
                    <div className="collapsible-inner">
                        <div className="cover-content">
                            <label className="field cover-upload">
                                <span className="cover-upload-prompt"><Icon name="image" /><strong>{cover ? "更换图片" : "选择图片"}</strong><small>JPG / PNG，10 MB 内</small></span>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                    aria-label="封面图片"
                                    disabled={converting || coverLoading}
                                    onChange={onCoverChange}
                                />
                            </label>
                            {coverLoading && <p role="status">读取中</p>}
                            {coverError && <p className="cover-error" role="alert">{coverError}</p>}
                            {cover && (
                                <div className="cover-preview">
                                    <img src={cover.previewUrl} alt="封面预览" />
                                    <p>{cover.name}</p>
                                    <button type="button" className="download-button" disabled={converting || coverLoading} onClick={onRemoveCover}>移除</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="form-actions">
                <button
                    className={`convert-button ${converting ? "is-loading" : ""}`}
                    type="submit"
                    disabled={converting || !canGenerate}
                    aria-busy={converting}
                >
                    <span>{converting ? "生成中" : "生成 EPUB"}</span> <Icon name="right" />
                </button>

                <button
                    className={`download-button${downloaded ? " is-downloaded" : ""}`}
                    type="button"
                    disabled={converting || !canDownload}
                    onClick={onDownload}
                >
                    <Icon name={downloaded ? "check" : "download"} className={downloaded ? "icon-check-draw" : undefined} />
                    <span>{downloaded ? "已保存 EPUB" : "下载"}</span>
                </button>
                <p
                    className={`status status--${statusTone}`}
                    role={statusTone === "error" ? "alert" : "status"}
                >
                    {status ? <span key={`${statusTone}-${status}`} className="is-updating">{status}</span> : null}
                </p>
            </div>
        </form>
    );
}

export default BookForm;
