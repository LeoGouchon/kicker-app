import styled from '@emotion/styled';
import { Button, Flex, Form, Input, Radio, Segmented } from 'antd';

import { FlexFullWidth } from '../../App.style.tsx';
import type { MatchFormValues } from './NewMatch.type.ts';

const TOUCH_TARGET_SIZE = 44;

export const NewMatchForm = styled(Form<MatchFormValues>)`
    // Room for the stuck banner and submit bar, and for a two-line error, when a field takes the focus
    .ant-form-item :is(button, input) {
        scroll-margin-block: 120px calc(120px + env(safe-area-inset-bottom));
    }
`;

export const NewMatchTeamSizeSegmented = styled(Segmented)`
    align-self: flex-start;

    &&.ant-segmented-block {
        align-self: stretch;
    }

    // antd's large size stops at 36px, too small for a finger
    && .ant-segmented-item-label {
        min-height: ${TOUCH_TARGET_SIZE}px;
        line-height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const NewMatchCodeFormItem = styled(Form.Item)`
    && {
        flex: 1;
        margin-bottom: 0;
    }
`;

export const NewMatchCodeInput = styled(Input)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const NewMatchLoginButton = styled(Button)`
    && {
        height: ${TOUCH_TARGET_SIZE}px;
    }
`;

type NewMatchSubmitBarProps = {
    isMobile: boolean;
};

export const NewMatchSubmitBar = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<NewMatchSubmitBarProps>`
    ${({ isMobile }) =>
        isMobile &&
        `
        position: sticky;
        bottom: 0;
        // Above the score buttons, below antd's popups
        z-index: 10;
        padding: var(--ant-padding-xs) 0 calc(var(--ant-padding-xs) + env(safe-area-inset-bottom));
        background-color: var(--ant-color-bg-container);
    `}
`;

export const NewMatchSubmitButton = styled(Button)`
    && {
        height: 48px;
    }
`;

export const NewMatchTeamPanel = styled(FlexFullWidth)`
    background-color: var(--ant-color-bg-layout);
    border-radius: var(--ant-border-radius-lg);
    padding: 8px;
    flex: 1;
`;

export const NewMatchScoreRadioGroup = styled(Radio.Group)`
    display: flex;
    overflow-x: auto;

    /* Doubled selector outranks antd's own font rules on each score button (.ant-radio-button-wrapper). */
    && .ant-radio-button-wrapper {
        font-family: var(--kicker-font-display);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }
`;

export const NewMatchScoreRow = styled(Flex)`
    gap: 8px;
    flex-wrap: wrap;
`;
