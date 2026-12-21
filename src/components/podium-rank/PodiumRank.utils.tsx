import { PODIUM_TONES, type PodiumTone } from '../../constants.tsx';

const TONES_BY_RANK: Record<number, PodiumTone> = {
    1: PODIUM_TONES.FIRST,
    2: PODIUM_TONES.SECOND,
    3: PODIUM_TONES.THIRD,
};

// Depends on the rank only, so tied players get the same rendering
export const getPodiumTone = (rank: number): PodiumTone => TONES_BY_RANK[rank] ?? PODIUM_TONES.NONE;
