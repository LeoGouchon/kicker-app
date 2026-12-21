import { Empty, Skeleton } from 'antd';
import { useNavigate } from 'react-router-dom';

import { MatchLine } from '../../../components/matchLine/MatchLine.tsx';
import { useGetMatches } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { ROUTES } from '../../../routes/constant.ts';
import {
    DashboardCardContent,
    DashboardCardTitle,
    HistorySummaryList,
    HistorySummaryMatchLine,
} from '../Dashboard.style.tsx';
import { DashboardCard } from './dashboard-card/DashboardCard.tsx';

export const HistorySummaryCard = () => {
    const navigate = useNavigate();
    const { data, isLoading } = useGetMatches({
        page: 0,
        size: 3,
        dateOrder: 'descend',
    });

    const matches = data?.content ?? [];

    let content;
    if (isLoading) {
        content = <Skeleton active paragraph={{ rows: 3 }} title={false} />;
    }

    if (matches.length > 0) {
        content = (
            <HistorySummaryList vertical>
                {matches.map((match) => (
                    <HistorySummaryMatchLine key={match.id}>
                        <MatchLine match={match} isSmall />
                    </HistorySummaryMatchLine>
                ))}
            </HistorySummaryList>
        );
    }

    if (!isLoading && matches.length === 0) {
        content = <Empty description={"Aucun match dans l'historique"} image={Empty.PRESENTED_IMAGE_SIMPLE} />;
    }

    return (
        <DashboardCard flex={1} onActivate={() => navigate(ROUTES.HISTORY)}>
            <DashboardCardContent vertical justify="space-between" gap="middle">
                <DashboardCardTitle level={4}>Historique</DashboardCardTitle>
                {content}
            </DashboardCardContent>
        </DashboardCard>
    );
};
