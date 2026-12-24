import { Button, Result, Spin } from 'antd';
import type { JSX } from 'react';
import { useLocation } from 'react-router-dom';

import { login } from '../../auth/client.ts';
import { useUser } from '../../context/UserContext.tsx';
import { useDelayedFlag } from '../../hooks/useDelayedFlag.ts';
import { isModeratorOrAdmin } from '../../utils/roles.ts';

const UNREACHABLE_DELAY_MS = 5000;

type WithProtectionRouteProps = {
    isAdminRestricted?: boolean;
    children: JSX.Element;
};

export const WithProtectionRoute = ({ isAdminRestricted = false, children }: WithProtectionRouteProps) => {
    const { user, authState, retrySession } = useUser();
    const location = useLocation();
    const isUnreachable = useDelayedFlag(authState === 'initializing', UNREACHABLE_DELAY_MS);

    if (isUnreachable) {
        return (
            <Result
                status="error"
                title="Serveur injoignable, nouvel essai en cours"
                extra={
                    <Button type="primary" onClick={retrySession}>
                        Réessayer
                    </Button>
                }
            />
        );
    }

    if (authState === 'initializing') {
        return <Spin description="Vérification de la connexion…" />;
    }

    if (authState !== 'authenticated' || !user) {
        return (
            <Result
                status="info"
                title="Connexion requise"
                subTitle="Connectez-vous pour accéder à cette page."
                extra={
                    <Button
                        type="primary"
                        onClick={() => void login(`${location.pathname}${location.search}${location.hash}`)}
                    >
                        Se connecter
                    </Button>
                }
            />
        );
    }

    if (isAdminRestricted && !isModeratorOrAdmin(user)) {
        return (
            <Result
                status="warning"
                title="403"
                subTitle="Vous n’êtes pas autorisé à accéder à cette page."
                extra={
                    <Button type="primary" onClick={() => globalThis.history.back()}>
                        Retourner au menu
                    </Button>
                }
            />
        );
    }

    return children;
};
