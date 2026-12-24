import styled from '@emotion/styled';
import { Button, Flex } from 'antd';

const TOUCH_TARGET_SIZE = 44;
const PLAYER_ZONE_MIN_HEIGHT = 96;
// No goal left to note: the room goes to the alert that says so
const LOCKED_PLAYER_ZONE_MIN_HEIGHT = 64;
const SWAP_BUTTON_WIDTH = 72;
const PLAYER_ZONES_GAP = 8;
// What the swap button covers of each zone
const SWAP_OFFSET = (TOUCH_TARGET_SIZE - PLAYER_ZONES_GAP) / 2;

export const TeamControlsWrapper = styled(Flex)`
    min-width: 0;
`;

export const TeamControlsPlayers = styled.div`
    position: relative;
    display: grid;
    flex: 1;
    // Equal heights, so that the swap button stays between the two zones even when a name takes two lines
    grid-auto-rows: 1fr;
    gap: ${PLAYER_ZONES_GAP}px;
`;

type TeamControlsPlayerButtonProps = {
    isMobile: boolean;
    isCulpritAsked: boolean;
    isLocked: boolean;
    swapSide?: 'top' | 'bottom';
};

const STYLE_ONLY_PROPS = new Set<PropertyKey>(['isMobile', 'isCulpritAsked', 'isLocked', 'swapSide']);

export const TeamControlsPlayerButton = styled(Button, {
    shouldForwardProp: (prop) => !STYLE_ONLY_PROPS.has(prop),
})<TeamControlsPlayerButtonProps>`
    && {
        width: 100%;
        height: auto;
        min-height: ${({ isLocked }) => (isLocked ? LOCKED_PLAYER_ZONE_MIN_HEIGHT : PLAYER_ZONE_MIN_HEIGHT)}px;
        padding: var(--ant-padding-xxs);
        ${({ swapSide }) => swapSide && `padding-${swapSide}: ${SWAP_OFFSET}px;`}
        font-size: ${({ isMobile }) => (isMobile ? 'var(--ant-font-size-lg)' : 'var(--ant-font-size-heading-3)')};
        line-height: 1.25;
        white-space: normal;
    }

    // Same colours in every state: those of a hovered or disabled default button are made for a light surface
    &&&:is(:enabled, :enabled:hover, :enabled:active, :disabled) {
        border: 2px solid
            ${({ isCulpritAsked }) => (isCulpritAsked ? 'var(--kicker-player-zone-selected)' : 'transparent')};
        background-color: var(--kicker-player-zone-bg);
        color: var(--kicker-player-zone-on);
    }

    &&&:enabled:is(:hover, :active) {
        border-color: ${({ isCulpritAsked }) =>
            isCulpritAsked ? 'var(--kicker-player-zone-selected)' : 'var(--kicker-player-zone-on-secondary)'};
    }

    &&&:disabled {
        opacity: 0.35;
    }
`;

export const TeamControlsPlayer = styled.span`
    display: flex;
    flex-direction: column;
    min-width: 0;
    overflow-wrap: anywhere;
`;

export const TeamControlsPosition = styled.span`
    font-size: var(--ant-font-size-sm);
    font-weight: normal;
    line-height: 1.4;
    color: var(--kicker-player-zone-on-secondary);
`;

export const TeamControlsSwapButton = styled(Button)`
    && {
        position: absolute;
        top: 50%;
        left: 50%;
        z-index: 1;
        width: ${SWAP_BUTTON_WIDTH}px;
        height: ${TOUCH_TARGET_SIZE}px;
        border-radius: var(--ant-border-radius);
        transform: translate(-50%, -50%);
    }
`;

export const TeamControlsGoalButton = styled(Button)`
    && {
        height: auto;
        min-height: ${TOUCH_TARGET_SIZE}px;
        // The longest label only just fits half of a small phone
        padding: 0 var(--ant-padding-xxs);
        white-space: normal;
    }
`;
