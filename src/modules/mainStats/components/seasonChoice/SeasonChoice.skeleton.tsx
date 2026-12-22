import { Skeleton } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';

import { SeasonChoiceSkeletonWrapper, StyledDivider } from './SeasonChoice.style.tsx';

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
            <Skeleton.Button active block={isMobile} />
            {!isMobile && <StyledDivider orientation={'vertical'} size={'large'} />}
            <Skeleton.Button active block={isMobile} />
            <Skeleton.Input active />
        </SeasonChoiceSkeletonWrapper>
    );
};
