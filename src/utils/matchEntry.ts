import type { CreateMatchPayload, Match } from '../types/Match.type.ts';
import type { Player } from '../types/Player.type.ts';
import { capitalize } from './capitalize.ts';
import { normalizeText } from './normalizeText.ts';

export type TeamSide = 'A' | 'B';

export type TeamSize = 1 | 2;

export type PlayerSlotName = 'playerA1' | 'playerA2' | 'playerB1' | 'playerB2';

export type PlacedPlayers = Partial<Record<PlayerSlotName, string>>;

export type MatchDraft = PlacedPlayers & { teamSize: TeamSize };

export const WINNING_SCORE = 10;
export const LATEST_MATCHES_COUNT = 5;
// The players show without the latest matches past this delay
export const LATEST_MATCHES_PARAMS = { page: 0, size: LATEST_MATCHES_COUNT, timeout: 5000 };
export const SIMILAR_MATCH_WINDOW_MS = 60 * 60 * 1000;

export const getPlayerSlots = (teamSize: TeamSize): PlayerSlotName[] =>
    teamSize === 1 ? ['playerA1', 'playerB1'] : ['playerA1', 'playerA2', 'playerB1', 'playerB2'];

export const getSlotTeam = (slot: PlayerSlotName): TeamSide => (slot === 'playerA1' || slot === 'playerA2' ? 'A' : 'B');

export const getOtherTeam = (team: TeamSide): TeamSide => (team === 'A' ? 'B' : 'A');

export const getNextEmptySlot = (
    players: PlacedPlayers,
    teamSize: TeamSize,
    current: PlayerSlotName
): PlayerSlotName | undefined => {
    const slots = getPlayerSlots(teamSize);
    const nextIndex = slots.indexOf(current) + 1;

    return [...slots.slice(nextIndex), ...slots.slice(0, nextIndex)].find((slot) => !players[slot]);
};

// Same key whatever the side of each team and the order of its players
const getMatchKey = ({
    scoreA,
    scoreB,
    player1AId,
    player2AId,
    player1BId,
    player2BId,
}: CreateMatchPayload): string => {
    const teamA = [player1AId, player2AId].filter(Boolean).sort();
    const teamB = [player1BId, player2BId].filter(Boolean).sort();

    return [`${teamA}:${scoreA}`, `${teamB}:${scoreB}`].sort().join('|');
};

export const findSimilarMatch = (payload: CreateMatchPayload, matches: Match[], now: Date): Match | undefined => {
    const payloadKey = getMatchKey(payload);

    return matches.find(
        ({ createdAt, scoreA, scoreB, player1A, player2A, player1B, player2B }) =>
            now.getTime() - new Date(createdAt).getTime() < SIMILAR_MATCH_WINDOW_MS &&
            getMatchKey({
                scoreA,
                scoreB,
                player1AId: player1A.id,
                player2AId: player2A?.id,
                player1BId: player1B.id,
                player2BId: player2B?.id,
            }) === payloadKey
    );
};

const formatFullName = ({ firstname, lastname }: Player): string =>
    `${capitalize(firstname)} ${capitalize(lastname)}`.trim();

const formatShortName = ({ firstname, lastname }: Player): string =>
    `${capitalize(firstname)} ${capitalize(lastname).slice(0, 1)}`.trim();

export const getPlayerLabels = (players: Player[]): Map<string, string> => {
    const countByShortName = new Map<string, number>();

    players.forEach((player) => {
        const key = normalizeText(formatShortName(player));
        countByShortName.set(key, (countByShortName.get(key) ?? 0) + 1);
    });

    return new Map(
        players.map((player) => {
            const shortName = formatShortName(player);
            const isShared = (countByShortName.get(normalizeText(shortName)) ?? 0) > 1;

            return [player.id, isShared ? formatFullName(player) : shortName];
        })
    );
};

export const formatMatchSummary = (match: Match, labels: Map<string, string>): string => {
    const formatTeam = (player1: Player, player2?: Player) =>
        [player1, player2]
            .filter((player) => !!player)
            .map((player) => labels.get(player.id) ?? formatShortName(player))
            .join(' / ');

    const teamA = formatTeam(match.player1A, match.player2A);
    const teamB = formatTeam(match.player1B, match.player2B);

    return `${teamA} ${match.scoreA}-${match.scoreB} ${teamB}`;
};
