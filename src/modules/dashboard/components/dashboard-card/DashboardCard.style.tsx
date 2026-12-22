import styled from '@emotion/styled';
import { Card } from 'antd';

type DashboardCardRootProps = {
    flex: number;
    isDisabled: boolean;
    isInteractive: boolean;
    focusColor: string;
};

const STYLE_ONLY_PROPS = new Set<PropertyKey>(['flex', 'isDisabled', 'isInteractive', 'focusColor']);

export const DashboardCardRoot = styled(Card, {
    shouldForwardProp: (prop) => !STYLE_ONLY_PROPS.has(prop),
})<DashboardCardRootProps>`
    && {
        flex: ${({ flex }) => flex};
        cursor: ${({ isDisabled, isInteractive }) => {
            if (isDisabled) return 'not-allowed';
            return isInteractive ? 'pointer' : 'default';
        }};
        opacity: ${({ isDisabled }) => (isDisabled ? 0.55 : 1)};
        border-style: ${({ isDisabled }) => (isDisabled ? 'dashed' : 'solid')};
    }

    ${({ isDisabled, isInteractive }) =>
        isInteractive &&
        !isDisabled &&
        `
        &&:hover {
            border-color: var(--ant-color-text);
        }
    `}

    /* Inside a Panel the card's own --ant-color-primary is the panel ink, which can match the page:
       the outline takes the surrounding theme's primary instead (see focusColor). */
    &&:focus-visible {
        outline: var(--ant-line-width-focus) solid ${({ focusColor }) => focusColor};
        outline-offset: 2px;
    }
`;
