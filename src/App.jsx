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
import PresetPreview from './components/PresetPreview';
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

    updateStatus(`已选择 ${selectedFile.name}`);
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
      updateStatus("请先选择TXT文件", "error");
      return;
    }

    setConverting(true);
    setEpubBlob(null);
    updateStatus("正在生成...", "working");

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

      setEpubBlob(blob);
      setBookRevision(value => value + 1);
      updateStatus(`生成成功：${partCount} 部 · ${volumeCount} 卷 · ${chapterCount} 章`, "success");
    } catch (error) {
      console.error(error);
      updateStatus(`生成EPUB失败: ${error.message}`, "error");
    } finally {
      setConverting(false);
    }
  }

  function handleDownload() {
    if (!epubBlob) {
      updateStatus("请先生成EPUB", "error");
      return;
    }

    const bookTitle = exportTitle(title, file) || "book";

    downloadBlob(
      epubBlob,
      `${safeFilename(bookTitle)}.epub`,
    )
  }

  const selectedSection = sections[selectedSectionIndex];
  const workflowStep = epubBlob ? 3 : file ? 2 : 1;

  return (
    <main className="page">
      <nav className="masthead" aria-label="品牌信息">
        <a className="brand" href="#top"><img className="brand-mascot" src="/book-spirit-mark.png" alt="" width="36" height="36" /> <span className="brand-name">纸间</span> <span className="brand-english">PAPERWORK</span></a>
        <div className="masthead-right">
          <span className="local-badge"><span className="live-dot" aria-hidden="true" /> 本地制书 · 文件不离开浏览器</span>
          <ThemeSwitch />
        </div>
      </nav>
      <header className="header" id="top">
        <div className="hero-copy">
          <h1>
            <span className="hero-line"><span>把原稿，</span></span>
            <span className="hero-line hero-line--accent"><span>做成一本留得住的书。</span></span>
          </h1>
        </div>
      </header>
      <section className="workflow" aria-label="制书流程">
        <div className="workflow-title"><strong>制书三步</strong></div>
        <ol className="workflow-steps">
          <li aria-current={workflowStep === 1 ? "step" : undefined} className={workflowStep === 1 ? "is-current" : workflowStep > 1 ? "is-done" : ""}><span>01</span><div><b>放入原稿</b></div></li>
          <li aria-current={workflowStep === 2 ? "step" : undefined} className={workflowStep === 2 ? "is-current" : workflowStep > 2 ? "is-done" : ""}><span>02</span><div><b>校样与目录</b></div></li>
          <li aria-current={workflowStep === 3 ? "step" : undefined} className={workflowStep === 3 ? "is-current" : ""}><span>03</span><div><b>装订导出</b></div></li>
        </ol>
      </section>

      <div className="workspace">
        <BookForm
          fileName={file?.name}
          presetId={presetId}
          onPresetChange={handlePresetChange}
          title={title}
          author={author}
          encoding={encoding}
          converting={converting}
          cover={cover}
          coverLoading={coverLoading}
          coverError={coverError}
          onCoverChange={handleCoverChange}
          onRemoveCover={handleRemoveCover}
          canGenerate={Boolean(file) && !coverLoading}
          canDownload={Boolean(epubBlob) && !coverLoading}
          status={statusState.text}
          statusTone={statusState.tone}
          onFileChange={handleFileChange}
          onEncodingChange={handleEncodingChange}
          onTitleChange={handleTitleChange}
          onAuthorChange={handleAuthorChange}
          onGenerate={handleGenerate}
          onDownload={handleDownload}
        />

        <div className="reading-workspace">
          <PresetPreview key={presetId} presetId={presetId} hasBook={sections.length > 0} bookRevision={bookRevision} />
          <section className={`chapter-workspace${sections.length ? " is-ready" : ""}`}>
            <ChapterList
              sections={sections}
              selectedIndex={selectedSectionIndex}
              onSelect={setSelectedSectionIndex}
            />
            <div className={`chapter-detail${selectedSection ? "" : " is-empty"}`}>
              {selectedSection && <SectionEditor
                key={`${selectedSectionIndex}-${editRevision}-${file?.name}-${encoding}-${presetId}`}
                section={selectedSection}
                previous={sections[selectedSectionIndex - 1]}
                disabled={converting}
                canUndo={editHistory.length > 0}
                onSave={values => applySectionEdit(editSection(sections, selectedSectionIndex, values))}
                onMerge={() => applySectionEdit(mergeWithPrevious(sections, selectedSectionIndex), selectedSectionIndex - 1)}
                onUndo={undoSectionEdit}
              />}
              <ChapterPreview section={selectedSection} presetId={presetId} />
            </div>
          </section>
        </div>
      </div>
      <footer className="footer"><span>纸间 / PAPERWORK</span><span>TXT → EPUB</span></footer>
    </main>
  );
}

export default App;
