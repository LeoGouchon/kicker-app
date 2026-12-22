import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Flex, Progress, Typography } from 'antd';

import { Glyph } from '../../../../../../components/glyph/Glyph.tsx';
import {
    RarityBadgeGauge,
    RarityBadgeGlyph,
    RarityBadgeLevel,
} from '../../../../../../components/rarity-badge/RarityBadge.style.tsx';
import { ACHIEVEMENT_PROGRESS_HEIGHT } from '../../../../../../constants.tsx';
import { type AchievementView, getRarityColor } from '../../AchievementSection.utils.tsx';
import {
    AchievementDetailBadge,
    AchievementDetailLabel,
    AchievementDetailLevel,
    AchievementDetailLevels,
    AchievementDetailMarker,
    AchievementDetailModal,
    AchievementDetailPanel,
    AchievementDetailSubtitle,
    AchievementDetailValue,
} from './AchievementDetail.style.tsx';

const { Text } = Typography;

type AchievementDetailProps = {
    achievement: AchievementView | null;
    isCompact: boolean;
    onClose: () => void;
};

export const AchievementDetail = ({ achievement, isCompact, onClose }: AchievementDetailProps) => (
    // No close icon: its label is in English, the app has no French antd locale
    <AchievementDetailModal
        isCompact={isCompact}
        open={achievement !== null}
        onCancel={onClose}
        closable={false}
        title={
            achievement && (
                <Flex gap="middle" align="center">
                    <AchievementDetailBadge
                        rarityColor={achievement.rarityColor}
                        isTop={achievement.rarity.tier === 'top'}
                    >
                        <FontAwesomeIcon icon={achievement.definition.icon} />
                    </AchievementDetailBadge>
                    <Flex vertical>
                        <span>{achievement.definition.name}</span>
                        <AchievementDetailLabel type="secondary">{achievement.definition.label}</AchievementDetailLabel>
                    </Flex>
                </Flex>
            )
        }
        footer={<Button onClick={onClose}>Fermer</Button>}
    >
        {achievement && (
            <Flex vertical gap="middle">
                <Text>{achievement.definition.description}</Text>
                <AchievementDetailPanel
                    rarityColor={achievement.rarityColor}
                    rarityTint={achievement.rarityTint}
                    isTop={achievement.rarity.tier === 'top'}
                >
                    <Flex justify="space-between" align="end" gap="small" wrap>
                        {achievement.value !== null && (
                            <Flex vertical>
                                <Text type="secondary">Valeur actuelle</Text>
                                <AchievementDetailValue strong>{achievement.value}</AchievementDetailValue>
                            </Flex>
                        )}
                        {/* The glyph is decorative: the level text next to it is what screen readers read */}
                        <RarityBadgeLevel
                            rarityColor={achievement.rarityColor}
                            isTop={achievement.rarity.tier === 'top'}
                        >
                            <RarityBadgeGlyph rarityColor={achievement.rarityColor}>
                                <Glyph glyph={achievement.rarity.glyph} />
                            </RarityBadgeGlyph>
                            <Text strong>{achievement.levelText}</Text>
                        </RarityBadgeLevel>
                    </Flex>
                    {/* Same gauge as the card, hidden from screen readers for the same reason */}
                    <RarityBadgeGauge
                        aria-hidden
                        steps={achievement.rarity.total}
                        percent={Math.min(100, (achievement.rarity.steps / achievement.rarity.total) * 100)}
                        strokeColor={achievement.rarityColor}
                        showInfo={false}
                        size="small"
                    />
                    {achievement.isMaxLevel ? (
                        <Text>Niveau maximal atteint</Text>
                    ) : (
                        <>
                            {achievement.percent !== null && (
                                <Progress
                                    percent={achievement.percent}
                                    showInfo={false}
                                    size={{ height: ACHIEVEMENT_PROGRESS_HEIGHT }}
                                    strokeColor="var(--ant-color-text-secondary)"
                                />
                            )}
                            {achievement.nextGoal && <Text type="secondary">{achievement.nextGoal}</Text>}
                        </>
                    )}
                </AchievementDetailPanel>
                <Flex vertical gap="small">
                    <AchievementDetailSubtitle level={5}>Niveaux</AchievementDetailSubtitle>
                    <AchievementDetailLevels>
                        {achievement.levels.map(({ level, rarity, threshold, unlockedAt, unlockedShare }) => {
                            // Reached by its number, like its rarity: a level at or below the level of the achievement
                            const isReached = rarity.tier !== 'none';

                            return (
                                <AchievementDetailLevel key={level}>
                                    {/* Each reached level shows its own glyph and colour of the rarity scale */}
                                    <AchievementDetailMarker
                                        rarityColor={getRarityColor(rarity)}
                                        isTop={rarity.tier === 'top'}
                                    >
                                        <Glyph glyph={rarity.glyph} />
                                    </AchievementDetailMarker>
                                    <Flex vertical flex={1}>
                                        <Text strong={isReached} type={isReached ? undefined : 'secondary'}>
                                            {`Niveau ${level}`}
                                        </Text>
                                        <Text type="secondary">{`${threshold} · ${unlockedShare}`}</Text>
                                    </Flex>
                                    {isReached ? (
                                        unlockedAt && <Text>{unlockedAt}</Text>
                                    ) : (
                                        <Text type="secondary">Non obtenu</Text>
                                    )}
                                </AchievementDetailLevel>
                            );
                        })}
                    </AchievementDetailLevels>
                </Flex>
            </Flex>
        )}
    </AchievementDetailModal>
);
