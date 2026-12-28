import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { ConfigProvider } from 'antd';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { StrictMode, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { UserContext } from '../../../context/UserContext.tsx';
import { playerAchievementKeys } from '../../../hooks/api/usePlayerAchievement.ts';
import { keptLiveMatchStore } from '../../../hooks/keptLiveMatchStore.ts';
import { matchKeys } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { statsKeys } from '../../../hooks/useApiEndPoint/useStats.ts';
import { ROUTES } from '../../../routes/constant.ts';
import { buildLiveMatch } from '../../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../../test/renderWithProviders.tsx';
import type { LiveMatchEvent } from '../../../types/Match.type.ts';
import type { UserType } from '../../../types/User.type.ts';
import { startLiveSend } from '../../../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from '../../../utils/live-match/liveMatch.type.ts';
import { answerGet, SIGNED_IN_USER, skipDoubleTapDelay, STORAGE_KEY } from '../LiveMatch.testHelpers.tsx';
import { LiveMatch } from '../LiveMatch.tsx';
import { LIVE_FAILURE_MESSAGES } from '../LiveMatch.utils.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const NOW = '2026-12-23T12:10:00Z';
const API_MESSAGE = 'Secret API message';
const SAVED_TEXT = 'Enregistré - A1 / A2 10-0 B1 / B2';
const ALREADY_SAVED_TEXT = 'Ce match est déjà enregistré';
const SIMILAR_TITLE = 'Ce match est peut-être déjà enregistré';

const WON_EVENTS: LiveMatchEvent[] = Array.from({ length: 10 }, (_, index) => ({
    type: 'GOAL',
    team: 'A',
    playerId: 'a1',
    elapsedMs: 1_000 * (index + 1),
}));

const buildPlayer = (id: string) => ({ id, firstname: 'Nom', lastname: 'Du serveur' });

const SAVED_MATCH = {
    id: 'match-1',
    scoreA: 10,
    scoreB: 0,
    createdAt: NOW,
    player1A: buildPlayer('a1'),
    player2A: buildPlayer('a2'),
    player1B: buildPlayer('b1'),
    player2B: buildPlayer('b2'),
};

const MATCH = buildLiveMatch({ events: WON_EVENTS });
const NEWER_MATCH = buildLiveMatch({ id: 'newer-match', events: WON_EVENTS });

const PAYLOAD = {
    player1AId: 'a1',
    player2AId: 'a2',
    player1BId: 'b1',
    player2BId: 'b2',
    scoreA: 10,
    scoreB: 0,
    live: { id: MATCH.id, startingAttackerAId: 'a1', startingAttackerBId: 'b1', events: WON_EVENTS },
};

const buildHttpError = (status: number) =>
    new AxiosError(API_MESSAGE, undefined, { headers: new AxiosHeaders() }, undefined, {
        status,
        data: { message: API_MESSAGE },
    } as AxiosResponse);

const NETWORK_ERROR = new AxiosError(API_MESSAGE, AxiosError.ERR_NETWORK);

let changeUser: (user: UserType | undefined) => void;
let leavePage: () => void;
let queryClient: QueryClient;

const Page = () => {
    const [user, setUser] = useState<UserType | undefined>(SIGNED_IN_USER);
    const [isOnPage, setIsOnPage] = useState(true);
    changeUser = setUser;
    leavePage = () => setIsOnPage(false);
    queryClient = useQueryClient();

    return (
        <UserContext.Provider
            value={{
                user,
                authState: user ? 'authenticated' : 'anonymous',
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <ConfigProvider theme={{ token: { motion: false } }}>{isOnPage && <LiveMatch />}</ConfigProvider>
        </UserContext.Provider>
    );
};

const renderFinished = (overrides: Partial<KeptLiveMatch> = {}) => {
    keptLiveMatchStore.start({ ...MATCH, ...overrides });
    const page = renderWithProviders(<Page />);
    skipDoubleTapDelay();

    return page;
};

const startNewerMatch = () => {
    act(() => {
        keptLiveMatchStore.clear();
        keptLiveMatchStore.start(NEWER_MATCH);
    });
    skipDoubleTapDelay();
};

const getButton = (name: string | RegExp) => screen.getByRole('button', { name });

const save = (user: UserEvent) => user.click(getButton('Enregistrer'));

// Leaves the request pending until it is answered
const holdPost = () => {
    let answer: (response: Promise<unknown>) => void = () => undefined;
    post.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));

    return (response: () => Promise<unknown>) => act(async () => answer(response()));
};

const succeed = () => Promise.resolve({ data: SAVED_MATCH });
const failWith = (error: Error) => () => Promise.reject(error);

const getDelivery = () => {
    const kept = keptLiveMatchStore.get();

    return kept.status === 'kept' ? kept.match.delivery : undefined;
};

const waitForPost = (times = 1) => waitFor(() => expect(post).toHaveBeenCalledTimes(times));

describe('useSendLiveMatch', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(NOW));
        get.mockImplementation(answerGet);
        post.mockResolvedValue({ data: SAVED_MATCH });
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('sends the match of the contract, then shows the banner with the names kept in the match', async () => {
        const { user } = renderFinished();

        await save(user);

        expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
        expect(post).toHaveBeenCalledExactlyOnceWith('/kicker/matches', PAYLOAD, { timeout: 30_000 });
        expect(screen.getByText("Coup d'envoi")).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Historique' })).toHaveAttribute('href', ROUTES.HISTORY);
    });

    it.each<[string, () => Promise<unknown>, LiveMatchDelivery | undefined, string]>([
        ['201', succeed, undefined, SAVED_TEXT],
        ['409', failWith(buildHttpError(409)), undefined, ALREADY_SAVED_TEXT],
        ['400', failWith(buildHttpError(400)), 'live-refused', LIVE_FAILURE_MESSAGES.refused],
        ['401', failWith(buildHttpError(401)), 'none', LIVE_FAILURE_MESSAGES.unauthorized],
        ['no', failWith(NETWORK_ERROR), 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
        [
            'a late',
            failWith(new AxiosError(API_MESSAGE, AxiosError.ECONNABORTED)),
            'live-unknown',
            LIVE_FAILURE_MESSAGES.unknown,
        ],
        ['429', failWith(buildHttpError(429)), 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
        ['500', failWith(buildHttpError(500)), 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
        ['an unreadable', () => Promise.resolve({ data: '' }), 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
        ['an unexpected', failWith(new TypeError(API_MESSAGE)), 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
    ])('handles %s response, without the message of the API', async (_, answer, delivery, text) => {
        const consoleSpies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
            vi.spyOn(console, method)
        );
        post.mockImplementation(answer);
        const { user } = renderFinished();

        await save(user);

        expect((await screen.findAllByText(text))[0]).toBeInTheDocument();
        expect(getDelivery()).toBe(delivery);
        expect(localStorage.getItem(STORAGE_KEY) === null).toBe(delivery === undefined);
        expect(post).toHaveBeenCalledOnce();
        expect(document.body).not.toHaveTextContent(API_MESSAGE);
        const logged = consoleSpies.flatMap(({ mock }) => mock.calls.flat());
        expect(logged.map((entry) => `${String(entry)} ${JSON.stringify(entry)}`).join()).not.toContain(API_MESSAGE);
    });

    it('asks to check the history when a refusal follows no response', async () => {
        post.mockRejectedValueOnce(NETWORK_ERROR).mockRejectedValueOnce(buildHttpError(400));
        const { user } = renderFinished();
        await save(user);

        await user.click(await screen.findByRole('button', { name: 'Renvoyer' }));

        expect(await screen.findByText(LIVE_FAILURE_MESSAGES['refused-after-unknown'])).toBeInTheDocument();
        expect(getDelivery()).toBe('live-refused-after-unknown');
        expect(screen.queryByRole('button', { name: /Enregistrer|Renvoyer/ })).not.toBeInTheDocument();
    });

    it('stays locked when a 401 follows no response', async () => {
        post.mockRejectedValue(buildHttpError(401));
        const { user } = renderFinished({ delivery: 'live-unknown' });

        await user.click(getButton('Renvoyer'));

        expect(await screen.findByText(LIVE_FAILURE_MESSAGES.unauthorized)).toBeInTheDocument();
        expect(getDelivery()).toBe('live-unknown');
    });

    it('resends with the same id, without checking similar matches', async () => {
        const { user } = renderFinished({ delivery: 'live-unknown' });

        await user.click(getButton('Renvoyer'));

        await waitForPost();
        expect(post.mock.calls[0][1]).toStrictEqual(PAYLOAD);
        expect(get).not.toHaveBeenCalledWith('/kicker/matches', expect.anything());
        expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
    });

    describe('with a similar match', () => {
        beforeEach(() => {
            get.mockImplementation((url: string) =>
                url === '/kicker/matches' ? Promise.resolve({ data: { content: [SAVED_MATCH] } }) : answerGet(url)
            );
        });

        it('sends nothing when the user gives up, and can be saved again', async () => {
            const { user } = renderFinished();
            await save(user);
            const dialog = within(await screen.findByRole('dialog', { name: SIMILAR_TITLE }));
            expect(dialog.getByText('A1 / A2 10-0 B1 / B2')).toBeInTheDocument();

            await user.click(dialog.getByText('Annuler'));

            await waitFor(() => expect(getButton('Annuler le dernier but')).toBeEnabled());
            expect(post).not.toHaveBeenCalled();
            expect(getDelivery()).toBe('none');
            expect(getButton('Enregistrer')).toBeInTheDocument();
        });

        it('sends what the other tab has changed during the confirmation', async () => {
            const { user } = renderFinished();
            await save(user);
            const confirm = await screen.findByText('Enregistrer quand même');
            const events = WON_EVENTS.map((event) => ({ ...event, playerId: 'a2' }));
            act(() => void keptLiveMatchStore.update(MATCH.id, (match) => ({ ...match, events })));

            await user.click(confirm);

            await waitForPost();
            expect(post.mock.calls[0][1]).toMatchObject({ live: { id: MATCH.id, events } });
        });

        it('sends nothing when the match was reopened in another tab during the confirmation', async () => {
            const { user } = renderFinished();
            await save(user);
            const confirm = await screen.findByText('Enregistrer quand même');
            const events = WON_EVENTS.slice(1);
            act(() => void keptLiveMatchStore.update(MATCH.id, (match) => ({ ...match, events })));
            const update = vi.spyOn(keptLiveMatchStore, 'update');

            await user.click(confirm);

            await waitFor(() => expect(update).toHaveBeenCalledWith(MATCH.id, startLiveSend));
            await act(async () => undefined);
            expect(post).not.toHaveBeenCalled();
            expect(getDelivery()).toBe('none');
        });
    });

    it('sends once on a double tap', async () => {
        renderFinished();
        const button = getButton('Enregistrer');

        // In a single act: the page is not rendered between the two taps
        await act(async () => {
            fireEvent.click(button);
            fireEvent.click(button);
        });

        expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
        expect(post).toHaveBeenCalledOnce();
    });

    it('refreshes the data after a 409', async () => {
        post.mockRejectedValue(buildHttpError(409));
        const { user } = renderFinished();
        const keys = [[...matchKeys.all, 'history'], [...statsKeys.all, 'any'], playerAchievementKeys.detail('a1')];
        keys.forEach((key) => queryClient.setQueryData(key, {}));

        await save(user);

        await screen.findByText(ALREADY_SAVED_TEXT);
        expect(keys.map((key) => queryClient.getQueryState(key)?.isInvalidated)).toStrictEqual([true, true, true]);
    });

    it('is locked when the page reloads during the request', async () => {
        const answer = holdPost();
        const { user, unmount } = renderFinished();
        await save(user);
        await waitForPost();
        expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '')).toMatchObject({ delivery: 'live-unknown' });
        // Not shown as an answer while the request runs
        expect(screen.queryByText(LIVE_FAILURE_MESSAGES.unknown)).not.toBeInTheDocument();

        unmount();
        renderWithProviders(<Page />);

        expect(screen.getByText(LIVE_FAILURE_MESSAGES.unknown)).toBeInTheDocument();
        expect(getButton('Renvoyer')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Annuler le dernier but' })).not.toBeInTheDocument();
        await answer(succeed);
    });

    it.each<[string, () => Promise<unknown>]>([
        ['201', succeed],
        ['400', failWith(buildHttpError(400))],
        ['401', failWith(buildHttpError(401))],
        ['500', failWith(buildHttpError(500))],
    ])('leaves a newer match alone when a late response arrives: %s', async (_, response) => {
        const answer = holdPost();
        const { user } = renderFinished();
        await save(user);
        await waitForPost();
        startNewerMatch();
        // The first request does not lock it
        expect(getButton('Annuler le dernier but')).toBeEnabled();

        await answer(response);

        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match: NEWER_MATCH });
        expect(screen.queryByText(LIVE_FAILURE_MESSAGES.unauthorized)).not.toBeInTheDocument();
        expect(screen.queryByText(LIVE_FAILURE_MESSAGES.unknown)).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Historique' })).not.toBeInTheDocument();
        await save(user);
        await waitForPost(2);
        expect(post.mock.calls[1][1]).toMatchObject({ live: { id: NEWER_MATCH.id } });
    });

    it('keeps a newer match locked when the response of the previous one arrives', async () => {
        const answerFirst = holdPost();
        const answerSecond = holdPost();
        const { user } = renderFinished();
        await save(user);
        await waitForPost();
        startNewerMatch();
        await save(user);
        await waitForPost(2);

        await answerFirst(failWith(buildHttpError(500)));
        expect(getButton('Annuler le dernier but')).toBeDisabled();

        await answerSecond(succeed);
        expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
        expect(keptLiveMatchStore.get().status).toBe('none');
    });

    it.each<[string, () => Promise<unknown>, LiveMatchDelivery, LiveMatchDelivery | undefined, string]>([
        ['201', succeed, 'none', undefined, SAVED_TEXT],
        ['409', failWith(buildHttpError(409)), 'none', undefined, ALREADY_SAVED_TEXT],
        ['400', failWith(buildHttpError(400)), 'none', 'live-refused', LIVE_FAILURE_MESSAGES.refused],
        [
            '400 after no response',
            failWith(buildHttpError(400)),
            'live-unknown',
            'live-refused-after-unknown',
            LIVE_FAILURE_MESSAGES['refused-after-unknown'],
        ],
        ['401', failWith(buildHttpError(401)), 'none', 'none', LIVE_FAILURE_MESSAGES.unauthorized],
        ['500', failWith(buildHttpError(500)), 'none', 'live-unknown', LIVE_FAILURE_MESSAGES.unknown],
    ])('tells the result after leaving the page: %s', async (_, response, before, after, text) => {
        const answer = holdPost();
        const { user } = renderFinished({ delivery: before });
        await user.click(getButton(/Enregistrer|Renvoyer/));
        await waitForPost();

        act(() => leavePage());
        await answer(response);

        expect(await screen.findByText(text)).toBeInTheDocument();
        expect(getDelivery()).toBe(after);
    });

    it('shows the banner alone, without a message, while the page is displayed', async () => {
        post.mockRejectedValue(buildHttpError(409));
        keptLiveMatchStore.start(MATCH);
        // Its double mounting must not pass for a page left
        const { user } = renderWithProviders(
            <StrictMode>
                <Page />
            </StrictMode>
        );
        skipDoubleTapDelay();

        await save(user);

        expect(await screen.findByRole('alert')).toHaveTextContent(ALREADY_SAVED_TEXT);
        expect(screen.getAllByText(ALREADY_SAVED_TEXT)).toHaveLength(1);
    });

    it.each<[string, () => void]>([
        ['closed', () => fireEvent.click(getButton('Fermer'))],
        ['followed by a kick-off', () => keptLiveMatchStore.start(buildLiveMatch({ id: 'next-match' }))],
    ])('removes the banner once %s', async (_, remove) => {
        const { user } = renderFinished();
        await save(user);
        await screen.findAllByText(SAVED_TEXT);

        act(() => remove());
        act(() => keptLiveMatchStore.clear());

        expect(screen.getByText("Coup d'envoi")).toBeInTheDocument();
        expect(screen.queryByText(SAVED_TEXT)).not.toBeInTheDocument();
    });

    it.each<[string, (UserType | undefined)[]]>([
        ['once anonymous', [undefined, { ...SIGNED_IN_USER }]],
        ['when the session is renewed in the background', [{ ...SIGNED_IN_USER }]],
    ])('sends after signing in again, %s', async (_, users) => {
        post.mockRejectedValueOnce(buildHttpError(401));
        const { user } = renderFinished();
        await save(user);
        expect(await screen.findByText(LIVE_FAILURE_MESSAGES.unauthorized)).toBeInTheDocument();
        expect(getButton('Se connecter')).toBeInTheDocument();

        users.forEach((nextUser) => {
            expect(screen.getByText(LIVE_FAILURE_MESSAGES.unauthorized)).toBeInTheDocument();
            act(() => changeUser(nextUser));
        });
        expect(screen.queryByText(LIVE_FAILURE_MESSAGES.unauthorized)).not.toBeInTheDocument();
        expect(post).toHaveBeenCalledOnce();
        await save(user);

        expect((await screen.findAllByText(SAVED_TEXT))[0]).toBeInTheDocument();
        expect(post.mock.calls[1][1]).toStrictEqual(PAYLOAD);
    });

    it('keeps the team size', async () => {
        const { user } = renderFinished(buildLiveMatch({ teamSize: 1, events: WON_EVENTS }));

        await save(user);

        await screen.findByText("Coup d'envoi");
        expect(screen.getByLabelText('1 contre 1')).toBeChecked();
        expect(post.mock.calls[0][1]).toMatchObject({ live: { startingAttackerAId: null, startingAttackerBId: null } });
    });
});
