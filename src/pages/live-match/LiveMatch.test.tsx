import { act, cleanup, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { Link, useLocation } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { login } from '../../auth/client.ts';
import type { AuthState } from '../../auth/types.ts';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../routes/constant.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import type { CreateLiveMatchPayload, LiveMatchEvent } from '../../types/Match.type.ts';
import type { TeamSide } from '../../utils/matchEntry.ts';
import {
    answerGet,
    choosePlayers,
    freezeClock,
    getKickOff,
    getSlot,
    renderLiveMatch,
    renderWithAccount,
    skipDoubleTapDelay,
    STORAGE_KEY,
    WARM_UP_TIMEOUT,
} from './LiveMatch.testHelpers.tsx';
import { LiveMatch } from './LiveMatch.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const UNREADABLE_TEXT = 'La partie gardée sur cet appareil est illisible.';
const MATCH_ID = '3f0c9a52-6f0e-4c58-9b1d-2a7f5e8c4d10';
const KICK_OFF = Date.parse('2026-12-23T12:00:00Z');

const answerPost = async (_url: string, match: CreateLiveMatchPayload): Promise<unknown> => ({
    data: {
        id: 'match-1',
        scoreA: match.scoreA,
        scoreB: match.scoreB,
        createdAt: new Date().toISOString(),
        player1A: { id: match.player1AId },
        player2A: match.player2AId && { id: match.player2AId },
        player1B: { id: match.player1BId },
        player2B: match.player2BId && { id: match.player2BId },
    },
});

const setSecond = (second: number) => vi.setSystemTime(KICK_OFF + second * 1_000);

const getGoal = (player: string) => screen.getByLabelText(new RegExp(`^But de ${player}, `));

const getSummaryLines = (team: TeamSide) =>
    within(screen.getByRole('list', { name: `Équipe ${team}` }))
        .getAllByRole('listitem')
        .map((line) => [line.firstChild?.textContent, within(line).getByRole('img', { name: /but/ }).ariaLabel]);

// On mobile the scrolling text has a second copy, hidden from screen readers
const findBanner = (text: string) => screen.findByText(text, { ignore: '[aria-hidden="true"]' });

const LocationState = () => <output>{JSON.stringify(useLocation().state)}</output>;

const tabTo = async (user: UserEvent, getTarget: () => HTMLElement) => {
    const target = getTarget();
    for (let presses = 0; document.activeElement !== target && presses < 30; presses += 1) await user.tab();
    expect(target).toHaveFocus();
};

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

    it('gives the chosen players back to an anonymous visitor', async () => {
        const draft = { teamSize: 2, playerA1: 'lea', playerB1: 'tom' };
        const { user } = renderWithAccount(
            <>
                <Link to={ROUTES.LIVE_MATCH} state={{ draft }}>
                    open with players
                </Link>
                <LocationState />
                <LiveMatch />
            </>,
            'anonymous'
        );
        await user.click(screen.getByText('open with players'));
        expect(screen.getByText('Connexion requise')).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Score final' }));

        expect(screen.getByRole('status')).toHaveTextContent(JSON.stringify({ draft }));
    });

    it.each(['authenticated', 'anonymous'] as const)(
        'offers no kick-off while a match is kept, when %s',
        (authState) => {
            keptLiveMatchStore.start(
                buildLiveMatch({ events: [{ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }] })
            );
            renderLiveMatch(authState);

            expect(screen.getByText('1 - 0')).toBeInTheDocument();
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

        it('keeps an unreadable match when Enter is pressed twice', async () => {
            const { user } = renderLiveMatch();
            screen.getByRole('button', { name: 'Abandonner la partie' }).focus();
            await user.keyboard('{Enter}');
            const dialog = await screen.findByRole('dialog');
            // antd focuses a button only once the dialog is open
            await waitFor(() => expect(within(dialog).getAllByRole('button')).toContain(document.activeElement));

            await user.keyboard('{Enter}');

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

    describe('when a press that changes the screen comes twice', () => {
        const buildGoals = (team: TeamSide, playerId: string, count: number): LiveMatchEvent[] =>
            Array.from({ length: count }, () => ({ type: 'GOAL', team, playerId, elapsedMs: 1_000 }));

        const scoreTenthGoal = async (authState?: AuthState) => {
            keptLiveMatchStore.start(
                buildLiveMatch({
                    startedAt: Date.now() - 60_000,
                    events: [...buildGoals('B', 'b1', 5), ...buildGoals('A', 'a1', 9)],
                })
            );
            const { user } = renderLiveMatch(authState);
            skipDoubleTapDelay();
            freezeClock();
            await user.click(getGoal('A1'));

            return user;
        };

        const expectUntouchedSummary = () => {
            expect(screen.getByText('Bilan de la partie')).toBeInTheDocument();
            expect(screen.getByText('10 - 5')).toBeInTheDocument();
            expect(keptLiveMatchStore.get()).toMatchObject({ match: { delivery: 'none' } });
        };

        beforeEach(() => {
            get.mockClear();
            post.mockReset().mockImplementation(answerPost);
            vi.mocked(login).mockClear();
        });

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('sends nothing when the tenth goal is pressed twice', async () => {
            const user = await scoreTenthGoal();

            await user.click(screen.getByText('Enregistrer'));

            expectUntouchedSummary();
            // Not even the search for a similar match
            expect(get).not.toHaveBeenCalled();
            expect(post).not.toHaveBeenCalled();
        });

        it('keeps the tenth goal when it is pressed twice', async () => {
            const user = await scoreTenthGoal();

            await user.click(screen.getByText('Annuler le dernier but'));

            expectUntouchedSummary();
        });

        it('stays on the page when the tenth goal is pressed twice signed out', async () => {
            const user = await scoreTenthGoal('anonymous');

            await user.click(screen.getByText('Se connecter'));

            expectUntouchedSummary();
            expect(login).not.toHaveBeenCalled();
        });

        it('sends the match once the summary has been there for a while', async () => {
            const user = await scoreTenthGoal();

            skipDoubleTapDelay();
            await user.click(screen.getByText('Enregistrer'));

            expect(await findBanner('Enregistré - A1 / A2 10-5 B1 / B2')).toBeInTheDocument();
            expect(post).toHaveBeenCalledOnce();
        });

        it('only undoes the tenth goal when the button is pressed twice', async () => {
            const user = await scoreTenthGoal();
            skipDoubleTapDelay();
            freezeClock();
            await user.click(screen.getByText('Annuler le dernier but'));

            await user.click(getGoal('A2'));

            expect(screen.getByText('9 - 5')).toBeInTheDocument();
        });

        it('counts a goal once the game has been there for a while', async () => {
            keptLiveMatchStore.start(buildLiveMatch({ startedAt: Date.now() - 60_000 }));
            const { user } = renderLiveMatch();
            freezeClock();
            await user.click(getGoal('A1'));
            expect(screen.getByText('0 - 0')).toBeInTheDocument();

            skipDoubleTapDelay();
            await user.click(getGoal('A1'));

            expect(screen.getByText('1 - 0')).toBeInTheDocument();
        });
    });

    describe('from the choice of players to the saved match', () => {
        // The first entry of a file builds the styles of antd, slow enough to weigh on the first match
        beforeAll(async () => {
            get.mockImplementation(answerGet);
            renderLiveMatch();
            await choosePlayers(getSlot('A', 'attaquant'), ['Léa M', 'Max D', 'Tom B', 'Ana R']);
            cleanup();
        }, WARM_UP_TIMEOUT);

        beforeEach(() => {
            vi.useFakeTimers({ toFake: ['Date'] });
            setSecond(0);
            vi.spyOn(crypto, 'randomUUID').mockReturnValue(MATCH_ID);
            post.mockReset().mockImplementation(answerPost);
        });

        afterEach(() => {
            vi.useRealTimers();
            vi.restoreAllMocks();
        });

        it('starts at 0 - 0 when the kick-off is pressed twice', async () => {
            const { user } = renderLiveMatch();
            await user.click(screen.getByText('1 contre 1'));
            await choosePlayers(getSlot('A', 'joueur 1'), ['Léa M', 'Tom B']);
            freezeClock();
            await user.click(getKickOff());
            await screen.findByText('0 - 0');

            await user.click(getGoal('Léa M'));
            await user.click(screen.getByLabelText('But sans buteur, équipe A'));

            expect(screen.getByText('0 - 0')).toBeInTheDocument();
        });

        it('plays and saves a whole 2 vs 2', async () => {
            const { user } = renderLiveMatch();
            await choosePlayers(getSlot('A', 'attaquant'), ['Léa M', 'Max D', 'Tom B', 'Ana R']);
            await user.click(getKickOff());
            expect(await screen.findByText('0 - 0')).toBeInTheDocument();
            skipDoubleTapDelay();

            setSecond(1);
            await user.click(getGoal('Léa M'));
            setSecond(2);
            await user.click(getGoal('Tom B'));
            expect(screen.getByText('1 - 1')).toBeInTheDocument();

            setSecond(3);
            await user.click(screen.getByLabelText('Échanger les postes, équipe A'));
            expect(screen.getByLabelText('But de Max D, équipe A, attaquant')).toBeInTheDocument();
            expect(screen.getByLabelText('But de Léa M, équipe A, défenseur')).toBeInTheDocument();
            expect(screen.getByText('1 - 1')).toBeInTheDocument();

            setSecond(4);
            await user.click(screen.getByLabelText('Contre son camp, équipe A'));
            await user.click(screen.getByLabelText('Contre son camp de Max D'));
            expect(screen.getByText('1 - 2')).toBeInTheDocument();

            setSecond(5);
            await user.click(screen.getByLabelText('But sans buteur, équipe B'));
            setSecond(6);
            await user.click(getGoal('Ana R'));
            expect(screen.getByText('1 - 4')).toBeInTheDocument();
            await user.click(screen.getByLabelText('Annuler : But de Ana R'));
            expect(screen.getByText('1 - 3')).toBeInTheDocument();

            for (let second = 7; second <= 15; second += 1) {
                setSecond(second);
                await user.click(getGoal('Max D'));
            }

            expect(screen.getByText('Bilan de la partie')).toHaveFocus();
            expect(screen.getByText('10 - 3')).toBeInTheDocument();
            expect(getSummaryLines('A')).toStrictEqual([
                ['Léa M', '1 but'],
                ['Max D', '9 buts'],
            ]);
            expect(getSummaryLines('B')).toStrictEqual([
                ['Tom B', '1 but'],
                ['Max D', '1 but contre son camp'],
                ['Sans buteur', '1 but'],
            ]);
            expect(post).not.toHaveBeenCalled();

            skipDoubleTapDelay();
            await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

            expect(await findBanner('Enregistré - Léa M / Max D 10-3 Tom B / Ana R')).toBeInTheDocument();
            expect(post).toHaveBeenCalledOnce();
            expect(post.mock.calls[0].slice(0, 2)).toStrictEqual([
                '/kicker/matches',
                {
                    player1AId: 'lea',
                    player2AId: 'max',
                    player1BId: 'tom',
                    player2BId: 'ana',
                    scoreA: 10,
                    scoreB: 3,
                    live: {
                        id: MATCH_ID,
                        startingAttackerAId: 'lea',
                        startingAttackerBId: 'tom',
                        events: [
                            { type: 'GOAL', team: 'A', playerId: 'lea', elapsedMs: 1_000 },
                            { type: 'GOAL', team: 'B', playerId: 'tom', elapsedMs: 2_000 },
                            { type: 'POSITION_SWAP', team: 'A', playerId: null, elapsedMs: 3_000 },
                            { type: 'OWN_GOAL', team: 'B', playerId: 'max', elapsedMs: 4_000 },
                            { type: 'GOAL', team: 'B', playerId: null, elapsedMs: 5_000 },
                            ...Array.from({ length: 9 }, (_, index) => ({
                                type: 'GOAL',
                                team: 'A',
                                playerId: 'max',
                                elapsedMs: 7_000 + index * 1_000,
                            })),
                        ],
                    },
                },
            ]);
            expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
            expect(getSlot('A', 'attaquant')).toBeInTheDocument();
        });

        it('plays and saves a whole 1 vs 1', async () => {
            const { user } = renderLiveMatch();
            await user.click(screen.getByText('1 contre 1'));
            await choosePlayers(getSlot('A', 'joueur 1'), ['Léa M', 'Tom B']);
            await user.click(getKickOff());
            await screen.findByText('0 - 0');
            expect(screen.queryByLabelText(/Échanger les postes/)).not.toBeInTheDocument();
            skipDoubleTapDelay();

            setSecond(1);
            await user.click(getGoal('Léa M'));
            setSecond(2);
            // The only player of the team is the culprit: nothing is asked
            await user.click(screen.getByLabelText('Contre son camp, équipe A'));
            expect(screen.getByText('1 - 1')).toBeInTheDocument();
            for (let second = 3; second <= 11; second += 1) {
                setSecond(second);
                await user.click(getGoal('Tom B'));
            }

            expect(screen.getByText('1 - 10')).toBeInTheDocument();
            skipDoubleTapDelay();
            await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

            expect(await findBanner('Enregistré - Léa M 1-10 Tom B')).toBeInTheDocument();
            expect(post).toHaveBeenCalledOnce();
            expect(post.mock.calls[0].slice(0, 2)).toStrictEqual([
                '/kicker/matches',
                {
                    player1AId: 'lea',
                    player1BId: 'tom',
                    scoreA: 1,
                    scoreB: 10,
                    live: {
                        id: MATCH_ID,
                        startingAttackerAId: null,
                        startingAttackerBId: null,
                        events: [
                            { type: 'GOAL', team: 'A', playerId: 'lea', elapsedMs: 1_000 },
                            { type: 'OWN_GOAL', team: 'B', playerId: 'lea', elapsedMs: 2_000 },
                            ...Array.from({ length: 9 }, (_, index) => ({
                                type: 'GOAL',
                                team: 'B',
                                playerId: 'tom',
                                elapsedMs: 3_000 + index * 1_000,
                            })),
                        ],
                    },
                },
            ]);
            expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
            expect(getSlot('A', 'joueur 1')).toBeInTheDocument();
        });

        it('plays and saves a match with the keyboard alone', async () => {
            const { user } = renderLiveMatch();
            await tabTo(user, () => getSlot('A', 'attaquant'));
            await user.keyboard('{Enter}');
            for (const player of ['Léa M', 'Max D', 'Tom B', 'Ana R']) {
                await screen.findByText(player);
                await tabTo(user, () => screen.getByRole('button', { name: player }));
                await user.keyboard('{Enter}');
            }
            await waitFor(() => expect(screen.getByRole('button', { name: "Coup d'envoi" })).toHaveFocus());
            await user.keyboard('{Enter}');
            expect(await screen.findByText('0 - 0')).toHaveFocus();
            skipDoubleTapDelay();

            await tabTo(user, () => screen.getByLabelText('Échanger les postes, équipe A'));
            await user.keyboard(' ');
            expect(screen.getByLabelText('Échanger les postes, équipe A')).toHaveFocus();

            await tabTo(user, () => screen.getByLabelText('Contre son camp, équipe B'));
            await user.keyboard('{Enter}');
            expect(screen.getByText('Qui a marqué contre son camp ?')).toHaveFocus();
            await tabTo(user, () => screen.getByLabelText('Contre son camp de Tom B'));
            await user.keyboard(' ');
            expect(screen.getByText('1 - 0')).toBeInTheDocument();
            expect(getGoal('Tom B')).toHaveFocus();

            await user.keyboard('{Enter}');
            expect(screen.getByText('1 - 1')).toBeInTheDocument();
            await tabTo(user, () => screen.getByLabelText('Annuler : But de Tom B'));
            await user.keyboard('{Enter}');
            expect(screen.getByText('1 - 0')).toBeInTheDocument();

            await tabTo(user, () => getGoal('Max D'));
            await user.keyboard('{Enter}'.repeat(5));
            await user.keyboard(' '.repeat(4));
            expect(await screen.findByText('Bilan de la partie')).toHaveFocus();

            await tabTo(user, () => screen.getByRole('button', { name: 'Enregistrer' }));
            skipDoubleTapDelay();
            await user.keyboard('{Enter}');

            expect(await findBanner('Enregistré - Léa M / Max D 10-0 Tom B / Ana R')).toBeInTheDocument();
            expect(post).toHaveBeenCalledOnce();
            expect(screen.getByRole('heading', { name: 'Nouveau match' })).toHaveFocus();
        });
    });
});
