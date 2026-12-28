import styled from '@emotion/styled';
import { Button, Drawer, Flex, Input, Modal, Skeleton, Typography } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const PlayerPanelDrawer = styled(Drawer)`
    // antd has no token for the size of the close button, too small for a finger
    && .ant-drawer-close {
        width: ${TOUCH_TARGET_SIZE}px;
        height: ${TOUCH_TARGET_SIZE}px;
    }

    && .ant-drawer-header {
        padding: var(--ant-padding-xxs) var(--ant-padding-xs);
    }

    && .ant-drawer-footer {
        padding: var(--ant-padding-xs) var(--ant-padding);
    }

    // No padding below: the list scrolls down to the edge of the panel
    && .ant-drawer-body {
        padding: var(--ant-padding) var(--ant-padding) 0;
    }

    // Smallest phones: the players need the room more than the margins do
    @media (max-width: 359px) {
        && .ant-drawer-body {
            padding: var(--ant-padding-xs) var(--ant-padding-xs) 0;
        }

        && .ant-drawer-footer {
            padding: var(--ant-padding-xs);
        }
    }
`;

export const PlayerPanelModal = styled(Modal)`
    && .ant-modal-close {
        top: var(--ant-padding-xs);
        inset-inline-end: var(--ant-padding-xs);
        width: ${TOUCH_TARGET_SIZE}px;
        height: ${TOUCH_TARGET_SIZE}px;
    }

    // Fixed, so the window neither moves nor shrinks while searching
    && .ant-modal-body {
        height: min(560px, 100dvh - 220px);
    }
`;

export const PlayerPanelContentWrapper = styled(Flex)`
    height: 100%;
    outline: none;
`;

export const PlayerPanelSearchInput = styled(Input)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
        flex-shrink: 0;
    }

    // antd's clear button is as small as its 12px icon: extends what the finger can touch, not what is seen
    && .ant-input-clear-icon {
        position: relative;
    }

    && .ant-input-clear-icon::after {
        position: absolute;
        inset: calc((100% - ${TOUCH_TARGET_SIZE}px) / 2);
        content: '';
    }
`;

export const PlayerPanelList = styled(Flex)`
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    // The buttons keep their width when the scrollbar appears after loading
    scrollbar-gutter: stable;
    // Room for the focus outline, which the scroll container would cut
    margin: 0 -4px;
    padding: 4px 4px var(--ant-padding);
`;

export const PlayerPanelSectionTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const PlayerPanelGrid = styled.div`
    display: grid;
    // Two columns on a phone, three in the window
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: var(--ant-margin-xs);
`;

export const PlayerPanelPlayerButton = styled(Button)`
    // Grows with its content: a full name tells namesakes apart, so it is never cut
    && {
        height: auto;
        min-height: ${TOUCH_TARGET_SIZE}px;
        flex-wrap: wrap;
        justify-content: flex-start;
        gap: var(--ant-margin-xxs);
        padding: var(--ant-padding-xxs) var(--ant-padding-xs);
        overflow-wrap: anywhere;
        text-align: start;
        white-space: normal;
    }

    // The name of a placed player must stay readable
    &&:disabled {
        color: var(--ant-color-text-secondary);
    }
`;

export const PlayerPanelDoneButton = styled(Button)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const PlayerPanelRetryButton = styled(Button)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const PlayerPanelSkeletonButton = styled(Skeleton.Button)`
    && .ant-skeleton-button {
        height: ${TOUCH_TARGET_SIZE}px;
    }
`;
