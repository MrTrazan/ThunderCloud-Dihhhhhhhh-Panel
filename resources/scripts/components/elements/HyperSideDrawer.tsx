import React, { useEffect, useRef, useState } from 'react';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import {
    BellOutlineIcon,
    DownloadOutlineIcon,
    ExternalLinkOutlineIcon,
    LayersIcon,
    LayoutGridIcon,
    LinkOutlineIcon,
    PaletteOutlineIcon,
    RotateCcwIcon,
    SaveOutlineIcon,
    SearchOutlineIcon,
    SparklesOutlineIcon,
    UploadOutlineIcon,
} from '@/components/elements/HyperIcons';
import LogoCustomizerSection from '@/components/dashboard/LogoCustomizerSection';
import {
    CustomBgType,
    DEFAULT_HYPER_ADDONS,
    DEFAULT_HYPER_COLORS,
    DashboardViewMode,
    exportHyperPrefsJson,
    HYPER_PRESETS,
    HyperAddonPrefs,
    HyperColorTokens,
    HyperPrefsPatch,
    importHyperPrefsJson,
    isValidHex,
    playHyperTestSound,
    resetHyperPrefs,
    saveHyperPrefs,
    useHyperPrefs,
} from '@/lib/thundercloud';

export type HyperDrawerTab =
    | 'logo'
    | 'layout'
    | 'colors'
    | 'text'
    | 'links'
    | 'effects'
    | 'notifications'
    | 'addons';

const DRAWER_EVENT = 'hyper:drawer';

interface DrawerEventDetail {
    open: boolean;
    tab?: HyperDrawerTab;
}

export function openHyperDrawer(tab: HyperDrawerTab = 'logo'): void {
    window.dispatchEvent(new CustomEvent<DrawerEventDetail>(DRAWER_EVENT, { detail: { open: true, tab } }));
}

export function closeHyperDrawer(): void {
    window.dispatchEvent(new CustomEvent<DrawerEventDetail>(DRAWER_EVENT, { detail: { open: false } }));
}

/** Exact toggle/bars icon matching the active Logo rail icon in the screenshot */
const ToggleBarsIcon = ({ size = 18 }: { size?: number }) => (
    <svg
        width={size}
        height={size}
        viewBox={'0 0 24 24'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={1.75}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
        aria-hidden
    >
        <rect x={'3'} y={'5'} width={'7'} height={'14'} rx={'2.5'} />
        <circle cx={'6.5'} cy={'12'} r={'1'} fill={'currentColor'} />
        <line x1={'14'} y1={'9'} x2={'21'} y2={'9'} />
        <line x1={'14'} y1={'15'} x2={'19'} y2={'15'} />
    </svg>
);

const TypographyIcon = ({ size = 18 }: { size?: number }) => (
    <svg
        width={size}
        height={size}
        viewBox={'0 0 24 24'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={1.75}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
        aria-hidden
    >
        <path d={'M6 16L12 4l6 12'} />
        <path d={'M8.5 12h7'} />
        <line x1={'5'} y1={'20'} x2={'19'} y2={'20'} />
    </svg>
);

const CloseIcon = ({ size = 18 }: { size?: number }) => (
    <svg
        width={size}
        height={size}
        viewBox={'0 0 24 24'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={1.75}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
        aria-hidden
    >
        <line x1={'18'} y1={'6'} x2={'6'} y2={'18'} />
        <line x1={'6'} y1={'6'} x2={'18'} y2={'18'} />
    </svg>
);

function SectionLabel({ text }: { text: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
                style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    letterSpacing: '0.10em',
                    color: '#71717a',
                    textTransform: 'uppercase',
                }}
            >
                {text}
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
        </div>
    );
}

function DrawerSwitch({
    label,
    desc,
    checked,
    onChange,
}: {
    label: string;
    desc?: string;
    checked: boolean;
    onChange: (next: boolean) => void;
}) {
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: '#131314',
                border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
        >
            <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#f4f4f5' }}>{label}</div>
                {desc && <div style={{ fontSize: '11px', color: '#8f8f97', marginTop: '2px', lineHeight: 1.35 }}>{desc}</div>}
            </div>
            <button
                type={'button'}
                role={'switch'}
                aria-checked={checked}
                className={'hp-switch'}
                data-checked={checked ? 'true' : 'false'}
                onClick={() => onChange(!checked)}
            >
                <span className={'hp-switch-thumb'} />
            </button>
        </div>
    );
}

const RAIL_ITEMS: { id: HyperDrawerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'layout', label: 'Layout', icon: <LayoutGridIcon size={18} /> },
    { id: 'logo', label: 'Logo & Branding', icon: <ToggleBarsIcon size={18} /> },
    { id: 'colors', label: 'Colors', icon: <PaletteOutlineIcon size={18} /> },
    { id: 'text', label: 'Branding Text', icon: <TypographyIcon size={18} /> },
    { id: 'links', label: 'Links', icon: <LinkOutlineIcon size={18} /> },
    { id: 'effects', label: 'Background Effects', icon: <SparklesOutlineIcon size={18} /> },
    { id: 'notifications', label: 'Notifications & Sound', icon: <BellOutlineIcon size={18} /> },
    { id: 'addons', label: 'Addon Settings', icon: <LayersIcon size={18} /> },
];

const COLOR_VAR_KEYS: { key: keyof HyperColorTokens; label: string }[] = [
    { key: 'primaryHover', label: 'Primary Hover' },
    { key: 'background', label: 'Background' },
    { key: 'accent', label: 'Accent' },
    { key: 'secondary', label: 'Secondary' },
    { key: 'muted', label: 'Muted' },
    { key: 'textPrimary', label: 'Text Primary' },
    { key: 'textMuted', label: 'Text Muted' },
];

export default function HyperSideDrawer() {
    const rootAdmin = useStoreState((state: ApplicationStore) => Boolean(state.user.data?.rootAdmin));
    const [prefs, updatePrefs] = useHyperPrefs();
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState<HyperDrawerTab>('logo');
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [savedJson, setSavedJson] = useState(() => JSON.stringify(prefs));
    const [statusNote, setStatusNote] = useState<string | null>(null);
    const [showAdvancedVars, setShowAdvancedVars] = useState(false);
    const importRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handler = (e: Event) => {
            if (!rootAdmin) return;
            const detail = (e as CustomEvent<DrawerEventDetail>).detail;
            if (!detail) return;
            if (detail.tab) setTab(detail.tab);
            setOpen(detail.open);
            setStatusNote(null);
        };
        window.addEventListener(DRAWER_EVENT, handler);
        return () => window.removeEventListener(DRAWER_EVENT, handler);
    }, [rootAdmin]);

    useEffect(() => {
        const root = document.documentElement;
        if (open && rootAdmin) {
            root.setAttribute('data-drawer', 'open');
        } else {
            root.removeAttribute('data-drawer');
            if (!rootAdmin && open) setOpen(false);
        }
        return () => {
            root.removeAttribute('data-drawer');
        };
    }, [open, rootAdmin]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    const dirty = JSON.stringify(prefs) !== savedJson;

    const patch = (next: HyperPrefsPatch) => {
        setStatusNote(null);
        updatePrefs(next);
    };

    const patchAddon = (partial: Partial<HyperAddonPrefs>) => {
        setStatusNote(null);
        updatePrefs({ addons: partial });
    };

    const handleSave = () => {
        const persisted = saveHyperPrefs(prefs);
        setSavedJson(JSON.stringify(persisted));
        setStatusNote(null);
        if (prefs.enableSounds) {
            playHyperTestSound(prefs.soundVolume);
        }
    };

    const handleReset = () => {
        const fresh = resetHyperPrefs();
        setSavedJson(JSON.stringify(fresh));
        setStatusNote('Restored defaults.');
    };

    const handleExport = () => {
        const blob = new Blob([exportHyperPrefsJson(prefs)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'hyper-theme-config.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const imported = importHyperPrefsJson(String(reader.result || ''));
                setSavedJson(JSON.stringify(imported));
                setStatusNote('Imported theme JSON.');
            } catch {
                setStatusNote('Invalid JSON file.');
            }
        };
        reader.readAsText(file);
    };

    const matchingTabs = searchQuery.trim()
        ? RAIL_ITEMS.filter((i) => i.label.toLowerCase().includes(searchQuery.trim().toLowerCase()))
        : RAIL_ITEMS;

    if (!rootAdmin || !open) return null;

    return (
        <>
            {/* Mobile backdrop only — on desktop the live panel shifts smoothly beside the drawer */}
            <div className={'hp-drawer-backdrop lg:hidden'} onClick={() => setOpen(false)} />

            <aside className={'hp-drawer-panel'} role={'dialog'} aria-label={'Theme Customizer'}>
                <div className={'hp-drawer-body'}>
                    {/* Left Icon Rail (exact match to screenshot) */}
                    <nav className={'hp-drawer-rail'}>
                        <button
                            type={'button'}
                            title={'Search settings'}
                            aria-label={'Search settings'}
                            className={`hp-drawer-rail-btn ${searchOpen ? 'is-active' : ''}`}
                            onClick={() => {
                                setSearchOpen((v) => !v);
                                setSearchQuery('');
                            }}
                        >
                            <SearchOutlineIcon size={19} />
                        </button>

                        <div style={{ width: '24px', height: '1px', backgroundColor: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                        {RAIL_ITEMS.map((item) => {
                            const active = tab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type={'button'}
                                    title={item.label}
                                    aria-label={item.label}
                                    className={`hp-drawer-rail-btn ${active ? 'is-active' : ''}`}
                                    onClick={() => {
                                        setTab(item.id);
                                        setSearchOpen(false);
                                    }}
                                >
                                    {item.icon}
                                </button>
                            );
                        })}

                        <div style={{ flex: 1 }} />

                        <a
                            href={'/admin'}
                            rel={'noreferrer'}
                            title={'Open Laravel Admin Panel'}
                            aria-label={'Open Laravel Admin Panel'}
                            className={'hp-drawer-rail-btn'}
                        >
                            <ExternalLinkOutlineIcon size={17} />
                        </a>

                        <button
                            type={'button'}
                            title={'Close customizer (Esc)'}
                            aria-label={'Close customizer'}
                            className={'hp-drawer-rail-btn'}
                            onClick={() => setOpen(false)}
                        >
                            <CloseIcon size={18} />
                        </button>
                    </nav>

                    {/* Scrollable Section Content */}
                    <div className={'hp-drawer-content'}>
                        {searchOpen && (
                            <div style={{ marginBottom: '16px', display: 'grid', gap: '6px' }}>
                                <input
                                    type={'text'}
                                    autoFocus
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={'Jump to section...'}
                                    style={{ width: '100%', height: '36px', padding: '0 12px', fontSize: '12.5px' }}
                                />
                                {searchQuery.trim() && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                        {matchingTabs.map((t) => (
                                            <button
                                                key={t.id}
                                                type={'button'}
                                                className={'hp-btn-dark'}
                                                style={{ fontSize: '11px', padding: '4px 9px' }}
                                                onClick={() => {
                                                    setTab(t.id);
                                                    setSearchOpen(false);
                                                    setSearchQuery('');
                                                }}
                                            >
                                                {t.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {tab === 'logo' && (
                            <LogoCustomizerSection
                                logoMode={prefs.logoMode}
                                logoUrl={prefs.logoUrl}
                                logoLightUrl={prefs.logoLightUrl}
                                onChange={patch}
                            />
                        )}

                        {tab === 'layout' && (
                            <div style={{ display: 'grid', gap: '16px' }}>
                                <SectionLabel text={'Layout'} />
                                <div>
                                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#fff' }}>
                                        Dashboard View Mode
                                    </div>
                                    <div style={{ fontSize: '11.5px', color: '#8f8f97', marginTop: '2px', marginBottom: '10px' }}>
                                        Choose how server cards display on the dashboard.
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                                        {(
                                            [
                                                { id: 'grid', label: 'Flip Grid' },
                                                { id: 'wide', label: 'Wide Cards' },
                                                { id: 'list', label: 'List Rows' },
                                            ] as { id: DashboardViewMode; label: string }[]
                                        ).map((m) => (
                                            <button
                                                key={m.id}
                                                type={'button'}
                                                className={prefs.dashboardView === m.id ? 'hp-btn-primary' : 'hp-btn-dark'}
                                                style={{ fontSize: '11.5px', padding: '8px 6px' }}
                                                onClick={() => patch({ dashboardView: m.id })}
                                            >
                                                {m.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <DrawerSwitch
                                    label={'Collapse Sidebar'}
                                    desc={'Show compact icon-only sidebar'}
                                    checked={prefs.sidebarCollapsed}
                                    onChange={(v) => patch({ sidebarCollapsed: v })}
                                />
                                <DrawerSwitch
                                    label={'3D Flip Server Cards'}
                                    desc={'Spin vertical dashboard cards on hover'}
                                    checked={prefs.addons.flipCards}
                                    onChange={(v) => patchAddon({ flipCards: v })}
                                />
                                <DrawerSwitch
                                    label={'Show Server Sorter'}
                                    desc={'Display the filter & view-mode bar on Dashboard'}
                                    checked={prefs.addons.serverSorter}
                                    onChange={(v) => patchAddon({ serverSorter: v })}
                                />
                            </div>
                        )}

                        {tab === 'colors' && (
                            <div style={{ display: 'grid', gap: '16px' }}>
                                <SectionLabel text={'Colors'} />
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#fff' }}>Primary Color</span>
                                        <span style={{ fontSize: '11px', color: '#8f8f97', fontFamily: 'monospace' }}>
                                            {prefs.colors.primary}
                                        </span>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '7px' }}>
                                        {HYPER_PRESETS.map((preset) => {
                                            const selected =
                                                prefs.colors.primary.toLowerCase() === preset.primary.toLowerCase();
                                            return (
                                                <button
                                                    key={preset.id}
                                                    type={'button'}
                                                    title={preset.label}
                                                    className={`hp-swatch ${selected ? 'is-selected' : ''}`}
                                                    style={{ backgroundColor: preset.primary }}
                                                    onClick={() =>
                                                        patch({
                                                            colors: {
                                                                primary: preset.primary,
                                                                primaryHover: preset.hover,
                                                            },
                                                        })
                                                    }
                                                />
                                            );
                                        })}
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        type={'color'}
                                        value={
                                            isValidHex(prefs.colors.primary)
                                                ? prefs.colors.primary
                                                : DEFAULT_HYPER_COLORS.primary
                                        }
                                        onChange={(e) =>
                                            patch({
                                                colors: {
                                                    primary: e.target.value,
                                                    primaryHover: e.target.value,
                                                },
                                            })
                                        }
                                        style={{ width: '42px', height: '34px', padding: 0, border: 'none', borderRadius: '7px' }}
                                    />
                                    <input
                                        type={'text'}
                                        value={prefs.colors.primary}
                                        onChange={(e) => {
                                            const v = e.target.value;
                                            if (isValidHex(v)) patch({ colors: { primary: v.toLowerCase() } });
                                        }}
                                        style={{ flex: 1, height: '34px', padding: '0 10px', fontSize: '12px', fontFamily: 'monospace' }}
                                    />
                                </div>

                                <button
                                    type={'button'}
                                    className={'hp-btn-dark'}
                                    style={{ width: '100%', justifyContent: 'space-between' }}
                                    onClick={() => setShowAdvancedVars((v) => !v)}
                                >
                                    <span>Surface &amp; Text Variables</span>
                                    <span style={{ fontSize: '11px', color: 'var(--hp-primary)' }}>
                                        {showAdvancedVars ? 'Hide' : 'Show'}
                                    </span>
                                </button>

                                {showAdvancedVars && (
                                    <div style={{ display: 'grid', gap: '8px' }}>
                                        {COLOR_VAR_KEYS.map((f) => (
                                            <div
                                                key={f.key}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    gap: '10px',
                                                    padding: '8px 10px',
                                                    borderRadius: '8px',
                                                    backgroundColor: '#131314',
                                                    border: '1px solid rgba(255,255,255,0.06)',
                                                }}
                                            >
                                                <span style={{ fontSize: '12px', color: '#e4e4e7' }}>{f.label}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <span style={{ fontSize: '11px', color: '#8f8f97', fontFamily: 'monospace' }}>
                                                        {prefs.colors[f.key]}
                                                    </span>
                                                    <input
                                                        type={'color'}
                                                        value={
                                                            isValidHex(prefs.colors[f.key])
                                                                ? prefs.colors[f.key]
                                                                : DEFAULT_HYPER_COLORS[f.key]
                                                        }
                                                        onChange={(e) =>
                                                            patch({
                                                                colors: { [f.key]: e.target.value } as Partial<HyperColorTokens>,
                                                            })
                                                        }
                                                        style={{ width: '28px', height: '24px', border: 'none', padding: 0 }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {tab === 'text' && (
                            <div style={{ display: 'grid', gap: '16px' }}>
                                <SectionLabel text={'Branding Text'} />
                                <div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>
                                        Footer Copyright Name
                                    </div>
                                    <div style={{ fontSize: '11.5px', color: '#8f8f97', margin: '2px 0 8px' }}>
                                        Shown inside the copyright pill at the bottom of pages.
                                    </div>
                                    <input
                                        type={'text'}
                                        placeholder={'ThunderCloud'}
                                        value={prefs.copyrightText}
                                        onChange={(e) => patch({ copyrightText: e.target.value })}
                                        style={{ width: '100%', height: '38px', padding: '0 12px', fontSize: '12.5px' }}
                                    />
                                </div>
                                <DrawerSwitch
                                    label={'Privacy Mode'}
                                    desc={'Blur server IPs, IDs, and code blocks until hovered'}
                                    checked={prefs.privacyMode}
                                    onChange={(v) => patch({ privacyMode: v })}
                                />
                                <DrawerSwitch
                                    label={'Enforce for all users'}
                                    desc={'Browser-local flag (panel-wide enforcement needs a DB column on VDS)'}
                                    checked={prefs.enforceTheme}
                                    onChange={(v) => patch({ enforceTheme: v })}
                                />
                            </div>
                        )}

                        {tab === 'links' && (
                            <div style={{ display: 'grid', gap: '16px' }}>
                                <SectionLabel text={'Links'} />
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#fff', marginBottom: '5px' }}>
                                        Discord URL
                                    </label>
                                    <input
                                        type={'url'}
                                        placeholder={'https://discord.gg/'}
                                        value={prefs.discordUrl}
                                        onChange={(e) => patch({ discordUrl: e.target.value })}
                                        style={{ width: '100%', height: '38px', padding: '0 12px', fontSize: '12px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#fff', marginBottom: '5px' }}>
                                        Billing URL
                                    </label>
                                    <input
                                        type={'url'}
                                        placeholder={'https://billing.example.com'}
                                        value={prefs.billingUrl}
                                        onChange={(e) => patch({ billingUrl: e.target.value })}
                                        style={{ width: '100%', height: '38px', padding: '0 12px', fontSize: '12px' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#fff', marginBottom: '5px' }}>
                                        Knowledgebase URL
                                    </label>
                                    <input
                                        type={'url'}
                                        placeholder={'https://docs.example.com'}
                                        value={prefs.knowledgebaseUrl}
                                        onChange={(e) => patch({ knowledgebaseUrl: e.target.value })}
                                        style={{ width: '100%', height: '38px', padding: '0 12px', fontSize: '12px' }}
                                    />
                                </div>
                            </div>
                        )}

                        {tab === 'effects' && (
                            <div style={{ display: 'grid', gap: '12px' }}>
                                <SectionLabel text={'Background Effects'} />
                                <DrawerSwitch
                                    label={'Aurora Effect'}
                                    checked={prefs.showEffect}
                                    onChange={(v) => patch({ showEffect: v })}
                                />
                                <DrawerSwitch
                                    label={'Animate Aurora'}
                                    checked={prefs.animateEffect}
                                    onChange={(v) => patch({ animateEffect: v })}
                                />
                                <DrawerSwitch
                                    label={'Stars'}
                                    checked={prefs.showStars}
                                    onChange={(v) => patch({ showStars: v })}
                                />
                                <DrawerSwitch
                                    label={'Animate Stars'}
                                    checked={prefs.animateStars}
                                    onChange={(v) => patch({ animateStars: v })}
                                />
                                <DrawerSwitch
                                    label={'3D Dotted Globe'}
                                    checked={prefs.showGlobe}
                                    onChange={(v) => patch({ showGlobe: v })}
                                />
                                <DrawerSwitch
                                    label={'Animate Globe'}
                                    checked={prefs.animateGlobe}
                                    onChange={(v) => patch({ animateGlobe: v })}
                                />
                                <DrawerSwitch
                                    label={'Custom Background'}
                                    checked={prefs.showCustomBg}
                                    onChange={(v) => patch({ showCustomBg: v })}
                                />
                                {prefs.showCustomBg && (
                                    <div style={{ display: 'grid', gap: '8px' }}>
                                        <input
                                            type={'url'}
                                            placeholder={'https://example.com/bg.jpg'}
                                            value={prefs.customBgUrl}
                                            onChange={(e) => patch({ customBgUrl: e.target.value })}
                                            style={{ width: '100%', height: '36px', padding: '0 12px', fontSize: '12px' }}
                                        />
                                        <select
                                            value={prefs.customBgType}
                                            onChange={(e) => patch({ customBgType: e.target.value as CustomBgType })}
                                            style={{ width: '100%', height: '36px', padding: '0 10px', fontSize: '12px' }}
                                        >
                                            <option value={'image'}>Image</option>
                                            <option value={'video'}>Video</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        )}

                        {tab === 'notifications' && (
                            <div style={{ display: 'grid', gap: '14px' }}>
                                <SectionLabel text={'Notifications'} />
                                <DrawerSwitch
                                    label={'Enable Notifications'}
                                    desc={'Receive system alerts'}
                                    checked={prefs.enableNotifications}
                                    onChange={(v) => patch({ enableNotifications: v })}
                                />
                                <DrawerSwitch
                                    label={'Enable Sounds'}
                                    desc={'Play audio cue on save'}
                                    checked={prefs.enableSounds}
                                    onChange={(v) => patch({ enableSounds: v })}
                                />
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '7px' }}>
                                        <span style={{ color: '#e4e4e7', fontWeight: 500 }}>Sound Volume</span>
                                        <span style={{ color: '#8f8f97' }}>{prefs.soundVolume}%</span>
                                    </div>
                                    <input
                                        type={'range'}
                                        min={0}
                                        max={100}
                                        value={prefs.soundVolume}
                                        className={'hp-slider'}
                                        style={{ ['--val' as any]: `${prefs.soundVolume}%` }}
                                        onChange={(e) => patch({ soundVolume: Number(e.target.value) })}
                                    />
                                </div>
                                <button
                                    type={'button'}
                                    className={'hp-btn-primary'}
                                    style={{ width: 'fit-content' }}
                                    onClick={() => playHyperTestSound(prefs.soundVolume)}
                                >
                                    Test Sound
                                </button>
                            </div>
                        )}

                        {tab === 'addons' && (
                            <div style={{ display: 'grid', gap: '12px' }}>
                                <SectionLabel text={'Addon Settings'} />
                                <DrawerSwitch
                                    label={'User Registration'}
                                    desc={'Show or hide the Register button on Login'}
                                    checked={prefs.addons.allowUserRegistration}
                                    onChange={(v) => patchAddon({ allowUserRegistration: v })}
                                />
                                <DrawerSwitch
                                    label={'Allow Username Change'}
                                    desc={'Account info update preference'}
                                    checked={prefs.addons.allowUsernameChange}
                                    onChange={(v) => patchAddon({ allowUsernameChange: v })}
                                />
                                <DrawerSwitch
                                    label={'Allow Email Change'}
                                    desc={'Account email update preference'}
                                    checked={prefs.addons.allowEmailChange}
                                    onChange={(v) => patchAddon({ allowEmailChange: v })}
                                />
                                <DrawerSwitch
                                    label={'3D Flip Server Cards'}
                                    desc={'Flip vertical server cards on hover'}
                                    checked={prefs.addons.flipCards}
                                    onChange={(v) => patchAddon({ flipCards: v })}
                                />
                                <DrawerSwitch
                                    label={'Server Sorter Bar'}
                                    desc={'Display Server Sorter on Dashboard'}
                                    checked={prefs.addons.serverSorter}
                                    onChange={(v) => patchAddon({ serverSorter: v })}
                                />
                                <DrawerSwitch
                                    label={'Demo Mode'}
                                    desc={'UI preview flag for demo sessions'}
                                    checked={prefs.addons.demoMode}
                                    onChange={(v) => patchAddon({ demoMode: v })}
                                />
                                <DrawerSwitch
                                    label={'Admin Demo Mode'}
                                    desc={'Mark admin views preview-only in UI'}
                                    checked={prefs.addons.adminDemoMode}
                                    onChange={(v) => patchAddon({ adminDemoMode: v })}
                                />
                                <DrawerSwitch
                                    label={'Cloudflare Turnstile'}
                                    desc={'Placeholder only — server verification requires VDS addon backend'}
                                    checked={prefs.addons.turnstileEnabled}
                                    onChange={(v) => patchAddon({ turnstileEnabled: v })}
                                />
                                {prefs.addons.turnstileEnabled && (
                                    <input
                                        type={'text'}
                                        placeholder={'Site Key (0x4AAAAAAA...)'}
                                        value={prefs.addons.turnstileSiteKey}
                                        onChange={(e) => patchAddon({ turnstileSiteKey: e.target.value })}
                                        style={{ width: '100%', height: '36px', padding: '0 10px', fontSize: '11.5px', fontFamily: 'monospace' }}
                                    />
                                )}
                                <button
                                    type={'button'}
                                    className={'hp-btn-dark'}
                                    style={{ width: '100%', fontSize: '12px' }}
                                    onClick={() => patchAddon({ ...DEFAULT_HYPER_ADDONS })}
                                >
                                    Reset Addon Flags
                                </button>
                            </div>
                        )}

                        {statusNote && (
                            <div style={{ marginTop: '14px', fontSize: '11.5px', color: 'var(--hp-primary)' }}>
                                {statusNote}
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Action Bar (exact match to screenshot: Reset / Export / Import / wide Saved) */}
                <div className={'hp-drawer-footer'}>
                    <button type={'button'} className={'hp-drawer-reset-btn'} onClick={handleReset}>
                        <RotateCcwIcon size={14} />
                        <span>Reset</span>
                    </button>

                    <button
                        type={'button'}
                        title={'Export config JSON'}
                        aria-label={'Export config JSON'}
                        className={'hp-drawer-icon-btn'}
                        onClick={handleExport}
                    >
                        <DownloadOutlineIcon size={15} />
                    </button>

                    <input
                        ref={importRef}
                        type={'file'}
                        accept={'application/json,.json'}
                        onChange={handleImport}
                        style={{ display: 'none' }}
                    />
                    <button
                        type={'button'}
                        title={'Import config JSON'}
                        aria-label={'Import config JSON'}
                        className={'hp-drawer-icon-btn'}
                        onClick={() => importRef.current?.click()}
                    >
                        <UploadOutlineIcon size={15} />
                    </button>

                    <button
                        type={'button'}
                        className={'hp-drawer-save-btn'}
                        onClick={handleSave}
                        style={{
                            backgroundColor: dirty ? 'var(--hp-primary)' : 'rgba(var(--hp-primary-rgb), 0.72)',
                        }}
                    >
                        <SaveOutlineIcon size={15} />
                        <span>{dirty ? 'Save changes' : 'Saved'}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
