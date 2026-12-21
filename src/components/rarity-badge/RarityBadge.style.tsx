import styled from '@emotion/styled';
import { Progress } from 'antd';

import { getRarityTint } from './RarityBadge.utils.tsx';

type RarityProps = { rarityColor: string };

// Share of the rarity colour in the background of a badge
const BADGE_TINT_PERCENT = 15;

// Square in the colour of a level on the rarity scale; each use sets its size
export const RarityBadge = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: var(--ant-border-radius-sm);
    color: ${({ rarityColor }) => rarityColor};
    background-color: ${({ rarityColor }) => getRarityTint(rarityColor, BADGE_TINT_PERCENT)};
`;

// Level of an achievement: its rarity glyph then the level text, which keeps the colour of the text
export const RarityBadgeLevel = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--ant-margin-xxs);
    padding-inline: var(--ant-padding-xxs) var(--ant-padding-xs);
    border-radius: var(--ant-border-radius-sm);
    background-color: ${({ rarityColor }) => getRarityTint(rarityColor, BADGE_TINT_PERCENT)};
`;

// Only the glyph takes the rarity colour: a graphic, never text
export const RarityBadgeGlyph = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    display: inline-flex;
    color: ${({ rarityColor }) => rarityColor};
`;

// Steps gauge of the level rank, stretched to the available width. antd gives each step a fixed inline width (2 px
// with size="small"), which only a selector on its steps can override: hence .ant-progress-steps-item
export const RarityBadgeGauge = styled(Progress)`
    && {
        display: block;
        margin-block: var(--ant-margin-xxs);
        margin-inline: 0;
    }

    && .ant-progress-steps-item {
        flex: 1 1 0;
    }
`;
