import { Card, Flex, Progress, Skeleton, Typography } from 'antd';

import { RarityBadgeGauge } from '../../../../../../components/rarity-badge/RarityBadge.style.tsx';
import { ACHIEVEMENT_PROGRESS_HEIGHT } from '../../../../../../constants.tsx';
import {
    AchievementCardHeading,
    AchievementCardSkeletonBody,
    AchievementCardSkeletonLines,
    AchievementCardSkeletonOverlay,
} from './AchievementCard.style.tsx';

const { Text } = Typography;

// Steps of the empty gauge: any count gives the same height
const SKELETON_GAUGE_STEPS = 5;

// Card being loaded: the hidden lines of a card in progress give it the height of a loaded card, under the skeleton
export const AchievementCardSkeleton = () => (
    <Card size="small">
        <AchievementCardSkeletonBody>
            <AchievementCardSkeletonLines vertical gap="small">
                <Flex vertical>
                    <AchievementCardHeading>&nbsp;</AchievementCardHeading>
                    <AchievementCardHeading>&nbsp;</AchievementCardHeading>
                </Flex>
                <Flex vertical>
                    <Text>&nbsp;</Text>
                    <RarityBadgeGauge steps={SKELETON_GAUGE_STEPS} percent={0} showInfo={false} size="small" />
                    <Progress percent={0} showInfo={false} size={{ height: ACHIEVEMENT_PROGRESS_HEIGHT }} />
                    <Text>&nbsp;</Text>
                </Flex>
            </AchievementCardSkeletonLines>
            <AchievementCardSkeletonOverlay>
                <Skeleton active title={false} paragraph={{ rows: 2 }} />
            </AchievementCardSkeletonOverlay>
        </AchievementCardSkeletonBody>
    </Card>
);
