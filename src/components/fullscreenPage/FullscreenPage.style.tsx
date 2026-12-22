import styled from '@emotion/styled';
import { Card, Flex, Layout } from 'antd';

import { FlexFullWidth } from '../../App.style.tsx';

export const FullscreenPageWrapper = styled(Layout.Content)`
    width: 100%;

    display: flex;
`;

export const FullscreenPageContent = styled(Flex)`
    flex: 3;
`;

// Recoloured root of the backdrop: an antd component, so the Panel tokens apply to it and its children.
export const FullscreenPageBackdrop = styled(Card)`
    && {
        flex: 2;
        position: relative;
        overflow: hidden;
        border-radius: 0;
    }
`;

export const FullscreenPageBackdropIllustration = styled.svg`
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: var(--ant-padding-xl);
    color: var(--ant-color-border);
`;

export const FullscreenPageForm = styled(Flex)`
    max-width: 400px;
    padding: 32px;
    border-radius: var(--ant-border-radius-lg);
`;

export const FullscreenPageHeader = styled(FlexFullWidth)`
    height: 100%;
    padding: 0 64px;
`;

export const FullscreenPageFooter = styled(FlexFullWidth)`
    height: 100%;
`;
