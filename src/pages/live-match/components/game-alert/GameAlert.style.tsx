import styled from '@emotion/styled';
import { Alert } from 'antd';

type GameAlertWrapperProps = { isMobile: boolean; isSolid: boolean };

export const GameAlertWrapper = styled(Alert, {
    shouldForwardProp: (prop) => prop !== 'isMobile' && prop !== 'isSolid',
})<GameAlertWrapperProps>`
    ${({ isMobile }) =>
        isMobile &&
        `
        // Several warnings must fit above the teams on a small phone
        && {
            padding: var(--ant-padding-xxs) var(--ant-padding-xs);
            font-size: var(--ant-font-size-sm);
            line-height: 1.3;
            // The action goes below the text, which would otherwise be left with a few letters per line
            flex-wrap: wrap;
            row-gap: var(--ant-margin-xxs);
        }

        && .ant-alert-actions {
            flex-basis: 100%;
            margin: 0;
        }
    `}

    ${({ isSolid }) =>
        isSolid &&
        `
        &&& {
            background-color: var(--kicker-negative);
            border-color: var(--kicker-negative);
        }

        // antd colours its icon and its title separately
        &&& :is(.ant-alert-icon, .ant-alert-title) {
            color: var(--kicker-negative-on);
        }
    `}
`;
