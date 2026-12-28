import styled from '@emotion/styled';

export const GameScore = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
    font-family: var(--kicker-font-display);
    font-size: ${({ isMobile }) => (isMobile ? 48 : 96)}px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.1;
    text-align: center;

    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;
