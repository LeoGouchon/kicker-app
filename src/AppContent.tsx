import { LoadingOutlined } from '@ant-design/icons';
import { notification } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';
import { useContext, useEffect, useState } from 'react';
import { matchPath, useLocation, useNavigate, useRoutes } from 'react-router-dom';

import {
    AppContentAlertSlot,
    AppContentMainLayout,
    StyledContent,
    StyledLayout,
    StyledMainContent,
} from './App.style.tsx';
import { handleCallback, handleLogoutCallback } from './auth/client.ts';
import { getReturnTo } from './auth/returnTo.ts';
import { AppBreadcrumb } from './components/breadcrumb/AppBreadcrumb.tsx';
import { Footer } from './components/footer/Footer.tsx';
import { Header } from './components/header/Header';
import { Sider } from './components/sider/Sider';
import { PageAlertContext } from './context/PageAlertContext.ts';
import { UserContext } from './context/UserContext.tsx';
import { useKeptLiveMatch } from './hooks/useKeptLiveMatch.ts';
import { routes } from './routes';
import { ROUTES } from './routes/constant.ts';

export const AppContent = () => {
    const routing = useRoutes(routes);
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const { clearSession } = useContext(UserContext);
    const kept = useKeptLiveMatch();
    const [api, contextHolder] = notification.useNotification();
    const [alertSlot, setAlertSlot] = useState<HTMLElement | null>(null);

    useEffect(() => {
        const params = new URLSearchParams(search);
        const isLoginCallback = params.has('code');
        const isLogoutCallback = !isLoginCallback && params.has('state');

        if (!isLoginCallback && !isLogoutCallback) return;

        const notificationKey = 'authentication-callback';
        api.open({
            key: notificationKey,
            title: isLoginCallback ? 'Connexion en cours' : 'Déconnexion en cours',
            description: 'Veuillez patienter…',
            icon: <LoadingOutlined />,
            duration: 0,
        });

        const callback = isLoginCallback ? handleCallback() : handleLogoutCallback();
        void callback
            .then((result) => {
                api.success({
                    key: notificationKey,
                    title: isLoginCallback ? 'Connexion réussie' : 'Déconnexion réussie',
                    duration: 4,
                });
                if (isLogoutCallback) clearSession();
                const returnTo = isLoginCallback ? getReturnTo((result as { state?: unknown }).state) : '/';
                void navigate(returnTo, { replace: true });
            })
            .catch(() => {
                api.error({
                    key: notificationKey,
                    title: isLoginCallback ? 'Échec de la connexion' : 'Échec de la déconnexion',
                    description: 'La réponse du service d’identité est invalide ou a été annulée.',
                    duration: 0,
                });
            });
    }, [api, clearSession, navigate, search]);

    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const isAuthCallbackPage = pathname === ROUTES.AUTH_CALLBACK;
    const isLogoutCallbackPage = pathname === ROUTES.AUTH_LOGOUT_CALLBACK;
    const isInvitePage = pathname === ROUTES.INVITE;
    const isLiveMatchFullscreen =
        !!matchPath(ROUTES.LIVE_MATCH, pathname) && kept.status === 'kept' && kept.match.delivery !== 'score-unknown';

    if (isAuthCallbackPage || isLogoutCallbackPage || isInvitePage) {
        return (
            <StyledLayout>
                {contextHolder}
                {routing}
            </StyledLayout>
        );
    }

    // Full screen stays in this same tree: another one would remount the page at kick-off and once the match is saved
    return (
        <StyledLayout hasSider={!isMobile} isFullscreen={isLiveMatchFullscreen}>
            {contextHolder}
            {!isMobile && !isLiveMatchFullscreen && <Sider />}
            <AppContentMainLayout>
                {!isLiveMatchFullscreen && <Header />}
                <AppContentAlertSlot ref={setAlertSlot} />
                <StyledContent ismobile={isMobile} isFullscreen={isLiveMatchFullscreen}>
                    <StyledMainContent ismobile={isMobile} isFullscreen={isLiveMatchFullscreen}>
                        {!isLiveMatchFullscreen && <AppBreadcrumb />}
                        <PageAlertContext.Provider value={alertSlot}>{routing}</PageAlertContext.Provider>
                    </StyledMainContent>
                </StyledContent>
                {!isLiveMatchFullscreen && <Footer />}
            </AppContentMainLayout>
        </StyledLayout>
    );
};
