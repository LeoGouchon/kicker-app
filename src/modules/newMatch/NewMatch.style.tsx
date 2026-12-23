import styled from '@emotion/styled';
import { Button, Flex, Form, Input, Segmented } from 'antd';

import type { MatchFormValues } from './NewMatch.type.ts';

const TOUCH_TARGET_SIZE = 44;
// Just wide enough for the 11 scores of a team on one row
const TEAM_MAX_WIDTH = '640px';
// Below this width of its own, a card beside the other could not show its 11 scores: the viewport width says nothing
// about the room left by the sider
const SIDE_BY_SIDE_MIN_WIDTH = '1112px';

export const NewMatchForm = styled(Form<MatchFormValues>)`
    container-type: inline-size;

    // Room for the stuck banner and submit bar, and for a two-line error, when a field takes the focus
    .ant-form-item :is(button, input) {
        scroll-margin-block: 120px calc(120px + env(safe-area-inset-bottom));
    }
`;

export const NewMatchTeams = styled.div`
    display: grid;
    // Not auto: a long name would widen the card beyond the screen
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ant-margin);
    max-width: ${TEAM_MAX_WIDTH};

    @container (min-width: ${SIDE_BY_SIDE_MIN_WIDTH}) {
        grid-template-columns: repeat(2, minmax(0, ${TEAM_MAX_WIDTH}));
        max-width: none;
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

    // antd greys it out as on a plain background: unreadable on the yellow in dark mode
    && .ant-segmented-item-selected.ant-segmented-item-disabled {
        color: var(--ant-segmented-item-selected-color);
    }
`;

export const NewMatchCodeFormItem = styled(Form.Item)`
    && {
        flex: 1;
        margin-bottom: 0;
    }
`;

export const NewMatchCodeRow = styled(Flex)`
    max-width: ${TEAM_MAX_WIDTH};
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
