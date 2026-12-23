import styled from '@emotion/styled';
import { Button, Form, Input, Segmented } from 'antd';

import type { MatchFormValues } from './NewMatch.type.ts';

const TOUCH_TARGET_SIZE = 44;
// Just wide enough for the 11 scores of a team on one row
const FORM_MAX_WIDTH = 640;

export const NewMatchForm = styled(Form<MatchFormValues>)`
    max-width: ${FORM_MAX_WIDTH}px;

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
