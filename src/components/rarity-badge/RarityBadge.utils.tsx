// Mix of a rarity colour with the container background. Always on the container, never on the page: the start of
// the ramp is too pale against the light page
export const getRarityTint = (color: string, percent: number): string =>
    `color-mix(in srgb, ${color} ${percent}%, var(--ant-color-bg-container))`;

// Share of the rarity colour in the background of a surface that holds an achievement: its card, its detail panel
export const SURFACE_TINT_PERCENT = 8;
