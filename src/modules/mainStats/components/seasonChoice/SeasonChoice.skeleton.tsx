import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';

import {
    SeasonChoiceAllMatchesSkeleton,
    SeasonChoiceCurrentSeasonSkeleton,
    SeasonChoicePreviousSkeleton,
    SeasonChoiceSkeletonWrapper,
    StyledDivider,
} from './SeasonChoice.style.tsx';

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
            <SeasonChoiceAllMatchesSkeleton active block />
            {!isMobile && <StyledDivider orientation={'vertical'} size={'large'} />}
            <SeasonChoiceCurrentSeasonSkeleton active block />
            <SeasonChoicePreviousSkeleton active block={!isMobile} />
        </SeasonChoiceSkeletonWrapper>
    );
};
