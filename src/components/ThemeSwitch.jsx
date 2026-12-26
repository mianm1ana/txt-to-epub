import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'paperwork-theme';
const OPTIONS = [
    { value: 'system', label: '跟随系统' },
    { value: 'light', label: '浅色' },
    { value: 'dark', label: '深色' },
];

function isValidPreference(value) {
    return value === 'system' || value === 'light' || value === 'dark';
}

function readStoredPreference() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (isValidPreference(saved)) return saved;
    } catch {
        // Ignore storage errors in restricted browsing modes.
    }
    const initial = document.documentElement.dataset.themePreference;
    return isValidPreference(initial) ? initial : 'system';
}

function resolveTheme(preference, prefersDark) {
    if (preference === 'light' || preference === 'dark') {
        return preference;
    }
    return prefersDark ? 'dark' : 'light';
}

function applyTheme(preference, prefersDark) {
    const resolved = resolveTheme(preference, prefersDark);
    const root = document.documentElement;
    root.dataset.themePreference = preference;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
}

export default function ThemeSwitch() {
    const [preference, setPreference] = useState(readStoredPreference);
    const buttonRefs = useRef([]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        applyTheme(preference, mediaQuery.matches);

        try {
            localStorage.setItem(STORAGE_KEY, preference);
        } catch {
            // Ignore storage errors in restricted browsing modes.
        }

        if (preference !== 'system') return undefined;

        const handleMediaChange = (event) => {
            applyTheme('system', event.matches);
        };
        mediaQuery.addEventListener('change', handleMediaChange);
        return () => mediaQuery.removeEventListener('change', handleMediaChange);
    }, [preference]);

    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key !== STORAGE_KEY) return;
            const next = isValidPreference(event.newValue) ? event.newValue : 'system';
            setPreference(next);
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    function handleKeyDown(event, index) {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            nextIndex = (index + 1) % OPTIONS.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            nextIndex = (index - 1 + OPTIONS.length) % OPTIONS.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = OPTIONS.length - 1;
        }
        if (nextIndex === null) return;
        event.preventDefault();
        setPreference(OPTIONS[nextIndex].value);
        buttonRefs.current[nextIndex]?.focus();
    }

    return (
        <div className="theme-switch" role="radiogroup" aria-label="外观模式">
            {OPTIONS.map((option, index) => {
                const selected = preference === option.value;
                return (
                    <button
                        key={option.value}
                        ref={(node) => {
                            buttonRefs.current[index] = node;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        className={selected ? 'is-active' : undefined}
                        onClick={() => setPreference(option.value)}
                        onKeyDown={(event) => handleKeyDown(event, index)}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
