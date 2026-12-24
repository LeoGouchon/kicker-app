import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { buildLiveMatch } from '../test/buildLiveMatch.ts';
import { renderWithProviders } from '../test/renderWithProviders.tsx';
import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';
import { useAbandonLiveMatch } from './useAbandonLiveMatch.tsx';

const MAYBE_SAVED_TEXT = "Le match est peut-être déjà enregistré : vérifiez l'historique.";

type AbandonButtonProps = { match: KeptLiveMatch; onAbandoned?: () => void };

const AbandonButton = ({ match, onAbandoned }: AbandonButtonProps) => {
    const abandon = useAbandonLiveMatch();

    return <button onClick={() => abandon(match, onAbandoned)}>open</button>;
};

const openDialog = async (match: KeptLiveMatch, onAbandoned?: () => void) => {
    const { user } = renderWithProviders(<AbandonButton match={match} onAbandoned={onAbandoned} />);
    await user.click(screen.getByText('open'));
    await screen.findByText('Le score et les buts seront perdus.');

    return user;
};

describe('useAbandonLiveMatch', () => {
    it('erases the match once confirmed', async () => {
        const match = buildLiveMatch();
        const onAbandoned = vi.fn();
        keptLiveMatchStore.start(match);
        const user = await openDialog(match, onAbandoned);
        expect(keptLiveMatchStore.get().status).toBe('kept');

        await user.click(screen.getByRole('button', { name: 'Abandonner' }));

        expect(keptLiveMatchStore.get().status).toBe('none');
        expect(onAbandoned).toHaveBeenCalledOnce();
    });

    it('keeps the match when the user goes on', async () => {
        const match = buildLiveMatch();
        const onAbandoned = vi.fn();
        keptLiveMatchStore.start(match);
        const user = await openDialog(match, onAbandoned);

        await user.click(screen.getByRole('button', { name: 'Continuer la partie' }));

        expect(keptLiveMatchStore.get().status).toBe('kept');
        expect(onAbandoned).not.toHaveBeenCalled();
    });

    it('leaves alone a match started meanwhile', async () => {
        keptLiveMatchStore.start(buildLiveMatch({ id: 'newer' }));
        const user = await openDialog(buildLiveMatch());

        await user.click(screen.getByRole('button', { name: 'Abandonner' }));

        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match: { id: 'newer' } });
    });

    it.each(['live-unknown', 'live-refused-after-unknown', 'score-unknown'] as const)(
        'warns that the match may be saved after %s',
        async (delivery) => {
            await openDialog(buildLiveMatch({ delivery }));

            expect(screen.getByText(MAYBE_SAVED_TEXT)).toBeInTheDocument();
        }
    );

    it.each(['none', 'live-refused'] as const)('does not warn after %s', async (delivery) => {
        await openDialog(buildLiveMatch({ delivery }));

        expect(screen.queryByText(MAYBE_SAVED_TEXT)).not.toBeInTheDocument();
    });
});
