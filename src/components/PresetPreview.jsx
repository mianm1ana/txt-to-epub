import { useState } from 'react';
import { PRESETS, createPreviewDocument, getPreset } from '../presets/index.js';

const LABELS = { intro: '简介', part: '部', volume: '卷', chapter: '章' };

function PresetPreview({ presetId, onPresetChange, disabled, hasBook, bookRevision = 0 }) {
    const [sampleIndex, setSampleIndex] = useState(3);
    const stateKey = hasBook ? `book-${bookRevision}` : 'empty';
    const [sampleState, setSampleState] = useState({ key: stateKey, expanded: !hasBook });
    const preset = getPreset(presetId);
    const samples = preset.parse(preset.sampleText);
    const selectedIndex = Math.min(sampleIndex, samples.length - 1);

    const sampleExpanded = sampleState.key === stateKey ? sampleState.expanded : !hasBook;

    return (
        <section className="row">
            <h2>版式</h2>
            <div className="preset">
                <div className="preset-options" role="radiogroup" aria-label="版式" aria-describedby="preset-description">
                    {PRESETS.map((item) => (
                        <label key={item.id}>
                            <input
                                type="radio"
                                name="preset"
                                value={item.id}
                                checked={item.id === presetId}
                                disabled={disabled}
                                onChange={() => onPresetChange(item.id)}
                            />
                            <span>{item.name}</span>
                        </label>
                    ))}
                </div>
                <p className="hint" id="preset-description">{preset.description}</p>

                <div className="sample-bar">
                    <div className="sample-pages" role="group" aria-label="样张页面" hidden={!sampleExpanded}>
                        {samples.map((section, index) => (
                            <button
                                key={index}
                                type="button"
                                className="text-button"
                                aria-pressed={index === selectedIndex}
                                onClick={() => setSampleIndex(index)}
                            >
                                {LABELS[section.type]}
                            </button>
                        ))}
                    </div>
                    <button
                        className="text-button sample-toggle"
                        type="button"
                        onClick={() => setSampleState({ key: stateKey, expanded: !sampleExpanded })}
                        aria-expanded={sampleExpanded}
                        aria-controls="sample-body"
                    >
                        {sampleExpanded ? '收起样张' : '查看样张'}
                    </button>
                </div>
                <div id="sample-body" hidden={!sampleExpanded}>
                    <iframe
                        className="sheet sample-frame"
                        title={`${preset.name}样张`}
                        sandbox=""
                        srcDoc={createPreviewDocument(samples[selectedIndex], presetId)}
                    />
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
