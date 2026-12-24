import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { Form } from 'antd';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import type { TeamSide } from '../../../../utils/matchEntry.ts';
import { TeamCard } from './TeamCard.tsx';

const renderTeamCards = () =>
    renderWithProviders(
        <Form name="newMatch">
            <TeamCard team="A" teamSize={2} labels={new Map()} onOpenSlot={vi.fn()} />
            <TeamCard team="B" teamSize={2} labels={new Map()} onOpenSlot={vi.fn()} />
            <button type="submit">Enregistrer</button>
        </Form>
    );

// By label rather than by role: much faster in jsdom, and these tests look the rows up many times
const getScoreRow = (team: TeamSide) => screen.getByLabelText(`Score de l'équipe ${team}`);

const chooseScore = (user: UserEvent, team: TeamSide, score: number) =>
    user.click(within(getScoreRow(team)).getByLabelText(String(score)));

const expectScoreError = (team: TeamSide, error: string) =>
    waitFor(() => {
        expect(getScoreRow(team)).toBeInvalid();
        expect(getScoreRow(team)).toHaveAccessibleDescription(error);
    });

const expectNoScoreError = (team: TeamSide) => waitFor(() => expect(getScoreRow(team)).toBeValid());

const CHOICE_ORDERS: [string, TeamSide, TeamSide][] = [
    ['A then B', 'A', 'B'],
    ['B then A', 'B', 'A'],
];

describe('TeamCard score rules', () => {
    it('keeps the score of each team in the card of the team', () => {
        renderTeamCards();

        (['A', 'B'] as const).forEach((team) => {
            const card = screen.getByRole('group', { name: `Équipe ${team}` });
            expect(within(card).getByRole('radiogroup', { name: `Score de l'équipe ${team}` })).toBeInTheDocument();
        });
    });

    it.each(CHOICE_ORDERS)('asks both rows for a 10 until one has it, chosen %s', async (_, first, second) => {
        const { user } = renderTeamCards();

        await chooseScore(user, first, 7);
        await chooseScore(user, second, 0);
        await expectScoreError(first, 'Un des deux scores doit être égal à 10');
        await expectScoreError(second, 'Un des deux scores doit être égal à 10');

        await chooseScore(user, first, 10);
        await expectNoScoreError(first);
        await expectNoScoreError(second);
    });

    it.each(CHOICE_ORDERS)('refuses two 10s on both rows until one changes, chosen %s', async (_, first, second) => {
        const { user } = renderTeamCards();

        await chooseScore(user, first, 10);
        await chooseScore(user, second, 10);
        await expectScoreError(first, 'Une seule équipe peut avoir 10');
        await expectScoreError(second, 'Une seule équipe peut avoir 10');

        await chooseScore(user, second, 9);
        await expectNoScoreError(first);
        await expectNoScoreError(second);
    });

    it('asks only for the missing score on submit, then checks the pair once it is chosen', async () => {
        const { user } = renderTeamCards();

        await chooseScore(user, 'A', 0);
        await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
        await expectScoreError('B', 'Veuillez choisir un score');
        await expectNoScoreError('A');

        await chooseScore(user, 'B', 0);
        await expectScoreError('A', 'Un des deux scores doit être égal à 10');
        await expectScoreError('B', 'Un des deux scores doit être égal à 10');
    });
});
