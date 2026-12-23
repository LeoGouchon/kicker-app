import type { Match } from '../../../../types/Match.type.ts';
import type { Player } from '../../../../types/Player.type.ts';
import { normalizeText } from '../../../../utils/normalizeText.ts';
import { getPlayerLabels, LATEST_MATCHES_COUNT } from '../../NewMatch.utils.tsx';

export type PlayerChoice = { id: string; label: string; searchText: string };

export const buildPlayerChoices = (
    players: Player[],
    latestMatches: Match[]
): { latest: PlayerChoice[]; others: PlayerChoice[] } => {
    const latestPlayers = latestMatches
        .slice(0, LATEST_MATCHES_COUNT)
        .flatMap(({ player1A, player2A, player1B, player2B }) => [player1A, player2A, player1B, player2B])
        .filter((player) => !!player);
    const latestIds = new Set(latestPlayers.map(({ id }) => id));

    // A Map keeps each player once: getPlayerLabels would take a duplicate for a namesake
    const uniquePlayers = [
        ...new Map([...latestPlayers, ...players].map((player): [string, Player] => [player.id, player])).values(),
    ];
    const labels = getPlayerLabels(uniquePlayers);

    const choices = uniquePlayers.map(({ id, firstname, lastname }) => ({
        id,
        label: labels.get(id) ?? '',
        searchText: normalizeText([firstname, lastname].filter(Boolean).join(' ')),
    }));

    return {
        latest: choices.filter(({ id }) => latestIds.has(id)),
        others: choices.filter(({ id }) => !latestIds.has(id)).sort((a, b) => a.label.localeCompare(b.label, 'fr')),
    };
};

export const filterPlayerChoices = (choices: PlayerChoice[], search: string): PlayerChoice[] => {
    const normalizedSearch = normalizeText(search.trim());

    return choices.filter(({ searchText }) => searchText.includes(normalizedSearch));
};
