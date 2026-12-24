import styled from '@emotion/styled';
import { Button, Flex, Typography } from 'antd';
import { Link } from 'react-router-dom';

const TOUCH_TARGET_SIZE = 44;

export const MatchSummaryWrapper = styled(Flex)`
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    padding-bottom: env(safe-area-inset-bottom);
`;

export const MatchSummaryTitle = styled(Typography.Title)`
    && {
        margin: 0;
        text-align: center;
    }

    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

export const MatchSummaryTeam = styled(Flex)`
    min-width: 0;
`;

export const MatchSummaryScorers = styled.ul`
    display: flex;
    flex-direction: column;
    gap: var(--ant-margin-xs);
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const MatchSummaryScorer = styled.li`
    display: flex;
    // The count goes below a long name, which is never cut
    flex-wrap: wrap;
    column-gap: var(--ant-margin-xxs);
`;

export const MatchSummaryScorerName = styled.span`
    min-width: 0;
    overflow-wrap: anywhere;
`;

export const MatchSummaryScorerCount = styled.span`
    margin-inline-start: auto;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
`;

export const MatchSummaryNoGoal = styled(Typography.Text)`
    text-align: center;
`;

export const MatchSummaryButton = styled(Button)`
    && {
        height: auto;
        min-height: ${TOUCH_TARGET_SIZE}px;
        white-space: normal;
    }
`;

export const MatchSummaryHistoryLink = styled(Link)`
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: ${TOUCH_TARGET_SIZE}px;
    color: var(--ant-color-link);
    text-decoration: underline;
`;
