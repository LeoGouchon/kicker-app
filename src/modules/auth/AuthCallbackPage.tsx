import { Alert, Button, Flex, Result, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { handleCallback, login } from '../../auth/client.ts';
import { getReturnTo } from '../../auth/returnTo.ts';
import { FullscreenPage } from '../../components/fullscreenPage/FullscreenPage.tsx';

export const AuthCallbackPage = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<string>();

    useEffect(() => {
        void handleCallback()
            .then((user) => navigate(getReturnTo(user.state), { replace: true }))
            .catch(() => setError('La réponse de connexion est invalide ou a été annulée.'));
    }, [navigate]);

    return (
        <FullscreenPage>
            {error ? (
                <Flex vertical gap="middle">
                    <Result
                        status="error"
                        title="Échec de la connexion"
                        subTitle={error}
                        extra={<Button onClick={() => void login()}>Réessayer</Button>}
                    />
                    <Alert type="warning" title="Aucun token n’a été accepté." showIcon />
                </Flex>
            ) : (
                <Spin description="Finalisation de la connexion…" />
            )}
        </FullscreenPage>
    );
};
