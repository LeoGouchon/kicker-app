// PLAYER STATS PAGE
export const MAX_DEFAULT_PLAYER_TO_SHOW = 10;
export const MINIMUM_GAME_AGAINST_PLAYER = 5;
export const MINIMUM_GAME_WITH_PLAYER = 5;
export const MATCH_PER_SEASON_MIN_NUMBER = 10;

// SYMBOLS (served by the Kicker Symbols font, except EQUAL)
export const GLYPHS = {
    NONE: '◇',
    LOW: '◈',
    HIGH: '◆',
    PENULTIMATE: '❖',
    TOP: '✦',
    UP: '▲',
    DOWN: '▼',
    EQUAL: '=',
} as const;

export type GlyphChar = (typeof GLYPHS)[keyof typeof GLYPHS];

// PODIUM (rendering of the first three places)
export const PODIUM_TONES = {
    FIRST: 'first',
    SECOND: 'second',
    THIRD: 'third',
    NONE: 'none',
} as const;

export type PodiumTone = (typeof PODIUM_TONES)[keyof typeof PODIUM_TONES];
