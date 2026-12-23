import type { Pagination } from '../types/Pagination.type.ts';
import type { Player } from '../types/Player.type.ts';

// The API guarantees no order, so a player can come back on several pages
export const mergePlayerPages = (pages: Pagination<Player>[]): Player[] => {
    const playersById = new Map<string, Player>();

    pages
        .flatMap(({ content }) => content)
        .forEach((player) => {
            if (!playersById.has(player.id)) playersById.set(player.id, player);
        });

    return [...playersById.values()];
};
