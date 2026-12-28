import { screen } from '@testing-library/react';
import { useRoutes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { UserContext } from '../context/UserContext.tsx';
import { renderWithProviders } from '../test/renderWithProviders.tsx';
import { ROUTES } from './constant.ts';
import { routes } from './index.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../utils/api.ts', () => ({ api: { get } }));
vi.mock('../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const Routes = () => useRoutes(routes);

const renderAnonymously = (route: string) =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                authState: 'anonymous',
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <Routes />
        </UserContext.Provider>,
        { route }
    );

describe('routes', () => {
    beforeEach(() => {
        get.mockResolvedValue({ data: { content: [], totalPages: 1 } });
    });

    it.each([ROUTES.NEW_MATCH, ROUTES.PUBLIC_NEW_MATCH])(
        'serves match entry to an anonymous visitor on %s',
        (route) => {
            renderAnonymously(route);

            expect(screen.getByRole('heading', { name: 'Nouveau match' })).toBeInTheDocument();
            expect(screen.getByLabelText("Code d'accès")).toBeInTheDocument();
            expect(screen.queryByText('Connexion requise')).not.toBeInTheDocument();
        }
    );

    it.each([ROUTES.KICKER_MATCH_CODES, ROUTES.CREATE_PLAYER, ROUTES.INVITE, ROUTES.LIVE_MATCH])(
        'asks an anonymous visitor to sign in on %s',
        (route) => {
            renderAnonymously(route);

            expect(screen.getByText('Connexion requise')).toBeInTheDocument();
        }
    );
});
