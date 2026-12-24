import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../auth/types.ts';
import { UserContext } from '../../context/UserContext.tsx';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { UserRole, type UserType } from '../../types/User.type.ts';
import { Header } from './Header.tsx';

vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));
vi.mock('../../utils/api.ts', () => ({ api: {} }));

const account: UserType = { id: 'user-1', email: 'user@example.com', role: UserRole.User };

const mobileMatchMedia = window.matchMedia;

const mockLargeScreen = () => {
    window.matchMedia = (query) => ({ ...mobileMatchMedia(query), matches: true });
};

const renderHeader = (authState: AuthState, user?: UserType) =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                user,
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <Header />
        </UserContext.Provider>
    );

const querySignIn = () => screen.queryByRole('button', { name: 'Se connecter' });
const queryAccount = () => screen.queryByRole('button', { name: /^Compte de/ });

describe('Header', () => {
    afterEach(() => {
        window.matchMedia = mobileMatchMedia;
    });

    describe.each([
        ['mobile', false],
        ['large screens', true],
    ])('on %s', (_, isLargeScreen) => {
        it('hides the sign-in button while initializing', () => {
            if (isLargeScreen) mockLargeScreen();
            renderHeader('initializing');

            expect(querySignIn()).not.toBeInTheDocument();
        });

        it('shows the sign-in button to anonymous visitors', () => {
            if (isLargeScreen) mockLargeScreen();
            renderHeader('anonymous');

            expect(querySignIn()).toBeInTheDocument();
        });
    });

    it('shows a skeleton on mobile while initializing', () => {
        const { container } = renderHeader('initializing');

        expect(container.querySelector('.ant-skeleton')).toBeInTheDocument();
    });

    it('shows the account on mobile', () => {
        renderHeader('authenticated', account);

        expect(queryAccount()).toBeInTheDocument();
    });

    it('leaves the account to the side menu on large screens', () => {
        mockLargeScreen();
        renderHeader('authenticated', account);

        expect(queryAccount()).not.toBeInTheDocument();
        expect(querySignIn()).not.toBeInTheDocument();
    });
});
