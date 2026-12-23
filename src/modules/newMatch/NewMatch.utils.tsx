import type { CreateMatchPayload, Match } from '../../types/Match.type.ts';
import type { Player } from '../../types/Player.type.ts';
import { capitalize } from '../../utils/capitalize.ts';
import { normalizeText } from '../../utils/normalizeText.ts';
import type { MatchFormValues, PlacedPlayers, PlayerSlotName, TeamSide, TeamSize } from './NewMatch.type.ts';

export const SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const WINNING_SCORE = 10;
export const LATEST_MATCHES_COUNT = 5;
// The players show without the latest matches past this delay
export const LATEST_MATCHES_PARAMS = { page: 0, size: LATEST_MATCHES_COUNT, timeout: 5000 };
export const SIMILAR_MATCH_WINDOW_MS = 60 * 60 * 1000;

export const getScoreError = (score: number | undefined, otherScore: number | undefined): string | undefined => {
    if (score === undefined) return 'Veuillez choisir un score';
    // The other row already carries the error
    if (otherScore === undefined) return undefined;
    if (score === WINNING_SCORE && otherScore === WINNING_SCORE) return 'Une seule équipe peut avoir 10';
    if (score !== WINNING_SCORE && otherScore !== WINNING_SCORE) return 'Un des deux scores doit être égal à 10';
    return undefined;
};

export const getPlayerSlots = (teamSize: TeamSize): PlayerSlotName[] =>
    teamSize === 1 ? ['playerA1', 'playerB1'] : ['playerA1', 'playerA2', 'playerB1', 'playerB2'];

export const getSlotTeam = (slot: PlayerSlotName): TeamSide => (slot === 'playerA1' || slot === 'playerA2' ? 'A' : 'B');

export const getNextEmptySlot = (
    players: PlacedPlayers,
    teamSize: TeamSize,
    current: PlayerSlotName
): PlayerSlotName | undefined => {
    const slots = getPlayerSlots(teamSize);
    const nextIndex = slots.indexOf(current) + 1;

    return [...slots.slice(nextIndex), ...slots.slice(0, nextIndex)].find((slot) => !players[slot]);
};

export const toCreateMatchPayload = (values: MatchFormValues): CreateMatchPayload | undefined => {
    const { teamSize, scoreA, scoreB, playerA1, playerA2, playerB1, playerB2 } = values;
    const slots = getPlayerSlots(teamSize);
    const playerIds = new Set(slots.map((slot) => values[slot]).filter(Boolean));

    // A missing or duplicated player makes the set smaller than the slots
    if (!playerA1 || !playerB1 || playerIds.size < slots.length) return undefined;
    if (scoreA === undefined || scoreB === undefined || getScoreError(scoreA, scoreB)) return undefined;

    return {
        scoreA,
        scoreB,
        player1AId: playerA1,
        player1BId: playerB1,
        ...(teamSize === 2 && { player2AId: playerA2, player2BId: playerB2 }),
    };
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
