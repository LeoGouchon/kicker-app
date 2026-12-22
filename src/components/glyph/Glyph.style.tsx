import styled from '@emotion/styled';

// Fixed-width box so the numbers after ▲, ▼ and = line up
export const GlyphWrapper = styled('span')`
    display: inline-block;
    width: 1.2em;
    text-align: center;
    font-family: var(--kicker-font-symbols), var(--ant-font-family);
    line-height: 1;
`;
