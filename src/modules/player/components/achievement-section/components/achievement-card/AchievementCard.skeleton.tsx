import { Card, Flex, Progress, Skeleton, Typography } from 'antd';

import {
    AchievementCardHeading,
    AchievementCardSkeletonBody,
    AchievementCardSkeletonLines,
    AchievementCardSkeletonOverlay,
} from './AchievementCard.style.tsx';

const { Text } = Typography;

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
                    <Progress percent={0} showInfo={false} size="small" />
                    <Text>&nbsp;</Text>
                </Flex>
            </AchievementCardSkeletonLines>
            <AchievementCardSkeletonOverlay>
                <Skeleton active title={false} paragraph={{ rows: 2 }} />
            </AchievementCardSkeletonOverlay>
        </AchievementCardSkeletonBody>
    </Card>
);
