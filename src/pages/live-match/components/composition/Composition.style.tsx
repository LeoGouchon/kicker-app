import styled from '@emotion/styled';
import { Button, Flex, Form, Typography } from 'antd';

export const CompositionWrapper = styled(Flex)`
    max-width: 640px;

    // Room for the stuck kick-off bar when a slot takes the focus
    .ant-form-item button {
        scroll-margin-block: 120px calc(120px + env(safe-area-inset-bottom));
    }
`;

export const CompositionTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }

    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

export const CompositionTeam = styled(Flex)`
    padding: var(--ant-padding-sm);
    border-radius: var(--ant-border-radius-lg);
    background-color: var(--ant-color-bg-layout);
`;

export const CompositionTeamTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const CompositionPlayerFormItem = styled(Form.Item)`
    && {
        flex: 1;
        min-width: 0;
        margin-bottom: 0;
    }
`;

type CompositionKickOffBarProps = {
    isMobile: boolean;
};

export const CompositionKickOffBar = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<CompositionKickOffBarProps>`
    ${({ isMobile }) =>
        isMobile &&
        `
        position: sticky;
        bottom: 0;
        // Above the slots, below antd's popups
        z-index: 10;
        padding: var(--ant-padding-xs) 0 calc(var(--ant-padding-xs) + env(safe-area-inset-bottom));
        background-color: var(--ant-color-bg-container);
    `}
`;

export const CompositionKickOffButton = styled(Button)`
    && {
        height: 48px;
    }
`;
