import { Button, Flex, Grid, Result, Spin, type StatisticProps } from 'antd';
import { Navigate, useParams } from 'react-router-dom';

import { TitleWithoutMargin } from '../../components/typography/Typography.style.tsx';
import { useGetPlayerAchievements } from '../../hooks/api/usePlayerAchievement.ts';
import { useGetPlayerStats } from '../../hooks/useApiEndPoint/useStats.ts';
import { ROUTES } from '../../routes/constant.ts';
import { getCurrentSeason } from '../../utils/currentSeason.ts';
import { AchievementSection } from './components/achievement-section/AchievementSection.tsx';
import { EloEvolution } from './components/EloEvolution.tsx';
import { GameHistory } from './components/GameHistory.tsx';
import { OpponentList } from './components/OpponentList.tsx';
import { PartnerList } from './components/PartnerList.tsx';
import { PlayerMainColumn, PlayerSideColumn, PlayerStatColumn, SmallCardStat } from './Player.style.tsx';
import { findSeasonStats, getStatsSummary, isPlayerId } from './Player.utils.tsx';

const { useBreakpoint } = Grid;

// The summaries are already formatted strings ("54%", "—", "???"): no digit grouping on ELO values
const showAsIs: StatisticProps['formatter'] = (value) => value;

export const Player = () => {
    const { uuid } = useParams();
    // No API call until the id is known to be a whole UUID
    const playerId = isPlayerId(uuid) ? uuid : undefined;
    const { data, isPending, isError, refetch } = useGetPlayerStats({ playerId });
    const achievementsQuery = useGetPlayerAchievements(playerId);

    const screens = useBreakpoint();
    const isMobile = !screens.md;

    if (!playerId) {
        return <Navigate to={ROUTES.NOT_FOUND} />;
    }

    if (isError) {
        return (
            <Result
                status="error"
                title="Impossible de charger la fiche du joueur"
                extra={
                    <Button type="primary" onClick={() => refetch()}>
                        Réessayer
                    </Button>
                }
            />
        );
    }

    if (isPending) {
        return <Spin />;
    }

    const allTimeSummary = getStatsSummary(data.allTimeStats);
    const seasonSummary = getStatsSummary(findSeasonStats(data.seasonalStats, getCurrentSeason()));

    return (
        <Flex gap={'middle'} vertical={isMobile} wrap={!isMobile}>
            <PlayerMainColumn vertical gap={'large'} isMobile={isMobile}>
                <Flex gap={'small'} align={isMobile ? 'start' : 'center'} wrap>
                    {/* Borderless and shadowless (theme): the name reads as a heading, not a card */}
                    <SmallCardStat variant={'borderless'}>
                        <TitleWithoutMargin>
                            {data.firstname} {data.lastname}
                        </TitleWithoutMargin>
                    </SmallCardStat>
                    <SmallCardStat title="% Victoire">
                        <Flex gap={'middle'}>
                            <PlayerStatColumn title="Général" value={allTimeSummary.winRate} formatter={showAsIs} />
                            <PlayerStatColumn title="Saison" value={seasonSummary.winRate} formatter={showAsIs} />
                        </Flex>
                    </SmallCardStat>
                    <SmallCardStat title="ELO actuel">
                        <Flex gap={'middle'}>
                            <PlayerStatColumn title="Général" value={allTimeSummary.elo} formatter={showAsIs} />
                            <PlayerStatColumn title="Saison" value={seasonSummary.elo} formatter={showAsIs} />
                        </Flex>
                    </SmallCardStat>
                </Flex>
                {/* Keyed by player: moving to another player's page resets the open detail */}
                <AchievementSection
                    key={playerId}
                    achievements={achievementsQuery.data}
                    isPending={achievementsQuery.isPending}
                    error={achievementsQuery.error}
                    onRetry={() => achievementsQuery.refetch()}
                />
                <EloEvolution seasonalStats={data.seasonalStats} allTimeStats={data.allTimeStats} />
                <GameHistory />
            </PlayerMainColumn>
            <PlayerSideColumn vertical gap={'small'} isMobile={isMobile}>
                <PartnerList data={data.statsPerPartner} />
                <OpponentList data={data.statsPerOpponent} />
            </PlayerSideColumn>
        </Flex>
    );
};
