import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
    faBullseye,
    faChessQueen,
    faChessRook,
    faCrown,
    faFutbol,
    faHandshake,
    faRocket,
} from '@fortawesome/free-solid-svg-icons';

import { type GlyphChar, GLYPHS } from '../../../../constants.tsx';
import type { AchievementCode, AchievementLevel, PlayerAchievement } from '../../../../types/PlayerAchievement.type.ts';

export type AchievementUnit = { one: string; other: string };

export type AchievementDefinition = {
    name: string;
    label: string;
    description: string;
    icon: IconDefinition;
    unit: AchievementUnit | null;
};

const SEASON_UNIT: AchievementUnit = { one: 'saison', other: 'saisons' };

export const ACHIEVEMENT_CATALOG: Record<AchievementCode, AchievementDefinition> = {
    MATCHES_PLAYED: {
        name: 'Habitué',
        label: 'Matchs joués',
        description: 'Jouer des matchs, en 1 contre 1 ou en 2 contre 2.',
        icon: faFutbol,
        unit: { one: 'match', other: 'matchs' },
    },
    WINS: {
        name: 'Cible à abattre',
        label: 'Victoires',
        description: 'Gagner des matchs, en 1 contre 1 ou en 2 contre 2.',
        icon: faBullseye,
        unit: { one: 'victoire', other: 'victoires' },
    },
    DISTINCT_PARTNERS: {
        name: 'Libertin',
        label: 'Partenaires différents',
        description: 'Jouer en 2 contre 2 avec des partenaires différents ; un match ensemble suffit, gagné ou perdu.',
        icon: faHandshake,
        unit: { one: 'partenaire', other: 'partenaires' },
    },
    ELO_PEAK: {
        name: "Vers l'infini…",
        label: "Sommet d'ELO",
        description: 'Atteindre un ELO global élevé ; la valeur est le plus haut ELO global atteint.',
        icon: faRocket,
        unit: null,
    },
    SEASON_CHAMPION: {
        name: 'Le patron',
        label: 'Champion de saison',
        description: "Finir 1er du classement d'une saison terminée ; des ex æquo partagent la place.",
        icon: faCrown,
        unit: SEASON_UNIT,
    },
    SEASON_TOP_TWO: {
        name: 'Finaliste',
        label: 'Top 2 de saison',
        description:
            'Finir une saison terminée à la 2e place ou mieux : un titre de champion compte aussi ; des ex æquo partagent la place.',
        icon: faChessQueen,
        unit: SEASON_UNIT,
    },
    SEASON_TOP_THREE: {
        name: 'Médaillé',
        label: 'Top 3 de saison',
        description:
            'Finir une saison terminée à la 3e place ou mieux : un titre de champion ou une 2e place compte aussi ; des ex æquo partagent la place.',
        icon: faChessRook,
        unit: SEASON_UNIT,
    },
};

export type RarityTier = 'none' | 'low' | 'high' | 'penultimate' | 'top';

// Rendering of a level relative to the level count of its achievement
export type Rarity = {
    tier: RarityTier;
    glyph: GlyphChar;
    // Filled steps of the gauge: the rank of the level, 0 when not obtained
    steps: number;
    // Steps of the whole gauge, at least 1
    total: number;
    // Position among levels 1 to N - 2, from 0 to 1; only for the low and high tiers
    rampRatio: number | null;
};

export type AchievementLevelView = {
    level: number;
    // Rendering of this level if reached, the « not obtained » one otherwise
    rarity: Rarity;
    threshold: string;
    unlockedAt: string | null;
    unlockedShare: string;
};

export type AchievementView = {
    code: AchievementCode;
    definition: AchievementDefinition;
    level: number;
    // « Niveau 2 / 7 », or « Non obtenu » at level 0
    levelText: string;
    // Rendering of the level reached, relative to the level count
    rarity: Rarity;
    // Colour of that rendering, muted at level 0
    rarityColor: string;
    // Share of that colour in the background of its card and detail panel, rising with the rank
    rarityTint: number;
    // What is left to reach the next level, null at the maximum level or without a value
    nextGoal: string | null;
    // A level was unlocked in the last 7 rolling days
    hasRecentUnlock: boolean;
    unlockedAt: string | null;
    isMaxLevel: boolean;
    value: string | null;
    progress: string | null;
    percent: number | null;
    levels: AchievementLevelView[];
};

// Below the penultimate level, the low group takes two thirds of the levels and the high group the rest
const getLowGroupSize = (rampLength: number): number => Math.round((2 * rampLength) / 3);

// Level 0 is not obtained; a level above the total, or any level of an empty list, renders as the top
export const getRarity = (level: number, total: number): Rarity => {
    const gaugeTotal = Math.max(total, 1);

    if (level <= 0) return { tier: 'none', glyph: GLYPHS.NONE, steps: 0, total: gaugeTotal, rampRatio: null };
    if (level >= total)
        return { tier: 'top', glyph: GLYPHS.TOP, steps: gaugeTotal, total: gaugeTotal, rampRatio: null };
    if (level === total - 1) {
        return { tier: 'penultimate', glyph: GLYPHS.PENULTIMATE, steps: level, total: gaugeTotal, rampRatio: null };
    }

    // Levels 1 to m = total - 2 are spread evenly from 0 to 1
    const rampLength = total - 2;
    const rampRatio = rampLength === 1 ? 1 : (level - 1) / (rampLength - 1);
    const isLow = level <= getLowGroupSize(rampLength);

    return {
        tier: isLow ? 'low' : 'high',
        glyph: isLow ? GLYPHS.LOW : GLYPHS.HIGH,
        steps: level,
        total: gaugeTotal,
        rampRatio,
    };
};

// Rounded to 2 decimals: neighbouring levels stay distinct below 10 000 levels
const toPercent = (ratio: number): number => Math.round(ratio * 10_000) / 100;

// Stops of the rarity scale set by the theme (grey, teal, blue, violet, raspberry), from level 1 to the penultimate
const SCALE_SEGMENT_COUNT = 4;
const getScaleStop = (index: number): string => `var(--kicker-rarity-scale-${index})`;

export const getRarityColor = (rarity: Rarity): string => {
    switch (rarity.tier) {
        case 'none':
            return 'var(--kicker-rarity-off)';
        case 'top':
            return 'var(--kicker-rarity-top)';
        default: {
            // Level 1 sits on the first stop and the penultimate on the last; the others are spread evenly between
            // them, mixed in OKLCH so that the hue turns from one stop to the next instead of greying
            const position = rarity.total <= 2 ? 1 : (rarity.steps - 1) / (rarity.total - 2);
            const index = Math.min(Math.floor(position * SCALE_SEGMENT_COUNT), SCALE_SEGMENT_COUNT - 1);
            const share = toPercent(position * SCALE_SEGMENT_COUNT - index);

            if (share === 0) return getScaleStop(index);
            if (share === 100) return getScaleStop(index + 1);
            return `color-mix(in oklch, ${getScaleStop(index + 1)} ${share}%, ${getScaleStop(index)})`;
        }
    }
};

// Share of the rarity colour in a surface background: none at level 0, 3 to 10 % along the ramp, then a jump for the
// penultimate and the top. 18 % at most keeps the secondary text above 4.5:1 on the gold to amber of the top
const RAMP_TINT_START = 3;
const RAMP_TINT_END = 10;
const PENULTIMATE_TINT = 14;
const TOP_TINT = 18;

export const getRarityTintPercent = (rarity: Rarity): number => {
    switch (rarity.tier) {
        case 'none':
            return 0;
        case 'top':
            return TOP_TINT;
        case 'penultimate':
            return PENULTIMATE_TINT;
        default:
            return Math.round(RAMP_TINT_START + (RAMP_TINT_END - RAMP_TINT_START) * (rarity.rampRatio ?? 0));
    }
};

const numberFormat = new Intl.NumberFormat('fr-FR');

// Built by hand: the space before % differs between ICU versions (U+00A0 or U+202F)
const formatPercent = (percent: number): string => `${percent}\u202f%`;

// Rounding never shows 0 % or 100 % for a level that only some players have
export const formatUnlockedShare = (ratio: number): string => {
    if (ratio <= 0) return 'Aucun joueur';

    const percent = Math.round(ratio * 100);
    if (percent === 0) return `< ${formatPercent(1)} des joueurs`;
    if (percent === 100 && ratio < 1) return `> ${formatPercent(99)} des joueurs`;

    return `${formatPercent(percent)} des joueurs`;
};

const dateFormat = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

export const formatQuantity = (value: number, unit: AchievementUnit | null): string => {
    const quantity = numberFormat.format(value);
    if (!unit) return quantity;

    return `${quantity} ${Math.abs(value) < 2 ? unit.one : unit.other}`;
};

// The API may send microseconds, and ECMAScript only guarantees parsing milliseconds
const parseInstant = (instant: string): Date => new Date(instant.replace(/(\.\d{3})\d+/, '$1'));

export const formatAchievementDate = (instant: string): string => {
    const date = parseInstant(instant);
    // An unreadable instant shows no date rather than breaking the render
    if (Number.isNaN(date.getTime())) return '';

    return dateFormat.format(date);
};

const formatUnlockedAt = (unlockedAt: string | null): string | null =>
    unlockedAt === null ? null : formatAchievementDate(unlockedAt);

const RECENT_UNLOCK_MS = 7 * 24 * 60 * 60 * 1000;

// An unreadable date is never recent
export const hasRecentUnlock = (levels: AchievementLevel[], now: Date): boolean =>
    levels.some(({ unlockedAt }) => {
        if (unlockedAt === null) return false;
        const time = parseInstant(unlockedAt).getTime();

        return !Number.isNaN(time) && now.getTime() - time < RECENT_UNLOCK_MS;
    });

const isKnownCode = (code: string): code is AchievementCode => Object.hasOwn(ACHIEVEMENT_CATALOG, code);

const getPercent = (value: number, start: number, next: number): number =>
    Math.min(100, Math.max(0, Math.round(((value - start) / (next - start)) * 100)));

const getNextGoal = (
    currentValue: number | null,
    nextLevel: AchievementLevel | undefined,
    unit: AchievementUnit | null
): string | null => {
    if (currentValue === null || nextLevel === undefined || nextLevel.threshold <= currentValue) return null;

    return `Encore ${formatQuantity(nextLevel.threshold - currentValue, unit)} pour le niveau ${nextLevel.level}`;
};

const toAchievementView = (achievement: PlayerAchievement & { code: AchievementCode }, now: Date): AchievementView => {
    const { code, level, currentValue, levels } = achievement;
    const definition = ACHIEVEMENT_CATALOG[code];
    const nextIndex = levels.findIndex(({ unlockedAt }) => unlockedAt === null);
    const nextLevel: AchievementLevel | undefined = levels[nextIndex];
    const startThreshold = levels[nextIndex - 1]?.threshold ?? 0;
    const reachedLevel = levels.find((candidate) => candidate.level === level);
    // At level 0, a bar starting from 0 would look almost full for the ELO peak
    const hasBar = currentValue !== null && nextLevel !== undefined && !(code === 'ELO_PEAK' && level === 0);
    const rarity = getRarity(level, levels.length);
    const notObtained = getRarity(0, levels.length);

    return {
        code,
        definition,
        level,
        levelText: level > 0 ? `Niveau ${level} / ${levels.length}` : 'Non obtenu',
        rarity,
        rarityColor: getRarityColor(rarity),
        rarityTint: getRarityTintPercent(rarity),
        nextGoal: getNextGoal(currentValue, nextLevel, definition.unit),
        hasRecentUnlock: hasRecentUnlock(levels, now),
        unlockedAt: level === 0 ? null : formatUnlockedAt(reachedLevel?.unlockedAt ?? null),
        isMaxLevel: nextLevel === undefined,
        value: currentValue === null ? null : formatQuantity(currentValue, definition.unit),
        progress:
            currentValue === null || nextLevel === undefined
                ? null
                : `${formatQuantity(currentValue, null)} / ${formatQuantity(nextLevel.threshold, definition.unit)}`,
        percent: hasBar ? getPercent(currentValue, startThreshold, nextLevel.threshold) : null,
        levels: levels.map((item) => ({
            level: item.level,
            rarity: item.level <= level ? getRarity(item.level, levels.length) : notObtained,
            threshold: formatQuantity(item.threshold, definition.unit),
            unlockedAt: formatUnlockedAt(item.unlockedAt),
            unlockedShare: formatUnlockedShare(item.unlockedRatio),
        })),
    };
};

export const toAchievementViews = (achievements: PlayerAchievement[], now = new Date()): AchievementView[] =>
    achievements
        .filter((achievement): achievement is PlayerAchievement & { code: AchievementCode } =>
            isKnownCode(achievement.code)
        )
        .map((achievement) => toAchievementView(achievement, now));

// Most advanced first on the rarity scale; equal levels keep the order of the response
export const sortByLevel = (views: AchievementView[]): AchievementView[] =>
    [...views].sort((first, second) => second.level - first.level);

// Rows of cards shown before « Voir plus »; compact rows are lower, so more of them are shown
const VISIBLE_ROW_COUNT = 2;
const COMPACT_VISIBLE_ROW_COUNT = 4;

// Cards shown while the section is collapsed: whole rows, or every card when the grid is not measured
export const getVisibleCount = (total: number, columnCount: number | null, isCompact: boolean): number =>
    columnCount === null
        ? total
        : Math.min(total, columnCount * (isCompact ? COMPACT_VISIBLE_ROW_COUNT : VISIBLE_ROW_COUNT));

export const getShowMoreLabel = (hiddenCount: number): string =>
    hiddenCount === 1 ? 'Voir 1 autre succès' : `Voir les ${hiddenCount} autres succès`;

export const isNoneObtained = (views: AchievementView[]): boolean =>
    views.length > 0 && views.every(({ level }) => level === 0);
