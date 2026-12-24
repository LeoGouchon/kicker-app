import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../../../auth/types.ts';
import { UserContext } from '../../../../context/UserContext.tsx';
import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import { UserRole, type UserType } from '../../../../types/User.type.ts';
import { SiderAccount } from './SiderAccount.tsx';

const { login } = vi.hoisted(() => ({ login: vi.fn() }));

vi.mock('../../../../auth/client.ts', () => ({ login, logout: vi.fn() }));
vi.mock('../../../../utils/api.ts', () => ({ api: {} }));

const account: UserType = { id: 'user-1', email: 'user@example.com', role: UserRole.User };

const renderAccount = (
    authState: AuthState,
    { user, isCollapsed = false }: { user?: UserType; isCollapsed?: boolean }
) =>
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
            <SiderAccount isCollapsed={isCollapsed} />
        </UserContext.Provider>
    );

describe('SiderAccount', () => {
    beforeEach(() => {
        login.mockReset();
    });

    it('shows a skeleton, without account nor sign-in button, while initializing', () => {
        const { container } = renderAccount('initializing', {});

        expect(container.querySelector('.ant-skeleton')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it.each([
        ['expanded', false],
        ['collapsed', true],
    ])('lets an anonymous visitor sign in from the %s menu', async (_, isCollapsed) => {
        const { user } = renderAccount('anonymous', { isCollapsed });

        await user.click(screen.getByRole('button', { name: 'Se connecter' }));

        expect(login).toHaveBeenCalledExactlyOnceWith();
    });

    it('shows the account when authenticated', () => {
        renderAccount('authenticated', { user: account });

        expect(screen.getByRole('button', { name: 'Compte de user@example.com, Utilisateur' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Se connecter' })).not.toBeInTheDocument();
    });
});
