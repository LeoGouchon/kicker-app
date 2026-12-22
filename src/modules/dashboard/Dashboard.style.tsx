import styled from '@emotion/styled';
import { Flex, Typography } from 'antd';

export const DashboardCardContent = styled(Flex)`
    min-height: 104px;
`;

export const DashboardCardTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

// Main action of the page: the title takes the action colour of the surrounding panel.
export const DashboardPrimaryCardTitle = styled(DashboardCardTitle)`
    && {
        color: var(--ant-color-primary);
    }
`;

export const RankingSummarySections = styled(Flex)`
    gap: 16px;
    width: 100%;
`;

export const RankingSummaryList = styled.div`
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
`;

export const RankingSummaryRow = styled.div`
    display: grid;
    grid-template-columns: 34px minmax(0, 200px) max-content 50px;
    align-items: center;
    gap: 8px;
    min-height: 24px;
`;

export const HistorySummaryList = styled(Flex)`
    width: 100%;
`;

export const HistorySummaryMatchLine = styled.div`
    padding: 8px 0;
    border-top: 1px solid var(--ant-color-border-secondary);

    &:first-of-type {
        border-top: 0;
        padding-top: 0;
    }
`;
