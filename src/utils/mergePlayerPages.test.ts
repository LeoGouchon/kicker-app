import { describe, expect, it } from 'vitest';

import type { Pagination } from '../types/Pagination.type.ts';
import type { Player } from '../types/Player.type.ts';
import { mergePlayerPages } from './mergePlayerPages.ts';

const buildPlayers = (from: number, to: number): Player[] =>
    Array.from({ length: to - from + 1 }, (_, index) => ({
        id: `player-${from + index}`,
        firstname: 'Léa',
        lastname: 'Martin',
    }));

const buildPage = (currentPage: number, content: Player[]): Pagination<Player> => ({
    content,
    currentPage,
    totalPages: 2,
    totalElements: 51,
    pageSize: 50,
});

describe('mergePlayerPages', () => {
    it('returns every player once, in page order, when two pages share a player', () => {
        const players = mergePlayerPages([buildPage(0, buildPlayers(1, 50)), buildPage(1, buildPlayers(50, 51))]);

        expect(players).toEqual(buildPlayers(1, 51));
    });

    it('keeps the first occurrence of a player', () => {
        const [player] = buildPlayers(1, 1);

        expect(mergePlayerPages([buildPage(0, [player]), buildPage(1, [{ ...player, firstname: 'Max' }])])).toEqual([
            player,
        ]);
    });

    it('returns an empty list when there is no player', () => {
        expect(mergePlayerPages([buildPage(0, [])])).toEqual([]);
    });
});
