import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { beforeAll, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';

import { UserContext } from '../../context/UserContext.tsx';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { TeamSide } from '../../utils/matchEntry.ts';
import {
    answerGet,
    chooseDuelPlayers,
    chooseScores,
    DUEL_PAYLOAD,
    fillDuel,
    getScore,
    getSlot,
    NO_MOTION,
    save,
    waitForClosedPanel,
    WARM_UP_TIMEOUT,
} from './NewMatch.testHelpers.ts';
import { NewMatch } from './NewMatch.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const renderPage = () =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                authState: 'authenticated',
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <ConfigProvider theme={NO_MOTION}>
                <NewMatch />
            </ConfigProvider>
        </UserContext.Provider>
    );

// antd sends the watched values of a form through a MessageChannel, sometimes after the next gesture
const delayWatchedValues = () => {
    const { MessageChannel } = globalThis;
    onTestFinished(() => void vi.stubGlobal('MessageChannel', MessageChannel));
    vi.stubGlobal(
        'MessageChannel',
        class {
            port1: { onmessage?: () => void } = {};
            port2 = { postMessage: () => setTimeout(() => this.port1.onmessage?.(), 300) };
        }
    );
};

describe('NewMatch entry', () => {
    // The first entry of a file builds the styles of antd, slow enough to weigh on the first tests
    beforeAll(async () => {
        get.mockImplementation(answerGet);
        renderPage();
        await fillDuel();
        cleanup();
    }, WARM_UP_TIMEOUT);

    beforeEach(() => {
        vi.resetAllMocks();
        get.mockImplementation(answerGet);
        post.mockReturnValue(new Promise(() => undefined));
    });

    describe('players', () => {
        it('opens on 2 vs 2, without any player or score', () => {
            renderPage();

            expect(screen.getByLabelText('2 contre 2')).toBeChecked();
            expect(screen.getAllByLabelText(/^Équipe [AB], joueur [12] : à choisir$/)).toHaveLength(4);
            screen.getAllByLabelText(/^\d+$/).forEach((score) => expect(score).not.toBeChecked());
        });

        it('returns the focus to the slot when the panel is closed before every player is chosen', async () => {
            const { user } = renderPage();

            await user.click(getSlot('B', 1));
            await user.click(screen.getByLabelText('Fermer'));

            await waitForClosedPanel();
            expect(getSlot('B', 1)).toHaveFocus();
        });

        it('empties the second slots when going through 1 vs 1', async () => {
            const { user } = renderPage();
            await user.click(getSlot('A', 2));
            await user.click(await screen.findByText('Max D'));
            await user.click(await screen.findByText('Tom B'));
            await user.click(screen.getByLabelText('Fermer'));
            await waitForClosedPanel();

            await user.click(screen.getByText('1 contre 1'));
            expect(screen.queryByLabelText(/joueur 2/)).not.toBeInTheDocument();
            await user.click(screen.getByText('2 contre 2'));

            expect(getSlot('A', 2)).toBeInTheDocument();
            expect(getSlot('B', 2)).toBeInTheDocument();
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
        });

        it('removes only the player of the cross, who can be chosen again', async () => {
            const { user } = renderPage();
            await chooseDuelPlayers();
            await waitForClosedPanel();

            await user.click(screen.getByLabelText('Retirer Léa M'));
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
            expect(screen.queryByLabelText('Rechercher un joueur')).not.toBeInTheDocument();

            await user.click(getSlot('A', 1));
            await user.click(await screen.findByText('Léa M'));
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
        });

        it('ignores a second tap on the same player', async () => {
            const { user } = renderPage();
            await user.click(getSlot('A', 1));

            // Not user.click: it leaves the panel the time to catch up between the two taps
            fireEvent.click(await screen.findByText('Léa M'));
            const nextPanel = screen.getByLabelText('Équipe A, joueur 2', { selector: '[role=group]' });
            fireEvent.click(within(nextPanel).getByText('Léa M'));

            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(getSlot('A', 2)).toBeInTheDocument();
        });

        it('places both players of a 1 vs 1 when the watched values are late', async () => {
            delayWatchedValues();
            renderPage();

            await chooseDuelPlayers();

            await waitForClosedPanel();
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
        });

        it('moves the panel from slot to slot, then closes it and focuses the score of team A', async () => {
            const { user } = renderPage();

            await user.click(getSlot('A', 1));
            for (const [title, player] of [
                ['Équipe A, joueur 1', 'Léa M'],
                ['Équipe A, joueur 2', 'Max D'],
                ['Équipe B, joueur 1', 'Tom B'],
                ['Équipe B, joueur 2', 'Ana R'],
            ]) {
                expect(screen.getByLabelText(title, { selector: '[role=group]' })).toBeInTheDocument();
                await user.click(await screen.findByText(player));
            }

            await waitForClosedPanel();
            expect(getScore('A', 10)).toHaveFocus();
        });
    });

    describe('validation', () => {
        it('sends nothing and goes to the first missing player, player 2 included', async () => {
            const { user } = renderPage();
            // Shown again after the other fields, the slot of player 2 must still come before team B
            await user.click(screen.getByText('1 contre 1'));
            await user.click(screen.getByText('2 contre 2'));
            await user.click(getSlot('A', 1));
            await user.click(await screen.findByText('Léa M'));
            await user.click(screen.getByLabelText('Fermer'));
            await waitForClosedPanel();

            await save(user);

            await waitFor(() => expect(screen.getAllByText('Veuillez choisir un joueur')).toHaveLength(3));
            expect(getSlot('A', 2)).toHaveFocus();
            expect(post).not.toHaveBeenCalled();
        });

        it.each<[number, number, TeamSide]>([
            [7, 0, 'A'],
            [0, 0, 'A'],
            [7, 0, 'B'],
            [0, 0, 'B'],
        ])('refuses %i - %i, then sends 10 - 0 once corrected, team %s first', async (scoreA, scoreB, firstTeam) => {
            const { user } = renderPage();
            await chooseDuelPlayers();
            chooseScores(scoreA, scoreB);

            await save(user);
            await waitFor(() => expect(screen.getAllByText('Un des deux scores doit être égal à 10')).toHaveLength(2));
            expect(post).not.toHaveBeenCalled();

            if (firstTeam === 'B') await user.click(getScore('B', 0));
            await user.click(getScore('A', 10));
            if (firstTeam === 'A') await user.click(getScore('B', 0));
            await save(user);
            await waitFor(() =>
                expect(post).toHaveBeenCalledExactlyOnceWith(
                    '/kicker/matches',
                    {
                        ...DUEL_PAYLOAD,
                        scoreA: 10,
                        scoreB: 0,
                    },
                    { timeout: 30_000 }
                )
            );
        });
    });
});
