// Share of the rarity colour in the background of a level badge: the strongest tint under a scale colour, so the
// contrast of the scale is measured on it
export const BADGE_TINT_PERCENT = 14;

// Mix of a rarity colour with the container background. Always on the container, never on the page: the start of
// the ramp is too pale against the light page
export const getRarityTint = (color: string, percent: number): string =>
    `color-mix(in srgb, ${color} ${percent}%, var(--ant-color-bg-container))`;

// Surface of an achievement top: gold from the corner of its icon, fading to the amber of the top. A gradient is
// what tells it apart from a flat yellow action
export const getTopSurfaceGradient = (percent: number): string =>
    `linear-gradient(to bottom left, ${getRarityTint('var(--kicker-rarity-gold-from)', percent)}, ${getRarityTint('var(--kicker-rarity-top)', percent)})`;
