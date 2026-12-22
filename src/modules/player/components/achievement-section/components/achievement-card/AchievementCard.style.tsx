import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Card, Flex, Typography } from 'antd';

import { RarityBadge } from '../../../../../../components/rarity-badge/RarityBadge.style.tsx';
import { getRarityTint, getTopSurfaceGradient } from '../../../../../../components/rarity-badge/RarityBadge.utils.tsx';

type RarityProps = { rarityColor: string };

// Share of the rarity colour in the background, rising with the rank of the level
type TintProps = { rarityTint: number };

type CompactProps = { isCompact: boolean };

// The background icon fades in with the tint: ghosted when not obtained, plain at the top
const ICON_OPACITY_FLOOR = 0.06;
const ICON_OPACITY_PER_TINT = 0.015;

export const AchievementCardWrapper = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'rarityColor' && prop !== 'rarityTint' && prop !== 'isTop',
})<RarityProps & TintProps & { isTop: boolean }>`
    height: 100%;
    cursor: pointer;

    && {
        position: relative;
        /* Keeps the background icon above the card background and below the text */
        isolation: isolate;
        /* A bold outline at the top, in place of a glow: the theme draws no shadow */
        border-width: ${({ isTop }) => (isTop ? 'var(--ant-line-width-bold)' : 'var(--ant-line-width)')};
        border-color: ${({ rarityColor }) => rarityColor};
        background: ${({ rarityColor, rarityTint, isTop }) =>
            isTop ? getTopSurfaceGradient(rarityTint) : getRarityTint(rarityColor, rarityTint)};
    }

    &:focus-visible {
        outline: var(--ant-line-width-focus) solid var(--ant-color-primary);
        outline-offset: 1px;
    }
`;

// Clips the background icon to the card, which itself lets the « Nouveau » badge overflow its edge
export const AchievementCardIconClip = styled.span`
    position: absolute;
    z-index: -1;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    pointer-events: none;
`;

// Background icon behind the text: a quarter of it cut in the top-right corner, or cut by the right edge of a
// compact row, which is too low for the corner
export const AchievementCardIcon = styled(FontAwesomeIcon, {
    shouldForwardProp: (prop) => prop !== 'rarityColor' && prop !== 'rarityTint' && prop !== 'isCompact',
})<RarityProps & TintProps & CompactProps>`
    && {
        position: absolute;
        ${({ isCompact }) =>
            isCompact
                ? `
                    top: 50%;
                    right: calc(var(--ant-control-height) * -0.5);
                    height: calc(var(--ant-control-height) * 2.5);
                    font-size: calc(var(--ant-control-height) * 2.5);
                    transform: translateY(-50%);
                `
                : `
                    top: calc(var(--ant-control-height) * -1);
                    right: calc(var(--ant-control-height) * -1);
                    height: calc(var(--ant-control-height) * 4);
                    font-size: calc(var(--ant-control-height) * 4);
                `}
        color: ${({ rarityColor }) => rarityColor};
        opacity: ${({ rarityTint }) => Math.max(ICON_OPACITY_FLOOR, rarityTint * ICON_OPACITY_PER_TINT)};
        filter: blur(2px);
    }
`;

// Small badge of the same icon, in front of everything, in the top-right corner
export const AchievementCardBadge = styled(RarityBadge)`
    position: absolute;
    top: var(--ant-padding-xs);
    right: var(--ant-padding-xs);
    width: var(--ant-control-height);
    height: var(--ant-control-height);
    font-size: var(--ant-font-size-lg);
`;

// Straddles the top edge of the card, on the left
export const AchievementCardNewBadge = styled(Badge)`
    && {
        position: absolute;
        z-index: 1;
        top: 0;
        left: var(--ant-padding-sm);
        transform: translateY(-50%);
    }

    // antd fills the count with colorError (terracotta = negative only) and has no token for it; an achievement must
    // not use the inverted ink fill of the 1st place either, so the badge is an ink outline on the container.
    && .ant-badge-count {
        background: var(--ant-color-bg-container);
        color: var(--ant-color-text);
        box-shadow: 0 0 0 var(--ant-line-width) var(--ant-color-text);
    }
`;

// Name and label read as one heading: tight lines, kept clear of the badge
export const AchievementCardHeading = styled(Typography.Text)`
    && {
        margin-inline-end: calc(var(--ant-control-height) + var(--ant-margin-xs));
        line-height: 1.15;
    }
`;

export const AchievementCardContent = styled(Flex)`
    min-width: 0;
    overflow-wrap: anywhere;
`;

// One line of a compact row, as tight as the heading of a card and cut by an ellipsis rather than wrapped. CSS
// rather than the ellipsis prop of Typography, which measures every card with a ResizeObserver to offer a tooltip
// that is not needed here
export const AchievementCardLine = styled(Typography.Text)`
    && {
        overflow: hidden;
        line-height: 1.15;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`;

// Text of a compact row above its bar, with a little room for the descenders
export const AchievementCardCompactBody = styled(Flex)`
    gap: var(--ant-margin-xxs);
`;

export const AchievementCardSkeletonBody = styled.div`
    position: relative;
`;

// Out of sight and of the accessibility tree, but still in the layout: they set the height of the skeleton card
export const AchievementCardSkeletonLines = styled(Flex)`
    visibility: hidden;
`;

// Drawn over the hidden lines, centred, without adding to their height; what would overflow them is cut
export const AchievementCardSkeletonOverlay = styled.div`
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
`;
