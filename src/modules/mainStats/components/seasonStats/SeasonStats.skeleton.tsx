import { Skeleton, Typography } from 'antd';

import { FlexFullWidth } from '../../../../App.style.tsx';
import {
    SeasonStatsSkeletonHeader,
    SeasonStatsSkeletonRow,
    SeasonStatsSkeletonTitleText,
    SeasonStatsSkeletonWrapper,
} from './SeasonStats.style.tsx';
import type { RankingTitles } from './SeasonStats.utils.tsx';

const SKELETON_ROW_COUNT = 12;

type SeasonStatsSkeletonProps = {
    isVisible: boolean;
    /** Titles of the awaited ranking: their bars wrap like the real text, so nothing moves on narrow screens */
    titles: RankingTitles;
};

export const SeasonStatsSkeleton = ({ isVisible, titles }: SeasonStatsSkeletonProps) => (
    <SeasonStatsSkeletonWrapper isVisible={isVisible} role="status" aria-label="Chargement du classement">
        <FlexFullWidth vertical aria-hidden="true">
            <Typography.Title level={2}>
                <SeasonStatsSkeletonTitleText>{titles.season}</SeasonStatsSkeletonTitleText>
            </Typography.Title>
            <Typography.Title level={4}>
                <SeasonStatsSkeletonTitleText>{titles.ranked}</SeasonStatsSkeletonTitleText>
            </Typography.Title>
            <SeasonStatsSkeletonHeader />
            {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
                <SeasonStatsSkeletonRow key={index}>
                    <Skeleton.Button active block size="small" />
                </SeasonStatsSkeletonRow>
            ))}
        </FlexFullWidth>
    </SeasonStatsSkeletonWrapper>
);
