import styled from '@emotion/styled';
import { Button, type ButtonProps, Layout, Menu, type MenuProps, type SiderProps } from 'antd';

type StyledSiderProps = SiderProps & { hasBorder: boolean };

export const StyledSider = styled(Layout.Sider, {
    shouldForwardProp: (prop) => prop !== 'hasBorder',
})<StyledSiderProps>`
    position: sticky;
    top: 8px;
    border-radius: var(--ant-border-radius-lg);
    margin: 8px;
    overflow: hidden;
    height: calc(100dvh - 16px);
    min-height: calc(100dvh - 16px);
    // In dark mode the forest sider is close to the page tint: a thin border sets it apart.
    border: ${({ hasBorder }) => (hasBorder ? '1px solid var(--ant-color-border-secondary)' : 'none')};

    & > .ant-layout-sider-trigger {
        margin-bottom: 8px;
        border-bottom-left-radius: 12px;
        border-bottom-right-radius: 12px;
    }
`;

export const SiderContent = styled.div`
    height: 100%;
    padding-bottom: 32px;
`;

export const SiderMenuArea = styled.div`
    height: 100%;
`;

export const SiderMenu = styled(Menu)<MenuProps>`
    // antd has no token for the selected item's font weight: the active item is bold.
    && .ant-menu-item-selected {
        font-weight: 600;
    }

    // antd only draws the active bar in expanded inline mode: draw the same bar when the sider is collapsed.
    &&.ant-menu-inline-collapsed .ant-menu-item-selected::after {
        content: '';
        position: absolute;
        inset-block: 0;
        inset-inline-end: 0;
        border-inline-end: 3px solid var(--ant-color-text);
    }
`;

export const SiderToggleArea = styled.div`
    height: fit-content;
`;

export const SiderToggleButton = styled(Button)<ButtonProps>`
    padding-bottom: 8px;
`;
