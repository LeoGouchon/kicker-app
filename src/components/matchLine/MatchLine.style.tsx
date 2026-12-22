import styled from '@emotion/styled';
import { Typography } from 'antd';

// Below this width of its own, a line switches to the compact layout, wherever it sits (page beside the sider,
// dashboard card, phone): the viewport width says nothing about the room left to the line
const COMPACT_MAX_WIDTH = '640px';

const COMPACT_AREAS = "'time time time' 'teamA score teamB'";
const COMPACT_COLUMNS = 'minmax(0, 1fr) auto minmax(0, 1fr)';

type CompactProps = { isCompact: boolean };

export const MatchLineContainer = styled.div`
    container-type: inline-size;
    width: 100%;
`;

// One grid per line, with the same fixed columns on every line: the scores of a list sit under each other. The
// empty last column mirrors the time column, so that the score sits at the centre of the line. Compact layout: the time goes on a line of its own above the match, and the names of a team stack
export const MatchLineWrapper = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<CompactProps>`
    display: grid;
    grid-template-areas: ${({ isCompact }) => (isCompact ? COMPACT_AREAS : "'time teamA score teamB .'")};
    grid-template-columns: ${({ isCompact }) =>
        isCompact ? COMPACT_COLUMNS : '13ch minmax(0, 1fr) auto minmax(0, 1fr) 13ch'};
    column-gap: var(--ant-margin-sm);
    row-gap: var(--ant-margin-xxs);
    align-items: center;

    @container (max-width: ${COMPACT_MAX_WIDTH}) {
        grid-template-areas: ${COMPACT_AREAS};
        grid-template-columns: ${COMPACT_COLUMNS};
    }
`;

export const MatchLineTime = styled(Typography.Text)`
    && {
        grid-area: time;
        font-size: var(--ant-font-size-sm);
        white-space: nowrap;
    }
`;

type TeamProps = { side: 'A' | 'B' };

const getTeamEdge = ({ side }: TeamProps): string => (side === 'A' ? 'flex-end' : 'flex-start');

// Each team leans towards the score: team A ends against it, team B starts against it. Compact: names stacked
export const MatchLineTeam = styled('div', {
    shouldForwardProp: (prop) => prop !== 'side' && prop !== 'isCompact',
})<TeamProps & CompactProps>`
    grid-area: ${({ side }) => `team${side}`};
    display: flex;
    flex-direction: ${({ isCompact }) => (isCompact ? 'column' : 'row')};
    column-gap: var(--ant-margin-xs);
    align-items: ${(props) => (props.isCompact ? getTeamEdge(props) : 'center')};
    justify-content: ${getTeamEdge};
    min-width: 0;

    @container (max-width: ${COMPACT_MAX_WIDTH}) {
        flex-direction: column;
        align-items: ${getTeamEdge};
    }
`;

// Only between two names side by side: stacked names need no separator
export const MatchLineTeamDot = styled(Typography.Text, {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<CompactProps>`
    && {
        display: ${({ isCompact }) => (isCompact ? 'none' : 'inline')};
    }

    @container (max-width: ${COMPACT_MAX_WIDTH}) {
        && {
            display: none;
        }
    }
`;

// Fixed width whatever the scores (« 4 – 10 » as wide as « 10 – 6 »): each score is centred in a two-digit cell
// on either side of the dash, so the dash stays in the middle and no score leans to one side. Bold here, so that
// 2ch is measured on the bold digits it holds
export const MatchLineScore = styled.span`
    grid-area: score;
    display: grid;
    grid-template-columns: 2ch auto 2ch;
    column-gap: var(--ant-margin-xs);
    align-items: baseline;
    font-family: var(--kicker-font-display);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: center;
`;

export const MatchLineScoreValue = styled(Typography.Text)`
    && {
        font-family: inherit;
        font-weight: inherit;
    }
`;
