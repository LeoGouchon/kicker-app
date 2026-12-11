import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Card, Flex, Typography } from 'antd';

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
        overflow: hidden;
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

// Background icon in the top-right corner, a quarter of it cut by the card edges, behind the text
export const AchievementCardIcon = styled(FontAwesomeIcon, {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    && {
        position: absolute;
        z-index: -1;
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
export const AchievementCardBadge = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    position: absolute;
    top: var(--ant-padding-xs);
    right: var(--ant-padding-xs);
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--ant-control-height);
    height: var(--ant-control-height);
    border-radius: var(--ant-border-radius-sm);
    font-size: var(--ant-font-size-lg);
    color: ${({ rarityColor }) => rarityColor ?? 'var(--ant-color-text-quaternary)'};
    background-color: ${({ rarityColor }) =>
        rarityColor
            ? `color-mix(in srgb, ${rarityColor} 15%, var(--ant-color-bg-container))`
            : 'var(--ant-color-fill-tertiary)'};
`;

// Name and label read as one heading, kept clear of the badge
export const AchievementCardHeading = styled(Typography.Text)`
    && {
        margin-inline-end: calc(var(--ant-control-height) + var(--ant-margin-xs));
        line-height: 1.3;
    }
`;

export const AchievementCardContent = styled(Flex)`
    min-width: 0;
    overflow-wrap: anywhere;
`;
