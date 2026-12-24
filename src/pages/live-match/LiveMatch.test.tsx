import { act, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { answerGet, renderLiveMatch, STORAGE_KEY } from './LiveMatch.testHelpers.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const UNREADABLE_TEXT = 'La partie gardée sur cet appareil est illisible.';

describe('LiveMatch', () => {
    beforeEach(() => {
        get.mockImplementation(answerGet);
    });

    it('asks an anonymous visitor to sign in', () => {
        renderLiveMatch('anonymous');

        expect(screen.getByText('Connexion requise')).toBeInTheDocument();
        expect(screen.queryByText("Coup d'envoi")).not.toBeInTheDocument();
    });

    it('does not ask to sign in while the session loads', () => {
        renderLiveMatch('initializing');

        expect(screen.queryByText('Connexion requise')).not.toBeInTheDocument();
        expect(screen.queryByText("Coup d'envoi")).not.toBeInTheDocument();
    });

    it.each(['authenticated', 'anonymous'] as const)(
        'offers no kick-off while a match is kept, when %s',
        (authState) => {
            keptLiveMatchStore.start(
                buildLiveMatch({ events: [{ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }] })
            );
            renderLiveMatch(authState);

            expect(screen.getByText('Partie en cours : 1 - 0')).toBeInTheDocument();
            expect(screen.queryByText("Coup d'envoi")).not.toBeInTheDocument();
            expect(screen.queryByText('Connexion requise')).not.toBeInTheDocument();
        }
    );

    it('opens the choice of players on the size of the last match', () => {
        keptLiveMatchStore.start(buildLiveMatch({ teamSize: 1 }));
        renderLiveMatch();

        act(() => keptLiveMatchStore.clear());

        expect(screen.getByLabelText('1 contre 1')).toBeChecked();
    });

    describe('with an unreadable match', () => {
        beforeEach(() => localStorage.setItem(STORAGE_KEY, '{"version":1'));

        it('opens on an unreadable match and lets the user abandon it', async () => {
            const { user } = renderLiveMatch();
            expect(screen.getByText(UNREADABLE_TEXT)).toBeInTheDocument();

            await user.click(screen.getByRole('button', { name: 'Abandonner la partie' }));
            expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
            await user.click(await screen.findByRole('button', { name: 'Abandonner' }));

            await waitFor(() => expect(screen.getByText("Coup d'envoi")).toBeInTheDocument());
            expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        });

        it('keeps it when the user gives up abandoning', async () => {
            const { user } = renderLiveMatch();

            await user.click(screen.getByRole('button', { name: 'Abandonner la partie' }));
            await user.click(await screen.findByRole('button', { name: 'Annuler' }));

            expect(screen.getByText(UNREADABLE_TEXT)).toBeInTheDocument();
            expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
        });

        it('leaves alone a match started in another tab during the confirmation', async () => {
            const { user } = renderLiveMatch();
            await user.click(screen.getByRole('button', { name: 'Abandonner la partie' }));
            const confirm = await screen.findByRole('button', { name: 'Abandonner' });

            const newMatch = JSON.stringify(buildLiveMatch());
            localStorage.setItem(STORAGE_KEY, newMatch);
            await user.click(confirm);

            expect(localStorage.getItem(STORAGE_KEY)).toBe(newMatch);
        });
    });
});
