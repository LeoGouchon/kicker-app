import { describe, expect, it } from 'vitest';

import type { Match } from '../../../../types/Match.type.ts';
import type { Player, PlayerMatchContext } from '../../../../types/Player.type.ts';
import { buildPlayerChoices, filterPlayerChoices } from './PlayerPanel.utils.tsx';

const buildPlayer = (id: string, firstname: string, lastname: string): Player & PlayerMatchContext => ({
    id,
    firstname,
    lastname,
    globalEloBeforeMatch: 1000,
    seasonalEloBeforeMatch: 1000,
});

const LEO = buildPlayer('leo', 'Léo', 'Garnier');
const MAX = buildPlayer('max', 'Max', 'Dupont');
const TOM = buildPlayer('tom', 'Tom', 'Bernard');
const ANA = buildPlayer('ana', 'Ana', 'Robin');
const ZOE = buildPlayer('zoe', 'Zoé', 'Petit');
const EVA = buildPlayer('eva', 'Éva', 'Noël');

const buildMatch = (overrides: Partial<Match> = {}): Match => ({
    id: 'match-1',
    scoreA: 10,
    scoreB: 7,
    createdAt: '2026-12-23T11:30:00Z',
    player1A: LEO,
    player2A: MAX,
    player1B: TOM,
    player2B: ANA,
    winChanceTeamA: 50,
    winChanceTeamB: 50,
    eloWinTeamA: 10,
    eloWinTeamB: 10,
    ...overrides,
});

const getIds = (choices: { id: string }[]): string[] => choices.map(({ id }) => id);

describe('buildPlayerChoices', () => {
    it('returns the latest players from the newest match, in A1, A2, B1, B2 order, once each', () => {
        const { latest, others } = buildPlayerChoices(
            [ANA, EVA, LEO, MAX, TOM, ZOE],
            [buildMatch(), buildMatch({ player1A: ZOE, player2A: LEO })]
        );

        expect(getIds(latest)).toEqual(['leo', 'max', 'tom', 'ana', 'zoe']);
        expect(getIds(others)).toEqual(['eva']);
    });

    it('leaves the players of the 6th match in the others', () => {
        const { latest, others } = buildPlayerChoices(
            [LEO, MAX, TOM, ANA, ZOE, EVA],
            [...Array.from({ length: 5 }, () => buildMatch()), buildMatch({ player1A: ZOE, player1B: EVA })]
        );

        expect(getIds(latest)).toEqual(['leo', 'max', 'tom', 'ana']);
        expect(getIds(others)).toEqual(['eva', 'zoe']);
    });

    it('returns every player in the others, sorted by label, when there is no match', () => {
        const { latest, others } = buildPlayerChoices([ZOE, TOM, EVA, ANA], []);

        expect(latest).toEqual([]);
        expect(others.map(({ label }) => label)).toEqual(['Ana R', 'Éva N', 'Tom B', 'Zoé P']);
    });

    it('ignores the missing second players of a 1 vs 1', () => {
        // The API sends null, which the Match type does not declare
        const match = { ...buildMatch(), player2A: null, player2B: null } as unknown as Match;

        expect(getIds(buildPlayerChoices([], [match]).latest)).toEqual(['leo', 'tom']);
    });

    it('gives different labels to namesakes, even when one comes from a match only', () => {
        const morel = buildPlayer('lea-morel', 'Léa', 'Morel');
        const martin = buildPlayer('lea-martin', 'Léa', 'Martin');
        const { latest, others } = buildPlayerChoices([martin], [buildMatch({ player1A: morel })]);

        expect(latest[0].label).toBe('Léa Morel');
        expect(others[0].label).toBe('Léa Martin');
    });

    it('keeps the short label of a player found in both the list and the matches', () => {
        expect(buildPlayerChoices([LEO], [buildMatch()]).latest[0].label).toBe('Léo G');
    });
});

describe('filterPlayerChoices', () => {
    const { others: choices } = buildPlayerChoices([LEO, MAX, TOM], []);

    it.each([
        ['leo', ['leo']],
        ['LÉO', ['leo']],
        [' garnier ', ['leo']],
        ['xyz', []],
        ['', ['leo', 'max', 'tom']],
        ['  ', ['leo', 'max', 'tom']],
    ])('returns the expected players for "%s"', (search, expected) => {
        expect(getIds(filterPlayerChoices(choices, search))).toEqual(expected);
    });
});
