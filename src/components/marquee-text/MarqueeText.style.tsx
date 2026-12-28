import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';

const marquee = keyframes`
    from {
        transform: translateX(0);
    }
    to {
        transform: translateX(-50%);
    }
`;

export const MarqueeTextWrapper = styled.div`
    overflow: hidden;
`;

export const MarqueeTextTrack = styled.div`
    @media (prefers-reduced-motion: no-preference) {
        // Two equal columns, each at least as wide as the visible area: half the track is one full turn, without a jump
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: max-content;
        min-width: 200%;
        white-space: nowrap;
        animation: ${marquee} 12s linear infinite;

        [role='alert']:hover &,
        [role='alert']:active & {
            animation-play-state: paused;
        }
    }
`;

export const MarqueeTextCopy = styled.span`
    @media (prefers-reduced-motion: no-preference) {
        padding-inline-end: var(--ant-padding-xl);
    }

    @media (prefers-reduced-motion: reduce) {
        &[aria-hidden='true'] {
            display: none;
        }
    }
`;
