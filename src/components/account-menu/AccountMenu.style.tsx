import styled from '@emotion/styled';
import { Avatar, Button, Card, Flex, Skeleton, Typography } from 'antd';

// Shared by the button and its skeleton, so that nothing moves when the session is known
const CARD_HEIGHT = 56;
const COMPACT_SIZE = 44;

export const AccountMenuCardButton = styled(Button)`
    && {
        width: 100%;
        height: ${CARD_HEIGHT}px;
        justify-content: flex-start;
        padding: 0 var(--ant-padding-xs);
        border-radius: var(--ant-border-radius-lg);
        text-align: start;
    }
`;

export const AccountMenuCompactButton = styled(Button)`
    && {
        width: ${COMPACT_SIZE}px;
        height: ${COMPACT_SIZE}px;
        padding: 0;
        border-radius: var(--ant-border-radius-lg);
    }
`;

export const AccountMenuAvatar = styled(Avatar)`
    && {
        flex-shrink: 0;
        background-color: var(--ant-color-border-secondary);
        color: var(--ant-color-text);
    }
`;

export const AccountMenuIdentity = styled(Flex)`
    flex: 1;
    min-width: 0;
    line-height: var(--ant-line-height-sm);
`;

export const AccountMenuName = styled(Typography.Text)`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export const AccountMenuRole = styled(Typography.Text)`
    && {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--ant-color-text-secondary);
        font-size: var(--ant-font-size-sm);
        font-weight: normal;
    }
`;

// antd's group title colour is too faint on the forest panel in light mode
export const AccountMenuEmail = styled(Typography.Text)`
    && {
        color: var(--ant-color-text-secondary);
    }
`;

export const AccountMenuSkeletonCard = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<{ isCompact: boolean }>`
    width: ${({ isCompact }) => (isCompact ? `${COMPACT_SIZE}px` : '100%')};
    height: ${({ isCompact }) => (isCompact ? COMPACT_SIZE : CARD_HEIGHT)}px;
    overflow: hidden;
`;

export const AccountMenuSkeletonContent = styled(Flex, {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<{ isCompact: boolean }>`
    height: ${({ isCompact }) => (isCompact ? COMPACT_SIZE : CARD_HEIGHT) - 2}px;
    padding: 0 ${({ isCompact }) => (isCompact ? '0' : 'var(--ant-padding-xs)')};
`;

export const AccountMenuSkeletonLines = styled(Skeleton)`
    // antd has no token for the gap between two lines, too wide for the card's height
    && .ant-skeleton-paragraph > li {
        height: var(--ant-font-size-sm);
    }

    && .ant-skeleton-paragraph > li + li {
        margin-block-start: var(--ant-margin-xxs);
    }
`;
