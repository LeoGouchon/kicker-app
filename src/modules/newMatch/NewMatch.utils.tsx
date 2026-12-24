import type { CreateMatchPayload } from '../../types/Match.type.ts';
import { getPlayerSlots, WINNING_SCORE } from '../../utils/matchEntry.ts';
import type { MatchFormValues } from './NewMatch.type.ts';

export const SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const getScoreError = (score: number | undefined, otherScore: number | undefined): string | undefined => {
    if (score === undefined) return 'Veuillez choisir un score';
    // The other row already carries the error
    if (otherScore === undefined) return undefined;
    if (score === WINNING_SCORE && otherScore === WINNING_SCORE) return 'Une seule équipe peut avoir 10';
    if (score !== WINNING_SCORE && otherScore !== WINNING_SCORE) return 'Un des deux scores doit être égal à 10';
    return undefined;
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
