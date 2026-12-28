import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

import { FlexFullWidth } from '../../App.style.tsx';
import { LiveMatchReminder } from '../../components/live-match-reminder/LiveMatchReminder.tsx';
import { TitleWithoutMargin } from '../../components/typography/Typography.style.tsx';
import { UserContext } from '../../context/UserContext.tsx';
import { useOpenLiveMatch } from '../../hooks/useOpenLiveMatch.tsx';
import { type Route, ROUTES } from '../../routes/constant.ts';
import { DashboardCard } from './components/dashboard-card/DashboardCard.tsx';
import { HistorySummaryCard } from './components/HistorySummaryCard.tsx';
import { RankingSummaryCard } from './components/RankingSummaryCard.tsx';
import {
    DashboardActions,
    DashboardCardTitle,
    DashboardGrid,
    DashboardGridContainer,
    DashboardNewBadge,
    DashboardPrimaryCardTitle,
} from './Dashboard.style.tsx';

export const Dashboard = () => {
    const navigate = useNavigate();
    const { user } = useContext(UserContext);
    const openLiveMatch = useOpenLiveMatch();

    const handleCardClick = (route: Route) => {
        navigate(route);
    };

    return (
        <FlexFullWidth vertical gap="large">
            <LiveMatchReminder />
            <TitleWithoutMargin>{user ? `Bonjour ${user.player?.firstname}` : 'Tableau de bord'}</TitleWithoutMargin>
            <DashboardGridContainer>
                <DashboardGrid>
                    <DashboardActions>
                        <DashboardCard tone="forest" onActivate={openLiveMatch}>
                            <DashboardPrimaryCardTitle level={4}>Jouer en direct</DashboardPrimaryCardTitle>
                            <DashboardNewBadge count="Nouveau" size="small" />
                        </DashboardCard>
                        <DashboardCard onActivate={() => handleCardClick(ROUTES.NEW_MATCH)}>
                            <DashboardCardTitle level={4}>Saisir un score</DashboardCardTitle>
                        </DashboardCard>
                        <DashboardCard onActivate={() => handleCardClick(ROUTES.STATS_HELPER)}>
                            <DashboardCardTitle level={4}>Comprendre les points</DashboardCardTitle>
                        </DashboardCard>
                    </DashboardActions>
                    <RankingSummaryCard />
                    <HistorySummaryCard />
                </DashboardGrid>
            </DashboardGridContainer>
        </FlexFullWidth>
    );
};
