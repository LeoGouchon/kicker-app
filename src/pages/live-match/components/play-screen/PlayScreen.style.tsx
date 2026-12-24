import styled from '@emotion/styled';
import { Alert, Flex } from 'antd';

type ResponsiveProps = { isMobile: boolean };

export const PlayScreenWrapper = styled.div`
    display: grid;
    flex: 1;
    // The teams get the lower half, unless the warnings need more than the upper one
    grid-template-rows: 1fr 1fr;
    gap: var(--ant-margin-xs);
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding-bottom: env(safe-area-inset-bottom);
    // Two quick taps are two goals, not a zoom
    touch-action: manipulation;
`;

export const PlayScreenResult = styled(Flex)`
    margin: auto 0;
    text-align: center;
`;

export const PlayScreenScore = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<ResponsiveProps>`
    font-family: var(--kicker-font-display);
    font-size: ${({ isMobile }) => (isMobile ? 48 : 96)}px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;

    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

export const PlayScreenQuestion = styled.strong`
    &:focus {
        outline: none;
    }
`;

export const PlayScreenAlerts = styled(Flex)`
    gap: var(--ant-margin-xxs);
`;

type PlayScreenAlertProps = ResponsiveProps & { isSolid?: boolean };

export const PlayScreenAlert = styled(Alert, {
    shouldForwardProp: (prop) => prop !== 'isMobile' && prop !== 'isSolid',
})<PlayScreenAlertProps>`
    ${({ isMobile }) =>
        isMobile &&
        `
        // Several warnings must fit above the teams on a small phone
        && {
            padding: var(--ant-padding-xxs) var(--ant-padding-xs);
            font-size: var(--ant-font-size-sm);
            line-height: 1.3;
        }
    `}

    ${({ isSolid }) =>
        isSolid &&
        `
        &&& {
            background-color: var(--kicker-negative);
            border-color: var(--kicker-negative);
        }

        // antd colours its icon and its title separately
        &&& :is(.ant-alert-icon, .ant-alert-title) {
            color: var(--kicker-negative-on);
        }
    `}
`;

export const PlayScreenTeams = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<ResponsiveProps>`
    position: relative;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${({ isMobile }) => (isMobile ? 28 : 64)}px;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        border-left: 1px solid var(--ant-color-border);
    }
`;
