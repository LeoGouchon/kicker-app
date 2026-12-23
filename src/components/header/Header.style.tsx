import styled from '@emotion/styled';
import { Layout, Menu, type MenuProps } from 'antd';

export const StyledHeader = styled(Layout.Header)<{ ismobile: boolean }>`
    background-color: var(--ant-color-bg-container);
    border: 1px solid var(--ant-color-border-secondary);
    border-top: none;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom-left-radius: var(--ant-border-radius-lg);
    border-bottom-right-radius: var(--ant-border-radius-lg);

    gap: 16px;
    margin-bottom: 8px;
    padding: ${({ ismobile }) => (ismobile ? '0 16px' : '0 50px')};
    // On large screens, the sider's own margin already sets the left gap
    margin-left: ${({ ismobile }) => (ismobile ? 'var(--ant-margin-xs)' : '0')};
    margin-right: var(--ant-margin-xs);

    ${({ ismobile }) =>
        ismobile &&
        `
        position: sticky;
        top: 0;
        z-index: 1000;

        border-top: 1px solid var(--ant-color-border-secondary);
        border-top-left-radius: var(--ant-border-radius-lg);
        border-top-right-radius: var(--ant-border-radius-lg);
        margin-top: 8px;
    `}
`;

// Background and border come from the forest panel's Menu tokens.
export const StyledMenu = styled(Menu)<MenuProps>`
    // antd has no token for the selected item's font weight: the active item is bold.
    && .ant-menu-item-selected {
        font-weight: 600;
    }
`;
