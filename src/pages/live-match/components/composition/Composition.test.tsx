import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    answerGet,
    choosePlayers,
    getKickOff,
    getSlot,
    renderLiveMatch,
    SIGNED_IN_USER,
    STORAGE_KEY,
    waitForClosedPanel,
    WARM_UP_TIMEOUT,
} from '../../LiveMatch.testHelpers.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const MATCH_ID = '3f0c9a52-6f0e-4c58-9b1d-2a7f5e8c4d10';
const NOW = '2026-12-23T12:00:00Z';

const getKeptContent = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

describe('Composition', () => {
    // The first entry of a file builds the styles of antd, slow enough to weigh on the first tests
    beforeAll(async () => {
        get.mockImplementation(answerGet);
        renderLiveMatch();
        await choosePlayers(getSlot('A', 'attaquant'), ['Léa M', 'Max D', 'Tom B', 'Ana R']);
        cleanup();
    }, WARM_UP_TIMEOUT);

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(NOW));
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(MATCH_ID);
        get.mockImplementation(answerGet);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('names the slots by position in 2 vs 2 only', async () => {
        const { user } = renderLiveMatch();

        expect(screen.getByLabelText('2 contre 2')).toBeChecked();
        expect(screen.getByRole('group', { name: 'Équipe A' })).toContainElement(getSlot('A', 'défenseur'));
        expect(screen.getByRole('group', { name: 'Équipe B' })).toContainElement(getSlot('B', 'attaquant'));
        await user.click(getSlot('A', 'défenseur'));
        expect(screen.getByLabelText('Équipe A, défenseur', { selector: '[role=group]' })).toBeInTheDocument();
        await user.click(screen.getByLabelText('Fermer'));
        await waitForClosedPanel();

        await user.click(screen.getByText('1 contre 1'));

        expect(getSlot('A', 'joueur 1')).toBeInTheDocument();
        expect(getSlot('B', 'joueur 1')).toBeInTheDocument();
        expect(screen.queryByLabelText(/attaquant|défenseur|joueur 2/)).not.toBeInTheDocument();
    });

    it('empties the second slots when going through 1 vs 1', async () => {
        const { user } = renderLiveMatch();
        await choosePlayers(getSlot('A', 'attaquant'), ['Léa M', 'Max D', 'Tom B', 'Ana R']);

        await user.click(screen.getByText('1 contre 1'));
        await user.click(screen.getByText('2 contre 2'));

        expect(getSlot('A', 'attaquant', 'Léa M')).toBeInTheDocument();
        expect(getSlot('A', 'défenseur')).toBeInTheDocument();
        expect(getSlot('B', 'défenseur')).toBeInTheDocument();
    });

    it('shows the missing players and starts nothing', async () => {
        const { user } = renderLiveMatch();
        // Shown again after the other fields, the defender of team A must still come before team B
        await user.click(screen.getByText('1 contre 1'));
        await user.click(screen.getByText('2 contre 2'));
        await user.click(getSlot('A', 'attaquant'));
        await user.click(await screen.findByText('Léa M'));
        await user.click(screen.getByLabelText('Fermer'));
        await waitForClosedPanel();

        await user.click(getKickOff());

        await waitFor(() => expect(screen.getAllByText('Veuillez choisir un joueur')).toHaveLength(3));
        expect(getSlot('A', 'défenseur')).toHaveFocus();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });

    it('focuses the kick-off once every player is chosen', async () => {
        renderLiveMatch();

        await choosePlayers(getSlot('A', 'attaquant'), ['Léa M', 'Max D', 'Tom B', 'Ana R']);

        expect(screen.getByRole('button', { name: "Coup d'envoi" })).toHaveFocus();
    });

    it('starts the match with the chosen attackers', async () => {
        const { user } = renderLiveMatch();
        await choosePlayers(getSlot('A', 'défenseur'), ['Max D', 'Tom B', 'Ana R', 'Léa M']);

        await user.click(getKickOff());

        expect(await screen.findByText('Partie en cours : 0 - 0')).toBeInTheDocument();
        expect(getKeptContent().players).toStrictEqual({
            playerA1: { id: 'lea', label: 'Léa M' },
            playerA2: { id: 'max', label: 'Max D' },
            playerB1: { id: 'tom', label: 'Tom B' },
            playerB2: { id: 'ana', label: 'Ana R' },
        });
    });

    it('keeps neither token, e-mail, role nor code', async () => {
        const { user } = renderLiveMatch();
        await user.click(screen.getByText('1 contre 1'));
        await choosePlayers(getSlot('A', 'joueur 1'), ['Léa M', 'Tom B']);

        await user.click(getKickOff());

        await screen.findByText('Partie en cours : 0 - 0');
        expect(getKeptContent()).toStrictEqual({
            version: 1,
            id: MATCH_ID,
            startedAt: Date.parse(NOW),
            starterId: SIGNED_IN_USER.id,
            teamSize: 1,
            players: { playerA1: { id: 'lea', label: 'Léa M' }, playerB1: { id: 'tom', label: 'Tom B' } },
            events: [],
            delivery: 'none',
            isScoreOnly: false,
        });
    });
});
