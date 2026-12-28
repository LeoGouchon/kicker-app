import styled from '@emotion/styled';
import { Flex, Typography } from 'antd';

import { NewBadge } from '../../components/new-badge/NewBadge.style.tsx';

// Below this width of its own, the grid cuts the names of the ranking beside the history: the viewport width says nothing
// about the room left by the sider
const SINGLE_COLUMN_MAX_WIDTH = '930px';
// Room for two player names around the score of the history card
const SIDE_COLUMN_MIN_WIDTH = '340px';

export const DashboardGridContainer = styled.div`
    container-type: inline-size;
    width: 100%;
`;

// One grid for all the cards, so that those of a column stay aligned at every width
export const DashboardGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(${SIDE_COLUMN_MIN_WIDTH}, 1fr);
    gap: var(--ant-margin);

    @container (max-width: ${SINGLE_COLUMN_MAX_WIDTH}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

// The actions share the first row equally, whatever the columns of the cards below
export const DashboardActions = styled.div`
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ant-margin);

    @container (max-width: ${SINGLE_COLUMN_MAX_WIDTH}) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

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

// Light on the forest card, in both modes
export const DashboardNewBadge = styled(NewBadge)`
    && .ant-badge-count {
        background: var(--ant-color-text);
        color: var(--ant-color-bg-container);
        box-shadow: 0 0 0 var(--ant-line-width) var(--ant-color-bg-container);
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
