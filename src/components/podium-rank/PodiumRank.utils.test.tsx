import { describe, expect, it } from 'vitest';

import { PODIUM_TONES } from '../../constants.tsx';
import { getPodiumTone } from './PodiumRank.utils.tsx';

describe('getPodiumTone', () => {
    it.each([
        [1, PODIUM_TONES.FIRST],
        [2, PODIUM_TONES.SECOND],
        [3, PODIUM_TONES.THIRD],
        [4, PODIUM_TONES.NONE],
        [0, PODIUM_TONES.NONE],
        [-1, PODIUM_TONES.NONE],
        [1.5, PODIUM_TONES.NONE],
    ])('gives rank %s the %s tone', (rank, tone) => {
        expect(getPodiumTone(rank)).toBe(tone);
    });
});
