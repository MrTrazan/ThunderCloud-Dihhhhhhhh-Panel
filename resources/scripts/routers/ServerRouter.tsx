import TransferListener from '@/components/server/TransferListener';
import React, { useEffect, useState } from 'react';
import { NavLink, Route, Switch, useRouteMatch } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';
import TransitionRouter from '@/TransitionRouter';
import WebsocketHandler from '@/components/server/WebsocketHandler';
import { ServerContext } from '@/state/server';
import { CSSTransition } from 'react-transition-group';
import Can from '@/components/elements/Can';
import Spinner from '@/components/elements/Spinner';
import { NotFound, ServerError } from '@/components/elements/ScreenBlock';
import { httpErrorToHuman } from '@/api/http';
import { useStoreState } from 'easy-peasy';
import SubNavigation from '@/components/elements/SubNavigation';
import InstallListener from '@/components/server/InstallListener';
import ErrorBoundary from '@/components/elements/ErrorBoundary';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArchive,
    faArrowLeft,
    faCalendarAlt,
    faClock,
    faCog,
    faDatabase,
    faExternalLinkAlt,
    faFolderOpen,
    faNetworkWired,
    faPalette,
    faPlay,
    faTerminal,
    faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'react-router';
import ConflictStateRenderer from '@/components/server/ConflictStateRenderer';
import PermissionRoute from '@/components/elements/PermissionRoute';
import routes from '@/routers/routes';
import { getLogoSrc, useThunderCloudPrefs } from '@/lib/thundercloud';

const SERVER_ICONS: Record<string, any> = {
    '/': faTerminal,
    '/files': faFolderOpen,
    '/databases': faDatabase,
    '/schedules': faCalendarAlt,
    '/users': faUsers,
    '/backups': faArchive,
    '/network': faNetworkWired,
    '/startup': faPlay,
    '/settings': faCog,
    '/activity': faClock,
};

export default () => {
    const match = useRouteMatch<{ id: string }>();
    const location = useLocation();
    const [prefs] = useThunderCloudPrefs();

    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const [error, setError] = useState('');

    const id = ServerContext.useStoreState((state) => state.server.data?.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data?.uuid);
    const serverName = ServerContext.useStoreState((state) => state.server.data?.name);
    const inConflictState = ServerContext.useStoreState((state) => state.server.inConflictState);
    const serverId = ServerContext.useStoreState((state) => state.server.data?.internalId);
    const getServer = ServerContext.useStoreActions((actions) => actions.server.getServer);
    const clearServerState = ServerContext.useStoreActions((actions) => actions.clearServerState);

    const to = (value: string, url = false) => {
        if (value === '/') {
            return url ? match.url : match.path;
        }
        return `${(url ? match.url : match.path).replace(/\/*$/, '')}/${value.replace(/^\/+/, '')}`;
    };

    useEffect(
        () => () => {
            clearServerState();
        },
        []
    );

    useEffect(() => {
        setError('');

        getServer(match.params.id).catch((error) => {
            console.error(error);
            setError(httpErrorToHuman(error));
        });

        return () => {
            clearServerState();
        };
    }, [match.params.id]);

    const isSidebar = prefs.panelLayout !== 'topbar';
    const isCompact = prefs.panelLayout === 'compact';
    const logoSrc = getLogoSrc(prefs.theme);

    const serverBody = !uuid || !id ? (
        error ? (
            <ServerError message={error} />
        ) : (
            <Spinner size={'large'} centered />
        )
    ) : (
        <>
            <InstallListener />
            <TransferListener />
            <WebsocketHandler />
            {inConflictState && (!rootAdmin || (rootAdmin && !location.pathname.endsWith(`/server/${id}`))) ? (
                <ConflictStateRenderer />
            ) : (
                <ErrorBoundary>
                    <TransitionRouter>
                        <Switch location={location}>
                            {routes.server.map(({ path, permission, component: Component }) => (
                                <PermissionRoute key={path} permission={permission} path={to(path)} exact>
                                    <Spinner.Suspense>
                                        <Component />
                                    </Spinner.Suspense>
                                </PermissionRoute>
                            ))}
                            <Route path={'*'} component={NotFound} />
                        </Switch>
                    </TransitionRouter>
                </ErrorBoundary>
            )}
        </>
    );

    const subNav = uuid && id && (
        <CSSTransition timeout={150} classNames={'fade'} appear in>
            <SubNavigation>
                <div>
                    {routes.server
                        .filter((route) => !!route.name)
                        .map((route) =>
                            route.permission ? (
                                <Can key={route.path} action={route.permission} matchAny>
                                    <NavLink to={to(route.path, true)} exact={route.exact}>
                                        {route.name}
                                    </NavLink>
                                </Can>
                            ) : (
                                <NavLink key={route.path} to={to(route.path, true)} exact={route.exact}>
                                    {route.name}
                                </NavLink>
                            )
                        )}
                    {rootAdmin && (
                        // eslint-disable-next-line react/jsx-no-target-blank
                        <a href={`/admin/servers/view/${serverId}`} target={'_blank'}>
                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                        </a>
                    )}
                </div>
            </SubNavigation>
        </CSSTransition>
    );

    if (!isSidebar) {
        return (
            <React.Fragment key={'server-router'}>
                <NavigationBar />
                {subNav}
                {serverBody}
            </React.Fragment>
        );
    }

    return (
        <React.Fragment key={'server-router'}>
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
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {serverName || 'ThunderCloud'}
                            </span>
                        )}
                    </div>

                    <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        {!isCompact && <div className={'tc-sidebar-section'}>Server</div>}
                        {uuid &&
                            id &&
                            routes.server
                                .filter((route) => !!route.name)
                                .map((route) => {
                                    const linkEl = (
                                        <NavLink
                                            key={route.path}
                                            to={to(route.path, true)}
                                            exact={route.exact}
                                            className={'tc-sidebar-link'}
                                            title={route.name}
                                        >
                                            <FontAwesomeIcon icon={SERVER_ICONS[route.path] || faTerminal} fixedWidth />
                                            {!isCompact && <span>{route.name}</span>}
                                        </NavLink>
                                    );
                                    return route.permission ? (
                                        <Can key={route.path} action={route.permission} matchAny>
                                            {linkEl}
                                        </Can>
                                    ) : (
                                        linkEl
                                    );
                                })}

                        <div style={{ borderTop: '1px solid var(--tc-border-subtle)', marginTop: '10px', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            <NavLink to={'/account/appearance'} className={'tc-sidebar-link'} title={'Appearance'}>
                                <FontAwesomeIcon icon={faPalette} fixedWidth />
                                {!isCompact && <span>Appearance</span>}
                            </NavLink>
                            {rootAdmin && serverId && (
                                // eslint-disable-next-line react/jsx-no-target-blank
                                <a href={`/admin/servers/view/${serverId}`} target={'_blank'} className={'tc-sidebar-link'} title={'Admin View'}>
                                    <FontAwesomeIcon icon={faExternalLinkAlt} fixedWidth />
                                    {!isCompact && <span>Admin View</span>}
                                </a>
                            )}
                        </div>
                    </nav>

                    <div style={{ padding: '10px 8px', borderTop: '1px solid var(--tc-border)' }}>
                        <NavLink to={'/'} exact className={'tc-sidebar-link'} title={'All servers'}>
                            <FontAwesomeIcon icon={faArrowLeft} fixedWidth />
                            {!isCompact && <span>All servers</span>}
                        </NavLink>
                    </div>
                </aside>

                <div className={'tc-main'}>
                    <NavigationBar />
                    <div className={'lg:hidden'}>{subNav}</div>
                    <div style={{ flex: 1 }}>{serverBody}</div>
                </div>
            </div>
        </React.Fragment>
    );
};
