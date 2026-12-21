import styled from '@emotion/styled';
import { Flex, Typography } from 'antd';

type DashboardCardContentProps = {
    isCompact?: boolean;
};

export const DashboardCardContent = styled(Flex, {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<DashboardCardContentProps>`
    min-height: ${({ isCompact }) => (isCompact ? 'unset' : '104px')};
`;

export const DashboardCardTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const DashboardIconWrapper = styled(Flex)`
    width: 40px;
    height: 40px;
    border-radius: var(--ant-border-radius);
    color: var(--ant-color-text);
    background: var(--ant-color-bg-container);
    flex: 0 0 auto;
    font-size: var(--ant-font-size-lg);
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
