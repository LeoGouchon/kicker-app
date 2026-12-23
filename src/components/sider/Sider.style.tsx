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
    // Keeps the toggle button, which sticks out of the sider, above the page
    z-index: 1;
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
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border-radius: var(--ant-border-radius-lg);
`;

export const SiderMenuArea = styled.div`
    flex: 1;
    min-height: 0;
    // Adds to the first item's own margin, which looks too tight against the rounded corners
    padding-top: calc(var(--ant-padding-xxs) / 2);
    overflow-x: hidden;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--ant-color-border-secondary) transparent;
`;

export const SiderMenu = styled(Menu)<MenuProps>`
    // antd has no token for the selected item's font weight: the active item is bold.
    && .ant-menu-item-selected {
        font-weight: 600;
    }
`;

// The padding leaves room for the focus ring, which the content's hidden overflow would cut
export const SiderAccountArea = styled.div`
    flex-shrink: 0;
    padding: var(--ant-padding-xs);
`;

export const SiderToggleButton = styled(Button)<ButtonProps>`
    && {
        position: absolute;
        // Centred on the first menu item, astride the right edge
        top: 14px;
        inset-inline-end: calc(var(--ant-control-height-sm) / -2);
        z-index: 1;
    }
`;
