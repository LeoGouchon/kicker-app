import { act, cleanup, screen, waitFor } from '@testing-library/react';
import { Link, useLocation } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ROUTES } from '../../../../routes/constant.ts';
import {
    answerGet,
    choosePlayers,
    getKickOff,
    getSlot,
    renderLiveMatch,
    renderWithAccount,
    SIGNED_IN_USER,
    STORAGE_KEY,
    waitForClosedPanel,
    WARM_UP_TIMEOUT,
} from '../../LiveMatch.testHelpers.tsx';
import { LiveMatch } from '../../LiveMatch.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const MATCH_ID = '3f0c9a52-6f0e-4c58-9b1d-2a7f5e8c4d10';
const UNKNOWN_PLAYER = 'Joueur introuvable, choisissez-le de nouveau';
const LEA = { id: 'lea', firstname: 'Léa', lastname: 'Martin' };
const ANA = { id: 'ana', firstname: 'Ana', lastname: 'Robin' };
const NOW = '2026-12-23T12:00:00Z';

const DRAFT = { teamSize: 1, playerA1: 'lea', playerB1: 'tom' };

const PageAfterTab = () => (
    <>
        <Link to={ROUTES.LIVE_MATCH} state={{ draft: DRAFT }}>
            open with players
        </Link>
        <LiveMatch key={useLocation().key} />
    </>
);

// The players come from the other tab: they are in their slots before their names are loaded
const openWithPlayers = async () => {
    const { user } = renderWithAccount(<PageAfterTab />);
    await user.click(screen.getByText('open with players'));

    return user;
};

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

        expect(await screen.findByText('0 - 0')).toBeInTheDocument();
        expect(getKeptContent().players).toStrictEqual({
            playerA1: { id: 'lea', label: 'Léa M' },
            playerA2: { id: 'max', label: 'Max D' },
            playerB1: { id: 'tom', label: 'Tom B' },
            playerB2: { id: 'ana', label: 'Ana R' },
        });
    });

    it('waits for the names before the kick-off', async () => {
        const { data } = (await answerGet('/players')) as { data: unknown };
        const answers: ((response: unknown) => void)[] = [];
        get.mockImplementation((url: string) =>
            url === '/players' ? new Promise((resolve) => answers.push(resolve)) : answerGet(url)
        );
        const user = await openWithPlayers();

        await user.click(getKickOff());
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(screen.queryByText(UNKNOWN_PLAYER)).not.toBeInTheDocument();

        await act(async () => answers.forEach((answer) => answer({ data })));
        await waitFor(() => expect(getSlot('A', 'joueur 1', 'Léa M')).toBeInTheDocument());
        await user.click(getKickOff());

        await screen.findByText('0 - 0');
        expect(getKeptContent().players).toStrictEqual({
            playerA1: { id: 'lea', label: 'Léa M' },
            playerB1: { id: 'tom', label: 'Tom B' },
        });
    });

    it.each<[string, () => Promise<unknown>, number]>([
        [
            'missing from the list',
            async () => ({
                data: { content: [LEA, ANA], totalPages: 1 },
            }),
            1,
        ],
        ['left without a list', () => Promise.reject(new Error('Boom')), 2],
    ])(
        'asks to choose again a player whose name could not be loaded, when %s',
        async (_, answerPlayers, errorCount) => {
            get.mockImplementation((url: string) => (url === '/players' ? answerPlayers() : answerGet(url)));
            const user = await openWithPlayers();

            // Without effect until the lists are settled
            await waitFor(async () => {
                await user.click(getKickOff());
                expect(screen.getAllByText(UNKNOWN_PLAYER)).toHaveLength(errorCount);
            });
            expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        }
    );

    it('starts once the unknown player is replaced', async () => {
        get.mockImplementation(async (url: string) =>
            url === '/players' ? { data: { content: [LEA, ANA], totalPages: 1 } } : answerGet(url)
        );
        const user = await openWithPlayers();
        await waitFor(() => expect(getSlot('A', 'joueur 1', 'Léa M')).toBeInTheDocument());
        await user.click(getKickOff());
        expect(await screen.findByText(UNKNOWN_PLAYER)).toBeInTheDocument();
        expect(getSlot('B', 'joueur 1', 'Joueur 1')).toHaveFocus();

        await choosePlayers(getSlot('B', 'joueur 1', 'Joueur 1'), ['Ana R']);
        await waitFor(() => expect(screen.queryByText(UNKNOWN_PLAYER)).not.toBeInTheDocument());
        await user.click(getKickOff());

        await screen.findByText('0 - 0');
        expect(getKeptContent().players.playerB1).toStrictEqual({ id: 'ana', label: 'Ana R' });
    });

    it('keeps neither token, e-mail, role nor code', async () => {
        const { user } = renderLiveMatch();
        await user.click(screen.getByText('1 contre 1'));
        await choosePlayers(getSlot('A', 'joueur 1'), ['Léa M', 'Tom B']);

        await user.click(getKickOff());

        await screen.findByText('0 - 0');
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
