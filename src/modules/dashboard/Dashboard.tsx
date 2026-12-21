import { faSquarePlus } from '@fortawesome/free-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

import { FlexFullWidth } from '../../App.style.tsx';
import { TitleWithoutMargin } from '../../components/typography/Typography.style.tsx';
import { UserContext } from '../../context/UserContext.tsx';
import { type Route, ROUTES } from '../../routes/constant.ts';
import { DashboardCard } from './components/dashboard-card/DashboardCard.tsx';
import { HistorySummaryCard } from './components/HistorySummaryCard.tsx';
import { RankingSummaryCard } from './components/RankingSummaryCard.tsx';
import { DashboardCardContent, DashboardCardTitle, DashboardIconWrapper } from './Dashboard.style.tsx';

export const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useContext(UserContext);

    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const handleCardClick = (route: Route) => {
        navigate(route === ROUTES.NEW_MATCH && !user ? ROUTES.PUBLIC_NEW_MATCH : route);
    };

    return (
        <FlexFullWidth vertical gap="large">
            <TitleWithoutMargin>{user ? `Bonjour ${user.player?.firstname}` : 'Tableau de bord'}</TitleWithoutMargin>
            <FlexFullWidth vertical gap={'medium'}>
                <FlexFullWidth gap={'medium'} vertical={isMobile} wrap={!isMobile}>
                    <DashboardCard tone="accent" flex={2} onActivate={() => handleCardClick(ROUTES.NEW_MATCH)}>
                        <DashboardCardContent gap="middle" align={'baseline'}>
                            <Flex justify="space-between" align="flex-start" gap="small">
                                <DashboardIconWrapper align="center" justify="center">
                                    <FontAwesomeIcon icon={faSquarePlus} />
                                </DashboardIconWrapper>
                            </Flex>
                            <DashboardCardTitle level={4}>Enregistrer un nouveau match</DashboardCardTitle>
                        </DashboardCardContent>
                    </DashboardCard>
                    <DashboardCard tone="forest" flex={1} onActivate={() => handleCardClick(ROUTES.STATS_HELPER)}>
                        <DashboardCardContent align={'baseline'} gap={isMobile ? undefined : 'middle'} isCompact>
                            <DashboardCardTitle level={4}>Comprendre les points</DashboardCardTitle>
                        </DashboardCardContent>
                    </DashboardCard>
                </FlexFullWidth>
                <FlexFullWidth gap={'medium'} vertical={isMobile} wrap={!isMobile}>
                    <RankingSummaryCard />
                    <HistorySummaryCard />
                </FlexFullWidth>
            </FlexFullWidth>
        </FlexFullWidth>
    );
};
