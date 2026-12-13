import { faCheck, faLock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Flex, Progress, Typography } from 'antd';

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
                    <AchievementDetailBadge rarityColor={achievement.rarityColor}>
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
                <AchievementDetailPanel rarityColor={achievement.rarityColor}>
                    <Flex justify="space-between" align="end" gap="small" wrap>
                        {achievement.value !== null && (
                            <Flex vertical>
                                <Text type="secondary">Valeur actuelle</Text>
                                <AchievementDetailValue strong>{achievement.value}</AchievementDetailValue>
                            </Flex>
                        )}
                        <Text strong>
                            {achievement.level > 0
                                ? `Niveau ${achievement.level} / ${achievement.levelCount}`
                                : 'Non obtenu'}
                        </Text>
                    </Flex>
                    {achievement.isMaxLevel ? (
                        <Text>Niveau maximal atteint</Text>
                    ) : (
                        <>
                            {achievement.percent !== null && (
                                <Progress
                                    percent={achievement.percent}
                                    showInfo={false}
                                    // Neutral at level 0, like the card
                                    strokeColor={achievement.rarityColor ?? 'var(--ant-color-text-tertiary)'}
                                />
                            )}
                            {achievement.nextGoal && <Text type="secondary">{achievement.nextGoal}</Text>}
                        </>
                    )}
                </AchievementDetailPanel>
                <Flex vertical gap="small">
                    <AchievementDetailSubtitle level={5}>Niveaux</AchievementDetailSubtitle>
                    <AchievementDetailLevels>
                        {achievement.levels.map(({ level, threshold, unlockedAt, unlockedShare }) => {
                            const isReached = unlockedAt !== null;

                            return (
                                <AchievementDetailLevel key={level}>
                                    {/* Each reached level shows its own colour of the rarity scale */}
                                    <AchievementDetailMarker rarityColor={isReached ? getRarityColor(level) : null}>
                                        <FontAwesomeIcon icon={isReached ? faCheck : faLock} />
                                    </AchievementDetailMarker>
                                    <Flex vertical flex={1}>
                                        <Text strong={isReached} type={isReached ? undefined : 'secondary'}>
                                            {`Niveau ${level}`}
                                        </Text>
                                        <Text type="secondary">{`${threshold} · ${unlockedShare}`}</Text>
                                    </Flex>
                                    <Text type={isReached ? undefined : 'secondary'}>{unlockedAt ?? 'Non obtenu'}</Text>
                                </AchievementDetailLevel>
                            );
                        })}
                    </AchievementDetailLevels>
                </Flex>
            </Flex>
        )}
    </AchievementDetailModal>
);
