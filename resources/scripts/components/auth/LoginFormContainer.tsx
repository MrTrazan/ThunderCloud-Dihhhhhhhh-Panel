import React, { forwardRef } from 'react';
import { Form } from 'formik';
import FlashMessageRender from '@/components/FlashMessageRender';
import { getLogoSrc, LoginLayout, useThunderCloudPrefs } from '@/lib/thundercloud';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
};

const LOGIN_LAYOUT_OPTIONS: { id: LoginLayout; label: string }[] = [
    { id: 'bloom', label: 'Bloom' },
    { id: 'split', label: 'Split R' },
    { id: 'split-left', label: 'Split L' },
];

export default forwardRef<HTMLFormElement, Props>(({ title, ...props }, ref) => {
    const [prefs, updatePrefs] = useThunderCloudPrefs();
    const logoSrc = getLogoSrc(prefs.theme);

    const topBar = (
        <div
            style={{
                position: 'relative',
                zIndex: 20,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '16px 24px',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                    src={logoSrc}
                    alt={'ThunderCloud'}
                    style={{ width: '26px', height: '26px', borderRadius: '5px', background: '#000', objectFit: 'contain' }}
                />
                <span
                    style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: 'var(--tc-text)',
                    }}
                >
                    ThunderCloud
                </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                    style={{
                        display: 'inline-flex',
                        padding: '3px',
                        borderRadius: '7px',
                        background: 'var(--tc-bg-card)',
                        border: '1px solid var(--tc-border)',
                        gap: '2px',
                    }}
                >
                    {(['red', 'blue'] as const).map((color) => (
                        <button
                            key={color}
                            type={'button'}
                            onClick={() => updatePrefs({ theme: color })}
                            style={{
                                padding: '4px 8px',
                                borderRadius: '5px',
                                fontSize: '11px',
                                fontWeight: 500,
                                border: prefs.theme === color ? '1px solid var(--tc-accent-500)' : '1px solid transparent',
                                background: prefs.theme === color ? 'var(--tc-accent-soft)' : 'transparent',
                                color: prefs.theme === color ? 'var(--tc-text)' : 'var(--tc-text-secondary)',
                                cursor: 'pointer',
                                textTransform: 'capitalize',
                            }}
                        >
                            {color}
                        </button>
                    ))}
                </div>

                <div
                    style={{
                        display: 'inline-flex',
                        padding: '3px',
                        borderRadius: '7px',
                        background: 'var(--tc-bg-card)',
                        border: '1px solid var(--tc-border)',
                        gap: '2px',
                    }}
                >
                    {LOGIN_LAYOUT_OPTIONS.map((opt) => (
                        <button
                            key={opt.id}
                            type={'button'}
                            onClick={() => updatePrefs({ loginLayout: opt.id })}
                            style={{
                                padding: '4px 8px',
                                borderRadius: '5px',
                                fontSize: '11px',
                                fontWeight: 500,
                                border: prefs.loginLayout === opt.id ? '1px solid var(--tc-accent-500)' : '1px solid transparent',
                                background: prefs.loginLayout === opt.id ? 'var(--tc-accent-soft)' : 'transparent',
                                color: prefs.loginLayout === opt.id ? 'var(--tc-text)' : 'var(--tc-text-secondary)',
                                cursor: 'pointer',
                            }}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    const formInner = (
        <div style={{ width: '100%', maxWidth: '390px', margin: '0 auto' }}>
            <FlashMessageRender className={'mb-3'} />
            <Form {...props} ref={ref}>
                <div className={prefs.loginLayout === 'bloom' ? 'tc-auth-card p-7' : 'tc-card p-7'}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
                        <img
                            src={logoSrc}
                            alt={'ThunderCloud'}
                            style={{
                                width: prefs.loginLayout === 'bloom' ? '96px' : '80px',
                                height: prefs.loginLayout === 'bloom' ? '96px' : '80px',
                                objectFit: 'contain',
                                mixBlendMode: 'screen',
                            }}
                        />
                        {title && (
                            <h2
                                style={{
                                    marginTop: '6px',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    color: 'var(--tc-text)',
                                    textAlign: 'center',
                                }}
                            >
                                {title}
                            </h2>
                        )}
                    </div>
                    <div className={'w-full'}>{props.children}</div>
                </div>
            </Form>
            <p style={{ textAlign: 'center', color: 'var(--tc-text-muted)', fontSize: '11px', marginTop: '16px' }}>
                ThunderCloud &bull; Powered by{' '}
                <a
                    rel={'noopener nofollow noreferrer'}
                    href={'https://pterodactyl.io'}
                    target={'_blank'}
                    style={{ color: 'var(--tc-text-secondary)', textDecoration: 'none' }}
                >
                    Pterodactyl
                </a>
            </p>
        </div>
    );

    if (prefs.loginLayout === 'split' || prefs.loginLayout === 'split-left') {
        const waveCol = (
            <div className={'hidden lg:block p-5'}>
                <div
                    className={'tc-auth-wave'}
                    style={{
                        width: '100%',
                        height: '100%',
                        minHeight: '540px',
                        borderRadius: '12px',
                        border: '1px solid var(--tc-border)',
                    }}
                />
            </div>
        );

        const formCol = (
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '24px',
                }}
            >
                {formInner}
            </div>
        );

        return (
            <div className={'tc-auth-shell'} style={{ background: 'var(--tc-bg-app)' }}>
                {topBar}
                <div className={'flex-1 grid grid-cols-1 lg:grid-cols-2'}>
                    {prefs.loginLayout === 'split-left' ? (
                        <>
                            {waveCol}
                            {formCol}
                        </>
                    ) : (
                        <>
                            {formCol}
                            {waveCol}
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={'tc-auth-shell tc-auth-bloom'}>
            <div
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0, 0, 0, 0.34)',
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />
            {topBar}
            <div
                style={{
                    position: 'relative',
                    zIndex: 10,
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '24px 16px',
                }}
            >
                {formInner}
            </div>
        </div>
    );
});
