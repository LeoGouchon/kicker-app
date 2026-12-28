import { configure, fireEvent, screen, waitFor } from '@testing-library/react';
import { ConfigProvider, type ThemeConfig } from 'antd';
import type { ReactElement } from 'react';
import { expect, vi } from 'vitest';

import type { AuthState } from '../../auth/types.ts';
import { UserContext } from '../../context/UserContext.tsx';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { Player } from '../../types/Player.type.ts';
import { UserRole, type UserType } from '../../types/User.type.ts';
import type { TeamSide } from '../../utils/matchEntry.ts';
import { LiveMatch } from './LiveMatch.tsx';

export const STORAGE_KEY = 'kicker.liveMatch';

export const SIGNED_IN_USER: UserType = { id: 'user-1', email: 'lea@example.com', role: UserRole.Moderator };

const buildPlayer = (id: string, firstname: string, lastname: string): Player => ({ id, firstname, lastname });

const PLAYERS = [
    buildPlayer('lea', 'Léa', 'Martin'),
    buildPlayer('max', 'Max', 'Dupont'),
    buildPlayer('tom', 'Tom', 'Bernard'),
    buildPlayer('ana', 'Ana', 'Robin'),
];

export const answerGet = async (url: string): Promise<unknown> => ({
    data: url === '/players' ? { content: PLAYERS, totalPages: 1 } : { content: [] },
});

// jsdom never ends an animation: antd would wait 500 ms for each closing of the panel
const NO_MOTION: ThemeConfig = { token: { motion: false } };

// The warm-up of a file exceeds the default 10 s when the whole suite keeps the machine busy
export const WARM_UP_TIMEOUT = 30_000;

// Same cause: 1 s by default is too short for one step. Below testTimeout, to keep a clear error
configure({ asyncUtilTimeout: 4_000 });

const readClock = performance.now.bind(performance);
let skippedMs = 0;

// The game and the summary ignore a press too close to their display: moves the clock past that, without waiting
export const skipDoubleTapDelay = () => {
    skippedMs += 500;
    vi.spyOn(performance, 'now').mockImplementation(() => readClock() + skippedMs);
};

// However slow the test is, the next press comes at once
export const freezeClock = () => {
    vi.spyOn(performance, 'now').mockReturnValue(performance.now());
};

export const renderWithAccount = (ui: ReactElement, authState: AuthState = 'authenticated') =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                user: authState === 'authenticated' ? SIGNED_IN_USER : undefined,
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <ConfigProvider theme={NO_MOTION}>{ui}</ConfigProvider>
        </UserContext.Provider>
    );

export const renderLiveMatch = (authState?: AuthState) => renderWithAccount(<LiveMatch />, authState);

// By label or text rather than by role: much faster in jsdom, and these gestures are repeated
export const getSlot = (team: TeamSide, slotName: string, player = 'à choisir') =>
    screen.getByLabelText(`Équipe ${team}, ${slotName} : ${player}`);

export const getKickOff = () => screen.getByText("Coup d'envoi");

export const waitForClosedPanel = () =>
    waitFor(() => expect(screen.queryByLabelText('Rechercher un joueur')).not.toBeInTheDocument());

// fireEvent rather than user.click to prepare an entry: the hovers and focuses around each click double its rendering time
export const choosePlayers = async (firstSlot: HTMLElement, players: string[]) => {
    fireEvent.click(firstSlot);
    for (const player of players) fireEvent.click(await screen.findByText(player));
    // The panel moves the focus once closed, which would take it from the next gesture
    await waitForClosedPanel();
};
