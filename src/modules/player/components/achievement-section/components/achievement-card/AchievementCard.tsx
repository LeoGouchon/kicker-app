import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Progress, Typography } from 'antd';
import type { KeyboardEvent } from 'react';

import type { AchievementCode } from '../../../../../../types/PlayerAchievement.type.ts';
import type { AchievementView } from '../../AchievementSection.utils.tsx';
import {
    AchievementCardBadge,
    AchievementCardContent,
    AchievementCardHeading,
    AchievementCardIcon,
    AchievementCardIconClip,
    AchievementCardNewBadge,
    AchievementCardWrapper,
} from './AchievementCard.style.tsx';

const { Text } = Typography;

type AchievementCardProps = {
    achievement: AchievementView;
    onOpen: (code: AchievementCode) => void;
};

export const AchievementCard = ({ achievement, onOpen }: AchievementCardProps) => {
    const {
        code,
        definition,
        level,
        levelCount,
        unlockedAt,
        isMaxLevel,
        value,
        progress,
        percent,
        rarityColor,
        hasRecentUnlock,
    } = achievement;
    const isObtained = level > 0;

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        // Space would otherwise scroll the page
        event.preventDefault();
        onOpen(code);
    };

    return (
        <AchievementCardWrapper
            size="small"
            role="button"
            tabIndex={0}
            aria-haspopup="dialog"
            rarityColor={rarityColor}
            onClick={() => onOpen(code)}
            onKeyDown={handleKeyDown}
        >
            <AchievementCardIconClip>
                <AchievementCardIcon icon={definition.icon} rarityColor={rarityColor} />
            </AchievementCardIconClip>
            {hasRecentUnlock && (
                <AchievementCardNewBadge count="Nouveau" size="small" title="Palier débloqué ces 7 derniers jours" />
            )}
            <AchievementCardBadge rarityColor={rarityColor}>
                <FontAwesomeIcon icon={definition.icon} />
            </AchievementCardBadge>
            {/* Two groups, closer inside than between them: the heading, then the level and its progress */}
            <AchievementCardContent vertical gap="small">
                <Flex vertical>
                    <AchievementCardHeading strong type={isObtained ? undefined : 'secondary'}>
                        {definition.name}
                    </AchievementCardHeading>
                    <AchievementCardHeading type="secondary">{definition.label}</AchievementCardHeading>
                </Flex>
                <Flex vertical>
                    <Flex justify="space-between" gap="small" wrap>
                        <Text>{isObtained ? `Niveau ${level} / ${levelCount}` : 'Non obtenu'}</Text>
                        {isObtained && unlockedAt && <Text>{unlockedAt}</Text>}
                    </Flex>
                    {isMaxLevel ? (
                        <>
                            <Text>Niveau maximal</Text>
                            {value !== null && <Text>{value}</Text>}
                        </>
                    ) : (
                        progress !== null && (
                            <>
                                {percent !== null && (
                                    <Progress
                                        percent={percent}
                                        showInfo={false}
                                        size="small"
                                        // Neutral at level 0, like the card
                                        strokeColor={rarityColor ?? 'var(--ant-color-text-tertiary)'}
                                    />
                                )}
                                <Text>{progress}</Text>
                            </>
                        )
                    )}
                </Flex>
            </AchievementCardContent>
        </AchievementCardWrapper>
    );
};
