import React, { useRef, useState } from 'react';
import {
    CheckOutlineIcon,
    ImageOutlineIcon,
    TrashOutlineIcon,
    UploadOutlineIcon,
} from '@/components/elements/HyperIcons';
import { HyperPrefsPatch, LogoMode } from '@/lib/thundercloud';

interface LogoCustomizerSectionProps {
    logoMode: LogoMode;
    logoUrl: string;
    logoLightUrl: string;
    onChange: (patch: HyperPrefsPatch) => void;
}

const MAX_INLINE_BYTES = 2.5 * 1024 * 1024;

interface ArtworkFieldProps {
    title: string;
    subtitle: string;
    value: string;
    placeholder: string;
    surfaceBg?: string;
    onChange: (next: string) => void;
}

function ArtworkField({ title, subtitle, value, placeholder, surfaceBg = '#121212', onChange }: ArtworkFieldProps) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [note, setNote] = useState<string | null>(null);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setNote('Please choose a PNG, JPG, GIF, WEBP, or SVG image.');
            return;
        }
        if (file.size > MAX_INLINE_BYTES) {
            setNote(
                'Image is over 2.5 MB — browser storage may not hold it. For large GIFs on your VDS, put the file in public/themes/thundercloud/images/ and paste its path below.'
            );
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setNote(null);
                onChange(reader.result);
            }
        };
        reader.onerror = () => setNote('Could not read the selected file.');
        reader.readAsDataURL(file);
    };

    const displayInput = value.startsWith('data:')
        ? `[Uploaded image · ${Math.round((value.length * 0.75) / 1024)} KB]`
        : value;

    return (
        <div style={{ display: 'grid', gap: '8px' }}>
            <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff', lineHeight: 1.3 }}>{title}</div>
                <div style={{ fontSize: '11.5px', color: '#8f8f97', marginTop: '2px', lineHeight: 1.35 }}>
                    {subtitle}
                </div>
            </div>

            <div
                style={{
                    width: '100%',
                    height: '98px',
                    borderRadius: '10px',
                    backgroundColor: surfaceBg,
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    padding: '6px',
                }}
            >
                {value.trim() ? (
                    <img
                        src={value}
                        alt={title}
                        style={{
                            maxHeight: '86px',
                            maxWidth: '100%',
                            borderRadius: '6px',
                            objectFit: 'contain',
                            display: 'block',
                        }}
                    />
                ) : (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '5px',
                            color: '#52525b',
                            fontSize: '11px',
                        }}
                    >
                        <ImageOutlineIcon size={20} />
                        <span>No artwork set</span>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                    type={'text'}
                    value={displayInput}
                    placeholder={placeholder}
                    readOnly={value.startsWith('data:')}
                    onChange={(e) => {
                        setNote(null);
                        onChange(e.target.value);
                    }}
                    style={{
                        flex: 1,
                        minWidth: 0,
                        height: '38px',
                        padding: '0 12px',
                        fontSize: '12px',
                        backgroundColor: '#121212',
                        borderRadius: '9px',
                    }}
                />
                <input
                    ref={fileRef}
                    type={'file'}
                    accept={'image/*'}
                    onChange={handleFile}
                    style={{ display: 'none' }}
                />
                <button
                    type={'button'}
                    title={'Upload image or GIF'}
                    aria-label={`Upload ${title}`}
                    onClick={() => fileRef.current?.click()}
                    style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '9px',
                        backgroundColor: '#141414',
                        border: '1px solid rgba(255, 255, 255, 0.10)',
                        color: '#e4e4e7',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'border-color 140ms ease, background-color 140ms ease',
                    }}
                >
                    <UploadOutlineIcon size={15} />
                </button>
                <button
                    type={'button'}
                    title={'Remove artwork'}
                    aria-label={`Remove ${title}`}
                    disabled={!value}
                    onClick={() => {
                        setNote(null);
                        onChange('');
                    }}
                    style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '9px',
                        backgroundColor: '#141414',
                        border: '1px solid rgba(255, 255, 255, 0.10)',
                        color: value ? '#a1a1aa' : '#3f3f46',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: value ? 'pointer' : 'not-allowed',
                        flexShrink: 0,
                        transition: 'border-color 140ms ease, color 140ms ease',
                    }}
                >
                    <TrashOutlineIcon size={15} />
                </button>
            </div>

            {note && (
                <div style={{ fontSize: '11px', color: 'var(--hp-primary)', lineHeight: 1.4 }}>{note}</div>
            )}
        </div>
    );
}

const MODE_OPTIONS: { id: LogoMode; label: string }[] = [
    { id: 'artwork', label: 'Artwork only' },
    { id: 'text', label: 'Text only' },
    { id: 'both', label: 'Artwork and text' },
];

export default function LogoCustomizerSection({
    logoMode,
    logoUrl,
    logoLightUrl,
    onChange,
}: LogoCustomizerSectionProps) {
    return (
        <div style={{ display: 'grid', gap: '18px' }}>
            {/* Exact LOGO section rule from reference screenshot */}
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
                    Logo
                </span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
            </div>

            {/* Logo mode selector with exact 3 visual preview cards (2 top, 1 below) */}
            <div style={{ display: 'grid', gap: '10px' }}>
                <div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#ffffff', lineHeight: 1.3 }}>
                        Logo mode
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#8f8f97', marginTop: '2px' }}>
                        What the sidebar draws where the brand goes.
                    </div>
                </div>

                <div className={'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
                    {MODE_OPTIONS.map((opt) => {
                        const selected = logoMode === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type={'button'}
                                onClick={() => onChange({ logoMode: opt.id })}
                                style={{
                                    textAlign: 'left',
                                    padding: '10px',
                                    borderRadius: '11px',
                                    backgroundColor: '#121212',
                                    border: selected
                                        ? '1px solid rgba(var(--hp-primary-rgb), 0.55)'
                                        : '1px solid rgba(255, 255, 255, 0.08)',
                                    boxShadow: selected
                                        ? '0 0 0 1px rgba(var(--hp-primary-rgb), 0.16), 0 8px 24px rgba(0,0,0,0.4)'
                                        : 'none',
                                    cursor: 'pointer',
                                    display: 'grid',
                                    gap: '10px',
                                    transition: 'border-color 140ms ease, background-color 140ms ease',
                                }}
                            >
                                <div
                                    style={{
                                        width: '100%',
                                        height: '78px',
                                        borderRadius: '7px',
                                        backgroundColor: '#000000',
                                        border: '1px solid rgba(255, 255, 255, 0.05)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px',
                                    }}
                                >
                                    {(opt.id === 'artwork' || opt.id === 'both') && (
                                        <span
                                            style={{
                                                width: '24px',
                                                height: '24px',
                                                borderRadius: '6px',
                                                backgroundColor: '#ffffff',
                                                display: 'inline-block',
                                                flexShrink: 0,
                                            }}
                                        />
                                    )}
                                    {(opt.id === 'text' || opt.id === 'both') && (
                                        <span style={{ display: 'grid', gap: '5px' }}>
                                            <span
                                                style={{
                                                    width: '44px',
                                                    height: '5px',
                                                    borderRadius: '9999px',
                                                    backgroundColor: '#3f3f46',
                                                    display: 'block',
                                                }}
                                            />
                                            <span
                                                style={{
                                                    width: '28px',
                                                    height: '4px',
                                                    borderRadius: '9999px',
                                                    backgroundColor: '#27272a',
                                                    display: 'block',
                                                }}
                                            />
                                        </span>
                                    )}
                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '12px',
                                        fontWeight: selected ? 600 : 500,
                                        color: selected ? '#ffffff' : '#a1a1aa',
                                        padding: '0 2px 2px',
                                    }}
                                >
                                    {selected && (
                                        <CheckOutlineIcon
                                            size={13}
                                            style={{ color: 'var(--hp-primary)' }}
                                        />
                                    )}
                                    <span>{opt.label}</span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Artwork (dark theme) */}
            <ArtworkField
                title={'Artwork'}
                subtitle={'Used on the dark theme, and on both unless a light one is set.'}
                value={logoUrl}
                placeholder={'/themes/thundercloud/images/logo.gif or https://...'}
                onChange={(next) => onChange({ logoUrl: next })}
            />

            {/* Artwork, light theme */}
            <ArtworkField
                title={'Artwork, light theme'}
                subtitle={'Optional logo shown when a light surface is active.'}
                value={logoLightUrl}
                placeholder={'/themes/thundercloud/images/logo-light.png or https://...'}
                surfaceBg={'#161515'}
                onChange={(next) => onChange({ logoLightUrl: next })}
            />
        </div>
    );
}
