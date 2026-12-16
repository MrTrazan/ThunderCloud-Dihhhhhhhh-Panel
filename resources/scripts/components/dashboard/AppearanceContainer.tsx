import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faColumns,
    faEye,
    faEyeSlash,
    faImage,
    faPalette,
    faSignInAlt,
} from '@fortawesome/free-solid-svg-icons';
import PageContentBlock from '@/components/elements/PageContentBlock';
import {
    LoginLayout,
    PanelLayout,
    SurfaceTone,
    ThemeColor,
    useThunderCloudPrefs,
} from '@/lib/thundercloud';

const PANEL_LAYOUTS: { id: PanelLayout; label: string; desc: string }[] = [
    { id: 'sidebar', label: 'Sidebar', desc: 'Left obsidian rail with full labels.' },
    { id: 'compact', label: 'Compact', desc: 'Slim icon rail for wider console.' },
    { id: 'topbar', label: 'Topbar', desc: 'Horizontal bar with sub-navigation.' },
];

const LOGIN_LAYOUTS: { id: LoginLayout; label: string; desc: string }[] = [
    { id: 'bloom', label: 'Bloom', desc: 'Centered card over bloom wallpaper.' },
    { id: 'split', label: 'Split R', desc: 'Form left, wave panel on right.' },
    { id: 'split-left', label: 'Split L', desc: 'Wave panel left, form on right.' },
];

export default () => {
    const [prefs, updatePrefs] = useThunderCloudPrefs();

    return (
        <PageContentBlock title={'Appearance'}>
            <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'grid', gap: '16px' }}>
                <div className={'tc-alert'} style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={'tc-icon-box'}>
                        <FontAwesomeIcon icon={faPalette} />
                    </span>
                    <div>
                        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                            Appearance settings apply immediately
                        </p>
                        <p style={{ fontSize: '12px', color: 'var(--tc-text-secondary)', margin: '2px 0 0' }}>
                            Preferences are saved locally in your browser. Active theme:{' '}
                            <strong style={{ color: 'var(--tc-accent-400)', textTransform: 'capitalize' }}>
                                {prefs.theme}
                            </strong>
                            .
                        </p>
                    </div>
                </div>

                {/* Color Theme + Contrast */}
                <div className={'tc-card-accent'} style={{ padding: '20px', display: 'grid', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span className={'tc-icon-box'}>
                                <FontAwesomeIcon icon={faPalette} />
                            </span>
                            <div>
                                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                                    Color Theme
                                </h3>
                                <p style={{ fontSize: '12px', color: 'var(--tc-text-muted)', margin: 0 }}>
                                    Single accent color across buttons, borders, console highlights, logo, and wallpapers.
                                </p>
                            </div>
                        </div>
                        <span className={'tc-chip'} style={{ textTransform: 'capitalize' }}>
                            {prefs.theme}
                        </span>
                    </div>

                    <div className={'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
                        {(
                            [
                                { id: 'red', label: 'Red', hex: '#dc2626' },
                                { id: 'blue', label: 'Blue', hex: '#2563eb' },
                            ] as { id: ThemeColor; label: string; hex: string }[]
                        ).map((item) => {
                            const active = prefs.theme === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type={'button'}
                                    onClick={() => updatePrefs({ theme: item.id })}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 14px',
                                        borderRadius: '8px',
                                        background: active ? 'var(--tc-accent-soft)' : 'var(--tc-bg-nested)',
                                        border: active ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border)',
                                        color: 'var(--tc-text)',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                    }}
                                >
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span
                                            style={{
                                                width: '14px',
                                                height: '14px',
                                                borderRadius: '9999px',
                                                background: item.hex,
                                                display: 'inline-block',
                                            }}
                                        />
                                        <span style={{ fontSize: '13px', fontWeight: 600 }}>{item.label}</span>
                                    </span>
                                    <span style={{ fontSize: '11px', color: active ? 'var(--tc-accent-400)' : 'var(--tc-text-muted)' }}>
                                        {active ? 'Active' : 'Select'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div
                        style={{
                            borderTop: '1px solid var(--tc-border-subtle)',
                            paddingTop: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '10px',
                        }}
                    >
                        <span style={{ fontSize: '12px', color: 'var(--tc-text-secondary)' }}>Surface Contrast</span>
                        <div
                            style={{
                                display: 'inline-flex',
                                padding: '3px',
                                borderRadius: '7px',
                                background: 'var(--tc-bg-nested)',
                                border: '1px solid var(--tc-border)',
                                gap: '2px',
                            }}
                        >
                            {(['deep', 'obsidian', 'elevated'] as SurfaceTone[]).map((tone) => (
                                <button
                                    key={tone}
                                    type={'button'}
                                    onClick={() => updatePrefs({ surfaceTone: tone })}
                                    style={{
                                        padding: '4px 10px',
                                        borderRadius: '5px',
                                        fontSize: '12px',
                                        fontWeight: 500,
                                        textTransform: 'capitalize',
                                        border: prefs.surfaceTone === tone ? '1px solid var(--tc-accent-500)' : '1px solid transparent',
                                        background: prefs.surfaceTone === tone ? 'var(--tc-accent-soft)' : 'transparent',
                                        color: prefs.surfaceTone === tone ? 'var(--tc-text)' : 'var(--tc-text-secondary)',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {tone}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Panel Layout */}
                <div className={'tc-card'} style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className={'tc-icon-box'}>
                            <FontAwesomeIcon icon={faColumns} />
                        </span>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                            Navigation Layout
                        </h3>
                    </div>
                    <div className={'grid grid-cols-1 sm:grid-cols-3 gap-3'}>
                        {PANEL_LAYOUTS.map((item) => {
                            const active = prefs.panelLayout === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type={'button'}
                                    onClick={() => updatePrefs({ panelLayout: item.id })}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        background: active ? 'var(--tc-accent-soft)' : 'var(--tc-bg-nested)',
                                        border: active ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border)',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--tc-text)' }}>
                                        {item.label}
                                    </div>
                                    <div style={{ fontSize: '11px', color: 'var(--tc-text-muted)', marginTop: '3px' }}>
                                        {item.desc}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Login Layout */}
                <div className={'tc-card'} style={{ padding: '20px', display: 'grid', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span className={'tc-icon-box'}>
                            <FontAwesomeIcon icon={faSignInAlt} />
                        </span>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                            Login Screen
                        </h3>
                    </div>
                    <div className={'grid grid-cols-1 sm:grid-cols-3 gap-3'}>
                        {LOGIN_LAYOUTS.map((item) => {
                            const active = prefs.loginLayout === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type={'button'}
                                    onClick={() => updatePrefs({ loginLayout: item.id })}
                                    style={{
                                        padding: '12px',
                                        borderRadius: '8px',
                                        background: active ? 'var(--tc-accent-soft)' : 'var(--tc-bg-nested)',
                                        border: active ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border)',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--tc-text)' }}>
                                        {item.label}
                                    </div>
                                    <div style={{ fontSize: '11px', color: 'var(--tc-text-muted)', marginTop: '3px' }}>
                                        {item.desc}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Background & Privacy */}
                <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                    <div className={'tc-card'} style={{ padding: '18px', display: 'grid', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span className={'tc-icon-box'}>
                                    <FontAwesomeIcon icon={faImage} />
                                </span>
                                <div>
                                    <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                                        Background Wallpaper
                                    </h3>
                                    <p style={{ fontSize: '11px', color: 'var(--tc-text-muted)', margin: 0 }}>
                                        Opacity: {prefs.backgroundOpacity}%
                                    </p>
                                </div>
                            </div>
                            <button
                                type={'button'}
                                onClick={() => updatePrefs({ showBackground: !prefs.showBackground })}
                                style={{
                                    padding: '5px 10px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    border: prefs.showBackground ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border-strong)',
                                    background: prefs.showBackground ? 'var(--tc-accent-600)' : 'var(--tc-bg-elevated)',
                                    color: '#ffffff',
                                    cursor: 'pointer',
                                }}
                            >
                                {prefs.showBackground ? 'On' : 'Off'}
                            </button>
                        </div>
                        <input
                            type={'range'}
                            min={5}
                            max={50}
                            disabled={!prefs.showBackground}
                            value={prefs.backgroundOpacity}
                            onChange={(e) => updatePrefs({ backgroundOpacity: Number(e.target.value) })}
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div className={'tc-card'} style={{ padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span className={'tc-icon-box'}>
                                <FontAwesomeIcon icon={prefs.privacyMode ? faEyeSlash : faEye} />
                            </span>
                            <div>
                                <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--tc-text)', margin: 0 }}>
                                    Privacy Mode
                                </h3>
                                <p style={{ fontSize: '11px', color: 'var(--tc-text-muted)', margin: 0 }}>
                                    Blur IPs, server IDs &amp; code blocks until hovered.
                                </p>
                            </div>
                        </div>
                        <button
                            type={'button'}
                            onClick={() => updatePrefs({ privacyMode: !prefs.privacyMode })}
                            style={{
                                padding: '5px 10px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                border: prefs.privacyMode ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border-strong)',
                                background: prefs.privacyMode ? 'var(--tc-accent-600)' : 'var(--tc-bg-elevated)',
                                color: '#ffffff',
                                cursor: 'pointer',
                            }}
                        >
                            {prefs.privacyMode ? 'On' : 'Off'}
                        </button>
                    </div>
                </div>
            </div>
        </PageContentBlock>
    );
};
