import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import BoringAvatar from 'boring-avatars';
import {
    ChevronsUpDownIcon,
    LogOutOutlineIcon,
    ShieldOutlineIcon,
    UserOutlineIcon,
} from '@/components/elements/HyperIcons';
import { ApplicationStore } from '@/state';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import { useHyperPrefs } from '@/lib/thundercloud';

interface SidebarUserMenuProps {
    collapsed: boolean;
}

export default function SidebarUserMenu({ collapsed }: SidebarUserMenuProps) {
    const user = useStoreState((state: ApplicationStore) => state.user.data!);
    const [prefs] = useHyperPrefs();
    const [open, setOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const primary = prefs.colors.primary || '#f43f5e';
    const avatarColors = [primary, '#b91c1c', '#18181b', '#7f1d1d', '#09090b'];

    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, [open]);

    const onLogout = () => {
        setOpen(false);
        setIsLoggingOut(true);
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error valid browser navigation
            window.location = '/';
        });
    };

    return (
        <div className={'hp-sidebar-user'} ref={ref}>
            <SpinnerOverlay visible={isLoggingOut} />
            {open && (
                <div className={'hp-user-menu'}>
                    <Link to={'/account'} className={'hp-nav-subitem'} onClick={() => setOpen(false)}>
                        <UserOutlineIcon size={14} />
                        <span>Account Settings</span>
                    </Link>
                    {user.rootAdmin && (
                        <a href={'/admin'} rel={'noreferrer'} className={'hp-nav-subitem'}>
                            <ShieldOutlineIcon size={14} />
                            <span>Admin Panel</span>
                        </a>
                    )}
                    <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '3px 4px' }} />
                    <button
                        type={'button'}
                        className={'hp-nav-subitem'}
                        onClick={onLogout}
                        style={{
                            width: '100%',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#f87171',
                        }}
                    >
                        <LogOutOutlineIcon size={14} />
                        <span>Sign Out</span>
                    </button>
                </div>
            )}

            <button
                type={'button'}
                className={'hp-user-trigger'}
                onClick={() => setOpen((v) => !v)}
                title={user.username}
            >
                <span
                    style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '7px',
                        overflow: 'hidden',
                        flexShrink: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <BoringAvatar
                        size={32}
                        name={user.uuid || user.username || 'user'}
                        variant={'pixel'}
                        square
                        colors={avatarColors}
                    />
                </span>
                {!collapsed && (
                    <>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                                style={{
                                    fontSize: '12.5px',
                                    fontWeight: 500,
                                    color: 'var(--hp-text-primary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    lineHeight: 1.25,
                                }}
                            >
                                {user.username}
                            </div>
                            <div
                                style={{
                                    fontSize: '10.5px',
                                    fontWeight: 400,
                                    color: 'var(--hp-text-muted)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    lineHeight: 1.3,
                                }}
                            >
                                {user.email}
                            </div>
                        </div>
                        <ChevronsUpDownIcon size={13} style={{ color: 'var(--hp-text-muted)' }} />
                    </>
                )}
            </button>
        </div>
    );
}
