import { useEffect, useState } from 'react';

export type ThemeColor = 'red' | 'blue';
export type LoginLayout = 'bloom' | 'split' | 'split-left';
export type SurfaceTone = 'deep' | 'obsidian' | 'elevated';
export type PanelLayout = 'sidebar' | 'compact' | 'topbar';

export interface ThunderCloudPrefs {
    theme: ThemeColor;
    loginLayout: LoginLayout;
    surfaceTone: SurfaceTone;
    panelLayout: PanelLayout;
    privacyMode: boolean;
    showBackground: boolean;
    backgroundOpacity: number;
}

const KEYS = {
    theme: 'tc-theme',
    loginLayout: 'tc-login-layout',
    surfaceTone: 'tc-surface-tone',
    panelLayout: 'tc-panel-layout',
    privacyMode: 'tc-privacy',
    showBackground: 'tc-show-bg',
    backgroundOpacity: 'tc-bg-opacity',
} as const;

const EVENT_NAME = 'tc:prefs';

function readEnum<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
    try {
        const val = localStorage.getItem(key) as T | null;
        return val && allowed.indexOf(val) !== -1 ? val : fallback;
    } catch {
        return fallback;
    }
}

function readBool(key: string, fallback: boolean): boolean {
    try {
        const val = localStorage.getItem(key);
        return val === null ? fallback : val === 'true';
    } catch {
        return fallback;
    }
}

function readOpacity(): number {
    try {
        const raw = Number(localStorage.getItem(KEYS.backgroundOpacity));
        if (!Number.isFinite(raw) || raw < 5 || raw > 50) return 14;
        return Math.round(raw);
    } catch {
        return 14;
    }
}

export function getThunderCloudPrefs(): ThunderCloudPrefs {
    return {
        theme: readEnum(KEYS.theme, ['red', 'blue'] as const, 'red'),
        loginLayout: readEnum(KEYS.loginLayout, ['bloom', 'split', 'split-left'] as const, 'bloom'),
        surfaceTone: readEnum(KEYS.surfaceTone, ['deep', 'obsidian', 'elevated'] as const, 'obsidian'),
        panelLayout: readEnum(KEYS.panelLayout, ['sidebar', 'compact', 'topbar'] as const, 'sidebar'),
        privacyMode: readBool(KEYS.privacyMode, false),
        showBackground: readBool(KEYS.showBackground, true),
        backgroundOpacity: readOpacity(),
    };
}

export function applyThunderCloudPrefs(prefs: ThunderCloudPrefs = getThunderCloudPrefs()): void {
    const root = document.documentElement;
    root.setAttribute('data-theme', prefs.theme);
    root.setAttribute('data-login-layout', prefs.loginLayout);
    root.setAttribute('data-surface', prefs.surfaceTone);
    root.setAttribute('data-panel-layout', prefs.panelLayout);
    root.setAttribute('data-privacy', prefs.privacyMode ? 'true' : 'false');
    root.setAttribute('data-bg', prefs.showBackground ? 'true' : 'false');
    root.style.setProperty('--tc-bg-opacity', String(prefs.backgroundOpacity / 100));

    const suffix = prefs.theme === 'blue' ? 'blue' : 'red';
    root.style.setProperty('--tc-bloom-img', `url('/themes/thundercloud/images/bg-bloom-${suffix}.jpg')`);
    root.style.setProperty('--tc-wave-img', `url('/themes/thundercloud/images/bg-wave-${suffix}.jpg')`);
    root.style.setProperty('--tc-logo-img', `url('/themes/thundercloud/images/logo-${suffix}.png')`);

    const logoPath = `/themes/thundercloud/images/logo-${suffix}.png`;

    const icons = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]');
    icons.forEach((link) => {
        link.href = logoPath;
    });
}

export function updateThunderCloudPrefs(patch: Partial<ThunderCloudPrefs>): ThunderCloudPrefs {
    const current = getThunderCloudPrefs();
    const next: ThunderCloudPrefs = {
        ...current,
        ...patch,
        backgroundOpacity:
            typeof patch.backgroundOpacity === 'number'
                ? Math.max(5, Math.min(50, Math.round(patch.backgroundOpacity)))
                : current.backgroundOpacity,
    };

    try {
        localStorage.setItem(KEYS.theme, next.theme);
        localStorage.setItem(KEYS.loginLayout, next.loginLayout);
        localStorage.setItem(KEYS.surfaceTone, next.surfaceTone);
        localStorage.setItem(KEYS.panelLayout, next.panelLayout);
        localStorage.setItem(KEYS.privacyMode, String(next.privacyMode));
        localStorage.setItem(KEYS.showBackground, String(next.showBackground));
        localStorage.setItem(KEYS.backgroundOpacity, String(next.backgroundOpacity));
    } catch {
        // ignore storage errors
    }

    applyThunderCloudPrefs(next);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
    return next;
}

export function useThunderCloudPrefs(): [ThunderCloudPrefs, (patch: Partial<ThunderCloudPrefs>) => void] {
    const [prefs, setPrefs] = useState<ThunderCloudPrefs>(getThunderCloudPrefs);

    useEffect(() => {
        applyThunderCloudPrefs(prefs);
        const handler = (event: Event) => {
            const custom = event as CustomEvent<ThunderCloudPrefs>;
            setPrefs(custom.detail ?? getThunderCloudPrefs());
        };
        const storageHandler = () => {
            const fresh = getThunderCloudPrefs();
            applyThunderCloudPrefs(fresh);
            setPrefs(fresh);
        };
        window.addEventListener(EVENT_NAME, handler);
        window.addEventListener('storage', storageHandler);
        return () => {
            window.removeEventListener(EVENT_NAME, handler);
            window.removeEventListener('storage', storageHandler);
        };
    }, []);

    return [prefs, (patch) => updateThunderCloudPrefs(patch)];
}

export function getLogoSrc(theme: ThemeColor): string {
    return theme === 'blue' ? '/themes/thundercloud/images/logo-blue.png' : '/themes/thundercloud/images/logo-red.png';
}
