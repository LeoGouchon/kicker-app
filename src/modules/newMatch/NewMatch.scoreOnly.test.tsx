import { useQueryClient } from '@tanstack/react-query';
import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../auth/types.ts';
import { SAVE_FAILURE_MESSAGES } from '../../components/save-feedback/SaveFeedback.utils.tsx';
import { UserContext } from '../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { playerKeys } from '../../hooks/useApiEndPoint/usePlayer.ts';
import { ROUTES } from '../../routes/constant.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { LiveMatchEvent } from '../../types/Match.type.ts';
import type { Player } from '../../types/Player.type.ts';
import { startLiveSend } from '../../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch } from '../../utils/live-match/liveMatch.type.ts';
import type { TeamSide } from '../../utils/matchEntry.ts';
import {
    answerGet,
    fillDuel,
    getScore,
    getSlot,
    LEA,
    NO_MOTION,
    save,
    TOM,
    waitForClosedPanel,
    WARM_UP_TIMEOUT,
} from './NewMatch.testHelpers.ts';
import { NewMatch } from './NewMatch.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const CODE = 'SECRET123';
const ABANDON = 'Abandonner la partie';

const buildGoals = (team: TeamSide, count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'GOAL', team, playerId: null, elapsedMs: 1_000 }));

const WON_EVENTS = [...buildGoals('B', 4), ...buildGoals('A', 10)];

const DUEL = buildLiveMatch({
    teamSize: 1,
    players: { playerA1: { id: 'lea', label: 'Léa M' }, playerB1: { id: 'tom', label: 'Tom B' } },
    events: WON_EVENTS,
    isScoreOnly: true,
});

const PAYLOAD = { scoreA: 10, scoreB: 4, player1AId: 'lea', player1BId: 'tom' };

const SAVED_DUEL = {
    id: 'match-1',
    scoreA: 10,
    scoreB: 4,
    createdAt: new Date().toISOString(),
    player1A: LEA,
    player2A: null,
    player1B: TOM,
    player2B: null,
};
const SAVED_TEXT = 'Enregistré - Léa M 10-4 Tom B';

const buildHttpError = (status: number) =>
    new AxiosError(`Status ${status}`, undefined, { headers: new AxiosHeaders() }, undefined, {
        status,
    } as AxiosResponse);
const NETWORK_ERROR = new AxiosError('Network Error', AxiosError.ERR_NETWORK);

let leavePage: () => void;

const Page = ({ authState }: { authState: AuthState }) => {
    const { pathname, search, state } = useLocation();
    const navigate = useNavigate();
    leavePage = () => void navigate(ROUTES.HOME);

    return (
        <UserContext.Provider
            value={{
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <output>{JSON.stringify({ pathname, search, state })}</output>
            <ConfigProvider theme={NO_MOTION}>{pathname === ROUTES.NEW_MATCH && <NewMatch />}</ConfigProvider>
        </UserContext.Provider>
    );
};

const renderPage = (authState: AuthState = 'authenticated') =>
    renderWithProviders(<Page authState={authState} />, { route: ROUTES.NEW_MATCH });

// Seeded before the page mounts, as after a visit to another page
const CachedPlayers = ({ players }: { players: Player[] }) => {
    const queryClient = useQueryClient();
    const [isSeeded, setIsSeeded] = useState(false);

    if (isSeeded) return <Page authState="authenticated" />;

    return (
        <button
            onClick={() => {
                queryClient.setQueryData(playerKeys.fullList(), players);
                setIsSeeded(true);
            }}
        >
            open
        </button>
    );
};

const open = (overrides: Partial<KeptLiveMatch> = {}, authState?: AuthState) => {
    keptLiveMatchStore.start({ ...DUEL, ...overrides });

    return renderPage(authState);
};

const getKept = () => {
    const kept = keptLiveMatchStore.get();

    return kept.status === 'kept' ? kept.match : undefined;
};

const expectEmptyEntry = () => {
    expect(getSlot('A', 1)).toBeInTheDocument();
    expect(getSlot('B', 1)).toBeInTheDocument();
    screen.getAllByLabelText(/^\d+$/).forEach((score) => expect(score).not.toBeChecked());
};

const answerPlayers = (players: Player[]) =>
    get.mockImplementation(async (url: string) =>
        url === '/players' ? { data: { content: players, totalPages: 1 } } : answerGet(url)
    );

describe('NewMatch with the score of a live match', () => {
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
        post.mockResolvedValue({ data: SAVED_DUEL });
    });

    describe('prefill', () => {
        it('fills the players and the score, still there after a remount, with nothing in the address', async () => {
            const { unmount } = open();
            const expectPrefilled = () => {
                expect(screen.getByLabelText('1 contre 1')).toBeChecked();
                // Before the players are loaded: the names are those kept with the match
                expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
                expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
                expect(getScore('A', 10)).toBeChecked();
                expect(getScore('B', 4)).toBeChecked();
                expect(screen.getByText(/pathname/)).toHaveTextContent(
                    JSON.stringify({ pathname: ROUTES.NEW_MATCH, search: '', state: null })
                );
                expect(document.body).toHaveFocus();
            };
            expectPrefilled();
            unmount();

            renderPage();
            expectPrefilled();
            await waitFor(() => expect(get).toHaveBeenCalled());
        });

        it('leaves the score to choose without a winner, the last one being recalled', () => {
            open({ events: [...buildGoals('A', 6), ...buildGoals('B', 4)] });

            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            screen.getAllByLabelText(/^\d+$/).forEach((score) => expect(score).not.toBeChecked());
            expect(screen.getByRole('alert')).toHaveTextContent('Match en direct non enregistré, 6 - 4');
        });

        it('stays empty when the score alone was not chosen', () => {
            open({ isScoreOnly: false });

            expect(screen.getByLabelText('2 contre 2')).toBeChecked();
            expectEmptyEntry();
        });

        it('gives the match back with Reprendre', async () => {
            const { user } = open();

            await user.click(screen.getByRole('link', { name: 'Reprendre' }));

            expect(screen.getByText(/pathname/)).toHaveTextContent(ROUTES.LIVE_MATCH);
            expect(getKept()).toEqual({ ...DUEL, isScoreOnly: false });
        });

        it('asks from the live match tab before leaving the page', async () => {
            const { user } = open();

            await user.click(screen.getByRole('tab', { name: 'En direct' }));

            expect(await screen.findByRole('dialog', { name: 'Reprendre la partie en cours ?' })).toBeInTheDocument();
            expect(screen.getByText(/pathname/)).toHaveTextContent(ROUTES.NEW_MATCH);
            expect(getKept()).toEqual(DUEL);
        });
    });

    describe('missing player', () => {
        it('asks to choose again a player who no longer exists', async () => {
            answerPlayers([LEA]);
            const { user } = open();
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();

            await waitFor(() => expect(getSlot('B', 1)).toBeInTheDocument());
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();

            await save(user);
            expect(await screen.findByText('Veuillez choisir un joueur')).toBeInTheDocument();
            expect(post).not.toHaveBeenCalled();
        });

        it('keeps the players when the list cannot be loaded', async () => {
            get.mockImplementation(async (url: string) => {
                if (url === '/players') throw buildHttpError(400);
                return answerGet(url);
            });
            const { user } = open();

            await user.click(getSlot('A', 1, 'Léa M'));
            expect(await screen.findByText('Impossible de charger les joueurs.')).toBeInTheDocument();

            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
        });

        it('waits for the list to be loaded again, and leaves alone a player chosen by hand', async () => {
            const ana: Player = { id: 'ana', firstname: 'Ana', lastname: 'Robin' };
            let answerList: (response: unknown) => void = () => undefined;
            get.mockImplementation((url: string) =>
                url === '/players' ? new Promise((resolve) => (answerList = resolve)) : answerGet(url)
            );
            keptLiveMatchStore.start(DUEL);
            const { user } = renderWithProviders(<CachedPlayers players={[LEA, ana]} />, { route: ROUTES.NEW_MATCH });
            await user.click(screen.getByText('open'));
            await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
            // Tom is missing from the cached list only: nothing is known yet
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();

            await user.click(screen.getByLabelText('Retirer Léa M'));
            await user.click(getSlot('A', 1));
            await user.click(await screen.findByText('Ana R'));
            await act(async () => answerList({ data: { content: [LEA], totalPages: 1 } }));

            await waitFor(() => expect(getSlot('B', 1)).toBeInTheDocument());
            // Placed, even if the new list has no name for this player
            expect(getSlot('A', 1, 'Joueur 1')).toBeInTheDocument();
        });
    });

    describe('saving', () => {
        it('erases the match once saved, then becomes an ordinary empty entry', async () => {
            const { user } = open();

            await save(user);

            expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
            expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', PAYLOAD, { timeout: 30_000 });
            expect(keptLiveMatchStore.get().status).toBe('none');
            expect(screen.queryByText(/Match en direct non enregistré/)).not.toBeInTheDocument();
            expectEmptyEntry();
        });

        it.each<[string, AuthState, AxiosError, string]>([
            ['400', 'authenticated', buildHttpError(400), SAVE_FAILURE_MESSAGES.rejected],
            ['401', 'authenticated', buildHttpError(401), SAVE_FAILURE_MESSAGES.unknown],
            ['a refused code', 'anonymous', buildHttpError(401), SAVE_FAILURE_MESSAGES['code-refused']],
        ])('leaves the match ready to resume after %s', async (_, authState, error, text) => {
            post.mockRejectedValue(error);
            const { user } = open({}, authState);
            if (authState === 'anonymous') {
                await user.click(screen.getByLabelText("Code d'accès"));
                await user.paste(CODE);
            }

            await save(user);

            expect(await screen.findByText(text)).toBeInTheDocument();
            expect(getKept()).toEqual(DUEL);
            expect(JSON.stringify([{ ...localStorage }, { ...sessionStorage }])).not.toContain(CODE);
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Reprendre' })).toBeInTheDocument();
        });

        it.each<[string, () => Promise<unknown>]>([
            ['a network failure', () => Promise.reject(NETWORK_ERROR)],
            ['429', () => Promise.reject(buildHttpError(429))],
            ['500', () => Promise.reject(buildHttpError(500))],
            ['an unexpected error', () => Promise.reject(new Error('Boom'))],
            ['a response that is not a match', () => Promise.resolve({ data: '<html></html>' })],
        ])('locks the match after %s, remount included', async (_, answer) => {
            post.mockImplementation(answer);
            const { user, unmount } = open();

            await save(user);

            expect(await screen.findByText(SAVE_FAILURE_MESSAGES['no-response'])).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Historique' })).toBeInTheDocument();
            unmount();
            renderPage();
            expect(getKept()).toEqual({ ...DUEL, delivery: 'score-unknown' });
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(screen.getByText(SAVE_FAILURE_MESSAGES['no-response'])).toBeInTheDocument();
            expect(screen.getByRole('link', { name: 'Historique' })).toBeInTheDocument();
            expect(screen.queryByText('Reprendre')).not.toBeInTheDocument();
            expect(screen.getByRole('button', { name: ABANDON })).toBeEnabled();
        });

        it('is locked before the request leaves, and cannot be abandoned meanwhile', async () => {
            let deliveryAtSend: string | undefined;
            post.mockImplementation(() => {
                deliveryAtSend = getKept()?.delivery;
                return new Promise(() => undefined);
            });
            const { user } = open();

            await save(user);

            await waitFor(() => expect(post).toHaveBeenCalledOnce());
            expect(deliveryAtSend).toBe('score-unknown');
            expect(screen.getByRole('button', { name: ABANDON })).toBeDisabled();
        });

        it('still warns about a similar match when the score is sent again', async () => {
            get.mockImplementation(async (url: string) =>
                url === '/kicker/matches' ? { data: { content: [SAVED_DUEL] } } : answerGet(url)
            );
            const { user } = open({ delivery: 'score-unknown' });

            await save(user);

            expect(
                await screen.findByRole('dialog', { name: 'Ce match est peut-être déjà enregistré' })
            ).toBeInTheDocument();
            expect(post).not.toHaveBeenCalled();
            await user.click(screen.getByText('Enregistrer quand même'));
            await waitFor(() => expect(keptLiveMatchStore.get().status).toBe('none'));
            expect(post).toHaveBeenCalledOnce();
        });

        it('sends nothing when the live match was sent from another tab', async () => {
            const { user } = open();
            act(() => void keptLiveMatchStore.update(DUEL.id, startLiveSend));

            await save(user);

            expect(await screen.findByText(SAVE_FAILURE_MESSAGES['live-match-changed'])).toBeInTheDocument();
            expect(post).not.toHaveBeenCalled();
            expect(getKept()?.delivery).toBe('live-unknown');
        });

        it('settles the match and tells the result once the page is left', async () => {
            let failSave: (error: AxiosError) => void = () => undefined;
            post.mockReturnValue(new Promise((_, reject) => (failSave = reject)));
            const { user } = open();
            await save(user);
            await waitFor(() => expect(post).toHaveBeenCalledOnce());

            act(() => leavePage());
            await act(async () => failSave(buildHttpError(400)));

            expect(await screen.findByText(SAVE_FAILURE_MESSAGES.rejected)).toBeInTheDocument();
            expect(getKept()).toEqual(DUEL);
        });
    });

    describe('with other players', () => {
        const QUESTION = 'Ce match remplace-t-il la partie en direct ?';
        const OTHER_PAYLOAD = { ...PAYLOAD, player1BId: 'ana' };

        type User = ReturnType<typeof renderPage>['user'];

        const replaceTomByAna = async (user: User) => {
            await user.click(screen.getByLabelText('Retirer Tom B'));
            await user.click(getSlot('B', 1));
            await user.click(await screen.findByText('Ana R'));
            await waitForClosedPanel();
        };

        const saveOtherPlayers = async (user: User) => {
            await replaceTomByAna(user);
            await save(user);
            await screen.findByRole('dialog', { name: QUESTION });
        };

        it('asks before another match replaces the kept one', async () => {
            const { user } = open();
            await replaceTomByAna(user);
            get.mockClear();

            await user.dblClick(screen.getByText('Enregistrer'));

            expect(await screen.findAllByRole('dialog', { name: QUESTION })).toHaveLength(1);
            // Not even the search for a similar match
            expect(get).not.toHaveBeenCalled();
            expect(post).not.toHaveBeenCalled();
            expect(getKept()).toEqual(DUEL);
        });

        it('does not answer the question when Enter is pressed twice', async () => {
            const { user } = open();
            await replaceTomByAna(user);
            get.mockClear();
            act(() => screen.getByRole('button', { name: 'Enregistrer' }).focus());

            await user.keyboard('{Enter}');
            const question = await screen.findByRole('dialog', { name: QUESTION });
            const text = within(question).getByText(/^Les joueurs ne sont plus/);
            // Not a button. In a browser antd would focus the cross, which jsdom does not show
            await waitFor(() => expect(text).toHaveFocus());
            await user.keyboard('{Enter}');

            // Still open and waiting for an answer: not even the search for a similar match
            expect(text).toHaveFocus();
            expect(getScore('A', 10)).toBeDisabled();
            expect(get).not.toHaveBeenCalled();
            expect(post).not.toHaveBeenCalled();
            expect(getKept()).toEqual(DUEL);
        });

        it.each<[string, () => Promise<unknown>, string]>([
            ['a success', () => Promise.resolve({ data: SAVED_DUEL }), SAVED_TEXT],
            ['a network failure', () => Promise.reject(NETWORK_ERROR), SAVE_FAILURE_MESSAGES['no-response']],
        ])('leaves the kept match alone when it is another match, after %s', async (_, answer, text) => {
            let deliveryAtSend: string | undefined;
            post.mockImplementation(() => {
                deliveryAtSend = getKept()?.delivery;
                return answer();
            });
            const { user } = open();
            await saveOtherPlayers(user);

            await user.click(screen.getByRole('button', { name: "C'est un autre match" }));

            expect((await screen.findAllByText(text))[0]).toBeInTheDocument();
            expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', OTHER_PAYLOAD, { timeout: 30_000 });
            expect(deliveryAtSend).toBe('none');
            expect(getKept()).toEqual(DUEL);
        });

        it('ends the kept match when the match replaces it', async () => {
            const { user } = open();
            await saveOtherPlayers(user);

            await user.click(screen.getByRole('button', { name: 'Remplacer la partie' }));

            await waitFor(() => expect(keptLiveMatchStore.get().status).toBe('none'));
            expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', OTHER_PAYLOAD, { timeout: 30_000 });
        });

        it('empties the entry once the match has replaced the live match', async () => {
            const { user } = open({ delivery: 'score-unknown' });
            await saveOtherPlayers(user);

            await user.click(screen.getByRole('button', { name: 'Remplacer la partie' }));

            expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
            expect(keptLiveMatchStore.get().status).toBe('none');
            expectEmptyEntry();
        });

        it('brings the pending score back once another match is saved', async () => {
            const { user } = open({ delivery: 'score-unknown' });
            await saveOtherPlayers(user);

            await user.click(screen.getByRole('button', { name: "C'est un autre match" }));

            expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
            expect(getKept()).toEqual({ ...DUEL, delivery: 'score-unknown' });
            expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
            expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
            expect(getScore('A', 10)).toBeChecked();
            expect(getScore('B', 4)).toBeChecked();

            // It still ends the live match
            await save(user);
            await waitFor(() => expect(keptLiveMatchStore.get().status).toBe('none'));
            expect(post).toHaveBeenLastCalledWith('/kicker/matches', PAYLOAD, { timeout: 30_000 });
        });

        it.each<[string, (user: User) => Promise<void>]>([
            ['Escape', (user) => user.keyboard('{Escape}')],
            ['the cross', (user) => user.click(screen.getByRole('button', { name: 'Close' }))],
        ])('sends nothing when the question is closed with %s', async (_, close) => {
            const { user } = open();
            await saveOtherPlayers(user);

            expect(getScore('A', 10)).toBeDisabled();
            await close(user);

            // Rather than the dialog, whose closing animation never ends in jsdom
            await waitFor(() => expect(getScore('A', 10)).toBeEnabled());
            expect(post).not.toHaveBeenCalled();
            expect(getKept()).toEqual(DUEL);
            expect(getSlot('B', 1, 'Ana R')).toBeInTheDocument();
        });

        it('asks nothing when the players are the same, positions swapped included', async () => {
            const { user } = open({
                teamSize: 2,
                players: {
                    playerA1: { id: 'lea', label: 'Léa M' },
                    playerA2: { id: 'max', label: 'Max D' },
                    playerB1: { id: 'tom', label: 'Tom B' },
                    playerB2: { id: 'ana', label: 'Ana R' },
                },
            });
            await user.click(screen.getByLabelText('Retirer Léa M'));
            await user.click(screen.getByLabelText('Retirer Max D'));
            await user.click(getSlot('A', 1));
            await user.click(await screen.findByText('Max D'));
            await user.click(await screen.findByText('Léa M'));
            await waitForClosedPanel();

            await save(user);

            await waitFor(() => expect(keptLiveMatchStore.get().status).toBe('none'));
            expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
            expect(post.mock.calls[0][1]).toMatchObject({ player1AId: 'max', player2AId: 'lea' });
        });
    });

    describe('abandon', () => {
        const abandon = async (user: ReturnType<typeof renderPage>['user']) => {
            await user.click(screen.getByRole('button', { name: ABANDON }));
            await user.click(await screen.findByRole('button', { name: 'Abandonner' }));
        };

        it('becomes an ordinary empty entry', async () => {
            const { user } = open({ delivery: 'score-unknown' });

            await abandon(user);

            expect(keptLiveMatchStore.get().status).toBe('none');
            expectEmptyEntry();
        });

        it('stays on the current page when the loss is confirmed after leaving', async () => {
            const { user } = open({ delivery: 'score-unknown' });
            await user.click(screen.getByRole('button', { name: ABANDON }));
            const confirm = await screen.findByRole('button', { name: 'Abandonner' });

            act(() => leavePage());
            await user.click(confirm);

            expect(keptLiveMatchStore.get().status).toBe('none');
            expect(screen.getByText(/pathname/)).toHaveTextContent(
                JSON.stringify({ pathname: ROUTES.HOME, search: '', state: null })
            );
        });

        it('leaves alone an ordinary entry started before', async () => {
            const { user } = renderPage();
            await user.click(getScore('A', 10));
            act(() => void keptLiveMatchStore.start({ ...DUEL, delivery: 'score-unknown' }));

            await abandon(user);

            expect(keptLiveMatchStore.get().status).toBe('none');
            expect(getScore('A', 10)).toBeChecked();
        });
    });
});
