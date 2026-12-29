import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';

const STORAGE_KEY = 'paperwork-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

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

function subscribeSystemTheme(onChange) {
    const query = window.matchMedia(DARK_QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function readSystemTheme() {
    return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

export default function ThemeSwitch() {
    const [preference, setPreference] = useState(readStoredPreference);
    const [switchCount, setSwitchCount] = useState(0);
    const switchTimerRef = useRef(null);
    const systemTheme = useSyncExternalStore(subscribeSystemTheme, readSystemTheme);
    const theme = preference === 'system' ? systemTheme : preference;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const label = nextTheme === 'dark' ? '切换到深色' : '切换到浅色';

    useEffect(() => {
        const root = document.documentElement;
        root.dataset.themePreference = preference;
        root.dataset.theme = theme;
        root.style.colorScheme = theme;
        try {
            localStorage.setItem(STORAGE_KEY, preference);
        } catch {
            // Ignore storage errors in restricted browsing modes.
        }
    }, [preference, theme]);

    useEffect(() => {
        const handleStorage = (event) => {
            if (event.key !== STORAGE_KEY) return;
            setPreference(isValidPreference(event.newValue) ? event.newValue : 'system');
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    useEffect(() => {
        return () => {
            if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
            document.documentElement.classList.remove('is-theme-switching');
        };
    }, []);

    function handleToggle() {
        const root = document.documentElement;
        root.classList.add('is-theme-switching');
        if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
        switchTimerRef.current = setTimeout(() => {
            root.classList.remove('is-theme-switching');
        }, 300);
        setSwitchCount((count) => count + 1);
        // 切回与系统一致的外观时，恢复跟随系统。
        setPreference(nextTheme === systemTheme ? 'system' : nextTheme);
    }

    return (
        <button
            className="theme-button"
            type="button"
            aria-label={label}
            title={label}
            onClick={handleToggle}
        >
            <span key={switchCount} className={switchCount > 0 ? 'theme-icon-turn' : undefined}>
                <Icon name={nextTheme === 'dark' ? 'moon' : 'sun'} />
            </span>
        </button>
    );
}
