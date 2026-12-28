import styled from '@emotion/styled';
import { Typography } from 'antd';

export const TeamColumns = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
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

export const TeamColumnsTitle = styled(Typography.Title)`
    && {
        margin: 0;
        font-size: var(--ant-font-size);
        line-height: 1.4;
        text-align: center;
    }
`;
