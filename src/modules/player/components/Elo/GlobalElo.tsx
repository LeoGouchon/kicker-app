import { theme } from 'antd';
import type { ChartOptions } from 'chart.js';
import type { AnnotationOptions } from 'chartjs-plugin-annotation';
import { memo } from 'react';
import { Line } from 'react-chartjs-2';

import { MATCH_PER_SEASON_MIN_NUMBER } from '../../../../constants.tsx';
import { useAntdTheme } from '../../../../context/ThemeProvider.tsx';
import {
    CURVE_FILL_ALPHA,
    getChartSeriesColors,
    getEloAxisRange,
    GLOBAL_CHART_DATASETS_OPTIONS,
    roundTickToStep,
} from '../../../../utils/chart.ts';
import { getQuarterChanges, getQuarterLabel } from '../../../../utils/quarterChanges.ts';
import { GlobalEloChartWrapper, GlobalEloEmpty } from './GlobalElo.style.tsx';
import type { AllTimeStats, EloHistory } from './SeasonedElo.tsx';

type OverallPoint = {
    x: string;
    y: number;
    min?: number;
    max?: number;
    firstQuartile?: number;
    thirdQuartile?: number;
};

const getOverallData = (eloHistory: EloHistory[]): OverallPoint[] => {
    const lastEloPerDay = new Map<string, EloHistory>();

    const sorted = [...eloHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    for (const elo of sorted) {
        const day = new Intl.DateTimeFormat('fr-FR').format(new Date(elo.date));
        lastEloPerDay.set(day, elo);
    }

    return Array.from(lastEloPerDay.entries()).map(([date, elo]) => ({
        x: date,
        y: elo.elo,
        min: elo.min,
        max: elo.max,
        firstQuartile: elo.firstQuartile,
        thirdQuartile: elo.thirdQuartile,
    }));
};

const hasDistributionValue = (
    points: OverallPoint[],
    key: keyof Pick<OverallPoint, 'min' | 'max' | 'firstQuartile' | 'thirdQuartile'>
) => points.some((point) => typeof point[key] === 'number');

export const GlobalElo = memo(({ data, chartOptions }: { data: AllTimeStats; chartOptions: ChartOptions<'line'> }) => {
    const { token } = theme.useToken();
    const { mode } = useAntdTheme();
    const { ink } = getChartSeriesColors(mode);

    const pointsHistoryOverTime = getOverallData(data.eloHistory);
    const anchorElo = 1500;
    const axisRange = getEloAxisRange({
        values: pointsHistoryOverTime.flatMap((point) =>
            [point.y, point.min, point.max, point.firstQuartile, point.thirdQuartile].filter(
                (value): value is number => typeof value === 'number'
            )
        ),
        targetRange: 500,
        anchorElo,
    });

    const quarterMarkers = getQuarterChanges(data.eloHistory);

    const annotations = quarterMarkers.reduce(
        (acc, quarter, currentIndex) => {
            acc[`quarter${currentIndex}`] = {
                type: 'line' as const,
                xMin: new Intl.DateTimeFormat('fr-FR').format(quarter),
                xMax: new Intl.DateTimeFormat('fr-FR').format(quarter),
                borderDash: [5, 5],
                borderColor: token.colorBorder,
                label: {
                    display: true,
                    content: getQuarterLabel(new Date(quarter)),
                    position: 'end',
                    backgroundColor: token.colorBorder,
                },
            };
            return acc;
        },
        {} as Record<string, AnnotationOptions>
    );

    const showQuartileArea =
        hasDistributionValue(pointsHistoryOverTime, 'firstQuartile') &&
        hasDistributionValue(pointsHistoryOverTime, 'thirdQuartile');
    const showMinLine = hasDistributionValue(pointsHistoryOverTime, 'min');
    const showMaxLine = hasDistributionValue(pointsHistoryOverTime, 'max');

    const chartData = {
        datasets: [
            ...(showQuartileArea
                ? [
                      {
                          label: '1er quartile',
                          data: pointsHistoryOverTime.map((point) => ({
                              x: point.x,
                              y: point.firstQuartile ?? null,
                          })),
                          borderColor: 'transparent',
                          backgroundColor: 'transparent',
                          pointRadius: 0,
                          pointHoverRadius: 0,
                          tension: 0.3,
                          fill: false,
                      },
                      {
                          label: 'top 25-75%',
                          data: pointsHistoryOverTime.map((point) => ({
                              x: point.x,
                              y: point.thirdQuartile ?? null,
                          })),
                          borderColor: 'transparent',
                          backgroundColor: token.colorFillSecondary,
                          pointRadius: 0,
                          pointHoverRadius: 0,
                          tension: 0.3,
                          fill: '-1',
                      },
                  ]
                : []),
            ...(showMinLine
                ? [
                      {
                          label: 'Minimum',
                          data: pointsHistoryOverTime.map((point) => ({
                              x: point.x,
                              y: point.min ?? null,
                          })),
                          borderColor: token.colorTextTertiary,
                          borderDash: [2, 5],
                          borderWidth: 1,
                          backgroundColor: 'transparent',
                          pointRadius: 0,
                          pointHoverRadius: 0,
                          tension: 0.3,
                          fill: false,
                      },
                  ]
                : []),
            ...(showMaxLine
                ? [
                      {
                          label: 'Maximum',
                          data: pointsHistoryOverTime.map((point) => ({
                              x: point.x,
                              y: point.max ?? null,
                          })),
                          borderColor: token.colorTextTertiary,
                          borderDash: [2, 5],
                          borderWidth: 1,
                          backgroundColor: 'transparent',
                          pointRadius: 0,
                          pointHoverRadius: 0,
                          tension: 0.3,
                          fill: false,
                      },
                  ]
                : []),
            {
                label: 'Général',
                dataLabels: data.eloHistory.map((item: EloHistory) =>
                    new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(
                        new Date(item.date)
                    )
                ),
                data: pointsHistoryOverTime,
                borderColor: ink,
                backgroundColor: `${ink}${CURVE_FILL_ALPHA}`,
                ...GLOBAL_CHART_DATASETS_OPTIONS,
            },
        ],
    };

    const options = {
        ...chartOptions,
        scales: {
            ...chartOptions?.scales,
            y: {
                ...chartOptions?.scales?.y,
                ticks: {
                    ...chartOptions?.scales?.y?.ticks,
                    callback: (value: number | string) => roundTickToStep({ value, step: 10 }),
                },
                ...(axisRange ? { min: axisRange.min, max: axisRange.max } : {}),
            },
        },
        plugins: {
            ...chartOptions.plugins,
            legend: {
                ...chartOptions.plugins?.legend,
                display: false,
            },
            annotation: {
                annotations: annotations,
            },
        },
    };

    return (
        <>
            {data.eloHistory.length < MATCH_PER_SEASON_MIN_NUMBER ? (
                <GlobalEloEmpty
                    description={`Nombre de matchs necessaires pour calculer l'Élo : ${MATCH_PER_SEASON_MIN_NUMBER}`}
                />
            ) : (
                <GlobalEloChartWrapper>
                    <Line data={chartData} options={options} />
                </GlobalEloChartWrapper>
            )}
        </>
    );
});

GlobalElo.displayName = 'GlobalElo';
