import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { App, ConfigProvider } from 'antd';
import { useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { UserRole, type UserType } from '../../types/User.type.ts';
import { AccountMenu } from './AccountMenu.tsx';

const { apiPost } = vi.hoisted(() => ({ apiPost: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { post: apiPost } }));

// The auth config reads VITE_IDENTITY_* at import time, and CI provides no .env.
vi.mock('../../auth/config.ts', () => ({
    identityConfig: {
        issuer: 'https://identity.test',
        clientId: 'kicker-app',
        redirectUri: 'http://localhost/callback',
        postLogoutRedirectUri: 'http://localhost/',
        resource: 'https://api.test',
        scope: 'openid',
    },
}));

const buildUser = (overrides: Partial<UserType> = {}): UserType => ({
    id: 'user-1',
    email: 'user@example.com',
    role: UserRole.User,
    player: { id: 'player-1', firstname: 'léo', lastname: 'gouchon', playerTeams: [] },
    ...overrides,
});

const PathProbe = () => <p data-testid="path">{useLocation().pathname}</p>;

// jsdom never ends a CSS animation: without motion, a closed modal really leaves the DOM
const WITHOUT_MOTION = { token: { motion: false } };

const renderMenu = (user: UserType, isCompact = false) =>
    renderWithProviders(
        <ConfigProvider theme={WITHOUT_MOTION}>
            <App>
                <AccountMenu user={user} isCompact={isCompact} placement="bottom" offset={[0, 0]} />
                <PathProbe />
            </App>
        </ConfigProvider>,
        { route: '/player/other' }
    );

const getTrigger = () => screen.getByRole('button', { name: /^Compte de/ });

describe('AccountMenu', () => {
    beforeEach(() => {
        apiPost.mockReset();
    });

    it('shows the player name and role', () => {
        renderMenu(buildUser({ role: UserRole.Moderator }));

        expect(screen.getByText('Léo Gouchon')).toBeInTheDocument();
        expect(screen.getByText('Modérateur')).toBeInTheDocument();
        expect(getTrigger()).toHaveAccessibleName('Compte de Léo Gouchon, Modérateur');
    });

    it('keeps its accessible name when compact', () => {
        renderMenu(buildUser({ role: UserRole.Moderator }), true);

        expect(getTrigger()).toHaveAccessibleName('Compte de Léo Gouchon, Modérateur');
        expect(screen.queryByText('Léo Gouchon')).not.toBeInTheDocument();
    });

    it('opens the linked player page and closes', async () => {
        const { user } = renderMenu(buildUser());

        await user.click(getTrigger());
        expect(getTrigger()).toHaveAttribute('aria-expanded', 'true');
        await user.click(await screen.findByRole('menuitem', { name: 'Voir ma fiche' }));

        expect(screen.getByTestId('path')).toHaveTextContent('/player/player-1');
        expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    it('hides the player link without a linked player', async () => {
        const { user } = renderMenu(buildUser({ player: undefined }), true);

        await user.click(getTrigger());

        expect(await screen.findByText('user@example.com')).toBeInTheDocument();
        expect(screen.queryByRole('menuitem', { name: 'Voir ma fiche' })).not.toBeInTheDocument();
    });

    it.each<[UserRole, number]>([
        [UserRole.Admin, 1],
        [UserRole.Moderator, 0],
        [UserRole.User, 0],
    ])('shows admin actions to admins only (%s)', async (role, count) => {
        const { user } = renderMenu(buildUser({ role }));

        await user.click(getTrigger());

        expect(await screen.findByRole('menuitem', { name: 'Se déconnecter' })).toBeInTheDocument();
        expect(screen.queryAllByRole('menuitem', { name: 'Recalculer les ELOs' })).toHaveLength(count);
        expect(screen.queryAllByRole('menuitem', { name: 'Inviter' })).toHaveLength(count);
    });

    it('recalculates the ELOs only once confirmed', async () => {
        apiPost.mockResolvedValue(undefined);
        const { user } = renderMenu(buildUser({ role: UserRole.Admin }));
        const openConfirmation = async () => {
            await user.click(getTrigger());
            await user.click(await screen.findByRole('menuitem', { name: 'Recalculer les ELOs' }));
            return within(await screen.findByRole('dialog'));
        };

        const cancelled = await openConfirmation();
        expect(apiPost).not.toHaveBeenCalled();
        await user.click(cancelled.getByRole('button', { name: 'Annuler' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(apiPost).not.toHaveBeenCalled();

        const confirmed = await openConfirmation();
        await user.click(confirmed.getByRole('button', { name: 'Recalculer' }));

        expect(await screen.findByText("Recalcul de l'ELO effectué")).toBeInTheDocument();
        expect(apiPost).toHaveBeenCalledExactlyOnceWith('/kicker/matches/recalculate-elo');
    });

    it('keeps the confirmation open when reached with the keyboard', async () => {
        const { user } = renderMenu(buildUser({ role: UserRole.Admin }));

        await user.click(getTrigger());
        const item = await screen.findByRole('menuitem', { name: 'Recalculer les ELOs' });
        // fireEvent returns false when the default action, a click on the newly focused button, is prevented
        const isDefaultAllowed = fireEvent.keyDown(item, { key: 'Enter', keyCode: 13, which: 13 });

        expect(isDefaultAllowed).toBe(false);
        expect(await screen.findByRole('dialog')).toBeInTheDocument();
        expect(apiPost).not.toHaveBeenCalled();
    });

    it('reports a failed recalculation', async () => {
        apiPost.mockRejectedValue(new Error('unavailable'));
        const { user } = renderMenu(buildUser({ role: UserRole.Admin }));

        await user.click(getTrigger());
        await user.click(await screen.findByRole('menuitem', { name: 'Recalculer les ELOs' }));
        await user.click(await screen.findByRole('button', { name: 'Recalculer' }));

        expect(await screen.findByText("Impossible de recalculer l'ELO")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});
