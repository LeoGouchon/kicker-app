import styled from '@emotion/styled';
import { Progress } from 'antd';

import { getRarityTint, getTopSurfaceGradient } from './RarityBadge.utils.tsx';

type RarityProps = { rarityColor: string };

// The top of an achievement stands out from every other level
type TopProps = { isTop: boolean };

// Share of the rarity colour in the background of a badge, stronger at the top
const BADGE_TINT_PERCENT = 15;
const TOP_BADGE_TINT_PERCENT = 35;

// The top fades from gold to amber: never a flat yellow, which would read as an action
const getBadgeBackground = (rarityColor: string, isTop: boolean): string =>
    isTop ? getTopSurfaceGradient(TOP_BADGE_TINT_PERCENT) : getRarityTint(rarityColor, BADGE_TINT_PERCENT);

// Square in the colour of a level on the rarity scale; each use sets its size. At the top, the icon is cut out of a
// gold to amber gradient
export const RarityBadge = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor' && prop !== 'isTop',
})<RarityProps & TopProps>`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: var(--ant-border-radius-sm);
    color: ${({ rarityColor, isTop }) => (isTop ? 'var(--kicker-rarity-gold-on)' : rarityColor)};
    background: ${({ rarityColor, isTop }) =>
        isTop
            ? 'linear-gradient(to bottom left, var(--kicker-rarity-gold-from), var(--kicker-rarity-gold-to))'
            : getBadgeBackground(rarityColor, false)};
`;

// Level of an achievement: its rarity glyph then the level text, which keeps the colour of the text
export const RarityBadgeLevel = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor' && prop !== 'isTop',
})<RarityProps & TopProps>`
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--ant-margin-xxs);
    padding-inline: var(--ant-padding-xxs) var(--ant-padding-xs);
    border-radius: var(--ant-border-radius-sm);
    background: ${({ rarityColor, isTop }) => getBadgeBackground(rarityColor, isTop)};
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
