import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { buildLiveMatch } from '../../../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../../../types/Match.type.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import { answerGet, renderLiveMatch, skipDoubleTapDelay } from '../../LiveMatch.testHelpers.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const MINUTE_MS = 60_000;
const KICK_OFF = Date.parse('2026-12-23T12:00:00Z');

const QUESTION = 'Qui a marqué contre son camp ?';
const NEAR_ACTIONS_TEXT = 'Bientôt 50 actions : au-delà, la partie ne peut plus être notée.';
const NEAR_TIME_TEXT = 'Bientôt 2 heures : au-delà, la partie ne peut plus être notée.';
const MAX_ACTIONS_TEXT = "50 actions notées, c'est le maximum.";
const MAX_TIME_TEXT = "2 heures de jeu, c'est le maximum.";
const VOLATILE_TEXT = 'La partie ne peut pas être gardée sur cet appareil : ne rechargez pas la page.';
const OTHER_ACCOUNT_TEXT = 'Partie commencée avec un autre compte. Le match sera enregistré au nom du compte connecté.';

const PLAYERS: KeptLiveMatch['players'] = {
    playerA1: { id: 'lea', label: 'Léa M' },
    playerA2: { id: 'max', label: 'Max D' },
    playerB1: { id: 'tom', label: 'Tom B' },
    playerB2: { id: 'ana', label: 'Ana R' },
};

const SINGLE_PLAYERS: KeptLiveMatch['players'] = { playerA1: PLAYERS.playerA1, playerB1: PLAYERS.playerB1 };

const buildSwaps = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'POSITION_SWAP', team: 'B', playerId: null, elapsedMs: 1_000 }));

const play = (
    overrides: Partial<KeptLiveMatch> = {},
    authState?: Parameters<typeof renderLiveMatch>[0]
): ReturnType<typeof renderLiveMatch> => {
    keptLiveMatchStore.start(buildLiveMatch({ players: PLAYERS, ...overrides }));
    const page = renderLiveMatch(authState);
    skipDoubleTapDelay();

    return page;
};

const setMinute = (minute: number) => vi.setSystemTime(KICK_OFF + minute * MINUTE_MS);

const getButton = (name: string) => screen.getByRole('button', { name });
const querySwap = (team: 'A' | 'B') => screen.queryByRole('button', { name: `Échanger les postes, équipe ${team}` });
const getUndo = () => screen.getByRole('button', { name: /^Annuler/ });

const getKeptEvents = () => {
    const kept = keptLiveMatchStore.get();

    return kept.status === 'kept' ? kept.match.events : undefined;
};

describe('PlayScreen', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        setMinute(10);
        get.mockImplementation(answerGet);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('starts at 0 - 0 with nothing to undo, the focus on the score', () => {
        play();

        expect(screen.getByText('0 - 0')).toHaveFocus();
        expect(screen.getByText('0 - 0').closest('[aria-live="polite"]')).toBeInTheDocument();
        expect(screen.getByText('Aucune action')).toBeInTheDocument();
        expect(getUndo()).toBeDisabled();
    });

    it('counts two quick taps as two goals', () => {
        play();
        const zone = getButton('But de Léa M, équipe A, attaquant');

        fireEvent.click(zone);
        fireEvent.click(zone);

        expect(screen.getByText('2 - 0')).toBeInTheDocument();
        expect(getKeptEvents()).toHaveLength(2);
    });

    it('records a goal without scorer', async () => {
        const { user } = play();

        await user.click(getButton('But sans buteur, équipe B'));

        expect(screen.getByText('0 - 1')).toBeInTheDocument();
        expect(screen.getByText('But sans buteur, équipe B (10’)')).toBeInTheDocument();
    });

    it('undoes the last action, down to the kick-off', async () => {
        const { user } = play();
        await user.click(getButton('But de Léa M, équipe A, attaquant'));
        expect(screen.getByText('But de Léa M (10’)')).toBeInTheDocument();

        await user.click(getButton('Annuler : But de Léa M'));

        expect(screen.getByText('0 - 0')).toHaveFocus();
        expect(getUndo()).toBeDisabled();
    });

    it('records an own goal for the other team', async () => {
        const { user } = play();

        await user.click(getButton('Contre son camp, équipe B'));

        expect(screen.getByText(QUESTION)).toHaveFocus();
        const enabledTeamButtons = screen
            .getAllByRole('group')
            .flatMap((group) => within(group).getAllByRole('button'))
            .filter((button) => !button.hasAttribute('disabled'))
            .map((button) => button.getAttribute('aria-label'));
        expect(enabledTeamButtons).toStrictEqual(['Contre son camp de Tom B', 'Contre son camp de Ana R']);
        expect(querySwap('A')).not.toBeInTheDocument();
        expect(querySwap('B')).not.toBeInTheDocument();

        await user.click(getButton('Contre son camp de Tom B'));

        expect(screen.getByText('1 - 0')).toBeInTheDocument();
        expect(screen.getByText('But contre son camp de Tom B (10’)')).toBeInTheDocument();
        expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
        expect(querySwap('B')).toBeInTheDocument();
    });

    it('gives up an own goal without undoing the last action', async () => {
        const { user } = play();
        await user.click(getButton('But de Léa M, équipe A, attaquant'));
        await user.click(getButton('Contre son camp, équipe A'));

        await user.click(getButton('Annuler'));

        expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
        expect(screen.getByText('1 - 0')).toBeInTheDocument();
        expect(getKeptEvents()).toHaveLength(1);
    });

    it('swaps the two zones', async () => {
        const { user } = play();

        await user.click(getButton('Échanger les postes, équipe A'));

        expect(getButton('But de Max D, équipe A, attaquant')).toBeInTheDocument();
        expect(getButton('But de Léa M, équipe A, défenseur')).toBeInTheDocument();
        expect(getButton('But de Tom B, équipe B, attaquant')).toBeInTheDocument();
        expect(screen.getByText('0 - 0')).toBeInTheDocument();
        expect(getKeptEvents()).toMatchObject([{ type: 'POSITION_SWAP', team: 'A' }]);
    });

    it('leaves nothing over the zones after a swap by touch', () => {
        play();
        const swapButton = getButton('Échanger les postes, équipe A');

        fireEvent.touchStart(swapButton);
        fireEvent.click(swapButton);

        expect(getButton('But de Max D, équipe A, attaquant')).toBeInTheDocument();
        expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('never nests a button in another', () => {
        play();

        screen.getAllByRole('button').forEach((button) => {
            expect(within(button).queryByRole('button')).not.toBeInTheDocument();
        });
    });

    it('shows neither position nor swap in 1 vs 1', async () => {
        const { user } = play({ teamSize: 1, players: SINGLE_PLAYERS });

        expect(getButton('But de Léa M, équipe A')).toBeInTheDocument();
        expect(screen.queryByText(/attaquant|défenseur/i)).not.toBeInTheDocument();
        expect(querySwap('A')).not.toBeInTheDocument();

        await user.click(getButton('Contre son camp, équipe A'));

        expect(screen.queryByText(QUESTION)).not.toBeInTheDocument();
        expect(screen.getByText('0 - 1')).toBeInTheDocument();
    });

    it('restores the match after a remount', async () => {
        const { user, unmount } = play();
        await user.click(getButton('Échanger les postes, équipe A'));
        await user.click(getButton('But de Max D, équipe A, attaquant'));
        unmount();

        // The device clock went back meanwhile
        setMinute(5);
        const { user: nextUser } = renderLiveMatch();
        skipDoubleTapDelay();

        expect(screen.getByText('1 - 0')).toBeInTheDocument();
        expect(screen.getByText('But de Max D (10’)')).toBeInTheDocument();
        await nextUser.click(getButton('But de Léa M, équipe A, défenseur'));
        setMinute(12);
        await nextUser.click(getButton('But de Tom B, équipe B, attaquant'));

        expect(getKeptEvents()?.map(({ elapsedMs }) => elapsedMs / MINUTE_MS)).toStrictEqual([10, 10, 10, 12]);
    });

    it('stays usable when signed out', async () => {
        const { user } = play({}, 'anonymous');

        await user.click(getButton('But de Ana R, équipe B, défenseur'));

        expect(screen.getByText('0 - 1')).toBeInTheDocument();
        expect(screen.queryByText(OTHER_ACCOUNT_TEXT)).not.toBeInTheDocument();
    });

    it('warns about another account, never about the same one', () => {
        const { unmount } = play();
        expect(screen.queryByText(OTHER_ACCOUNT_TEXT)).not.toBeInTheDocument();
        unmount();
        keptLiveMatchStore.clear();

        play({ starterId: 'user-2' });

        expect(screen.getByText(OTHER_ACCOUNT_TEXT)).toBeInTheDocument();
    });

    it('warns when the storage refuses', async () => {
        const { user } = play();
        expect(screen.queryByText(VOLATILE_TEXT)).not.toBeInTheDocument();
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('full', 'QuotaExceededError');
        });

        await user.click(getButton('But de Léa M, équipe A, attaquant'));

        expect(screen.getByText(VOLATILE_TEXT)).toBeInTheDocument();
        expect(screen.getByText('1 - 0')).toBeInTheDocument();
    });

    it('warns at 40 actions, blocks at 50, and undoing unblocks', async () => {
        const { user } = play({ events: buildSwaps(39) });
        expect(screen.queryByText(NEAR_ACTIONS_TEXT)).not.toBeInTheDocument();

        await user.click(getButton('But de Léa M, équipe A, attaquant'));
        expect(screen.getByText(NEAR_ACTIONS_TEXT)).toBeInTheDocument();

        for (let count = 41; count <= 50; count++) fireEvent.click(getButton('Échanger les postes, équipe A'));

        expect(screen.getByText(MAX_ACTIONS_TEXT)).toBeInTheDocument();
        expect(screen.queryByText(NEAR_ACTIONS_TEXT)).not.toBeInTheDocument();
        expect(screen.getByText('1 - 0')).toHaveFocus();
        expect(getButton('But de Léa M, équipe A, attaquant')).toBeDisabled();
        expect(getButton('But sans buteur, équipe B')).toBeDisabled();
        expect(getButton('Contre son camp, équipe B')).toBeDisabled();
        expect(querySwap('A')).not.toBeInTheDocument();

        await user.click(getUndo());

        expect(screen.queryByText(MAX_ACTIONS_TEXT)).not.toBeInTheDocument();
        expect(getButton('But de Léa M, équipe A, défenseur')).toBeEnabled();
        expect(querySwap('A')).toBeInTheDocument();
    });

    it('warns at 1 h 50, blocks past 2 hours, and undoing does not unblock', async () => {
        const { user } = play();
        await user.click(getButton('But de Léa M, équipe A, attaquant'));
        const comeBackAt = (minute: number) => {
            setMinute(minute);
            act(() => document.dispatchEvent(new Event('visibilitychange')));
        };

        comeBackAt(110);
        expect(screen.getByText(NEAR_TIME_TEXT)).toBeInTheDocument();
        expect(getButton('But de Léa M, équipe A, attaquant')).toBeEnabled();

        comeBackAt(121);
        expect(screen.getByText(MAX_TIME_TEXT)).toBeInTheDocument();
        expect(getButton('But de Léa M, équipe A, attaquant')).toBeDisabled();
        expect(querySwap('A')).not.toBeInTheDocument();

        await user.click(getUndo());

        expect(screen.getByText('0 - 0')).toBeInTheDocument();
        expect(screen.getByText(MAX_TIME_TEXT)).toBeInTheDocument();
        expect(getButton('But de Léa M, équipe A, attaquant')).toBeDisabled();
    });

    it.each(['Continuer la partie', 'Abandonner'])('abandons the match only once confirmed: %s', async (choice) => {
        const { user } = play();

        // From the keyboard: the Enter press of the menu must not also answer the dialog
        await user.click(getButton('Autres actions'));
        const item = await screen.findByRole('menuitem', { name: 'Abandonner la partie' });
        // fireEvent returns false when the default action, a click on the newly focused button, is prevented
        expect(fireEvent.keyDown(item, { key: 'Enter', keyCode: 13, which: 13 })).toBe(false);
        const answer = await screen.findByRole('button', { name: choice });
        expect(keptLiveMatchStore.get().status).toBe('kept');

        await user.click(answer);

        if (choice === 'Continuer la partie') {
            expect(screen.getByText('0 - 0')).toBeInTheDocument();
            expect(keptLiveMatchStore.get().status).toBe('kept');
            return;
        }

        expect(await screen.findByText("Coup d'envoi")).toBeInTheDocument();
        expect(keptLiveMatchStore.get().status).toBe('none');
    });

    describe('screen kept on', () => {
        const release = vi.fn(async () => undefined);
        const request = vi.fn(async () => ({ released: false, release }));

        beforeEach(() => {
            release.mockClear();
            request.mockClear();
            Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
        });

        afterEach(() => {
            Reflect.deleteProperty(navigator, 'wakeLock');
        });

        it('stops at 2 hours without any action', async () => {
            vi.useFakeTimers();
            vi.setSystemTime(KICK_OFF);
            play();
            await act(async () => undefined);
            expect(request).toHaveBeenCalledOnce();

            await act(async () => vi.advanceTimersByTime(120 * MINUTE_MS));
            expect(release).not.toHaveBeenCalled();
            await act(async () => vi.advanceTimersByTime(1));

            expect(release).toHaveBeenCalledOnce();
            expect(screen.getByText(MAX_TIME_TEXT)).toBeInTheDocument();
        });

        it('stops at the tenth goal', async () => {
            const { user } = play({
                events: Array.from({ length: 9 }, () => ({
                    type: 'GOAL',
                    team: 'A',
                    playerId: 'lea',
                    elapsedMs: 1_000,
                })),
            });
            await act(async () => undefined);

            await user.click(getButton('But de Léa M, équipe A, attaquant'));

            expect(release).toHaveBeenCalledOnce();
            expect(screen.queryByRole('button', { name: /^But de/ })).not.toBeInTheDocument();
        });
    });
});
