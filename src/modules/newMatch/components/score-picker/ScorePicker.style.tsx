import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Radio } from 'antd';

type ScorePickerWrapperProps = {
    hasHiddenScores: boolean;
};

// 11 buttons of 44px, 4px apart
const WHOLE_ROW_MIN_WIDTH = '524px';

export const ScorePickerWrapper = styled('div', {
    shouldForwardProp: (prop) => prop !== 'hasHiddenScores',
})<ScorePickerWrapperProps>`
    container-type: inline-size;
    overflow-x: auto;
    // Kept: without it, a mouse without a horizontal wheel could not reach the first scores
    scrollbar-width: thin;
    scrollbar-color: var(--ant-color-border) transparent;
    // Room for the focus outline, which the scroll container would cut
    margin: -4px;
    padding: 4px;
    ${({ hasHiddenScores }) =>
        hasHiddenScores && 'mask-image: linear-gradient(to right, transparent, var(--ant-color-text) 40px);'}
`;

export const ScorePickerRadioGroup = styled(Radio.Group)`
    display: flex;
    gap: 8px;
    width: max-content;

    // Nested selector: outranks the size, borders and radii antd sets on each button for its joined look
    && .ant-radio-button-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        margin: 0;
        padding: 0;
        border-radius: var(--ant-border-radius);
        font-family: var(--kicker-font-display);
        font-size: 16px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }

    // Tightens the row where it then fits, rather than hiding the first scores
    @container (min-width: ${WHOLE_ROW_MIN_WIDTH}) {
        justify-content: space-between;
        gap: 4px;
        width: 100%;
        max-width: 608px;

        && .ant-radio-button-wrapper {
            flex: 0 1 48px;
            min-width: 44px;
        }
    }

    // Over the whole button: through the label, a tap on a half hidden score would focus the radio and move the row
    && .ant-radio-button {
        z-index: 1;
    }

    && .ant-radio-button-wrapper input {
        display: block;
        width: 100%;
        height: 100%;
        margin: 0;
        scroll-margin-inline: 4px;
        cursor: inherit;
        pointer-events: auto;
    }
`;

// Out of the flow, so the button keeps its size and its centred digits
export const ScorePickerCheckIcon = styled(FontAwesomeIcon)`
    position: absolute;
    top: 4px;
    right: 4px;
    font-size: 10px;
`;
