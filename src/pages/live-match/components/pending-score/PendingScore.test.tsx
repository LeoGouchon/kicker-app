import { act, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../../../auth/types.ts';
import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../../../routes/constant.ts';
import { buildLiveMatch } from '../../../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../../../types/Match.type.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import { answerGet, renderWithAccount, SIGNED_IN_USER } from '../../LiveMatch.testHelpers.tsx';
import { LiveMatch } from '../../LiveMatch.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const OTHER_ACCOUNT_TEXT =
    'Partie commencée avec un autre compte. Le match est peut-être déjà enregistré au nom du premier compte.';
const TEXT = "Le score final a été envoyé sans réponse claire. Vérifiez l'historique avant de le renvoyer.";

const buildGoals = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }));

const CurrentPath = () => <output>{useLocation().pathname}</output>;

const open = (overrides: Partial<KeptLiveMatch> = {}, authState?: AuthState) => {
    keptLiveMatchStore.start(buildLiveMatch({ delivery: 'score-unknown', isScoreOnly: true, ...overrides }));

    return renderWithAccount(
        <>
            <LiveMatch />
            <CurrentPath />
        </>,
        authState
    );
};

const getActions = () =>
    [...screen.getAllByRole('link'), ...screen.getAllByRole('button')].map(({ textContent }) => textContent);

describe('PendingScore', () => {
    beforeEach(() => {
        get.mockImplementation(answerGet);
    });

    it.each<[string, number, AuthState]>([
        ['without a winner', 6, 'authenticated'],
        ['with a winner', 10, 'authenticated'],
        ['when signed out', 10, 'anonymous'],
    ])('offers neither a goal nor the live send %s', (_, goals, authState) => {
        open({ events: buildGoals(goals) }, authState);

        expect(screen.getByText(TEXT)).toHaveFocus();
        expect(getActions()).toStrictEqual(['Historique', "Finir l'enregistrement", 'Abandonner la partie']);
        expect(screen.getByRole('link', { name: 'Historique' })).toHaveAttribute('href', ROUTES.HISTORY);
    });

    it('takes the focus when another tab sends the score during the game', () => {
        open({ delivery: 'none', isScoreOnly: false });
        expect(screen.getByText('0 - 0')).toHaveFocus();

        act(
            () =>
                void keptLiveMatchStore.update(buildLiveMatch().id, (match) => ({
                    ...match,
                    delivery: 'score-unknown',
                    isScoreOnly: true,
                }))
        );

        expect(screen.getByText(TEXT)).toHaveFocus();
    });

    it.each<[string, AuthState, string, boolean]>([
        ['another account', 'authenticated', 'someone-else', true],
        ['the same account', 'authenticated', SIGNED_IN_USER.id, false],
        ['nobody', 'anonymous', 'someone-else', false],
    ])('warns only about another account: %s', (_, authState, starterId, isWarned) => {
        open({ starterId }, authState);

        expect(screen.queryAllByText(OTHER_ACCOUNT_TEXT)).toHaveLength(isWarned ? 1 : 0);
    });

    it('goes back to match entry to finish', async () => {
        const { user } = open();

        await user.click(screen.getByRole('button', { name: "Finir l'enregistrement" }));

        expect(screen.getByRole('status')).toHaveTextContent(ROUTES.NEW_MATCH);
        expect(keptLiveMatchStore.get()).toMatchObject({ match: { delivery: 'score-unknown', isScoreOnly: true } });
    });

    it('abandons the match once confirmed', async () => {
        const { user } = open();

        await user.click(screen.getByRole('button', { name: 'Abandonner la partie' }));
        expect(await screen.findByText(/Le match est peut-être déjà enregistré/)).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Abandonner' }));

        expect(keptLiveMatchStore.get().status).toBe('none');
        expect(await screen.findByText("Coup d'envoi")).toBeInTheDocument();
    });
});
