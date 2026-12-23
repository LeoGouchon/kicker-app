import { configure, fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import type { ThemeConfig } from 'antd';
import { expect } from 'vitest';

import type { Player } from '../../types/Player.type.ts';
import type { TeamSide } from './NewMatch.type.ts';

const buildPlayer = (id: string, firstname: string, lastname: string): Player => ({ id, firstname, lastname });

export const LEA = buildPlayer('lea', 'Léa', 'Martin');
export const TOM = buildPlayer('tom', 'Tom', 'Bernard');
const PLAYERS = [LEA, buildPlayer('max', 'Max', 'Dupont'), TOM, buildPlayer('ana', 'Ana', 'Robin')];

export const DUEL_PAYLOAD = { scoreA: 10, scoreB: 7, player1AId: 'lea', player1BId: 'tom' };

export const answerGet = async (url: string): Promise<unknown> => ({
    data: url === '/players' ? { content: PLAYERS, totalPages: 1 } : { content: [] },
});

// jsdom never ends an animation: antd would wait 500 ms for each closing of the panel
export const NO_MOTION: ThemeConfig = { token: { motion: false } };

// The warm-up of a file exceeds the default 10 s when the whole suite keeps the machine busy
export const WARM_UP_TIMEOUT = 30_000;

// Same cause: 1 s by default is too short for one step on a busy machine. Below the 5 s of a test, to keep a clear error
configure({ asyncUtilTimeout: 4_000 });

// By label or text rather than by role: much faster in jsdom, and these gestures are repeated
export const getSlot = (team: TeamSide, position: 1 | 2, player = 'à choisir') =>
    screen.getByLabelText(`Équipe ${team}, joueur ${position} : ${player}`);

export const getScore = (team: TeamSide, score: number) =>
    within(screen.getByLabelText(`Score de l'équipe ${team}`)).getByLabelText(String(score));

export const save = (user: UserEvent) => user.click(screen.getByText('Enregistrer'));

export const waitForClosedPanel = () =>
    waitFor(() => expect(screen.queryByLabelText('Rechercher un joueur')).not.toBeInTheDocument());

// fireEvent rather than user.click to prepare an entry: the hovers and focuses around each click double its rendering time
export const choosePlayers = async (players: string[]) => {
    fireEvent.click(getSlot('A', 1));
    for (const player of players) fireEvent.click(await screen.findByText(player));
};

export const chooseDuelPlayers = async () => {
    fireEvent.click(screen.getByText('1 contre 1'));
    await choosePlayers(['Léa M', 'Tom B']);
};

export const chooseScores = (scoreA: number, scoreB: number) => {
    fireEvent.click(getScore('A', scoreA));
    fireEvent.click(getScore('B', scoreB));
};

export const fillDuel = async () => {
    await chooseDuelPlayers();
    chooseScores(10, 7);
    // The panel moves the focus once closed, which would take it from the next gesture
    await waitForClosedPanel();
};
