import styled from '@emotion/styled';
import { Alert, Button } from 'antd';
import { Link } from 'react-router-dom';

const TOUCH_TARGET_SIZE = 44;

type LiveMatchReminderAlertProps = {
    isMobile: boolean;
};

// Not sticky: it would cover the banner of a saved match, below it on the same page
export const LiveMatchReminderAlert = styled(Alert, {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<LiveMatchReminderAlertProps>`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
        // Aligned with the content of the page: on large screens, the sider's own margin already sets the left gap
        margin: 0 var(--ant-margin-xs) var(--ant-margin-xs)
            ${({ isMobile }) => (isMobile ? 'var(--ant-margin-xs)' : '0')};
        padding: 0 0 0 var(--ant-padding-sm);
        border-radius: var(--ant-border-radius-lg);
    }

    // No antd prop or token for the padding of the text alone
    && .ant-alert-section {
        padding: var(--ant-padding-xs) 0;
    }
`;

export const LiveMatchReminderLink = styled(Link)`
    display: flex;
    align-items: center;
    height: ${TOUCH_TARGET_SIZE}px;
    padding: 0 var(--ant-padding-sm);
    color: var(--ant-color-link);
    text-decoration: underline;
    white-space: nowrap;
`;

export const LiveMatchReminderButton = styled(Button)`
    && {
        height: ${TOUCH_TARGET_SIZE}px;
        padding: 0 var(--ant-padding-sm);
        text-decoration: underline;
    }
`;
