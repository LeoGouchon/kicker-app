import styled from '@emotion/styled';
import { Flex, type FlexProps, Layout, type LayoutProps } from 'antd';

type FullscreenProps = { isFullscreen?: boolean };

type ContentProps = FullscreenProps & { ismobile: boolean };

const isForwardedProp = (prop: string): boolean => prop !== 'isFullscreen' && prop !== 'ismobile';

export const StyledLayout = styled(Layout, { shouldForwardProp: isForwardedProp })<LayoutProps & FullscreenProps>`
    // At least, not exactly: on a very low screen the page can still scroll
    min-height: ${({ isFullscreen }) => (isFullscreen ? '100dvh' : '100vh')};
    max-width: 100vw;
    position: relative;
    display: flex;
    justify-content: center;

    && {
        ${({ isFullscreen }) => isFullscreen && 'background-color: var(--ant-color-bg-container);'}
    }
`;

export const AppContentMainLayout = styled(Layout)<LayoutProps>`
    // Not hidden: it would create a scroll container, and no sticky element could stick to the viewport
    overflow-x: clip;
    min-width: 0;
    max-width: 1440px;
`;

export const AppContentAlertSlot = styled.div`
    // No box of its own: a sticky alert inside sticks along the whole page, and an empty slot leaves no gap
    display: contents;
`;

export const StyledContent = styled(Layout.Content, { shouldForwardProp: isForwardedProp })<ContentProps>`
    ${({ isFullscreen, ismobile }) =>
        isFullscreen
            ? `
        display: flex;
        flex-direction: column;
    `
            : `
        // On large screens, the sider's own margin already sets the left gap
        margin: 0 var(--ant-margin-xs) 0 ${ismobile ? 'var(--ant-margin-xs)' : '0'};
    `}
`;

export const StyledMainContent = styled('div', { shouldForwardProp: isForwardedProp })<ContentProps>`
    padding: ${({ ismobile }) => (ismobile ? '12px 8px' : '24px')};
    min-height: 360px;
    background-color: var(--ant-color-bg-container);
    ${({ isFullscreen }) =>
        isFullscreen
            ? 'flex: 1;'
            : `
        border: 1px solid var(--ant-color-border-secondary);
        border-radius: var(--ant-border-radius-lg);
    `}

    display: flex;
    flex-direction: column;
    gap: ${({ ismobile }) => (ismobile ? '2px' : '16px')};
`;

export const FlexFullWidth = styled(Flex)<FlexProps>`
    width: 100%;
`;
