import { Typography } from 'antd';

import type { Match } from '../../types/Match.type.ts';
import { LinkPlayer } from '../linkPlayer/LinkPlayer.tsx';
import {
    MatchLineContainer,
    MatchLineScore,
    MatchLineScoreValue,
    MatchLineTeam,
    MatchLineTeamDot,
    MatchLineTime,
    MatchLineWrapper,
} from './MatchLine.style.tsx';
import { formatTimeSince } from './MatchLine.utils.tsx';

const { Text } = Typography;

type MatchLineProps = {
    match: Match;
    // Forces the compact layout, which otherwise follows the width of the line itself
    isSmall?: boolean;
};

export const MatchLine = ({ match, isSmall = false }: MatchLineProps) => {
    // The loser's score steps back; a draw keeps both in front
    const isScoreAMuted = match.scoreA < match.scoreB;
    const isScoreBMuted = match.scoreB < match.scoreA;

    return (
        <MatchLineContainer>
            <MatchLineWrapper isCompact={isSmall}>
                <MatchLineTime type="secondary">{formatTimeSince(match.createdAt, new Date())}</MatchLineTime>
                <MatchLineTeam side="A" isCompact={isSmall}>
                    <LinkPlayer player={match.player1A} />
                    {match.player2A && (
                        <>
                            <MatchLineTeamDot type="secondary" isCompact={isSmall}>
                                ·
                            </MatchLineTeamDot>
                            <LinkPlayer player={match.player2A} />
                        </>
                    )}
                </MatchLineTeam>
                <MatchLineScore>
                    <MatchLineScoreValue type={isScoreAMuted ? 'secondary' : undefined}>
                        {match.scoreA}
                    </MatchLineScoreValue>
                    <Text type="secondary">–</Text>
                    <MatchLineScoreValue type={isScoreBMuted ? 'secondary' : undefined}>
                        {match.scoreB}
                    </MatchLineScoreValue>
                </MatchLineScore>
                <MatchLineTeam side="B" isCompact={isSmall}>
                    <LinkPlayer player={match.player1B} />
                    {match.player2B && (
                        <>
                            <MatchLineTeamDot type="secondary" isCompact={isSmall}>
                                ·
                            </MatchLineTeamDot>
                            <LinkPlayer player={match.player2B} />
                        </>
                    )}
                </MatchLineTeam>
            </MatchLineWrapper>
        </MatchLineContainer>
    );
};
