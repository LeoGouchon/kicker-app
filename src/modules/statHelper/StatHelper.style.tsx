import styled from '@emotion/styled';
import { Flex, Typography } from 'antd';

export const ExplanationSection = styled(Flex)`
    padding: 16px;
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: 8px;
    background: var(--ant-color-fill-quaternary);
`;

export const ExplanationColumns = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 16px;
`;

export const ExplanationBlock = styled(Flex)`
    min-width: 0;
`;

export const ExplanationList = styled.ul`
    margin: 0;
    padding-left: 20px;
`;

export const ExplanationListItem = styled.li`
    margin-bottom: 8px;

    &:last-of-type {
        margin-bottom: 0;
    }
`;

export const InlineFormula = styled(Typography.Text)`
    font-family: var(--ant-font-family-code);
`;

export const StatHelperTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const StatHelperTableHeader = styled(Flex)`
    height: 100%;
`;

// Tints the cell with the result colour; the share grows with the value, from 4 % to 40 % so that the theme text
// stays above 4.5:1 (the dark text on lime falls to 1.5:1 at 84 %)
export const ValueCell = styled.div<{ normalizedValue: number; isGain: boolean; scoreDifference: number }>`
    background-color: ${({ normalizedValue, isGain }) => {
        const value = isGain ? 1 - normalizedValue : normalizedValue;
        const percent = Math.round(4 + value * 36);
        const tone = isGain ? 'var(--kicker-positive)' : 'var(--kicker-negative)';
        return `color-mix(in srgb, ${tone} ${percent}%, transparent)`;
    }};
    ${({ scoreDifference }) => scoreDifference === 0 && 'border-left: 1px solid var(--ant-color-border);'}
`;
