import { getLiveScore } from '../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch } from '../../utils/live-match/liveMatch.type.ts';
import type { TeamSide } from '../../utils/matchEntry.ts';
import { LiveMatchRecapScore, LiveMatchRecapTeam, LiveMatchRecapWrapper } from './LiveMatchRecap.style.tsx';

type LiveMatchRecapProps = {
    match: KeptLiveMatch;
};

export const LiveMatchRecap = ({ match }: LiveMatchRecapProps) => {
    const score = getLiveScore(match.events);

    const renderTeam = (team: TeamSide) => (
        <LiveMatchRecapTeam role="group" aria-label={`Équipe ${team}`}>
            {[match.players[`player${team}1`], match.players[`player${team}2`]].map(
                (player) => player && <span key={player.id}>{player.label}</span>
            )}
        </LiveMatchRecapTeam>
    );

    return (
        <LiveMatchRecapWrapper>
            {renderTeam('A')}
            <LiveMatchRecapScore>
                {score.A} - {score.B}
            </LiveMatchRecapScore>
            {renderTeam('B')}
        </LiveMatchRecapWrapper>
    );
};
