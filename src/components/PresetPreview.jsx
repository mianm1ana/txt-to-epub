import { useState } from 'react';
import Icon from './Icon.jsx';
import { createPreviewDocument, getPreset } from '../presets/index.js';

function PresetPreview({ presetId, hasBook, bookRevision = 0 }) {
    const [sampleIndex, setSampleIndex] = useState(3);
    const stateKey = hasBook ? `book-${bookRevision}` : 'empty';
    const [sampleState, setSampleState] = useState({ key: stateKey, expanded: !hasBook });
    const preset = getPreset(presetId);
    const samples = preset.parse(preset.sampleText);
    const selectedIndex = Math.min(sampleIndex, samples.length - 1);
    const labels = { intro: '简介', part: '部', volume: '卷', chapter: '章' };

    const sampleExpanded = sampleState.key === stateKey ? sampleState.expanded : !hasBook;

    return (
        <section className="preset-preview" aria-label="版式样张">
            <div className="preset-preview-heading">
                <h2>{preset.name}</h2>
                {sampleExpanded && (
                    <select className="sample-select" aria-label="样张页面" value={selectedIndex} onChange={(event) => setSampleIndex(Number(event.target.value))}>
                        {samples.map((section, index) => <option value={index} key={index}>{labels[section.type]} · {section.title}</option>)}
                    </select>
                )}
                <button className="sample-toggle" type="button" onClick={() => setSampleState({ key: stateKey, expanded: !sampleExpanded })} aria-expanded={sampleExpanded} aria-controls="sample-body">
                    {sampleExpanded ? '收起' : '样张'} <Icon name="chevron" />
                </button>
            </div>
            <div
                className={`sample-body collapsible${sampleExpanded ? ' is-open' : ''}`}
                id="sample-body"
                aria-hidden={!sampleExpanded}
                inert={!sampleExpanded || undefined}
            >
                <div className="collapsible-inner">
                    <div className="paper-stage">
                        <div key={`${presetId}-${selectedIndex}`} className="paper-sheet-turn">
                            <iframe
                                className="preset-sample-frame"
                                title={`${preset.name}样张`}
                                sandbox=""
                                srcDoc={createPreviewDocument(samples[selectedIndex], presetId)}
                            />
                        </div>
                    </div>
                    <details className="preset-rules">
                        <summary>划分规则</summary>
                        <ul>{preset.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                        <pre>{preset.sampleText}</pre>
                    </details>
                </div>
            </div>
        </section>
    );
}

export default PresetPreview;
