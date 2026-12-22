import { Button, Result, Space, Table, Tag, Typography } from 'antd';
import { memo, useCallback } from 'react';

import { FlexFullWidth } from '../../../../App.style.tsx';
import { DeltaIndicator } from '../../../../components/delta-indicator/DeltaIndicator.tsx';
import { LinkPlayer } from '../../../../components/linkPlayer/LinkPlayer.tsx';
import { PodiumRank } from '../../../../components/podium-rank/PodiumRank.tsx';
import { useGetGlobalStats } from '../../../../hooks/useApiEndPoint/useStats.ts';
import type { GlobalStats } from '../../../../types/GlobalStats.type.ts';
import type { Player } from '../../../../types/Player.type.ts';
import { getEloDelta } from '../../../../utils/eloDelta.ts';
import { useDelayedFlag } from '../../hooks/useDelayedFlag.ts';
import { SeasonStatsSkeleton } from './SeasonStats.skeleton.tsx';
import {
    SeasonStatsBlurredEloText,
    SeasonStatsEloText,
    SeasonStatsNewText,
    SeasonStatsResultChip,
} from './SeasonStats.style.tsx';
import { compareNullableNumbers, getRankEvolution, getRankingTitles, getUnrankedTag } from './SeasonStats.utils.tsx';

// A virtual table only accepts a numeric `scroll.x` ('max-content' falls back to the container width and squeezes
// the columns): below this width the ranking scrolls horizontally, above it the columns stretch to fill the row.
const RANKED_TABLE_MIN_WIDTH = 640;

// Oldest result first, as before: the latest match is the last chip
const renderLastMatches = (results?: boolean[]) => (
    <Space size={'small'}>
        {results
            ?.slice()
            .reverse()
            .map((isWin, index, ordered) => (
                <SeasonStatsResultChip
                    key={index + isWin.toString()}
                    isWin={isWin}
                    age={ordered.length - 1 - index}
                    role="img"
                    aria-label={isWin ? 'Victoire' : 'Défaite'}
                >
                    {/* Form-guide letters: a triangle read as a trend, not as a result */}
                    <span aria-hidden="true">{isWin ? 'V' : 'D'}</span>
                </SeasonStatsResultChip>
            ))}
    </Space>
);

type SeasonStatsProps = {
    year: number;
    quarter: number;
};

export const SeasonStats = memo(
    ({ year: selectedYear, quarter: selectedQuarter }: SeasonStatsProps) => {
        const isCurrentSeason = useCallback(() => {
            const currentYear = new Date().getFullYear();
            const currentQuarter = Math.floor(new Date().getMonth() / 3) + 1;

            return selectedYear === currentYear && selectedQuarter === currentQuarter;
        }, [selectedYear, selectedQuarter]);

        const isAllTime = selectedYear === 0;

        const {
            data: playerData,
            isLoadingError,
            refetch,
        } = useGetGlobalStats({
            year: selectedYear,
            quarter: selectedQuarter,
        });

        const isWaiting = useDelayedFlag(!playerData && !isLoadingError);
        const titles = getRankingTitles({ year: selectedYear, quarter: selectedQuarter });

        if (isLoadingError)
            return (
                <Result
                    status="error"
                    title="Impossible de charger le classement."
                    extra={
                        <Button type="primary" onClick={() => refetch()}>
                            Réessayer
                        </Button>
                    }
                />
            );

        if (!playerData) return <SeasonStatsSkeleton isVisible={isWaiting} titles={titles} />;

        if (playerData.length === 0)
            return (
                <Result
                    status="warning"
                    title="La saison sélectionnée n'existe pas ou n'a pas encore de statistiques."
                />
            );

        return (
            <FlexFullWidth vertical>
                <Typography.Title level={2}>{titles.season}</Typography.Title>
                <Typography.Title level={4}>{titles.ranked}</Typography.Title>
                <Table
                    size={'small'}
                    virtual
                    scroll={{ x: RANKED_TABLE_MIN_WIDTH }}
                    dataSource={playerData.filter((player) => player.rank > 0)}
                    pagination={false}
                    columns={[
                        {
                            key: 'rank',
                            dataIndex: 'rank',
                            width: 64,
                            render: (rank: number) => <PodiumRank rank={rank} label={String(rank)} />,
                        },
                        {
                            key: 'rankLastWeek',
                            dataIndex: 'rankLastWeek',
                            width: 60,
                            hidden: !(isCurrentSeason() || isAllTime),
                            render: (_, record) => {
                                const evolution = getRankEvolution(record);
                                return evolution === 'new' ? (
                                    <SeasonStatsNewText>New</SeasonStatsNewText>
                                ) : (
                                    <DeltaIndicator delta={evolution} />
                                );
                            },
                        },
                        {
                            key: 'name',
                            title: 'Nom',
                            render: (_, player: GlobalStats) => (
                                <LinkPlayer
                                    player={
                                        {
                                            id: player.playerId,
                                            lastname: player.lastname,
                                            firstname: player.firstname,
                                        } as Player
                                    }
                                    showFullLastName
                                />
                            ),
                        },
                        {
                            key: 'elo',
                            title: 'Elo',
                            width: 80,
                            align: 'center',
                            defaultSortOrder: 'descend',
                            sorter: (a, b) => compareNullableNumbers(a.currentElo, b.currentElo),
                            dataIndex: 'currentElo',
                            render: (variable) => (
                                <Tag variant={'outlined'}>
                                    <SeasonStatsEloText>{variable}</SeasonStatsEloText>
                                </Tag>
                            ),
                        },
                        {
                            title: 'Diff 7j',
                            hidden: !(isCurrentSeason() || isAllTime),
                            sorter: (a, b) => compareNullableNumbers(getEloDelta(a), getEloDelta(b)),
                            render: (_, record) => <DeltaIndicator delta={getEloDelta(record)} />,
                        },
                        {
                            key: 'count',
                            title: 'Nb. match',
                            dataIndex: 'totalMatches',
                            sorter: (a, b) => a.totalMatches - b.totalMatches,
                        },
                        {
                            key: 'win',
                            title: 'Victoire',
                            sorter: (a, b) => a.wins - b.wins,
                            dataIndex: 'wins',
                        },
                        {
                            key: 'lose',
                            title: 'Défaite',
                            sorter: (a, b) => a.losses - b.losses,
                            dataIndex: 'losses',
                        },
                        {
                            key: 'winrate',
                            title: 'Ratio',
                            dataIndex: 'winRate',
                            sorter: (a, b) => a.winRate - b.winRate,
                            render: (variable) => (variable * 100).toFixed(0) + '%',
                        },
                        {
                            key: 'lastMatches',
                            dataIndex: 'lastMatches',
                            title: 'Dernier matches',
                            hidden: !(isCurrentSeason() || isAllTime),
                            render: (variable?: boolean[]) => renderLastMatches(variable),
                        },
                    ]}
                />

                <Typography.Title level={4}>
                    {isAllTime
                        ? 'Joueurs non classés (moins de 10 matchs ou aucun match récent)'
                        : 'Joueurs non classé (-10 matchs)'}
                </Typography.Title>

                <Table
                    size={'small'}
                    dataSource={playerData.filter((player) => player.rank === 0)}
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    rowKey={(record) => record.playerId}
                    columns={[
                        {
                            key: 'tag',
                            width: 50,
                            hidden: !isAllTime,
                            render: (_, player) =>
                                getUnrankedTag(player) === 'new' ? <Tag>Nouveau</Tag> : <Tag>Inactif</Tag>,
                        },
                        {
                            key: 'name',
                            title: 'Nom',
                            render: (_, player: GlobalStats) => (
                                <LinkPlayer
                                    player={
                                        {
                                            id: player.playerId,
                                            lastname: player.lastname,
                                            firstname: player.firstname,
                                        } as Player
                                    }
                                    showFullLastName
                                />
                            ),
                        },
                        {
                            key: 'elo',
                            title: 'Elo',
                            render: (_, player) =>
                                isAllTime && player.currentElo !== null ? (
                                    <Tag variant={'outlined'}>
                                        <SeasonStatsEloText>{player.currentElo}</SeasonStatsEloText>
                                    </Tag>
                                ) : (
                                    <Tag variant={'outlined'}>
                                        <SeasonStatsBlurredEloText>1500</SeasonStatsBlurredEloText>
                                    </Tag>
                                ),
                            dataIndex: 'currentElo',
                        },
                        {
                            key: 'count',
                            title: 'Nb. match',
                            dataIndex: 'totalMatches',
                            defaultSortOrder: 'descend',
                            sorter: (a, b) => a.totalMatches - b.totalMatches,
                        },
                        {
                            key: 'win',
                            title: 'Victoire',
                            sorter: (a, b) => a.wins - b.wins,
                            dataIndex: 'wins',
                        },
                        {
                            key: 'lose',
                            title: 'Défaite',
                            sorter: (a, b) => a.losses - b.losses,
                            dataIndex: 'losses',
                        },
                        {
                            key: 'winrate',
                            title: 'Ratio',
                            dataIndex: 'winRate',
                            sorter: (a, b) => a.winRate - b.winRate,
                            render: (variable) => (variable * 100).toFixed(0) + '%',
                        },
                        {
                            key: 'lastMatches',
                            dataIndex: 'lastMatches',
                            title: 'Dernier matches',
                            hidden: !(isCurrentSeason() || isAllTime),
                            render: (variable?: boolean[]) => renderLastMatches(variable),
                        },
                    ]}
                />
            </FlexFullWidth>
        );
    },
    (prev, next) => prev.year === next.year && prev.quarter === next.quarter
);

SeasonStats.displayName = 'SeasonStats';
