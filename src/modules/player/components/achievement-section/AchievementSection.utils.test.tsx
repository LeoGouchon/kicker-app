import { describe, expect, it } from 'vitest';

import type { AchievementCode, AchievementLevel, PlayerAchievement } from '../../../../types/PlayerAchievement.type.ts';
import {
    ACHIEVEMENT_CATALOG,
    type AchievementUnit,
    formatAchievementDate,
    formatQuantity,
    formatUnlockedShare,
    getRarityColor,
    getShowMoreLabel,
    getVisibleCount,
    hasRecentUnlock,
    isNoneObtained,
    sortByLevel,
    toAchievementViews,
} from './AchievementSection.utils.tsx';

// Thresholds differ from the real catalogue on purpose: none of them may be hard-coded
const winsLevels: AchievementLevel[] = [
    { level: 1, threshold: 5, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 17 / 28 },
    { level: 2, threshold: 20, unlockedAt: '2025-06-18T17:02:00.495Z', unlockedRatio: 12 / 28 },
    { level: 3, threshold: 40, unlockedAt: null, unlockedRatio: 0 },
];

const buildAchievement = (overrides: Partial<PlayerAchievement> = {}): PlayerAchievement => ({
    code: 'WINS',
    level: 2,
    currentValue: 37,
    levels: winsLevels,
    ...overrides,
});

const toView = (overrides: Partial<PlayerAchievement>) => toAchievementViews([buildAchievement(overrides)])[0];

const SEASON_UNIT: AchievementUnit = { one: 'saison', other: 'saisons' };

describe('ACHIEVEMENT_CATALOG', () => {
    it.each<[AchievementCode, string, string, boolean]>([
        ['MATCHES_PLAYED', 'Habitué', 'Matchs joués', true],
        ['WINS', 'Cible à abattre', 'Victoires', true],
        ['DISTINCT_PARTNERS', 'Libertin', 'Partenaires différents', true],
        ['ELO_PEAK', "Vers l'infini…", "Sommet d'ELO", false],
        ['SEASON_CHAMPION', 'Le patron', 'Champion de saison', true],
        ['SEASON_TOP_TWO', 'Finaliste', 'Top 2 de saison', true],
        ['SEASON_TOP_THREE', 'Médaillé', 'Top 3 de saison', true],
    ])('defines %s', (code, name, label, hasUnit) => {
        const definition = ACHIEVEMENT_CATALOG[code];

        expect(definition.name).toBe(name);
        expect(definition.label).toBe(label);
        expect(definition.icon).toBeDefined();
        expect(definition.description).not.toBe('');
        expect(definition.unit !== null).toBe(hasUnit);
    });
});

describe('toAchievementViews', () => {
    describe('selection', () => {
        it('keeps the order of the response', () => {
            const views = toAchievementViews([buildAchievement(), buildAchievement({ code: 'MATCHES_PLAYED' })]);

            expect(views.map(({ code }) => code)).toEqual(['WINS', 'MATCHES_PLAYED']);
        });

        it('ignores unknown codes', () => {
            const views = toAchievementViews(
                ['SEASON_RUNNER_UP', 'WINS', 'SEASON_THIRD', 'toString', 'FUTURE_CODE'].map((code) =>
                    buildAchievement({ code })
                )
            );

            expect(views.map(({ code }) => code)).toEqual(['WINS']);
        });

        it('shows only the achievements of the response', () => {
            expect(toAchievementViews([buildAchievement()])).toHaveLength(1);
        });

        it('returns an empty list for an empty response', () => {
            expect(toAchievementViews([])).toEqual([]);
        });
    });

    it('describes an achievement in progress', () => {
        expect(toView({})).toEqual({
            code: 'WINS',
            definition: ACHIEVEMENT_CATALOG.WINS,
            level: 2,
            levelText: 'Niveau 2 / 3',
            rarityColor: 'var(--ant-green)',
            barColor: 'var(--ant-green)',
            nextGoal: 'Encore 3 victoires pour le niveau 3',
            hasRecentUnlock: false,
            unlockedAt: '18/06/2025',
            isMaxLevel: false,
            value: '37 victoires',
            progress: '37 / 40 victoires',
            percent: 85,
            levels: [
                {
                    level: 1,
                    threshold: '5 victoires',
                    unlockedAt: '04/03/2025',
                    unlockedShare: '61\u202f% des joueurs',
                },
                {
                    level: 2,
                    threshold: '20 victoires',
                    unlockedAt: '18/06/2025',
                    unlockedShare: '43\u202f% des joueurs',
                },
                { level: 3, threshold: '40 victoires', unlockedAt: null, unlockedShare: 'Aucun joueur' },
            ],
        });
    });

    it('starts the bar from the last reached threshold when the value equals it', () => {
        const view = toView({ currentValue: 20 });

        expect(view.progress).toBe('20 / 40 victoires');
        expect(view.percent).toBe(0);
    });

    it('describes an achievement not obtained yet', () => {
        const view = toView({
            code: 'MATCHES_PLAYED',
            level: 0,
            currentValue: 3,
            levels: [
                { level: 1, threshold: 8, unlockedAt: null, unlockedRatio: 0.5 },
                { level: 2, threshold: 40, unlockedAt: null, unlockedRatio: 0.5 },
            ],
        });

        expect(view.unlockedAt).toBeNull();
        expect(view.levelText).toBe('Non obtenu');
        expect(view.rarityColor).toBeNull();
        expect(view.barColor).toBe('var(--ant-color-text-tertiary)');
        expect(view.progress).toBe('3 / 8 matchs');
        expect(view.nextGoal).toBe('Encore 5 matchs pour le niveau 1');
        expect(view.percent).toBe(38);
    });

    it('describes an achievement at its maximum level', () => {
        const view = toView({
            code: 'MATCHES_PLAYED',
            level: 2,
            currentValue: 5120,
            levels: [
                { level: 1, threshold: 8, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 0.5 },
                { level: 2, threshold: 40, unlockedAt: '2025-06-18T17:02:00Z', unlockedRatio: 0.5 },
            ],
        });

        expect(view.isMaxLevel).toBe(true);
        expect(view.levelText).toBe('Niveau 2 / 2');
        expect(view.barColor).toBe('var(--ant-green)');
        expect(view.progress).toBeNull();
        expect(view.percent).toBeNull();
        expect(view.value).toBe('5\u202f120 matchs');
        expect(view.nextGoal).toBeNull();
    });

    it('agrees the unit of the next goal with what is left', () => {
        expect(toView({ currentValue: 39 }).nextGoal).toBe('Encore 1 victoire pour le niveau 3');
    });

    it('has no next goal when the value already reaches the next threshold', () => {
        expect(toView({ currentValue: 40 }).nextGoal).toBeNull();
    });

    describe('ELO peak', () => {
        it('shows a bar from level 1', () => {
            const view = toView({
                code: 'ELO_PEAK',
                level: 1,
                currentValue: 1552,
                levels: [
                    { level: 1, threshold: 1540, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 0.5 },
                    { level: 2, threshold: 1590, unlockedAt: null, unlockedRatio: 0.5 },
                ],
            });

            expect(view.progress).toBe('1\u202f552 / 1\u202f590');
            expect(view.nextGoal).toBe('Encore 38 pour le niveau 2');
            expect(view.percent).toBe(24);
        });

        it('shows the value without a bar at level 0', () => {
            const view = toView({
                code: 'ELO_PEAK',
                level: 0,
                currentValue: 1464,
                levels: [{ level: 1, threshold: 1540, unlockedAt: null, unlockedRatio: 0.5 }],
            });

            expect(view.progress).toBe('1\u202f464 / 1\u202f540');
            expect(view.percent).toBeNull();
        });

        it('shows neither value nor progress without a value', () => {
            const view = toView({
                code: 'ELO_PEAK',
                level: 0,
                currentValue: null,
                levels: [{ level: 1, threshold: 1540, unlockedAt: null, unlockedRatio: 0.5 }],
            });

            expect(view.value).toBeNull();
            expect(view.progress).toBeNull();
            expect(view.nextGoal).toBeNull();
            expect(view.percent).toBeNull();
        });
    });

    it('agrees the unit with the number it qualifies', () => {
        const obtained = toView({
            code: 'SEASON_CHAMPION',
            level: 1,
            currentValue: 1,
            levels: [
                { level: 1, threshold: 1, unlockedAt: '2026-04-01T00:00:00Z', unlockedRatio: 0.5 },
                { level: 2, threshold: 2, unlockedAt: null, unlockedRatio: 0.5 },
            ],
        });
        const notObtained = toView({
            code: 'SEASON_CHAMPION',
            level: 0,
            currentValue: 0,
            levels: [{ level: 1, threshold: 1, unlockedAt: null, unlockedRatio: 0.5 }],
        });

        expect(obtained.value).toBe('1 saison');
        expect(obtained.progress).toBe('1 / 2 saisons');
        expect(notObtained.progress).toBe('0 / 1 saison');
    });

    it('keeps the date of each level reached at once', () => {
        const view = toView({
            code: 'ELO_PEAK',
            level: 2,
            currentValue: 1601,
            levels: [
                { level: 1, threshold: 1540, unlockedAt: '2026-05-10T19:45:00Z', unlockedRatio: 0.5 },
                { level: 2, threshold: 1590, unlockedAt: '2026-05-10T19:45:00Z', unlockedRatio: 0.5 },
                { level: 3, threshold: 1640, unlockedAt: null, unlockedRatio: 0.5 },
            ],
        });

        expect(view.levels.map(({ unlockedAt }) => unlockedAt)).toEqual(['10/05/2026', '10/05/2026', null]);
    });

    it('shows the podium achievements of a tied champion as the API gives them', () => {
        const podiumLevels: AchievementLevel[] = [
            { level: 1, threshold: 1, unlockedAt: '2026-04-01T00:00:00Z', unlockedRatio: 0.5 },
            { level: 2, threshold: 3, unlockedAt: null, unlockedRatio: 0.5 },
        ];
        const views = toAchievementViews(
            ['SEASON_CHAMPION', 'SEASON_TOP_TWO', 'SEASON_TOP_THREE'].map((code) =>
                buildAchievement({ code, level: 1, currentValue: 1, levels: podiumLevels })
            )
        );

        expect(views.map(({ unlockedAt }) => unlockedAt)).toEqual(['01/04/2026', '01/04/2026', '01/04/2026']);
    });

    it('shows no date instead of failing when an instant is unreadable', () => {
        const view = toView({
            level: 1,
            levels: [
                { level: 1, threshold: 5, unlockedAt: 'not a date', unlockedRatio: 0.5 },
                { level: 2, threshold: 40, unlockedAt: null, unlockedRatio: 0.5 },
            ],
        });

        expect(view.unlockedAt).toBe('');
        expect(view.levels[0].unlockedAt).toBe('');
    });
});

describe('formatUnlockedShare', () => {
    it.each<[number, string]>([
        [0, 'Aucun joueur'],
        [0.004, '< 1\u202f% des joueurs'],
        [0.005, '1\u202f% des joueurs'],
        [17 / 28, '61\u202f% des joueurs'],
        [0.994, '99\u202f% des joueurs'],
        [0.996, '> 99\u202f% des joueurs'],
        [1, '100\u202f% des joueurs'],
    ])('formats a share of %s', (ratio, expected) => {
        expect(formatUnlockedShare(ratio)).toBe(expected);
    });
});

describe('hasRecentUnlock', () => {
    const now = new Date('2025-06-20T12:00:00Z');
    const unlockedAt = (instant: string | null) => [
        { level: 1, threshold: 5, unlockedAt: instant, unlockedRatio: 0.5 },
    ];

    it.each<[string, string | null, boolean]>([
        ['two days ago', '2025-06-18T12:00:00Z', true],
        ['a second short of 7 days ago', '2025-06-13T12:00:01Z', true],
        ['7 days ago exactly', '2025-06-13T12:00:00Z', false],
        ['a month ago', '2025-05-20T12:00:00Z', false],
        ['with microseconds', '2025-06-19T08:15:42.123456Z', true],
        ['never', null, false],
        ['at an unreadable date', 'not a date', false],
    ])('tells whether a level unlocked %s is recent', (_, instant, expected) => {
        expect(hasRecentUnlock(unlockedAt(instant), now)).toBe(expected);
    });

    it('finds a recent level among older ones', () => {
        const levels = [
            { level: 1, threshold: 5, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 17 / 28 },
            { level: 2, threshold: 20, unlockedAt: '2025-06-19T09:00:00Z', unlockedRatio: 0.5 },
            { level: 3, threshold: 40, unlockedAt: null, unlockedRatio: 0 },
        ];

        expect(hasRecentUnlock(levels, now)).toBe(true);
    });

    it('is passed to the view from the given date', () => {
        const [view] = toAchievementViews([buildAchievement()], new Date('2025-06-21T00:00:00Z'));

        expect(view.hasRecentUnlock).toBe(true);
    });
});

describe('sortByLevel', () => {
    it('puts the most advanced achievements first and keeps the response order between equal levels', () => {
        const views = toAchievementViews([
            buildAchievement({ code: 'MATCHES_PLAYED', level: 1 }),
            buildAchievement({ code: 'WINS', level: 3 }),
            buildAchievement({ code: 'DISTINCT_PARTNERS', level: 0 }),
            buildAchievement({ code: 'ELO_PEAK', level: 3 }),
        ]);

        expect(sortByLevel(views).map(({ code }) => code)).toEqual([
            'WINS',
            'ELO_PEAK',
            'MATCHES_PLAYED',
            'DISTINCT_PARTNERS',
        ]);
        expect(views.map(({ code }) => code)[0]).toBe('MATCHES_PLAYED');
    });
});

describe('getVisibleCount', () => {
    it.each<[number, number | null, number]>([
        [7, null, 7],
        [7, 2, 4],
        [7, 1, 2],
        [7, 4, 7],
        [0, 3, 0],
    ])('shows %s cards on %s columns as %s', (total, columnCount, expected) => {
        expect(getVisibleCount(total, columnCount, false)).toBe(expected);
    });

    it.each<[number, number | null, number]>([
        [7, null, 7],
        [7, 1, 4],
        [3, 1, 3],
        [0, 1, 0],
    ])('shows %s compact cards on %s columns as %s', (total, columnCount, expected) => {
        expect(getVisibleCount(total, columnCount, true)).toBe(expected);
    });
});

describe('getShowMoreLabel', () => {
    it.each([
        [1, 'Voir 1 autre succès'],
        [3, 'Voir les 3 autres succès'],
    ])('labels %s hidden achievements', (hiddenCount, expected) => {
        expect(getShowMoreLabel(hiddenCount)).toBe(expected);
    });
});

describe('getRarityColor', () => {
    it.each<[number, string | null]>([
        [0, null],
        [1, 'var(--ant-color-text-tertiary)'],
        [2, 'var(--ant-green)'],
        [3, 'var(--ant-blue)'],
        [4, 'var(--ant-purple)'],
        [5, 'var(--ant-magenta)'],
        [6, 'var(--ant-red)'],
        [7, 'var(--ant-gold)'],
        [9, 'var(--ant-gold)'],
    ])('returns the colour of level %s', (level, expected) => {
        expect(getRarityColor(level)).toBe(expected);
    });
});

describe('isNoneObtained', () => {
    const notObtained = buildAchievement({
        level: 0,
        currentValue: 0,
        levels: [{ ...winsLevels[0], unlockedAt: null }],
    });

    it.each<[string, PlayerAchievement[], boolean]>([
        ['every achievement is at level 0', [notObtained, { ...notObtained, code: 'MATCHES_PLAYED' }], true],
        ['one achievement is obtained', [notObtained, buildAchievement({ code: 'MATCHES_PLAYED' })], false],
        ['the list is empty', [], false],
    ])('returns the expected value when %s', (_, achievements, expected) => {
        expect(isNoneObtained(toAchievementViews(achievements))).toBe(expected);
    });
});

describe('formatAchievementDate', () => {
    it.each([
        ['2025-03-04T12:31:00Z', '04/03/2025'],
        ['2025-06-18T17:02:00.495Z', '18/06/2025'],
        ['2026-04-04T00:00:00.000220Z', '04/04/2026'],
        ['2026-03-31T22:30:00Z', '01/04/2026'],
        ['2026-07-01T00:00:00Z', '01/07/2026'],
        ['2026-12-31T23:30:00Z', '01/01/2027'],
        ['not a date', ''],
    ])('formats %s as %s', (instant, expected) => {
        expect(formatAchievementDate(instant)).toBe(expected);
    });
});

describe('formatQuantity', () => {
    it.each<[number, AchievementUnit | null, string]>([
        [1642, null, '1\u202f642'],
        [0, SEASON_UNIT, '0 saison'],
        [1, SEASON_UNIT, '1 saison'],
        [2, SEASON_UNIT, '2 saisons'],
        [5000, { one: 'match', other: 'matchs' }, '5\u202f000 matchs'],
    ])('formats %s', (value, unit, expected) => {
        expect(formatQuantity(value, unit)).toBe(expected);
    });
});
