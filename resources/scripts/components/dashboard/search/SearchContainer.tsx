import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import useEventListener from '@/plugins/useEventListener';
import SearchModal from '@/components/dashboard/search/SearchModal';
import Tooltip from '@/components/elements/tooltip/Tooltip';

export default () => {
    const [visible, setVisible] = useState(false);

    useEventListener('keydown', (e: KeyboardEvent) => {
        if (['input', 'textarea'].indexOf(((e.target as HTMLElement).tagName || 'input').toLowerCase()) < 0) {
            if (!visible && (e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === '/')) {
                e.preventDefault();
                setVisible(true);
            }
        }
    });

    return (
        <>
            {visible && <SearchModal appear visible={visible} onDismissed={() => setVisible(false)} />}
            <Tooltip placement={'bottom'} content={'Search (Ctrl+K)'}>
                <button
                    type={'button'}
                    onClick={() => setVisible(true)}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        height: '32px',
                        padding: '0 10px',
                        borderRadius: '7px',
                        background: 'var(--tc-bg-card)',
                        border: '1px solid var(--tc-border)',
                        color: 'var(--tc-text-secondary)',
                        fontSize: '12px',
                        cursor: 'pointer',
                    }}
                >
                    <FontAwesomeIcon icon={faSearch} style={{ fontSize: '11px', color: 'var(--tc-text-muted)' }} />
                    <span className={'hidden sm:inline'} style={{ paddingRight: '18px' }}>
                        Search servers...
                    </span>
                    <span
                        className={'hidden md:inline'}
                        style={{
                            fontSize: '10px',
                            padding: '1px 5px',
                            borderRadius: '4px',
                            background: 'var(--tc-bg-elevated)',
                            border: '1px solid var(--tc-border-strong)',
                            color: 'var(--tc-text-muted)',
                            fontFamily: 'ui-monospace, monospace',
                        }}
                    >
                        Ctrl K
                    </span>
                </button>
            </Tooltip>
        </>
    );
};
