import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { Match } from '../../types/Match.type.ts';
import { SaveFeedback } from './SaveFeedback.tsx';
import type { SaveNotice } from './SaveFeedback.utils.tsx';

const buildPlayer = (id: string, firstname: string, lastname: string): Match['player1A'] => ({
    id,
    firstname,
    lastname,
    globalEloBeforeMatch: 1500,
    seasonalEloBeforeMatch: 1500,
});

const MATCH: Match = {
    id: 'match-1',
    scoreA: 10,
    scoreB: 7,
    createdAt: '2026-11-20T12:00:00Z',
    player1A: buildPlayer('lea', 'Léa', 'Martin'),
    player2A: buildPlayer('max', 'Max', 'Dupont'),
    player1B: buildPlayer('tom', 'Tom', 'Bernard'),
    player2B: buildPlayer('ana', 'Ana', 'Robin'),
    winChanceTeamA: 0.5,
    winChanceTeamB: 0.5,
    eloWinTeamA: 10,
    eloWinTeamB: 10,
};

const renderFeedback = (outcome: SaveNotice) => {
    const onClose = vi.fn();
    return { onClose, ...renderWithProviders(<SaveFeedback outcome={outcome} labels={new Map()} onClose={onClose} />) };
};

const queryHistoryLink = () => screen.queryByRole('link', { name: 'Historique' });

describe('SaveFeedback', () => {
    it('shows the saved match once to screen readers, with a link to the history', () => {
        renderFeedback({ type: 'success', match: MATCH });

        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(
            screen.getAllByText('Enregistré - Léa M / Max D 10-7 Tom B / Ana R', { ignore: '[aria-hidden="true"]' })
        ).toHaveLength(1);
        expect(queryHistoryLink()).toHaveAttribute('href', '/history');
    });

    it('links to the history when the server did not answer', () => {
        renderFeedback({ type: 'error', cause: 'no-response' });

        expect(screen.getByRole('alert')).toHaveTextContent(
            "Pas de réponse du serveur. Le match a peut-être été enregistré : vérifiez l'historique avant de réessayer."
        );
        expect(queryHistoryLink()).toHaveAttribute('href', '/history');
    });

    it('shows a neutral banner with the history link when the match was already saved', () => {
        renderFeedback({ type: 'info' });

        expect(screen.getByRole('alert')).toHaveTextContent('Ce match est déjà enregistré');
        expect(screen.getByRole('alert')).toHaveClass('ant-alert-info');
        expect(queryHistoryLink()).toHaveAttribute('href', '/history');
    });

    it('has no link for an unknown error', () => {
        renderFeedback({ type: 'error', cause: 'unknown' });

        expect(screen.getByRole('alert')).toHaveTextContent("Impossible d'enregistrer le match. Réessayez.");
        expect(queryHistoryLink()).not.toBeInTheDocument();
    });

    it('calls onClose from the close button', async () => {
        const { user, onClose } = renderFeedback({ type: 'success', match: MATCH });

        await user.click(screen.getByRole('button', { name: 'Fermer' }));

        expect(onClose).toHaveBeenCalledOnce();
    });
});
