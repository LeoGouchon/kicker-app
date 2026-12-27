import { css, keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { Button } from 'antd';

// Below the usual 44px: four rows must leave room for the players on a small phone
const STEP_HEIGHT = 36;
const REMOVE_BUTTON_WIDTH = 36;
// "border: dotted" cannot space its dots. Only the shape comes from here, the colour is a token
const DOTTED_OUTLINE = `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" rx="7" style="width:calc(100% - 2px);height:calc(100% - 2px)" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-dasharray="0 7"/></svg>'
)}")`;
const SHINE_DURATION = '2.4s';

// The front of the dark band leaves first and stretches it, up to a third of the bar. The light line starts almost
// still, then catches up just before the right edge. Both wait out of sight before the next pass.
const lightLine = keyframes`
    from {
        left: -10%;
    }

    75%,
    to {
        left: 440%;
    }
`;

const darkFront = keyframes`
    from {
        right: 110%;
    }

    75%,
    to {
        right: -30%;
    }
`;

// The lime of the bar, darker and more saturated
const getDarkBandColor = (opacity: number): string =>
    `oklch(from var(--kicker-positive-bg) calc(l - 0.12) calc(c + 0.06) h / ${opacity})`;

const LIGHT_LINE_EASING = 'cubic-bezier(0.8, 0, 1, 0.15)';
const DARK_FRONT_EASING = 'cubic-bezier(0.3, 0, 0.8, 0.65)';

export const PlayerPanelStepsList = styled.ol`
    display: grid;
    // Shared by all the rows, so that the arrows stay aligned
    grid-template-columns: auto auto minmax(0, 1fr);
    flex-shrink: 0;
    gap: var(--ant-margin-xxs) var(--ant-margin);
    margin: 0;
    padding: 0;
    list-style: none;

    // Smallest phones: room for a first name on one line
    @media (max-width: 359px) {
        column-gap: var(--ant-margin-xs);
    }
`;

export const PlayerPanelStep = styled.li`
    position: relative;
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
`;

type PlayerPanelStepButtonProps = {
    isCurrent: boolean;
    isPlaced: boolean;
};

export const PlayerPanelStepButton = styled('button', {
    shouldForwardProp: (prop) => prop !== 'isCurrent' && prop !== 'isPlaced',
})<PlayerPanelStepButtonProps>`
    display: grid;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    align-items: center;
    min-height: ${STEP_HEIGHT}px;
    // The name stops where the remove button starts
    padding: 0 ${({ isPlaced }) => (isPlaced ? `${REMOVE_BUTTON_WIDTH}px` : 'var(--ant-padding-sm)')} 0
        var(--ant-padding-sm);
    border: 1px solid transparent;
    border-radius: var(--ant-border-radius);
    background-color: var(--ant-color-bg-layout);
    color: var(--ant-color-text-secondary);
    font: inherit;
    text-align: start;
    cursor: pointer;

    &:hover {
        border-color: var(--ant-color-text);
    }

    ${({ isCurrent, isPlaced }) =>
        !isCurrent &&
        !isPlaced &&
        css`
            background-color: transparent;

            &::before {
                content: '';
                position: absolute;
                inset: 0;
                background-color: var(--ant-color-text-secondary);
                mask: ${DOTTED_OUTLINE};
            }

            &:hover {
                border-color: transparent;
            }

            &:hover::before {
                background-color: var(--ant-color-text);
            }
        `}

    ${({ isCurrent }) =>
        isCurrent &&
        css`
            background-color: var(--kicker-positive-bg);
            color: var(--kicker-positive-on);
            font-weight: 600;
        `}

    &:focus-visible {
        outline: 2px solid var(--ant-color-text);
        outline-offset: 1px;
    }

    position: relative;
    isolation: isolate;
    overflow: hidden;

    ${({ isCurrent }) =>
        isCurrent &&
        css`
            @media (prefers-reduced-motion: no-preference) {
                &::before,
                &::after {
                    content: '';
                    position: absolute;
                    // Above the background of the bar, behind its text
                    z-index: -1;
                    top: 0;
                    bottom: 0;
                    left: -10%;
                }

                &::before {
                    right: 110%;
                    background: linear-gradient(
                        to right,
                        ${getDarkBandColor(0.8)},
                        ${getDarkBandColor(0.3)} 80%,
                        ${getDarkBandColor(0)}
                    );
                    transform: skewX(-30deg);
                    // The same left as the light line, so that they always touch
                    animation:
                        ${lightLine} ${SHINE_DURATION} ${LIGHT_LINE_EASING} infinite,
                        ${darkFront} ${SHINE_DURATION} ${DARK_FRONT_EASING} infinite;
                }

                &::after {
                    width: 15%;
                    background: linear-gradient(to right, transparent, var(--ant-color-white), transparent);
                    opacity: 0.85;
                    // Centred on its left
                    transform: translateX(-50%) skewX(-30deg);
                    animation: ${lightLine} ${SHINE_DURATION} ${LIGHT_LINE_EASING} infinite;
                }
            }
        `}
`;

type PlayerPanelStepRemoveButtonProps = {
    isCurrent: boolean;
};

export const PlayerPanelStepRemoveButton = styled(Button, {
    shouldForwardProp: (prop) => prop !== 'isCurrent',
})<PlayerPanelStepRemoveButtonProps>`
    && {
        position: absolute;
        top: 0;
        right: 0;
        width: ${REMOVE_BUTTON_WIDTH}px;
        height: 100%;
    }

    &&&:is(:enabled, :enabled:hover, :enabled:active) {
        color: ${({ isCurrent }) => (isCurrent ? 'var(--kicker-positive-on)' : 'var(--ant-color-text-secondary)')};
    }
`;

type PlayerPanelStepLabelProps = {
    isMobile: boolean;
};

export const PlayerPanelStepLabel = styled('span', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<PlayerPanelStepLabelProps>`
    // Leaves the width of a phone to the name
    font-size: ${({ isMobile }) => (isMobile ? 'var(--ant-font-size-sm)' : 'inherit')};
`;

export const PlayerPanelStepSeparator = styled.span`
    // Smallest phones: the spaces of a monospaced font are wide, the name needs them more
    @media (max-width: 359px) {
        word-spacing: -5px;
    }
`;

// Wraps rather than being cut: its end tells namesakes apart
export const PlayerPanelStepName = styled.span`
    overflow-wrap: break-word;
`;
