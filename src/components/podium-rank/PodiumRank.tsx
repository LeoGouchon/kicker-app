import { PODIUM_TONES } from '../../constants.tsx';
import { type PodiumBoundary, PodiumRankBoundaryLabel, PodiumRankBox } from './PodiumRank.style.tsx';
import { getPodiumTone } from './PodiumRank.utils.tsx';

type PodiumRankProps = {
    rank: number;
    label: string;
    boundary?: PodiumBoundary;
};

const BOUNDARY_LABELS: Record<PodiumBoundary, string> = { top: 'Haut', bottom: 'Bas' };

// The place and the top / bottom label are always written, so the meaning never relies on the colour alone
export const PodiumRank = ({ rank, label, boundary }: PodiumRankProps) => {
    const tone = getPodiumTone(rank);
    // The podium takes priority over the top / bottom outline
    const shownBoundary = tone === PODIUM_TONES.NONE ? boundary : undefined;

    return (
        <>
            <PodiumRankBox tone={tone} boundary={shownBoundary} data-tone={tone} data-boundary={shownBoundary}>
                {label}
            </PodiumRankBox>
            {shownBoundary && <PodiumRankBoundaryLabel>{BOUNDARY_LABELS[shownBoundary]}</PodiumRankBoundaryLabel>}
        </>
    );
};
