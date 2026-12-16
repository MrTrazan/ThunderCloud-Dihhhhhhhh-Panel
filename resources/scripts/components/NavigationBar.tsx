import * as React from 'react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCogs,
    faEye,
    faEyeSlash,
    faLayerGroup,
    faPalette,
    faSignOutAlt,
} from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import SearchContainer from '@/components/dashboard/search/SearchContainer';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import Avatar from '@/components/Avatar';
import { getLogoSrc, useThunderCloudPrefs } from '@/lib/thundercloud';

export default () => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data!.name);
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data!.rootAdmin);
    const [prefs, updatePrefs] = useThunderCloudPrefs();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const onTriggerLogout = () => {
        setIsLoggingOut(true);
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error this is valid
            window.location = '/';
        });
    };

    const logoSrc = getLogoSrc(prefs.theme);
    const displayName = !name || name.toLowerCase() === 'pterodactyl' ? 'ThunderCloud' : name;

    const iconBtnStyle: React.CSSProperties = {
        height: '34px',
        padding: '0 11px',
        borderRadius: '7px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--tc-text-secondary)',
        border: '1px solid transparent',
        background: 'transparent',
        cursor: 'pointer',
        textDecoration: 'none',
    };

    return (
        <div className={'tc-topbar'}>
            <SpinnerOverlay visible={isLoggingOut} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <Link
                    to={'/'}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '9px',
                        textDecoration: 'none',
                        color: 'var(--tc-text)',
                    }}
                >
                    <img
                        src={logoSrc}
                        alt={displayName}
                        style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '5px',
                            background: '#000',
                            objectFit: 'contain',
                            flexShrink: 0,
                        }}
                    />
                    <span
                        style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            letterSpacing: '0.07em',
                            textTransform: 'uppercase',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {displayName}
                    </span>
                </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <SearchContainer />

                <Tooltip placement={'bottom'} content={'Privacy Mode'}>
                    <button
                        type={'button'}
                        onClick={() => updatePrefs({ privacyMode: !prefs.privacyMode })}
                        style={{
                            ...iconBtnStyle,
                            border: prefs.privacyMode ? '1px solid var(--tc-accent-500)' : '1px solid var(--tc-border)',
                            background: prefs.privacyMode ? 'var(--tc-accent-soft)' : 'var(--tc-bg-card)',
                            color: prefs.privacyMode ? 'var(--tc-accent-400)' : 'var(--tc-text-secondary)',
                        }}
                    >
                        <FontAwesomeIcon icon={prefs.privacyMode ? faEyeSlash : faEye} />
                    </button>
                </Tooltip>

                <Tooltip placement={'bottom'} content={'Dashboard'}>
                    <NavLink
                        to={'/'}
                        exact
                        style={iconBtnStyle}
                        activeStyle={{
                            border: '1px solid var(--tc-accent-500)',
                            background: 'var(--tc-accent-soft)',
                            color: 'var(--tc-text)',
                        }}
                    >
                        <FontAwesomeIcon icon={faLayerGroup} />
                    </NavLink>
                </Tooltip>

                <Tooltip placement={'bottom'} content={'Appearance'}>
                    <NavLink
                        to={'/account/appearance'}
                        style={iconBtnStyle}
                        activeStyle={{
                            border: '1px solid var(--tc-accent-500)',
                            background: 'var(--tc-accent-soft)',
                            color: 'var(--tc-text)',
                        }}
                    >
                        <FontAwesomeIcon icon={faPalette} />
                    </NavLink>
                </Tooltip>

                {rootAdmin && (
                    <Tooltip placement={'bottom'} content={'Admin'}>
                        <a href={'/admin'} rel={'noreferrer'} style={iconBtnStyle}>
                            <FontAwesomeIcon icon={faCogs} />
                        </a>
                    </Tooltip>
                )}

                <Tooltip placement={'bottom'} content={'Account'}>
                    <NavLink
                        to={'/account'}
                        style={iconBtnStyle}
                        activeStyle={{
                            border: '1px solid var(--tc-accent-500)',
                            background: 'var(--tc-accent-soft)',
                            color: 'var(--tc-text)',
                        }}
                    >
                        <span style={{ display: 'flex', alignItems: 'center', width: '20px', height: '20px' }}>
                            <Avatar.User />
                        </span>
                    </NavLink>
                </Tooltip>

                <Tooltip placement={'bottom'} content={'Sign Out'}>
                    <button type={'button'} onClick={onTriggerLogout} style={iconBtnStyle}>
                        <FontAwesomeIcon icon={faSignOutAlt} />
                    </button>
                </Tooltip>
            </div>
        </div>
    );
};
