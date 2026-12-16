import React from 'react';
import { NavLink, Route, Switch } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faClock,
    faCogs,
    faKey,
    faLayerGroup,
    faPalette,
    faTerminal,
    faUser,
} from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import NavigationBar from '@/components/NavigationBar';
import DashboardContainer from '@/components/dashboard/DashboardContainer';
import { NotFound } from '@/components/elements/ScreenBlock';
import TransitionRouter from '@/TransitionRouter';
import SubNavigation from '@/components/elements/SubNavigation';
import { useLocation } from 'react-router';
import Spinner from '@/components/elements/Spinner';
import routes from '@/routers/routes';
import { getLogoSrc, useThunderCloudPrefs } from '@/lib/thundercloud';

const ACCOUNT_ICONS: Record<string, any> = {
    '/': faUser,
    '/api': faKey,
    '/ssh': faTerminal,
    '/activity': faClock,
    '/appearance': faPalette,
};

export default () => {
    const location = useLocation();
    const [prefs] = useThunderCloudPrefs();
    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const isSidebar = prefs.panelLayout !== 'topbar';
    const isCompact = prefs.panelLayout === 'compact';
    const logoSrc = getLogoSrc(prefs.theme);

    const content = (
        <TransitionRouter>
            <React.Suspense fallback={<Spinner centered />}>
                <Switch location={location}>
                    <Route path={'/'} exact>
                        <DashboardContainer />
                    </Route>
                    {routes.account.map(({ path, component: Component }) => (
                        <Route key={path} path={`/account/${path}`.replace('//', '/')} exact>
                            <Component />
                        </Route>
                    ))}
                    <Route path={'*'}>
                        <NotFound />
                    </Route>
                </Switch>
            </React.Suspense>
        </TransitionRouter>
    );

    if (!isSidebar) {
        return (
            <>
                <NavigationBar />
                {location.pathname.startsWith('/account') && (
                    <SubNavigation>
                        <div>
                            {routes.account
                                .filter((route) => !!route.name)
                                .map(({ path, name, exact = false }) => (
                                    <NavLink key={path} to={`/account/${path}`.replace('//', '/')} exact={exact}>
                                        {name}
                                    </NavLink>
                                ))}
                        </div>
                    </SubNavigation>
                )}
                {content}
            </>
        );
    }

    return (
        <div className={'tc-shell'}>
            <aside className={`tc-sidebar hidden lg:flex ${isCompact ? 'tc-sidebar--compact' : ''}`}>
                <div
                    style={{
                        height: '56px',
                        padding: isCompact ? '0 10px' : '0 16px',
                        borderBottom: '1px solid var(--tc-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCompact ? 'center' : 'flex-start',
                        gap: '10px',
                    }}
                >
                    <img
                        src={logoSrc}
                        alt={'ThunderCloud'}
                        style={{ width: '26px', height: '26px', borderRadius: '5px', background: '#000', objectFit: 'contain' }}
                    />
                    {!isCompact && (
                        <span
                            style={{
                                fontSize: '12px',
                                fontWeight: 700,
                                letterSpacing: '0.07em',
                                textTransform: 'uppercase',
                                color: 'var(--tc-text)',
                            }}
                        >
                            ThunderCloud
                        </span>
                    )}
                </div>

                <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {!isCompact && <div className={'tc-sidebar-section'}>Panel</div>}
                    <NavLink to={'/'} exact className={'tc-sidebar-link'} title={'Servers'}>
                        <FontAwesomeIcon icon={faLayerGroup} fixedWidth />
                        {!isCompact && <span>Servers</span>}
                    </NavLink>

                    {!isCompact && <div className={'tc-sidebar-section'}>Account</div>}
                    {routes.account
                        .filter((route) => !!route.name)
                        .map(({ path, name, exact = false }) => (
                            <NavLink
                                key={path}
                                to={`/account/${path}`.replace('//', '/')}
                                exact={exact}
                                className={'tc-sidebar-link'}
                                title={name}
                            >
                                <FontAwesomeIcon icon={ACCOUNT_ICONS[path] || faUser} fixedWidth />
                                {!isCompact && <span>{name}</span>}
                            </NavLink>
                        ))}

                    {rootAdmin && (
                        <>
                            {!isCompact && <div className={'tc-sidebar-section'}>System</div>}
                            <a href={'/admin'} rel={'noreferrer'} className={'tc-sidebar-link'} title={'Admin'}>
                                <FontAwesomeIcon icon={faCogs} fixedWidth />
                                {!isCompact && <span>Admin</span>}
                            </a>
                        </>
                    )}
                </nav>
            </aside>

            <div className={'tc-main'}>
                <NavigationBar />
                <div className={'lg:hidden'}>
                    {location.pathname.startsWith('/account') && (
                        <SubNavigation>
                            <div>
                                {routes.account
                                    .filter((route) => !!route.name)
                                    .map(({ path, name, exact = false }) => (
                                        <NavLink key={path} to={`/account/${path}`.replace('//', '/')} exact={exact}>
                                            {name}
                                        </NavLink>
                                    ))}
                            </div>
                        </SubNavigation>
                    )}
                </div>
                <div style={{ flex: 1 }}>{content}</div>
            </div>
        </div>
    );
};
