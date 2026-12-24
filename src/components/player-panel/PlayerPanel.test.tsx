import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { Player } from '../../types/Player.type.ts';
import type { PlacedPlayers, PlayerSlotName } from '../../utils/matchEntry.ts';
import { PlayerPanel } from './PlayerPanel.tsx';

const get = vi.hoisted(() => vi.fn<(url: string, config?: { params: { page: number } }) => Promise<unknown>>());

vi.mock('../../utils/api.ts', () => ({ api: { get } }));

const buildPlayer = (id: string, firstname: string, lastname: string): Player => ({ id, firstname, lastname });

const LEA = buildPlayer('lea', 'Léa', 'Martin');
const MAX = buildPlayer('max', 'Max', 'Dupont');
const TOM = buildPlayer('tom', 'Tom', 'Bernard');
const ANA = buildPlayer('ana', 'Ana', 'Robin');
const ZOE = buildPlayer('zoe', 'Zoé', 'Petit');

// The API sends null for the second players of a 1 vs 1
const DUEL = { id: 'match-1', player1A: TOM, player2A: null, player1B: LEA, player2B: null };
const DOUBLES = { id: 'match-2', player1A: LEA, player2A: MAX, player1B: TOM, player2B: ANA };

const fetchPlayerPage = vi.fn<(page: number) => Promise<Player[]>>();
const fetchMatches = vi.fn<() => Promise<unknown[]>>();
let playerPagesCount: number;

const callbacks = { onSelect: vi.fn(), onSlotChange: vi.fn(), onRemove: vi.fn(), onClose: vi.fn(), onClosed: vi.fn() };

type RenderPanelOptions = {
    slot?: PlayerSlotName;
    placedPlayers?: PlacedPlayers;
};

const renderPanel = ({ slot = 'playerB2', placedPlayers = {} }: RenderPanelOptions = {}) =>
    renderWithProviders(<PlayerPanel teamSize={2} isOpen slot={slot} placedPlayers={placedPlayers} {...callbacks} />);

const getSectionNames = (title: string): (string | null)[] =>
    within(screen.getByRole('group', { name: title }))
        .getAllByRole('button')
        .map((button) => button.textContent);

const getSearchField = () => screen.getByRole('textbox', { name: 'Rechercher un joueur' });

describe('PlayerPanel', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        playerPagesCount = 1;
        fetchPlayerPage.mockResolvedValue([ZOE, LEA, MAX, TOM, ANA]);
        fetchMatches.mockResolvedValue([]);
        get.mockImplementation(async (url, config) =>
            url === '/players'
                ? { data: { content: await fetchPlayerPage(config?.params.page ?? 0), totalPages: playerPagesCount } }
                : { data: { content: await fetchMatches(), totalPages: 1 } }
        );
    });

    it('shows the players of the latest matches first, then the others without them', async () => {
        fetchMatches.mockResolvedValue([DUEL, DOUBLES]);
        renderPanel();

        expect(await screen.findByRole('dialog', { name: 'Choix des joueurs' })).toBeInTheDocument();
        await screen.findByRole('button', { name: 'Zoé P' });
        expect(getSectionNames('Derniers à avoir joué')).toEqual(['Tom B', 'Léa M', 'Max D', 'Ana R']);
        expect(getSectionNames('Tous les joueurs')).toEqual(['Zoé P']);
        expect(get).toHaveBeenCalledWith('/kicker/matches?page=0&size=5&dateOrder=descend', {
            timeout: 5000,
        });
    });

    it('uses the given slot name', async () => {
        renderWithProviders(
            <PlayerPanel
                teamSize={2}
                isOpen
                slot="playerA1"
                getSlotName={() => 'Attaquant'}
                placedPlayers={{}}
                {...callbacks}
            />
        );

        expect(await screen.findByRole('group', { name: 'Équipe A, attaquant' })).toBeInTheDocument();
        expect(screen.getByRole('button', { current: 'step' })).toHaveTextContent('Équipe A · Attaquant…');
    });

    it('lists every player of the match and leads to the pressed one', async () => {
        const { user } = renderPanel({ slot: 'playerA2', placedPlayers: { playerA1: 'lea', playerB1: 'tom' } });
        await screen.findByRole('button', { name: 'Zoé P' });

        const steps = within(screen.getByRole('list', { name: 'Joueurs du match' })).getAllByRole('button', {
            name: /^Équipe/,
        });
        expect(steps.map((step) => step.textContent)).toEqual([
            'Équipe A · Joueur 1Léa M',
            'Équipe A · Joueur 2…',
            'Équipe B · Joueur 1Tom B',
            'Équipe B · Joueur 2…',
        ]);
        expect(steps.map((step) => step.getAttribute('aria-current'))).toEqual([null, 'step', null, null]);

        await user.click(steps[3]);
        expect(callbacks.onSlotChange).toHaveBeenCalledExactlyOnceWith('playerB2');
        expect(callbacks.onSelect).not.toHaveBeenCalled();
    });

    it('removes a player from its row without leading to it, and keeps the focus in the panel', async () => {
        const { user } = renderPanel({ slot: 'playerA2', placedPlayers: { playerA1: 'lea', playerB1: 'tom' } });

        await user.click(await screen.findByRole('button', { name: 'Retirer Tom B' }));

        expect(callbacks.onRemove).toHaveBeenCalledExactlyOnceWith('playerB1');
        expect(callbacks.onSlotChange).not.toHaveBeenCalled();
        expect(screen.getByRole('group', { name: 'Équipe A, joueur 2' })).toHaveFocus();
        expect(screen.getAllByRole('button', { name: /^Retirer/ })).toHaveLength(2);
    });

    it('closes from its button', async () => {
        const { user } = renderPanel();

        await user.click(await screen.findByRole('button', { name: 'Terminé' }));

        expect(callbacks.onClose).toHaveBeenCalledOnce();
    });

    it('lists one player per team in 1 vs 1', async () => {
        renderWithProviders(<PlayerPanel isOpen teamSize={1} slot="playerA1" placedPlayers={{}} {...callbacks} />);

        const steps = within(await screen.findByRole('list', { name: 'Joueurs du match' })).getAllByRole('button');
        expect(steps.map((step) => step.textContent)).toEqual(['Équipe A · Joueur 1…', 'Équipe B · Joueur 1…']);
    });

    it('waits for the latest matches before showing the players', async () => {
        let resolveMatches: (matches: unknown[]) => void = () => undefined;
        fetchMatches.mockReturnValue(new Promise((resolve) => (resolveMatches = resolve)));
        renderPanel();

        await waitFor(() => expect(fetchPlayerPage).toHaveResolved());
        expect(screen.queryByRole('button', { name: 'Zoé P' })).not.toBeInTheDocument();

        resolveMatches([DUEL]);
        expect(await screen.findByRole('button', { name: 'Zoé P' })).toBeInTheDocument();
    });

    it('shows the full list as soon as the matches fail once, without waiting for the retries', async () => {
        fetchMatches.mockRejectedValue(new Error('Network Error'));
        // Same retries as the app
        renderWithProviders(
            <QueryClientProvider client={new QueryClient()}>
                <PlayerPanel teamSize={2} isOpen slot="playerA1" placedPlayers={{}} {...callbacks} />
            </QueryClientProvider>
        );

        await screen.findByRole('button', { name: 'Zoé P' });
        expect(getSectionNames('Tous les joueurs')).toEqual(['Ana R', 'Léa M', 'Max D', 'Tom B', 'Zoé P']);
        expect(screen.queryByRole('group', { name: 'Derniers à avoir joué' })).not.toBeInTheDocument();
        expect(fetchMatches).toHaveBeenCalledOnce();
    });

    it('finds and selects the 51st player, on the second page', async () => {
        playerPagesCount = 2;
        fetchPlayerPage.mockImplementation(async (page) =>
            page === 0
                ? Array.from({ length: 50 }, (_, index) => buildPlayer(`p${index}`, `Joueur${index}`, 'X'))
                : [ZOE]
        );
        const { user } = renderPanel();

        await screen.findByRole('button', { name: 'Zoé P' });
        await user.type(getSearchField(), 'zoe');
        expect(getSectionNames('Tous les joueurs')).toEqual(['Zoé P']);

        await user.click(screen.getByRole('button', { name: 'Zoé P' }));
        expect(callbacks.onSelect).toHaveBeenCalledExactlyOnceWith('zoe');
        expect(fetchPlayerPage.mock.calls).toEqual([[0], [1]]);
        for (const page of [0, 1]) {
            expect(get).toHaveBeenCalledWith('/players', {
                params: { page, size: 50, sport: 'kicker' },
                timeout: 10_000,
            });
        }
    });

    it('disables and strikes a placed player, with the tag of the team, even in the current slot', async () => {
        const { user } = renderPanel({ slot: 'playerB2', placedPlayers: { playerA1: 'lea', playerB2: 'tom' } });

        const lea = await screen.findByRole('button', { name: 'Léa M Équipe A' });
        expect(lea).toBeDisabled();
        expect(within(lea).getByRole('deletion')).toHaveTextContent('Léa M');
        expect(screen.getByRole('button', { name: 'Tom B Équipe B' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Max D' })).toBeEnabled();

        await user.click(lea);
        expect(callbacks.onSelect).not.toHaveBeenCalled();
    });

    it('shows an error when the second page fails, then the list after a retry', async () => {
        playerPagesCount = 2;
        fetchPlayerPage.mockImplementation(async (page) => {
            if (page === 1) throw new Error('Network Error');
            return [LEA];
        });
        const { user } = renderPanel();

        expect(await screen.findByText('Impossible de charger les joueurs.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Léa M' })).not.toBeInTheDocument();

        fetchPlayerPage.mockImplementation(async (page) => (page === 0 ? [LEA] : [ZOE]));
        await user.click(screen.getByRole('button', { name: 'Réessayer' }));

        await screen.findByRole('button', { name: 'Zoé P' });
        expect(getSectionNames('Tous les joueurs')).toEqual(['Léa M', 'Zoé P']);
        expect(screen.queryByText('Impossible de charger les joueurs.')).not.toBeInTheDocument();
    });

    it('shows an error as soon as the players time out, without any retry, then the list on demand', async () => {
        fetchPlayerPage.mockRejectedValue(new AxiosError('timeout of 10000ms exceeded', AxiosError.ECONNABORTED));
        // Same retries as the app
        const { user } = renderWithProviders(
            <QueryClientProvider client={new QueryClient()}>
                <PlayerPanel teamSize={2} isOpen slot="playerA1" placedPlayers={{}} {...callbacks} />
            </QueryClientProvider>
        );

        expect(await screen.findByText('Impossible de charger les joueurs.')).toBeInTheDocument();
        expect(fetchPlayerPage).toHaveBeenCalledOnce();

        fetchPlayerPage.mockResolvedValue([ZOE]);
        await user.click(screen.getByRole('button', { name: 'Réessayer' }));

        expect(await screen.findByRole('button', { name: 'Zoé P' })).toBeInTheDocument();
    });

    describe('opened offline', () => {
        beforeEach(() => {
            onlineManager.setOnline(false);
            fetchPlayerPage.mockRejectedValue(new Error('Network Error'));
        });

        afterEach(() => {
            onlineManager.setOnline(true);
        });

        it('shows an error, then the list after a retry', async () => {
            const { user } = renderPanel();
            expect(await screen.findByText('Impossible de charger les joueurs.')).toBeInTheDocument();
            // The first try and three retries: a short cut must not show the error
            expect(fetchPlayerPage).toHaveBeenCalledTimes(4);

            // The network answers again, before the browser says so
            fetchPlayerPage.mockResolvedValue([ZOE]);
            await user.click(screen.getByRole('button', { name: 'Réessayer' }));

            expect(await screen.findByRole('button', { name: 'Zoé P' })).toBeInTheDocument();
        });

        it('loads the list by itself once back online', async () => {
            renderPanel();
            await screen.findByText('Impossible de charger les joueurs.');

            fetchPlayerPage.mockResolvedValue([ZOE]);
            act(() => onlineManager.setOnline(true));

            expect(await screen.findByRole('button', { name: 'Zoé P' })).toBeInTheDocument();
        });
    });

    it('tells a search without result from an empty list', async () => {
        const { user } = renderPanel();

        await screen.findByRole('button', { name: 'Zoé P' });
        await user.type(getSearchField(), 'zzz');

        expect(screen.getByText('Aucun joueur trouvé')).toBeInTheDocument();
        expect(screen.queryByText('Aucun joueur enregistré')).not.toBeInTheDocument();
    });

    it('says when there is no player at all', async () => {
        fetchPlayerPage.mockResolvedValue([]);
        renderPanel();

        expect(await screen.findByText('Aucun joueur enregistré')).toBeInTheDocument();
    });

    it('keeps the focus off the search field and clears the search when the slot changes', async () => {
        const PanelWithNextSlot = () => {
            const [slot, setSlot] = useState<PlayerSlotName>('playerA1');
            return (
                <PlayerPanel
                    teamSize={2}
                    isOpen
                    slot={slot}
                    placedPlayers={{}}
                    {...callbacks}
                    onSelect={() => setSlot('playerA2')}
                />
            );
        };
        const { user } = renderWithProviders(<PanelWithNextSlot />);

        await waitFor(() => expect(screen.getByRole('group', { name: 'Équipe A, joueur 1' })).toHaveFocus());

        await screen.findByRole('button', { name: 'Zoé P' });
        await user.type(getSearchField(), 'zoe');
        await user.click(screen.getByRole('button', { name: 'Zoé P' }));

        expect(screen.getByRole('group', { name: 'Équipe A, joueur 2' })).toHaveFocus();
        expect(getSearchField()).toHaveValue('');
        expect(getSectionNames('Tous les joueurs')).toHaveLength(5);
    });

    it('tells when it is closed, even during its opening', async () => {
        const ClosablePanel = () => {
            const [isOpen, setIsOpen] = useState(true);
            return (
                <PlayerPanel
                    teamSize={2}
                    isOpen={isOpen}
                    slot="playerA1"
                    placedPlayers={{}}
                    {...callbacks}
                    onClose={() => setIsOpen(false)}
                />
            );
        };
        const { user } = renderWithProviders(<ClosablePanel />);

        await user.click(await screen.findByRole('button', { name: 'Fermer' }));

        await waitFor(() => expect(callbacks.onClosed).toHaveBeenCalledOnce());
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
});
