import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Progress, Typography } from 'antd';
import type { KeyboardEvent } from 'react';

import type { AchievementCode } from '../../../../../../types/PlayerAchievement.type.ts';
import type { AchievementView } from '../../AchievementSection.utils.tsx';
import {
    AchievementCardContent,
    AchievementCardHeading,
    AchievementCardIconTag,
    AchievementCardWrapper,
} from './AchievementCard.style.tsx';

const { Text } = Typography;

type AchievementCardProps = {
    achievement: AchievementView;
    onOpen: (code: AchievementCode) => void;
};

export const AchievementCard = ({ achievement, onOpen }: AchievementCardProps) => {
    const { code, definition, level, levelCount, unlockedAt, isMaxLevel, value, progress, percent } = achievement;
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
            levelRatio={achievement.levelRatio}
            onClick={() => onOpen(code)}
            onKeyDown={handleKeyDown}
        >
            <Flex gap="small" align="start">
                <AchievementCardIconTag medal={definition.medal} isObtained={isObtained}>
                    <FontAwesomeIcon icon={definition.icon} />
                </AchievementCardIconTag>
                <AchievementCardContent vertical>
                    <AchievementCardHeading strong type={isObtained ? undefined : 'secondary'}>
                        {definition.name}
                    </AchievementCardHeading>
                    <AchievementCardHeading type="secondary">{definition.label}</AchievementCardHeading>
                    <Text>
                        {isObtained
                            ? `Niveau ${level} / ${levelCount}${unlockedAt ? ` · ${unlockedAt}` : ''}`
                            : 'Non obtenu'}
                    </Text>
                    {isMaxLevel ? (
                        <>
                            <Text>Niveau maximal</Text>
                            {value !== null && <Text>{value}</Text>}
                        </>
                    ) : (
                        progress !== null && (
                            <>
                                {percent !== null && <Progress percent={percent} showInfo={false} size="small" />}
                                <Text>{progress}</Text>
                            </>
                        )
                    )}
                </AchievementCardContent>
            </Flex>
        </AchievementCardWrapper>
    );
};
