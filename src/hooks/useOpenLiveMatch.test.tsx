import { screen, waitFor, within } from '@testing-library/react';
import { App, ConfigProvider } from 'antd';
import { useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { ROUTES } from '../routes/constant.ts';
import { buildLiveMatch } from '../test/buildLiveMatch.ts';
import { renderWithProviders } from '../test/renderWithProviders.tsx';
import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';
import { useOpenLiveMatch } from './useOpenLiveMatch.tsx';

const TITLE = 'Reprendre la partie en cours ?';
const MAYBE_SAVED_TEXT = "Le match est peut-être déjà enregistré : vérifiez l'historique.";

// Without a real browser, the closing animation of the dialog would never end
const NO_MOTION = { token: { motion: false } };

const Opener = () => {
    const openLiveMatch = useOpenLiveMatch();
    const { pathname } = useLocation();

    return (
        <>
            <button onClick={() => openLiveMatch()}>open</button>
            <output>{pathname}</output>
        </>
    );
};

const open = async (match?: KeptLiveMatch) => {
    if (match) keptLiveMatchStore.start(match);
    const { user } = renderWithProviders(
        <ConfigProvider theme={NO_MOTION}>
            <App>
                <Opener />
            </App>
        </ConfigProvider>,
        { route: ROUTES.HISTORY }
    );
    await user.click(screen.getByText('open'));

    return user;
};

const expectPath = (path: string) => expect(screen.getByRole('status')).toHaveTextContent(path);

describe('useOpenLiveMatch', () => {
    it('opens the page straight away without a kept match', async () => {
        await open();

        expectPath(ROUTES.LIVE_MATCH);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('leaves the choices to the page when the score alone got no response', async () => {
        await open(buildLiveMatch({ delivery: 'score-unknown', isScoreOnly: true }));

        expectPath(ROUTES.LIVE_MATCH);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('goes on with the match, even after choosing the score alone', async () => {
        const user = await open(
            buildLiveMatch({
                isScoreOnly: true,
                events: [{ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }],
            })
        );
        expect(await screen.findByRole('dialog', { name: TITLE })).toHaveTextContent('1 - 0');
        expect(within(screen.getByRole('group', { name: 'Équipe A' })).getByText('A2')).toBeInTheDocument();
        expect(within(screen.getByRole('group', { name: 'Équipe B' })).getByText('B1')).toBeInTheDocument();
        expect(screen.queryByText(MAYBE_SAVED_TEXT)).not.toBeInTheDocument();
        expectPath(ROUTES.HISTORY);

        await user.click(screen.getByRole('button', { name: 'Reprendre' }));

        expectPath(ROUTES.LIVE_MATCH);
        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match: { isScoreOnly: false } });
    });

    it('deletes the match and opens the choice of players', async () => {
        const user = await open(buildLiveMatch());

        await user.click(await screen.findByRole('button', { name: 'Supprimer' }));

        expectPath(ROUTES.LIVE_MATCH);
        expect(keptLiveMatchStore.get().status).toBe('none');
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('changes nothing when the dialog is closed without a choice', async () => {
        const user = await open(buildLiveMatch());
        await screen.findByRole('dialog', { name: TITLE });

        await user.keyboard('{Escape}');

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expectPath(ROUTES.HISTORY);
        expect(keptLiveMatchStore.get().status).toBe('kept');
    });

    it('warns that the match may be saved after an unclear answer', async () => {
        await open(buildLiveMatch({ delivery: 'live-unknown' }));

        expect(await screen.findByText(MAYBE_SAVED_TEXT)).toBeInTheDocument();
    });
});
