import { onlineManager, type QueryClient, useQueryClient } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import { AxiosError } from 'axios';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../../auth/types.ts';
import type { SaveOutcome } from '../../../components/save-feedback/SaveFeedback.utils.tsx';
import { UserContext } from '../../../context/UserContext.tsx';
import { matchKeys, useGetMatches } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { renderWithProviders } from '../../../test/renderWithProviders.tsx';
import type { MatchFormValues } from '../NewMatch.type.ts';
import { useSubmitMatch } from './useSubmitMatch.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const VALUES: MatchFormValues = {
    teamSize: 1,
    playerA1: 'lea',
    playerB1: 'tom',
    scoreA: 10,
    scoreB: 7,
    code: 'SECRET123',
};
const PAYLOAD = { scoreA: 10, scoreB: 7, player1AId: 'lea', player1BId: 'tom' };

const SIMILAR_MATCH = {
    id: 'match-1',
    scoreA: 7,
    scoreB: 10,
    createdAt: '2026-11-20T11:55:00Z',
    player1A: { id: 'tom', firstname: 'Tom', lastname: 'Bernard' },
    player2A: null,
    player1B: { id: 'lea', firstname: 'Léa', lastname: 'Martin' },
    player2B: null,
};
const SAVED_MATCH = { ...SIMILAR_MATCH, id: 'match-2' };

let outcomes: (SaveOutcome | undefined)[];
let submit: ReturnType<typeof useSubmitMatch>['submit'];
let queryClient: QueryClient;

const Trial = () => {
    const result = useSubmitMatch(new Map());
    submit = result.submit;
    queryClient = useQueryClient();
    return <p>{result.isSubmitting ? 'submitting' : 'idle'}</p>;
};

// A list on screen, so a save asks for it again at once
const MatchList = () => <p>{useGetMatches({ page: 0, size: 10 }).isSuccess ? 'list loaded' : 'list loading'}</p>;

const renderTrial = (authState: AuthState = 'authenticated', otherContent?: ReactNode) =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <Trial />
            {otherContent}
        </UserContext.Provider>
    );

const send = (values = VALUES) =>
    act(async () => {
        void submit(values).then((outcome) => outcomes.push(outcome));
    });

const waitForOutcomes = async (...expected: unknown[]) => {
    await waitFor(() => expect(outcomes).toEqual(expected));
    expect(await screen.findByText('idle')).toBeInTheDocument();
};

describe('useSubmitMatch', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-11-20T12:00:00Z'));
        outcomes = [];
        get.mockResolvedValue({ data: { content: [] } });
        post.mockResolvedValue({ data: SAVED_MATCH });
    });

    afterEach(() => {
        vi.useRealTimers();
        onlineManager.setOnline(true);
    });

    it('saves a connected match without the code, after a bounded check of the latest matches', async () => {
        renderTrial();
        await send();

        await waitForOutcomes({ type: 'success', match: SAVED_MATCH });
        expect(post.mock.calls).toEqual([['/kicker/matches', PAYLOAD, { timeout: 30_000 }]]);
        expect(get).toHaveBeenCalledExactlyOnceWith('/kicker/matches', {
            params: { page: 0, size: 5, dateOrder: 'descend' },
            timeout: 5000,
        });
    });

    it('saves an anonymous match with the code', async () => {
        renderTrial('anonymous');
        await send();

        await waitForOutcomes({ type: 'success', match: SAVED_MATCH });
        expect(post.mock.calls).toEqual([
            [
                '/kicker/matches/public',
                { code: 'SECRET123', match: PAYLOAD },
                { skipAuthRefresh: true, timeout: 30_000 },
            ],
        ]);
    });

    it.each<[string, AuthState, MatchFormValues]>([
        ['the session is initializing', 'initializing', VALUES],
        ['the match is invalid', 'authenticated', { ...VALUES, scoreA: 7 }],
    ])('sends nothing when %s', async (_, authState, values) => {
        renderTrial(authState);
        await send(values);

        await waitForOutcomes(undefined);
        expect(get).not.toHaveBeenCalled();
        expect(post).not.toHaveBeenCalled();
    });

    describe('with a similar match', () => {
        beforeEach(() => {
            get.mockResolvedValue({ data: { content: [SIMILAR_MATCH] } });
        });

        it('shows it without any link, and sends nothing on cancel', async () => {
            const { user } = renderTrial();
            await send();

            const dialog = within(
                await screen.findByRole('dialog', { name: 'Ce match est peut-être déjà enregistré' })
            );
            expect(dialog.getByText('Tom B 7-10 Léa M')).toBeInTheDocument();
            expect(dialog.getByText('Il y a 5 min')).toBeInTheDocument();
            expect(dialog.queryByRole('link')).not.toBeInTheDocument();
            expect(screen.getByText('submitting')).toBeInTheDocument();

            await user.click(dialog.getByText('Annuler'));
            await waitForOutcomes(undefined);
            expect(post).not.toHaveBeenCalled();
        });

        it('saves once confirmed', async () => {
            const { user } = renderTrial();
            await send();

            await user.click(await screen.findByText('Enregistrer quand même'));
            await waitForOutcomes({ type: 'success', match: SAVED_MATCH });
            expect(post).toHaveBeenCalledOnce();
        });

        it('unlocks when dismissed with Escape, then asks the API again', async () => {
            const { user } = renderTrial();
            await send();
            await screen.findByRole('dialog');

            await user.keyboard('{Escape}');
            await waitForOutcomes(undefined);
            expect(post).not.toHaveBeenCalled();

            get.mockResolvedValue({ data: { content: [] } });
            await send();
            await waitForOutcomes(undefined, { type: 'success', match: SAVED_MATCH });
            expect(get).toHaveBeenCalledTimes(2);
            expect(post).toHaveBeenCalledOnce();
        });
    });

    it('saves when the check fails', async () => {
        get.mockRejectedValue(new AxiosError('timeout of 5000ms exceeded', AxiosError.ECONNABORTED));
        renderTrial();
        await send();

        await waitForOutcomes({ type: 'success', match: SAVED_MATCH });
        expect(get).toHaveBeenCalledOnce();
        expect(post).toHaveBeenCalledOnce();
    });

    it.each<AuthState>(['authenticated', 'anonymous'])(
        'marks the cached matches as stale after a save without response, when %s',
        async (authState) => {
            const historyKey = [...matchKeys.all, 0, 10];
            post.mockRejectedValue(new AxiosError('Network Error', AxiosError.ERR_NETWORK));
            renderTrial(authState);
            queryClient.setQueryData(historyKey, { content: [] });
            await send();

            await waitForOutcomes({ type: 'error', cause: 'no-response' });
            expect(queryClient.getQueryState(historyKey)?.isInvalidated).toBe(true);
        }
    );

    it.each<AuthState>(['authenticated', 'anonymous'])(
        'tells the success without waiting for the lists to be loaded again, when %s',
        async (authState) => {
            renderTrial(authState, <MatchList />);
            await screen.findByText('list loaded');
            get.mockImplementation((url: string) =>
                url.includes('?') ? new Promise(() => undefined) : Promise.resolve({ data: { content: [] } })
            );
            get.mockClear();
            await send();

            await waitForOutcomes({ type: 'success', match: SAVED_MATCH });
            expect(get).toHaveBeenCalledWith('/kicker/matches?page=0&size=10&dateOrder=descend', {});
        }
    );

    it('saves once when called twice in a row', async () => {
        renderTrial();
        await act(async () => {
            outcomes = await Promise.all([submit(VALUES), submit(VALUES)]);
        });

        expect(outcomes).toEqual([{ type: 'success', match: SAVED_MATCH }, undefined]);
        expect(post).toHaveBeenCalledOnce();
    });

    it('fails at once when offline, and sends nothing once back online', async () => {
        const networkError = new AxiosError('Network Error', AxiosError.ERR_NETWORK);
        get.mockRejectedValue(networkError);
        post.mockRejectedValue(networkError);
        onlineManager.setOnline(false);
        renderTrial();
        await send();

        await waitForOutcomes({ type: 'error', cause: 'no-response' });
        await act(async () => onlineManager.setOnline(true));
        expect(post).toHaveBeenCalledOnce();
    });
});
