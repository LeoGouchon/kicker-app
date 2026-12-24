import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Progress, Typography } from 'antd';
import type { KeyboardEvent } from 'react';

import { Glyph } from '../../../../../../components/glyph/Glyph.tsx';
import { NewBadge } from '../../../../../../components/new-badge/NewBadge.style.tsx';
import {
    RarityBadgeGauge,
    RarityBadgeGlyph,
    RarityBadgeLevel,
} from '../../../../../../components/rarity-badge/RarityBadge.style.tsx';
import { ACHIEVEMENT_PROGRESS_HEIGHT } from '../../../../../../constants.tsx';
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
        levelText,
        unlockedAt,
        isMaxLevel,
        value,
        progress,
        percent,
        rarity,
        rarityColor,
        rarityTint,
        hasRecentUnlock,
    } = achievement;
    const isObtained = level > 0;
    const isTop = rarity.tier === 'top';
    // At the maximum level there is no next level to reach: the current value stands alone
    const compactScore = isMaxLevel ? value : progress;
    // The glyph is decorative: the level text next to it is what screen readers read
    const levelBadge = (
        <RarityBadgeLevel rarityColor={rarityColor} isTop={isTop}>
            <RarityBadgeGlyph rarityColor={rarityColor}>
                <Glyph glyph={rarity.glyph} />
            </RarityBadgeGlyph>
            <AchievementCardLine>{levelText}</AchievementCardLine>
        </RarityBadgeLevel>
    );
    // Rank of the level on the level count, always shown; it repeats the level text, so it is hidden from screen
    // readers. getRarity keeps at least 1 step and never more filled steps than the total
    const gauge = (
        <RarityBadgeGauge
            aria-hidden
            steps={rarity.total}
            percent={Math.min(100, (rarity.steps / rarity.total) * 100)}
            strokeColor={rarityColor}
            showInfo={false}
            size="small"
        />
    );
    // Progress towards the next level, in a neutral colour: the rarity is carried by the gauge
    const bar = percent !== null && (
        <Progress
            percent={percent}
            showInfo={false}
            size={{ height: ACHIEVEMENT_PROGRESS_HEIGHT }}
            strokeColor="var(--ant-color-text-secondary)"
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
            rarityTint={rarityTint}
            isTop={isTop}
            onClick={() => onOpen(code)}
            onKeyDown={handleKeyDown}
        >
            <AchievementCardIconClip>
                <AchievementCardIcon
                    icon={definition.icon}
                    rarityColor={rarityColor}
                    rarityTint={rarityTint}
                    isCompact={isCompact}
                />
            </AchievementCardIconClip>
            {hasRecentUnlock && <NewBadge count="Nouveau" size="small" title="Niveau obtenu ces 7 derniers jours" />}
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
                            {levelBadge}
                            {compactScore !== null && <AchievementCardLine>{compactScore}</AchievementCardLine>}
                        </Flex>
                    </Flex>
                    {gauge}
                    {bar}
                </AchievementCardCompactBody>
            ) : (
                <>
                    <AchievementCardBadge rarityColor={rarityColor} isTop={isTop}>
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
                            <Flex justify="space-between" align="center" gap="small" wrap>
                                {levelBadge}
                                {isObtained && unlockedAt && <Text>{unlockedAt}</Text>}
                            </Flex>
                            {gauge}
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
