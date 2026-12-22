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
import { DashboardCardTitle, DashboardPrimaryCardTitle } from './Dashboard.style.tsx';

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
                    <DashboardCard tone="forest" flex={2} onActivate={() => handleCardClick(ROUTES.NEW_MATCH)}>
                        <DashboardPrimaryCardTitle level={4}>Enregistrer un nouveau match</DashboardPrimaryCardTitle>
                    </DashboardCard>
                    <DashboardCard flex={1} onActivate={() => handleCardClick(ROUTES.STATS_HELPER)}>
                        <DashboardCardTitle level={4}>Comprendre les points</DashboardCardTitle>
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
