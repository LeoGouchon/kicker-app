import { describe, expect, it } from 'vitest';

import { getContrastRatio, mixHex } from '../../utils/contrast.ts';
import { PALETTES, THEME_MODES } from '../../utils/theme.ts';
import { BADGE_TINT_PERCENT, getRarityTint, getTopSurfaceGradient } from './RarityBadge.utils.tsx';

describe('getRarityTint', () => {
    it('mixes the colour with the container background, never with the page', () => {
        expect(getRarityTint('var(--kicker-rarity-top)', 8)).toBe(
            'color-mix(in srgb, var(--kicker-rarity-top) 8%, var(--ant-color-bg-container))'
        );
    });

    it('keeps a colour that is itself a mix', () => {
        const rampColor = 'color-mix(in oklch, var(--kicker-rarity-scale-1) 50%, var(--kicker-rarity-scale-0))';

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

describe('BADGE_TINT_PERCENT', () => {
    const cases = Object.values(THEME_MODES).flatMap((mode) =>
        PALETTES[mode].rarityScale.map((colour, index) => [index, mode, colour] as const)
    );

    it.each(cases)('keeps scale stop %s at 3:1 or more on its badge in %s mode', (_, mode, colour) => {
        const badge = mixHex(PALETTES[mode].container, colour, BADGE_TINT_PERCENT / 100);

        expect(getContrastRatio(colour, badge)).toBeGreaterThanOrEqual(3);
    });
});
