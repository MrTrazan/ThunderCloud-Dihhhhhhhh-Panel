import React from 'react';
import { LogoMode, useHyperPrefs } from '@/lib/thundercloud';

interface HyperBrandProps {
    displayName: string;
    collapsed?: boolean;
    modeOverride?: LogoMode;
    logoUrlOverride?: string;
}

/**
 * Renders the sidebar/auth brand according to the Logo mode chosen in Admin Theme:
 * - "artwork": Artwork image only (falls back gracefully to wordmark if no image set)
 * - "text": Wordmark text only
 * - "both": Artwork square + wordmark text side by side
 */
export default function HyperBrand({ displayName, collapsed = false, modeOverride, logoUrlOverride }: HyperBrandProps) {
    const [prefs] = useHyperPrefs();
    const mode = modeOverride ?? prefs.logoMode;
    const src = (logoUrlOverride ?? prefs.logoUrl ?? '').trim() || (prefs.logoLightUrl || '').trim();

    if (collapsed) {
        if (src) {
            return (
                <img
                    src={src}
                    alt={displayName}
                    style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '7px',
                        objectFit: 'cover',
                        display: 'block',
                    }}
                />
            );
        }
        return (
            <span
                style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '7px',
                    background: 'rgba(var(--hp-primary-rgb), 0.14)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--hp-primary)',
                    fontWeight: 700,
                    fontSize: '14px',
                }}
            >
                {displayName.charAt(0).toUpperCase()}
            </span>
        );
    }

    if (mode === 'artwork' && src) {
        return (
            <img
                src={src}
                alt={displayName}
                style={{
                    height: '30px',
                    maxWidth: '176px',
                    borderRadius: '6px',
                    objectFit: 'contain',
                    display: 'block',
                }}
            />
        );
    }

    if (mode === 'both' && src) {
        return (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
                <img
                    src={src}
                    alt={displayName}
                    style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        objectFit: 'cover',
                        flexShrink: 0,
                        display: 'block',
                    }}
                />
                <span className={'hp-wordmark'}>{displayName}</span>
            </span>
        );
    }

    return <span className={'hp-wordmark'}>{displayName}</span>;
}
