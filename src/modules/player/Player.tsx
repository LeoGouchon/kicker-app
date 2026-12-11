import { Button, Flex, Result, Spin, Typography } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';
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
import { SmallCardStat, SmallCardStatNoBorder } from './Player.style.tsx';
import { findSeasonStats, getStatsSummary, isPlayerId } from './Player.utils.tsx';

const { Title, Text } = Typography;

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
            <Flex vertical gap={'large'} style={{ flex: isMobile ? 1 : 3, minWidth: isMobile ? 0 : 'none' }}>
                <Flex gap={'small'} align={isMobile ? 'start' : 'center'} wrap>
                    <SmallCardStatNoBorder variant={'borderless'}>
                        <TitleWithoutMargin>
                            {data.firstname} {data.lastname}
                        </TitleWithoutMargin>
                    </SmallCardStatNoBorder>
                    <SmallCardStat>
                        <Title level={4} style={{ margin: 0 }}>
                            % Victoire
                        </Title>
                        <Flex gap={'middle'}>
                            <Flex vertical style={{ flex: 1 }}>
                                <TitleWithoutMargin>{allTimeSummary.winRate}</TitleWithoutMargin>
                                <Text type="secondary">Général</Text>
                            </Flex>
                            <Flex vertical style={{ flex: 1 }}>
                                <TitleWithoutMargin>{seasonSummary.winRate}</TitleWithoutMargin>
                                <Text type="secondary">Saison</Text>
                            </Flex>
                        </Flex>
                    </SmallCardStat>
                    <SmallCardStat>
                        <Title level={4} style={{ margin: 0 }}>
                            ELO actuel
                        </Title>
                        <Flex gap={'middle'}>
                            <Flex vertical style={{ flex: 1 }}>
                                <TitleWithoutMargin>{allTimeSummary.elo}</TitleWithoutMargin>
                                <Text type="secondary">Général</Text>
                            </Flex>
                            <Flex vertical style={{ flex: 1 }}>
                                <TitleWithoutMargin>{seasonSummary.elo}</TitleWithoutMargin>
                                <Text type="secondary">Saison</Text>
                            </Flex>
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
            </Flex>
            <Flex vertical gap={'small'} style={{ flex: 1, minWidth: isMobile ? 0 : 'none' }}>
                <PartnerList data={data.statsPerPartner} />
                <OpponentList data={data.statsPerOpponent} />
            </Flex>
        </Flex>
    );
};
