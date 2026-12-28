import styled from '@emotion/styled';
import { Button } from 'antd';
import { Link } from 'react-router-dom';

const TOUCH_TARGET_SIZE = 44;

export const PendingScoreTitle = styled.div`
    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

export const PendingScoreHistoryLink = styled(Link)`
    display: flex;
    align-items: center;
    min-height: ${TOUCH_TARGET_SIZE}px;
    color: var(--ant-color-link);
    text-decoration: underline;
`;

export const PendingScoreButton = styled(Button)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;
