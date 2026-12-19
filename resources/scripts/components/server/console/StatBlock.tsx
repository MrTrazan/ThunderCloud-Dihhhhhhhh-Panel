import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import CopyOnClick from '@/components/elements/CopyOnClick';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    color?: string | undefined;
    icon: IconDefinition | React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

export default ({ title, copyOnClick, icon, className, children }: StatBlockProps) => (
    <CopyOnClick text={copyOnClick}>
        <div
            className={`hp-card ${className || ''}`}
            style={{
                padding: '13px 15px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: copyOnClick ? 'pointer' : 'default',
                minWidth: 0,
            }}
        >
            <div className={'hp-icon-box hp-icon-box--sm'}>
                {React.isValidElement(icon) ? icon : <Icon icon={icon as IconDefinition} />}
            </div>
            <div style={{ flex: 1, minWidth: 0, overflow: 'visible' }}>
                <div
                    className={'hp-mask hp-mask-smooth'}
                    style={{
                        fontSize: '17.5px',
                        fontWeight: 700,
                        color: 'var(--hp-text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: 1.25,
                        maxWidth: '100%',
                        display: 'inline-block',
                        verticalAlign: 'top',
                    }}
                >
                    {children}
                </div>
                <p
                    style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        color: 'var(--hp-primary)',
                        margin: '2px 0 0',
                        lineHeight: 1.2,
                    }}
                >
                    {title}
                </p>
            </div>
        </div>
    </CopyOnClick>
);
