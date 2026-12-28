import styled from '@emotion/styled';
import { Button, Flex } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const PlayScreenWrapper = styled.div`
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ant-margin-xs);
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding-bottom: env(safe-area-inset-bottom);
    // Two quick taps are two goals, not a zoom
    touch-action: manipulation;

    // The room left is shared equally on top of what each part needs: the goal zones stay large on a small phone
    & > * {
        flex: 1 0 auto;
    }
`;

export const PlayScreenResult = styled(Flex)`
    margin: auto 0;
    text-align: center;
`;

export const PlayScreenQuestion = styled.strong`
    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

// Shown in the solid danger alert, where the colours and the focus ring of a default button would not stand out
export const PlayScreenScoreOnlyButton = styled(Button)`
    && {
        height: auto;
        min-height: ${TOUCH_TARGET_SIZE}px;
        padding: 0 var(--ant-padding-xxs);
        white-space: normal;
    }

    &&&:not(:disabled) {
        border-color: var(--kicker-negative-on);
        background-color: var(--kicker-negative);
        color: var(--kicker-negative-on);
        outline-color: var(--kicker-negative-on);
    }

    &&&:not(:disabled):is(:hover, :active) {
        background-color: var(--kicker-negative-on);
        color: var(--kicker-negative);
    }
`;
