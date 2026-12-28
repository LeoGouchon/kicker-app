import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';

export const buildLiveMatch = (overrides: Partial<KeptLiveMatch> = {}): KeptLiveMatch => ({
    version: 1,
    id: '3f0c9a52-6f0e-4c58-9b1d-2a7f5e8c4d10',
    startedAt: Date.parse('2026-12-23T12:00:00Z'),
    starterId: 'user-1',
    teamSize: 2,
    players: {
        playerA1: { id: 'a1', label: 'A1' },
        playerB1: { id: 'b1', label: 'B1' },
        ...(overrides.teamSize !== 1 && {
            playerA2: { id: 'a2', label: 'A2' },
            playerB2: { id: 'b2', label: 'B2' },
        }),
    },
    events: [],
    delivery: 'none',
    isScoreOnly: false,
    ...overrides,
});
