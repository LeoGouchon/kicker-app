import styled from '@emotion/styled';
import { Alert } from 'antd';
import { Link } from 'react-router-dom';

const TOUCH_TARGET_SIZE = 44;

type SaveFeedbackAlertProps = {
    isMobile: boolean;
};

export const SaveFeedbackAlert = styled(Alert, {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<SaveFeedbackAlertProps>`
    && {
        position: sticky;
        top: var(--ant-margin-xs);
        // Above the score buttons, below antd's popups
        z-index: 10;
        min-height: ${TOUCH_TARGET_SIZE}px;
        // Aligned with the content of the page: on large screens, the sider's own margin already sets the left gap
        margin: 0 var(--ant-margin-xs) var(--ant-margin-xs)
            ${({ isMobile }) => (isMobile ? 'var(--ant-margin-xs)' : '0')};
        padding: 0 0 0 var(--ant-padding-sm);
        border-radius: var(--ant-border-radius-lg);
    }

    // antd derives its success background from the text green, a dull grey-green in light mode
    &&.ant-alert-success {
        background-color: var(--kicker-positive-bg);
    }

    &&.ant-alert-success :is(.ant-alert-icon, .ant-alert-title, .ant-alert-close-icon, a) {
        color: var(--kicker-positive-on);
    }

    // No antd prop or token for the padding of the text alone, nor for the size of the close button
    && .ant-alert-section {
        padding: var(--ant-padding-xs) 0;
    }

    && .ant-alert-close-icon {
        flex-shrink: 0;
        width: ${TOUCH_TARGET_SIZE}px;
        height: ${TOUCH_TARGET_SIZE}px;
        margin: 0;
        color: inherit;
    }
`;

export const SaveFeedbackHistoryLink = styled(Link)`
    display: flex;
    align-items: center;
    height: ${TOUCH_TARGET_SIZE}px;
    padding: 0 var(--ant-padding-xs);
    color: var(--ant-color-link);
    text-decoration: underline;
`;
