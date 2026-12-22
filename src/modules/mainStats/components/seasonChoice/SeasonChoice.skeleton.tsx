import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';

import {
    SeasonChoiceCardSkeleton,
    SeasonChoicePreviousSkeleton,
    SeasonChoiceSkeletonWrapper,
    StyledDivider,
} from './SeasonChoice.style.tsx';

// Widths measured on the real cards from the `md` breakpoint up, so the skeleton wraps exactly like them
const ALL_MATCHES_WIDTH = 321;
const CURRENT_SEASON_WIDTH = 327;

type SeasonChoiceSkeletonProps = {
    isVisible: boolean;
};

export const SeasonChoiceSkeleton = ({ isVisible }: SeasonChoiceSkeletonProps) => {
    const isMobile = !useBreakpoint().md;

    return (
        <SeasonChoiceSkeletonWrapper
            isVisible={isVisible}
            role="status"
            aria-label="Chargement des saisons"
            gap={'small'}
            align={'center'}
            wrap
        >
            <SeasonChoiceCardSkeleton active block isMobile={isMobile} desktopWidth={ALL_MATCHES_WIDTH} />
            {!isMobile && <StyledDivider orientation={'vertical'} size={'large'} />}
            <SeasonChoiceCardSkeleton active block isMobile={isMobile} desktopWidth={CURRENT_SEASON_WIDTH} />
            <SeasonChoicePreviousSkeleton active block={!isMobile} isMobile={isMobile} />
        </SeasonChoiceSkeletonWrapper>
    );
};
