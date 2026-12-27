import { act, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { login } from '../../../../auth/client.ts';
import type { AuthState } from '../../../../auth/types.ts';
import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../../../routes/constant.ts';
import { buildLiveMatch } from '../../../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../../../types/Match.type.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from '../../../../utils/live-match/liveMatch.type.ts';
import { answerGet, renderLiveMatch, renderWithAccount, skipDoubleTapDelay } from '../../LiveMatch.testHelpers.tsx';
import { MatchSummary } from './MatchSummary.tsx';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('../../../../utils/api.ts', () => ({ api: { get, post } }));
vi.mock('../../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const MINUTE_MS = 60_000;
const KICK_OFF = Date.parse('2026-12-23T12:00:00Z');

const UNKNOWN_TEXT = 'Pas de réponse claire du serveur. La partie est gardée sur cet appareil.';
const REFUSED_TEXT = 'Le détail de la partie est refusé.';
const REFUSED_AFTER_UNKNOWN_TEXT =
    "Le détail de la partie est refusé. Un envoi précédent est peut-être enregistré : vérifiez l'historique, puis abandonnez la partie.";
const SESSION_TEXT = 'Reconnectez-vous, puis enregistrez le match.';
const TIME_TEXT = 'Les 2 heures sont passées : si vous annulez le dernier but, vous ne pourrez plus en noter.';
const OTHER_ACCOUNT_TEXT = 'Partie commencée avec un autre compte. Le match sera enregistré au nom du compte connecté.';
const OTHER_ACCOUNT_MAYBE_SAVED_TEXT =
    'Partie commencée avec un autre compte. Le match est peut-être déjà enregistré au nom du premier compte.';
const UNREACHABLE_TEXT = 'Serveur injoignable, nouvel essai en cours';
const VOLATILE_TEXT = 'La partie ne peut pas être gardée sur cet appareil : ne rechargez pas la page.';

const goal = (team: 'A' | 'B', playerId: string | null, elapsedMs: number): LiveMatchEvent => ({
    type: 'GOAL',
    team,
    playerId,
    elapsedMs,
});

const CONTRACT_EVENTS: LiveMatchEvent[] = [
    goal('A', 'a1', 1000),
    { type: 'POSITION_SWAP', team: 'A', playerId: null, elapsedMs: 2000 },
    goal('A', 'a1', 3000),
    goal('A', 'a2', 4000),
    { type: 'OWN_GOAL', team: 'B', playerId: 'a1', elapsedMs: 5000 },
    goal('B', null, 6000),
    { type: 'POSITION_SWAP', team: 'B', playerId: null, elapsedMs: 7000 },
    goal('B', 'b1', 8000),
    goal('B', 'b2', 9000),
    ...Array.from({ length: 7 }, (_, index) => goal('A', 'a2', 10_000 + index)),
];

const buildWonMatch = (overrides: Partial<KeptLiveMatch> = {}) =>
    buildLiveMatch({ events: CONTRACT_EVENTS, ...overrides });

const finish = (overrides?: Partial<KeptLiveMatch>, authState?: AuthState) => {
    keptLiveMatchStore.start(buildWonMatch(overrides));
    const page = renderLiveMatch(authState);
    skipDoubleTapDelay();

    return page;
};

type SummaryState = {
    delivery?: LiveMatchDelivery;
    isSending?: boolean;
    isSessionRefused?: boolean;
    onSend?: () => void;
};

const buildSummary = ({ delivery = 'none', isSending = false, isSessionRefused = false, onSend }: SummaryState) => (
    <MatchSummary
        match={buildWonMatch({ delivery })}
        isSending={isSending}
        isSessionRefused={isSessionRefused}
        onSend={onSend ?? (() => undefined)}
    />
);

const renderSummary = (state: SummaryState = {}, authState?: AuthState) => {
    const page = renderWithAccount(buildSummary(state), authState);
    skipDoubleTapDelay();

    return page;
};

const renderChangingSummary = () => {
    let setState: (state: SummaryState) => void;
    const ChangingSummary = () => {
        const [state, setSummaryState] = useState<SummaryState>({});
        setState = setSummaryState;

        return buildSummary(state);
    };
    renderWithAccount(<ChangingSummary />);

    return (state: SummaryState) => act(() => setState(state));
};

const getButton = (name: string | RegExp) => screen.getByRole('button', { name });

const getLines = (team: 'A' | 'B') =>
    within(screen.getByRole('list', { name: `Équipe ${team}` }))
        .getAllByRole('listitem')
        .map((line) => [line.textContent, within(line).getByRole('img', { name: /but/ }).getAttribute('aria-label')]);

const getActions = () =>
    [...screen.getAllByRole('button'), ...screen.queryAllByRole('link')]
        .map((action) => action.textContent)
        .filter((text) => text && text !== 'Quitter');

describe('MatchSummary', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(KICK_OFF + 10 * MINUTE_MS);
        vi.mocked(login).mockClear();
        post.mockClear();
        get.mockImplementation(answerGet);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('lists the scorers of the example of the contract', () => {
        finish();

        expect(screen.getByText('10 - 4')).toBeInTheDocument();
        expect(getLines('A')).toStrictEqual([
            ['A12× ', '2 buts'],
            ['A28× ', '8 buts'],
        ]);
        expect(getLines('B')).toStrictEqual([
            ['A1(csc) 1× ', '1 but contre son camp'],
            ['B11× ', '1 but'],
            ['B21× ', '1 but'],
            ['Sans buteur1× ', '1 but'],
        ]);
    });

    it('shows no goal for a team at 0', () => {
        finish({ events: Array.from({ length: 10 }, () => goal('A', 'a1', 1000)) });

        expect(screen.getByText('10 - 0')).toBeInTheDocument();
        expect(getLines('A')).toStrictEqual([['A110× ', '10 buts']]);
        expect(screen.getByText('Aucun but')).toBeInTheDocument();
        expect(screen.queryByRole('list', { name: 'Équipe B' })).not.toBeInTheDocument();
    });

    it('focuses the title, not the save button', async () => {
        const { user } = finish({ events: CONTRACT_EVENTS.slice(0, -1) });

        await user.click(getButton(/^But de A2/));

        expect(screen.getByRole('heading', { name: 'Bilan de la partie' })).toHaveFocus();
    });

    it('sends nothing by itself', async () => {
        const onSend = vi.fn();
        const { user } = renderSummary({ onSend });
        expect(onSend).not.toHaveBeenCalled();
        expect(post).not.toHaveBeenCalled();

        await user.click(getButton('Enregistrer'));

        expect(onSend).toHaveBeenCalledOnce();
    });

    it('goes back to the game when the last goal is undone', async () => {
        const { user } = finish();

        await user.click(getButton('Annuler le dernier but'));

        expect(screen.getByText('9 - 4')).toHaveFocus();
        expect(getButton(/^But de A2/)).toBeEnabled();
    });

    it.each<[LiveMatchDelivery, string | undefined, string[]]>([
        ['none', undefined, ['Enregistrer', 'Annuler le dernier but']],
        ['live-unknown', UNKNOWN_TEXT, ['Renvoyer', 'Abandonner la partie']],
        [
            'live-refused',
            REFUSED_TEXT,
            ['Enregistrer uniquement le score final', 'Annuler le dernier but', 'Abandonner la partie'],
        ],
        ['live-refused-after-unknown', REFUSED_AFTER_UNKNOWN_TEXT, ['Abandonner la partie', 'Historique']],
    ])('offers the actions of a match whose delivery is %s', (delivery, text, actions) => {
        finish({ delivery });

        expect(screen.queryAllByRole('alert').map((alert) => alert.textContent)).toStrictEqual(text ? [text] : []);
        expect(getActions()).toStrictEqual(actions);
    });

    it('links to the history after a refusal that follows no response', () => {
        finish({ delivery: 'live-refused-after-unknown' });

        expect(screen.getByRole('link', { name: 'Historique' })).toHaveAttribute('href', ROUTES.HISTORY);
    });

    it('undoes the last goal after a refusal', async () => {
        const { user } = finish({ delivery: 'live-refused' });

        await user.click(getButton('Annuler le dernier but'));

        expect(screen.getByText('9 - 4')).toBeInTheDocument();
        expect(keptLiveMatchStore.get()).toMatchObject({ match: { delivery: 'none' } });
    });

    it('abandons the match only once confirmed', async () => {
        const { user } = finish({ delivery: 'live-unknown' });

        await user.click(getButton('Abandonner la partie'));
        expect(await screen.findByText(/Le match est peut-être déjà enregistré :/)).toBeInTheDocument();
        expect(keptLiveMatchStore.get().status).toBe('kept');
        await user.click(getButton('Abandonner'));

        expect(await screen.findByText("Coup d'envoi")).toBeInTheDocument();
        expect(keptLiveMatchStore.get().status).toBe('none');
    });

    describe('while sending', () => {
        it('only lets the user quit', async () => {
            const onSend = vi.fn();
            const { user } = renderSummary({ isSending: true, onSend });

            expect(getButton('Quitter')).toBeEnabled();
            expect(getButton('Autres actions')).toBeDisabled();
            expect(getButton('Annuler le dernier but')).toBeDisabled();
            await user.click(getButton(/Enregistrer/));
            expect(onSend).not.toHaveBeenCalled();
        });

        it('disables the abandon of a match sent again', () => {
            renderSummary({ delivery: 'live-unknown', isSending: true });

            expect(getButton('Abandonner la partie')).toBeDisabled();
        });

        it('does not show the lock of the match as an answer', () => {
            const setSummary = renderChangingSummary();

            setSummary({ delivery: 'live-unknown', isSending: true });
            expect(screen.queryByText(UNKNOWN_TEXT)).not.toBeInTheDocument();
            expect(getButton(/Enregistrer/)).toBeInTheDocument();

            setSummary({ delivery: 'live-unknown' });
            expect(screen.getByText(UNKNOWN_TEXT)).toBeInTheDocument();
            expect(getButton(/Renvoyer/)).toBeInTheDocument();
        });

        it('moves the focus to the title when the answer removes the pressed button', () => {
            const setSummary = renderChangingSummary();
            act(() => getButton('Enregistrer').focus());

            setSummary({ delivery: 'live-unknown', isSending: true });
            expect(getButton(/Enregistrer/)).toHaveFocus();

            setSummary({ delivery: 'live-refused' });
            expect(screen.getByRole('heading', { name: 'Bilan de la partie' })).toHaveFocus();
        });
    });

    describe('sign-in', () => {
        it.each<LiveMatchDelivery>(['none', 'live-unknown'])(
            'asks an anonymous visitor to sign in when the delivery is %s',
            async (delivery) => {
                const { user } = finish({ delivery }, 'anonymous');
                expect(screen.queryByRole('button', { name: /Enregistrer|Renvoyer/ })).not.toBeInTheDocument();

                await user.click(getButton('Se connecter'));

                expect(login).toHaveBeenCalledOnce();
            }
        );

        it('asks to sign in again once the session is refused', async () => {
            const onSend = vi.fn();
            const { user } = renderSummary({ isSessionRefused: true, onSend });
            expect(screen.getByText(SESSION_TEXT)).toBeInTheDocument();

            await user.click(getButton('Se connecter'));

            expect(login).toHaveBeenCalledOnce();
            expect(onSend).not.toHaveBeenCalled();
        });

        it('waits while the session loads', async () => {
            const onSend = vi.fn();
            const { user } = renderSummary({ onSend }, 'initializing');

            await user.click(getButton(/Enregistrer/));

            expect(onSend).not.toHaveBeenCalled();
            expect(login).not.toHaveBeenCalled();
        });

        it('says that the server is unreachable when the session takes too long', () => {
            vi.useFakeTimers();
            renderSummary({}, 'initializing');

            act(() => vi.advanceTimersByTime(4_999));
            expect(screen.queryByText(UNREACHABLE_TEXT)).not.toBeInTheDocument();

            act(() => vi.advanceTimersByTime(1));
            expect(screen.getByText(UNREACHABLE_TEXT)).toBeInTheDocument();
        });

        it.each<[string, SummaryState]>([
            ['nothing can be sent', { delivery: 'live-refused' }],
            ['the user is asked to sign in again', { isSessionRefused: true }],
        ])('does not mention the server when %s', (_, state) => {
            vi.useFakeTimers();
            renderSummary(state, 'initializing');

            act(() => vi.advanceTimersByTime(5_000));

            expect(screen.queryByText(UNREACHABLE_TEXT)).not.toBeInTheDocument();
        });
    });

    it.each<[LiveMatchDelivery, string]>([
        ['none', OTHER_ACCOUNT_TEXT],
        ['live-refused', OTHER_ACCOUNT_TEXT],
        ['live-unknown', OTHER_ACCOUNT_MAYBE_SAVED_TEXT],
        ['live-refused-after-unknown', OTHER_ACCOUNT_MAYBE_SAVED_TEXT],
    ])('warns about another account when the delivery is %s', (delivery, text) => {
        finish({ delivery, starterId: 'user-2' });

        expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('does not warn about the same account', () => {
        finish();

        expect(screen.queryByText(/autre compte/)).not.toBeInTheDocument();
    });

    it('warns when the storage refuses', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('Storage full');
        });
        finish();

        expect(screen.getByText(VOLATILE_TEXT)).toBeInTheDocument();
    });

    it.each<[LiveMatchDelivery, number, boolean]>([
        ['none', 119, false],
        ['none', 121, true],
        ['live-refused', 121, true],
        ['live-unknown', 121, false],
    ])('warns past 2 hours only if the goal can be undone: %s at %i min', (delivery, minute, isWarned) => {
        vi.setSystemTime(KICK_OFF + minute * MINUTE_MS);
        finish({ delivery });

        expect(screen.queryAllByText(TIME_TEXT)).toHaveLength(isWarned ? 1 : 0);
    });
});
