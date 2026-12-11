import { Button, Flex, Modal, Typography } from 'antd';

import type { AchievementView } from '../../AchievementSection.utils.tsx';

const { Text } = Typography;

type AchievementDetailProps = {
    achievement: AchievementView | null;
    onClose: () => void;
};

export const AchievementDetail = ({ achievement, onClose }: AchievementDetailProps) => (
    // No close icon: its label is in English, the app has no French antd locale
    <Modal
        open={achievement !== null}
        onCancel={onClose}
        closable={false}
        title={achievement?.definition.name}
        footer={<Button onClick={onClose}>Fermer</Button>}
    >
        {achievement && (
            <Flex vertical gap="small">
                <Text type="secondary">{achievement.definition.label}</Text>
                <Text>{achievement.definition.description}</Text>
                {achievement.value !== null && <Text>{`Valeur actuelle : ${achievement.value}`}</Text>}
                {/* Typography styles the native list: antd List is deprecated and Listy is virtualised */}
                <Typography>
                    <ul>
                        {achievement.levels.map(({ level, threshold, unlockedAt }) => (
                            <li key={level}>{`Niveau ${level} · ${threshold} · ${unlockedAt ?? 'Non obtenu'}`}</li>
                        ))}
                    </ul>
                </Typography>
            </Flex>
        )}
    </Modal>
);
