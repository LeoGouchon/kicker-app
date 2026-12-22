import { describe, expect, it } from 'vitest';

import { getRarityTint, getTopSurfaceGradient } from './RarityBadge.utils.tsx';

describe('getRarityTint', () => {
    it('mixes the colour with the container background, never with the page', () => {
        expect(getRarityTint('var(--kicker-rarity-top)', 8)).toBe(
            'color-mix(in srgb, var(--kicker-rarity-top) 8%, var(--ant-color-bg-container))'
        );
    });

    it('keeps a colour that is itself a mix', () => {
        const rampColor = 'color-mix(in srgb, var(--kicker-rarity-ramp-end) 50%, var(--kicker-rarity-ramp-start))';

        expect(getRarityTint(rampColor, 15)).toBe(
            `color-mix(in srgb, ${rampColor} 15%, var(--ant-color-bg-container))`
        );
    });
});

describe('getTopSurfaceGradient', () => {
    it('fades from gold to the amber of the top, both mixed with the container at the same share', () => {
        expect(getTopSurfaceGradient(20)).toBe(
            'linear-gradient(to bottom left, ' +
                'color-mix(in srgb, var(--kicker-rarity-gold-from) 20%, var(--ant-color-bg-container)), ' +
                'color-mix(in srgb, var(--kicker-rarity-top) 20%, var(--ant-color-bg-container)))'
        );
    });
});
