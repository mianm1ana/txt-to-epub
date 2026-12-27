import { useEffect, useRef, useState } from 'react'

import { readCover } from "./utils/cover";

import { createEpubExporter } from "./utils/epub"
import { parseTxtFile } from "./presets/index.js";
import { downloadBlob, safeFilename } from "./utils/download"

import ChapterList from "./components/ChapterList"
import ChapterPreview from './components/ChapterPreview';
import BookForm from './components/BookForm';

import './App.css';
import SectionEditor from './components/SectionEditor';
import { editSection, mergeWithPrevious } from './utils/section-edit.js';
import { DEFAULT_PRESET_ID, getPreset } from './presets/index.js';
import ThemeSwitch from './components/ThemeSwitch';

function exportTitle(title, file) {
  return title.trim() || file?.name.replace(/\.txt$/i, "");
}

function exportAuthor(author) {
  return author.trim() || "未知作者";
}

function App() {
  const [presetId, setPresetId] = useState(DEFAULT_PRESET_ID);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [encoding, setEncoding] = useState("auto");
  const [editHistory, setEditHistory] = useState([]);
  const [editRevision, setEditRevision] = useState(0);
  const [bookRevision, setBookRevision] = useState(0);
  const [sections, setSections] = useState([]);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0);
  const [epubBlob, setEpubBlob] = useState(null);
  const [statusState, setStatusState] = useState({ text: "", tone: "idle" });
  const [converting, setConverting] = useState(false);

  const [cover, setCover] = useState(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState("");

  useEffect(() => {
    return () => {
      if (cover) URL.revokeObjectURL(cover.previewUrl);
    };
  }, [cover]);

  function updateStatus(text, tone = "info") {
    setStatusState({ text, tone });
  }

  const exporter = useRef(null);
  const chaptersRef = useRef(null);
  const hasBook = sections.length > 0;

  // 首次生成后目录才出现在下方，带读者过去。
  useEffect(() => {
    if (!hasBook) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    chaptersRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [hasBook]);

  function invalidateContent({ keepExporter = false } = {}) {
    if (!keepExporter) exporter.current = null;
    setEpubBlob(null);
  }

  function resetParsedState(options) {
    setSections([]);
    setEditHistory([]);
    setSelectedSectionIndex(0);
    invalidateContent(options);
  }

  function handlePresetChange(nextId) {
    if (nextId === presetId) return;
    setPresetId(nextId);
    resetParsedState({ keepExporter: true });
    if (file) {
      updateStatus("预设已更改，请重新生成");
    }
  }

  function handleTitleChange(nextTitle) {
    setTitle(nextTitle);
    if (epubBlob && exportTitle(nextTitle, file) !== exportTitle(title, file)) {
      setEpubBlob(null);
      updateStatus("书名已更改，请重新生成");
    }
  }

  function handleAuthorChange(nextAuthor) {
    setAuthor(nextAuthor);
    if (epubBlob && exportAuthor(nextAuthor) !== exportAuthor(author)) {
      setEpubBlob(null);
      updateStatus("作者已更改，请重新生成");
    }
  }

  function applySectionEdit(nextSections, nextIndex = selectedSectionIndex) {
    setEditHistory(history => [...history.slice(-29), { sections, index: selectedSectionIndex }]);
    setSections(nextSections);
    setSelectedSectionIndex(nextIndex);
    setEditRevision(value => value + 1);
    setEpubBlob(null);
    updateStatus("已修改，请重新生成");
  }

  function undoSectionEdit() {
    const previous = editHistory.at(-1);
    if (!previous) return;
    setSections(previous.sections);
    setSelectedSectionIndex(previous.index);
    setEditHistory(history => history.slice(0, -1));
    setEditRevision(value => value + 1);
    setEpubBlob(null);
    updateStatus("已撤销，请重新生成");
  }

  async function handleCoverChange(event) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    setCoverLoading(true);
    setCoverError("");
    try {
      const nextCover = await readCover(selected);
      setCover(nextCover);
      invalidateContent();
      if (file) {
        updateStatus("封面已更新，请重新生成");
      }
    } catch (error) {
      setCoverError(error.message);
    } finally {
      setCoverLoading(false);
    }
  }

  function handleRemoveCover() {
    setCover(null);
    setCoverError("");
    invalidateContent();
    if (file) {
      updateStatus("封面已移除，请重新生成");
    }
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".txt")) {
      setFile(null);
      resetParsedState();
      updateStatus("请选择 .txt 文件", "error");
      return;
    }

    setFile(selectedFile);
    resetParsedState();

    if (!title) {
      setTitle(exportTitle(title, selectedFile));
    }

    updateStatus("");
  }

  function handleEncodingChange(event) {
    const nextEncoding = event.target.value;
    setEncoding(nextEncoding);

    if (file) {
      resetParsedState();
      updateStatus("编码已更改，请重新生成");
    }
  }

  async function handleGenerate(event) {
    event.preventDefault();

    if (coverLoading || converting) return;

    if (!file) {
      updateStatus("请先选择 TXT 文件", "error");
      return;
    }

    setConverting(true);
    setEpubBlob(null);
    updateStatus("生成中", "working");

    try {
      // Reuse the corrected structure instead of overwriting it by reparsing TXT.
      const parsedSections = sections.length
        ? sections
        : await parseTxtFile(file, encoding, getPreset(presetId));

      if (parsedSections.length === 0) {
        throw new Error("TXT 文件没有可转换的内容");
      }

      if (!sections.length) {
        setSections(parsedSections);
        setSelectedSectionIndex(0);
      }

      exporter.current ??= createEpubExporter();
      const { blob, chapterCount, volumeCount, partCount } = await exporter.current({
        title: exportTitle(title, file),
        author: exportAuthor(author),
        sections: parsedSections,
        cover,
        presetId,
      });

      const counts = [[partCount, "部"], [volumeCount, "卷"], [chapterCount, "章"]]
        .filter(([count]) => count > 0)
        .map(([count, unit]) => `${count} ${unit}`)
        .join(" · ") || "已生成";

      setEpubBlob(blob);
      setBookRevision(value => value + 1);
      updateStatus(counts, "success");
    } catch (error) {
      console.error(error);
      updateStatus(`生成失败：${error.message}`, "error");
    } finally {
      setConverting(false);
    }
  }

  function handleDownload() {
    if (!epubBlob) {
      updateStatus("请先生成 EPUB", "error");
      return;
    }

    const bookTitle = exportTitle(title, file) || "book";

    downloadBlob(
      epubBlob,
      `${safeFilename(bookTitle)}.epub`,
    )
  }

  const selectedSection = sections[selectedSectionIndex];
  const canGenerate = Boolean(file) && !coverLoading && !converting;
  const canDownload = Boolean(epubBlob) && !coverLoading && !converting;

  return (
    <div className="page">
      <header className="masthead">
        <div className="masthead-bar">
          <span className="brand"><img src="/book-spirit-mark.png" alt="" width="28" height="28" />纸间</span>
          <ThemeSwitch />
        </div>
        <h1>把原稿，做成一本书。</h1>
        <p className="sub">文件只在本地处理。</p>
      </header>

      <main>
        <BookForm
          id="book-form"
          fileName={file?.name}
          presetId={presetId}
          onPresetChange={handlePresetChange}
          hasBook={hasBook}
          bookRevision={bookRevision}
          title={title}
          author={author}
          encoding={encoding}
          converting={converting}
          cover={cover}
          coverLoading={coverLoading}
          coverError={coverError}
          onCoverChange={handleCoverChange}
          onRemoveCover={handleRemoveCover}
          onFileChange={handleFileChange}
          onEncodingChange={handleEncodingChange}
          onTitleChange={handleTitleChange}
          onAuthorChange={handleAuthorChange}
          onGenerate={handleGenerate}
        />

        {selectedSection && (
          <section className="chapters" ref={chaptersRef}>
            <h2>目录</h2>
            <div className="chapters-body">
              <ChapterList
                sections={sections}
                selectedIndex={selectedSectionIndex}
                onSelect={setSelectedSectionIndex}
              />
              <div className="chapter-detail">
                <SectionEditor
                  key={`${selectedSectionIndex}-${editRevision}-${file?.name}-${encoding}-${presetId}`}
                  section={selectedSection}
                  previous={sections[selectedSectionIndex - 1]}
                  disabled={converting}
                  canUndo={editHistory.length > 0}
                  onSave={values => applySectionEdit(editSection(sections, selectedSectionIndex, values))}
                  onMerge={() => applySectionEdit(mergeWithPrevious(sections, selectedSectionIndex), selectedSectionIndex - 1)}
                  onUndo={undoSectionEdit}
                />
                <ChapterPreview section={selectedSection} presetId={presetId} />
              </div>
            </div>
          </section>
        )}

        <div className="actions">
          <p className={`status status--${statusState.tone}`} role={statusState.tone === "error" ? "alert" : "status"}>
            {statusState.text}
          </p>
          <button className={canDownload ? "button" : "button button--primary"} type="submit" form="book-form" disabled={!canGenerate} aria-busy={converting}>
            生成 EPUB
          </button>
          {canDownload && <button className="button button--primary" type="button" onClick={handleDownload}>下载</button>}
        </div>
      </main>

      <footer className="footer">纸间</footer>
    </div>
  );
}

export default App;
