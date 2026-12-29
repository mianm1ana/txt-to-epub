import { useEffect, useLayoutEffect, useRef, useState } from 'react'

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
  const [downloaded, setDownloaded] = useState(false);

  const [cover, setCover] = useState(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [coverError, setCoverError] = useState("");

  const workflowRef = useRef(null);
  const workflowIndicatorRef = useRef(null);
  const downloadTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (cover) URL.revokeObjectURL(cover.previewUrl);
    };
  }, [cover]);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  function clearDownloaded() {
    if (downloadTimerRef.current) {
      clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = null;
    }
    setDownloaded(false);
  }

  function updateStatus(text, tone = "info") {
    setStatusState({ text, tone });
  }

  const exporter = useRef(null);

  function invalidateContent({ keepExporter = false } = {}) {
    if (!keepExporter) exporter.current = null;
    clearDownloaded();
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

    setDownloaded(true);
    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = setTimeout(() => {
      setDownloaded(false);
      downloadTimerRef.current = null;
    }, 1250);
  }

  const selectedSection = sections[selectedSectionIndex];
  const workflowStep = epubBlob ? 3 : file ? 2 : 1;

  useLayoutEffect(() => {
    const workflow = workflowRef.current;
    const indicator = workflowIndicatorRef.current;
    if (!workflow || !indicator) return;

    let rafId = 0;

    function positionIndicator() {
      const items = workflow.querySelectorAll('.workflow-steps li');
      const current = items[workflowStep - 1];
      if (!current) return;
      const style = getComputedStyle(current);
      const padLeft = parseFloat(style.paddingLeft) || 0;
      const padRight = parseFloat(style.paddingRight) || 0;
      const left = current.offsetLeft + padLeft;
      const width = Math.max(24, current.offsetWidth - padLeft - padRight);
      indicator.style.transform = `translateX(${left}px)`;
      indicator.style.width = `${width}px`;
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
    observer?.observe(workflow);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [workflowStep]);

  return (
    <main className="page">
      <div className="masthead">
        <span className="brand"><img className="brand-mascot" src="/book-spirit-mark.png?v=3" alt="" width="36" height="36" /><span className="brand-name">纸间</span></span>
        <div className="masthead-right">
          <span className="local-badge">文件只在本地处理</span>
          <ThemeSwitch />
        </div>
      </div>
      <header className="header">
        <div className="hero-copy">
          <h1>
            <span className="hero-line"><span>把原稿，</span></span>
            <span className="hero-line hero-line--accent"><span>做成一本留得住的书。</span></span>
          </h1>
        </div>
      </header>
      <section className="workflow" ref={workflowRef} aria-label="制书流程">
        <ol className="workflow-steps">
          <li aria-current={workflowStep === 1 ? "step" : undefined} className={workflowStep === 1 ? "is-current" : workflowStep > 1 ? "is-done" : ""}><span>01</span><div><b>原稿</b></div></li>
          <li aria-current={workflowStep === 2 ? "step" : undefined} className={workflowStep === 2 ? "is-current" : workflowStep > 2 ? "is-done" : ""}><span>02</span><div><b>校样</b></div></li>
          <li aria-current={workflowStep === 3 ? "step" : undefined} className={workflowStep === 3 ? "is-current" : ""}><span>03</span><div><b>导出</b></div></li>
        </ol>
        <span className="workflow-indicator" ref={workflowIndicatorRef} aria-hidden="true" />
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
          downloaded={downloaded && Boolean(epubBlob)}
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
              <ChapterPreview
                section={selectedSection}
                presetId={presetId}
                sectionKey={`${selectedSectionIndex}-${presetId}-${editRevision}`}
              />
            </div>
          </section>
        </div>
      </div>
      <footer className="footer">纸间</footer>
    </main>
  );
}

export default App;
