import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, Card, Flex, Typography } from 'antd';

import { AchievementSectionRarityBadge } from '../../AchievementSection.style.tsx';

type RarityProps = { rarityColor: string | null };

export const AchievementCardWrapper = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    height: 100%;
    cursor: pointer;

    && {
        position: relative;
        /* Keeps the background icon above the card background and below the text */
        isolation: isolate;
        ${({ rarityColor }) =>
            rarityColor
                ? `
                    border-color: ${rarityColor};
                    background-color: color-mix(in srgb, ${rarityColor} 8%, var(--ant-color-bg-container));
                `
                : 'background-color: var(--ant-color-fill-quaternary);'}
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

// Background icon in the top-right corner, a quarter of it cut by the card edges, behind the text
export const AchievementCardIcon = styled(FontAwesomeIcon, {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    && {
        position: absolute;
        top: calc(var(--ant-control-height) * -1);
        right: calc(var(--ant-control-height) * -1);
        height: calc(var(--ant-control-height) * 4);
        font-size: calc(var(--ant-control-height) * 4);
        color: ${({ rarityColor }) => rarityColor ?? 'var(--ant-color-text-quaternary)'};
        opacity: 0.15;
        filter: blur(2px);
    }
`;

// Small badge of the same icon, in front of everything, in the top-right corner
export const AchievementCardBadge = styled(AchievementSectionRarityBadge)`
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
