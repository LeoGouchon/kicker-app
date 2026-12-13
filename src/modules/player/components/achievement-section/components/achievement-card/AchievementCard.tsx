import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Progress, Typography } from 'antd';
import type { KeyboardEvent } from 'react';

import type { AchievementCode } from '../../../../../../types/PlayerAchievement.type.ts';
import type { AchievementView } from '../../AchievementSection.utils.tsx';
import {
    AchievementCardBadge,
    AchievementCardCompactBody,
    AchievementCardContent,
    AchievementCardHeading,
    AchievementCardIcon,
    AchievementCardIconClip,
    AchievementCardLine,
    AchievementCardNewBadge,
    AchievementCardWrapper,
} from './AchievementCard.style.tsx';

const { Text } = Typography;

type AchievementCardProps = {
    achievement: AchievementView;
    // Low row for mobile, without the icon badge: the date and « Niveau maximal » are left to the detail
    isCompact: boolean;
    onOpen: (code: AchievementCode) => void;
};

export const AchievementCard = ({ achievement, isCompact, onOpen }: AchievementCardProps) => {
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
    const levelText = isObtained ? `Niveau ${level} / ${levelCount}` : 'Non obtenu';
    // At the maximum level there is no next level to reach: the current value stands alone
    const compactScore = isMaxLevel ? value : progress;
    const bar = percent !== null && (
        <Progress
            percent={percent}
            showInfo={false}
            size="small"
            // Neutral at level 0, like the card
            strokeColor={rarityColor ?? 'var(--ant-color-text-tertiary)'}
        />
    );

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
                <AchievementCardIcon icon={definition.icon} rarityColor={rarityColor} isCompact={isCompact} />
            </AchievementCardIconClip>
            {hasRecentUnlock && (
                <AchievementCardNewBadge count="Nouveau" size="small" title="Palier débloqué ces 7 derniers jours" />
            )}
            {isCompact ? (
                <AchievementCardCompactBody vertical>
                    {/* The heading on the left, the level and its score on the right: the heading gives way first */}
                    <Flex justify="space-between" gap="small">
                        <AchievementCardContent vertical>
                            <AchievementCardLine strong type={isObtained ? undefined : 'secondary'}>
                                {definition.name}
                            </AchievementCardLine>
                            <AchievementCardLine type="secondary">{definition.label}</AchievementCardLine>
                        </AchievementCardContent>
                        <Flex vertical align="end" flex="none">
                            <AchievementCardLine>{levelText}</AchievementCardLine>
                            {compactScore !== null && <AchievementCardLine>{compactScore}</AchievementCardLine>}
                        </Flex>
                    </Flex>
                    {bar}
                </AchievementCardCompactBody>
            ) : (
                <>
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
                                <Text>{levelText}</Text>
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
                                        {bar}
                                        <Text>{progress}</Text>
                                    </>
                                )
                            )}
                        </Flex>
                    </AchievementCardContent>
                </>
            )}
        </AchievementCardWrapper>
    );
};
