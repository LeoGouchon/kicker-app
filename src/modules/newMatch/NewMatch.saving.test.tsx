import { act, cleanup, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { ConfigProvider } from 'antd';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { StrictMode, useState } from 'react';
import { Link } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../auth/types.ts';
import { SAVE_FAILURE_MESSAGES } from '../../components/save-feedback/SaveFeedback.utils.tsx';
import { UserContext } from '../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../routes/constant.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import {
    answerGet,
    choosePlayers,
    chooseScores,
    DUEL_PAYLOAD,
    fillDuel,
    getScore,
    getSlot,
    LEA,
    NO_MOTION,
    save,
    TOM,
    WARM_UP_TIMEOUT,
} from './NewMatch.testHelpers.ts';
import { NewMatch } from './NewMatch.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const SAVED_DUEL = {
    id: 'match-1',
    scoreA: 10,
    scoreB: 7,
    player1A: LEA,
    player2A: null,
    player1B: TOM,
    player2B: null,
};
const SAVED_TEXT = 'Enregistré - Léa M 10-7 Tom B';
const CODE = 'SECRET123';
const SAVE_CONFIG = { timeout: 30_000 };

let changeAuthState: (authState: AuthState) => void;
let leavePage: () => void;
let returnToPage: () => void;

const Page = ({ initialAuthState }: { initialAuthState: AuthState }) => {
    const [authState, setAuthState] = useState(initialAuthState);
    const [isOnPage, setIsOnPage] = useState(true);
    changeAuthState = setAuthState;
    leavePage = () => setIsOnPage(false);
    returnToPage = () => setIsOnPage(true);

    return (
        <UserContext.Provider
            value={{
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <ConfigProvider theme={NO_MOTION}>{isOnPage && <NewMatch />}</ConfigProvider>
        </UserContext.Provider>
    );
};

const renderPage = (authState: AuthState = 'authenticated') =>
    renderWithProviders(<Page initialAuthState={authState} />);

const pasteCode = async (user: UserEvent, code: string) => {
    await user.click(screen.getByLabelText("Code d'accès"));
    await user.paste(code);
};

const expectDuelKept = () => {
    expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument();
    expect(getSlot('B', 1, 'Tom B')).toBeInTheDocument();
    expect(getScore('A', 10)).toBeChecked();
    expect(getScore('B', 7)).toBeChecked();
};

// Carries the sent code, like a real axios error
const CONFIG_WITH_CODE = {
    headers: new AxiosHeaders(),
    data: JSON.stringify({ code: CODE, match: DUEL_PAYLOAD }),
};

const buildHttpError = (status: number) =>
    new AxiosError(`Status ${status}`, undefined, CONFIG_WITH_CODE, undefined, { status } as AxiosResponse);

describe('NewMatch saving', () => {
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

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('saving', () => {
        it('hides the code while the session is initializing', () => {
            renderPage('initializing');

            expect(screen.queryByLabelText("Code d'accès")).not.toBeInTheDocument();
        });

        it('sends only two players in 1 vs 1', async () => {
            const { user } = renderPage();
            await fillDuel();

            await save(user);

            await waitFor(() =>
                expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', DUEL_PAYLOAD, SAVE_CONFIG)
            );
        });

        it('requires the code from an anonymous visitor', async () => {
            const { user } = renderPage('anonymous');
            await fillDuel();

            await save(user);
            expect(await screen.findByText("Veuillez entrer un code d'accès")).toBeInTheDocument();
            expect(post).not.toHaveBeenCalled();
        });

        it('sends the code of an anonymous visitor in upper case', async () => {
            const { user } = renderPage('anonymous');
            await fillDuel();
            await pasteCode(user, 'secret123');

            await save(user);

            await waitFor(() =>
                expect(post).toHaveBeenCalledExactlyOnceWith(
                    '/kicker/matches/public',
                    { code: CODE, match: DUEL_PAYLOAD },
                    { skipAuthRefresh: true, ...SAVE_CONFIG }
                )
            );
        });

        it('drops the code typed before signing in', async () => {
            const { user } = renderPage('anonymous');
            await fillDuel();
            await pasteCode(user, CODE);

            act(() => changeAuthState('authenticated'));
            expect(screen.queryByLabelText("Code d'accès")).not.toBeInTheDocument();
            await save(user);

            await waitFor(() =>
                expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', DUEL_PAYLOAD, SAVE_CONFIG)
            );
        });

        it('sends the players and the scores of a 2 vs 2, without a code', async () => {
            const { user } = renderPage();
            await choosePlayers(['Léa M', 'Max D', 'Tom B', 'Ana R']);
            chooseScores(7, 10);

            await save(user);

            await waitFor(() =>
                expect(post).toHaveBeenCalledExactlyOnceWith(
                    '/kicker/matches',
                    {
                        scoreA: 7,
                        scoreB: 10,
                        player1AId: 'lea',
                        player2AId: 'max',
                        player1BId: 'tom',
                        player2BId: 'ana',
                    },
                    SAVE_CONFIG
                )
            );
        });
    });

    it('leaves the kept match alone when another match is saved', async () => {
        const match = buildLiveMatch({
            events: [{ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }],
        });
        keptLiveMatchStore.start(match);
        const { user } = renderPage('anonymous');
        await fillDuel();
        await pasteCode(user, CODE);

        await save(user);

        await screen.findAllByText(SAVED_TEXT);
        const [reminder, feedback] = screen.getAllByRole('alert');
        expect(reminder).toHaveTextContent('Match en direct non enregistré, 1 - 0');
        expect(feedback).toHaveTextContent(SAVED_TEXT);
        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match });
    });

    it('stays empty after a reload once the match is saved', async () => {
        const { user } = renderWithProviders(
            <>
                <Link to={ROUTES.NEW_MATCH} state={{ draft: { teamSize: 1, playerA1: 'lea', playerB1: 'tom' } }}>
                    open with players
                </Link>
                <Page initialAuthState="authenticated" />
            </>
        );
        // Like a reload, a remount reads the state of the router again
        const reload = () => {
            act(() => leavePage());
            act(() => returnToPage());
        };
        await user.click(screen.getByText('open with players'));
        reload();
        await waitFor(() => expect(getSlot('A', 1, 'Léa M')).toBeInTheDocument());
        chooseScores(10, 7);

        await save(user);
        await screen.findAllByText(SAVED_TEXT);
        expect(getSlot('A', 1)).toBeInTheDocument();
        reload();

        expect(getSlot('A', 1)).toBeInTheDocument();
        expect(getSlot('B', 1)).toBeInTheDocument();
    });

    it('locks the entry while saving, then gives it back after a failure', async () => {
        let failSave: (error: AxiosError) => void = () => undefined;
        post.mockReturnValue(new Promise((_, reject) => (failSave = reject)));
        const { user } = renderPage('anonymous');
        await fillDuel();
        await pasteCode(user, CODE);
        const getEntryFields = () => [
            getSlot('A', 1, 'Léa M'),
            getSlot('B', 1, 'Tom B'),
            screen.getByLabelText('Retirer Léa M'),
            screen.getByLabelText('Retirer Tom B'),
            ...screen.getAllByLabelText(/^\d+$/),
            screen.getByLabelText('1 contre 1'),
            screen.getByLabelText('2 contre 2'),
            screen.getByLabelText("Code d'accès"),
        ];

        await save(user);
        await waitFor(() => expect(post).toHaveBeenCalledOnce());
        getEntryFields().forEach((field) => expect(field).toBeDisabled());
        // Kept enabled, or it would lose the focus
        expect(screen.getByText('Enregistrer').closest('button')).toBeEnabled();

        await act(async () => failSave(buildHttpError(500)));
        expect(await screen.findByText(SAVE_FAILURE_MESSAGES.unknown)).toBeInTheDocument();
        getEntryFields().forEach((field) => expect(field).toBeEnabled());
        expectDuelKept();
        expect(screen.getByLabelText("Code d'accès")).toHaveValue(CODE);
    });

    it('keeps the focus on the save button when saving with Enter from the code', async () => {
        let failSave: (error: AxiosError) => void = () => undefined;
        post.mockReturnValue(new Promise((_, reject) => (failSave = reject)));
        const { user } = renderPage('anonymous');
        await fillDuel();
        await pasteCode(user, CODE);

        await user.keyboard('{Enter}');
        await waitFor(() => expect(post).toHaveBeenCalledOnce());
        expect(screen.getByText('Enregistrer').closest('button')).toHaveFocus();

        await act(async () => failSave(buildHttpError(500)));
        expect(await screen.findByText(SAVE_FAILURE_MESSAGES.unknown)).toBeInTheDocument();
        expect(screen.getByText('Enregistrer').closest('button')).toHaveFocus();
    });

    describe('feedback', () => {
        it.each<[string, AxiosError, string]>([
            ['400', buildHttpError(400), SAVE_FAILURE_MESSAGES.rejected],
            ['401', buildHttpError(401), SAVE_FAILURE_MESSAGES['code-refused']],
            ['429', buildHttpError(429), SAVE_FAILURE_MESSAGES['rate-limited']],
            ['500', buildHttpError(500), SAVE_FAILURE_MESSAGES.unknown],
            [
                'no',
                new AxiosError('Network Error', AxiosError.ERR_NETWORK, CONFIG_WITH_CODE),
                SAVE_FAILURE_MESSAGES['no-response'],
            ],
        ])(
            'explains a failure with %s response and keeps the entry, code out of the console',
            async (_, error, text) => {
                const consoleSpies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
                    vi.spyOn(console, method)
                );
                post.mockRejectedValue(error);
                const { user } = renderPage('anonymous');
                await fillDuel();
                await pasteCode(user, CODE);

                await save(user);

                expect(await screen.findByText(text)).toBeInTheDocument();
                expect(screen.queryAllByText("Code d'accès non accepté")).toHaveLength(error.status === 401 ? 1 : 0);
                expectDuelKept();
                expect(screen.getByLabelText("Code d'accès")).toHaveValue(CODE);
                expect(post).toHaveBeenCalledOnce();
                // Not String, which reduces an error to its message: JSON goes through its config too
                expect(JSON.stringify(consoleSpies.map(({ mock }) => mock.calls))).not.toContain(CODE);
            }
        );

        it('shows the saved match, empties the form and keeps the code', async () => {
            const { user } = renderPage('anonymous');
            await fillDuel();
            await pasteCode(user, CODE);

            await save(user);

            expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
            expect(getSlot('A', 1)).toBeInTheDocument();
            expect(getSlot('B', 1)).toBeInTheDocument();
            screen.getAllByLabelText(/^\d+$/).forEach((score) => expect(score).not.toBeChecked());
            expect(screen.getByLabelText('1 contre 1')).toBeChecked();
            expect(screen.getByLabelText("Code d'accès")).toHaveValue(CODE);
            expect(JSON.stringify([{ ...localStorage }, { ...sessionStorage }])).not.toContain(CODE);
        });

        it.each<[string, () => Promise<unknown>, string]>([
            ['a failure', () => Promise.reject(buildHttpError(500)), SAVE_FAILURE_MESSAGES.unknown],
            ['a success', () => Promise.resolve({ data: SAVED_DUEL }), SAVED_TEXT],
        ])('reports %s in a message once the page is left', async (_, answer, text) => {
            let endSave: (response: Promise<unknown>) => void = () => undefined;
            post.mockReturnValue(new Promise((resolve) => (endSave = resolve)));
            const { user } = renderPage();
            await fillDuel();
            await save(user);
            await waitFor(() => expect(post).toHaveBeenCalledOnce());

            act(() => leavePage());
            await act(async () => endSave(answer()));

            expect(await screen.findByText(text)).toBeInTheDocument();
        });

        it('shows the banner alone, without a message, while the page is displayed', async () => {
            post.mockRejectedValue(buildHttpError(500));
            // Its double mounting must not pass for a page left
            const { user } = renderWithProviders(
                <StrictMode>
                    <Page initialAuthState="authenticated" />
                </StrictMode>
            );
            await fillDuel();
            await save(user);

            expect(await screen.findByRole('alert')).toHaveTextContent(SAVE_FAILURE_MESSAGES.unknown);
            expect(screen.getAllByText(SAVE_FAILURE_MESSAGES.unknown)).toHaveLength(1);
        });

        it('sends nothing more and keeps the success banner when saving again', async () => {
            const { user } = renderPage();
            await fillDuel();
            await save(user);
            await screen.findAllByText(SAVED_TEXT);

            await save(user);

            await waitFor(() => expect(screen.getAllByText('Veuillez choisir un joueur')).toHaveLength(2));
            expect(screen.getAllByText(SAVED_TEXT)[0]).toBeInTheDocument();
            expect(post).toHaveBeenCalledOnce();
        });

        it('removes the success banner once a player is chosen', async () => {
            const { user } = renderPage();
            await fillDuel();
            await save(user);
            await screen.findAllByText(SAVED_TEXT);

            await user.click(getSlot('A', 1));
            expect(screen.getAllByText(SAVED_TEXT)[0]).toBeInTheDocument();
            await user.click(await screen.findByText('Léa M'));

            expect(screen.queryByText(SAVED_TEXT)).not.toBeInTheDocument();
        });
    });
});
