import { Button, Card, Empty, Result, Typography } from 'antd';
import { useId, useState } from 'react';

import {
    ACHIEVEMENT_CODES,
    type AchievementCode,
    type PlayerAchievement,
} from '../../../../types/PlayerAchievement.type.ts';
import { isMissingResourceError } from '../../../../utils/apiError.ts';
import {
    AchievementSectionGrid,
    AchievementSectionTitle,
    AchievementSectionWrapper,
} from './AchievementSection.style.tsx';
import { isNoneObtained, toAchievementViews } from './AchievementSection.utils.tsx';
import { AchievementCard } from './components/achievement-card/AchievementCard.tsx';
import { AchievementDetail } from './components/achievement-detail/AchievementDetail.tsx';

const { Text } = Typography;

type AchievementSectionProps = {
    achievements: PlayerAchievement[] | undefined;
    isPending: boolean;
    error: Error | null;
    onRetry: () => void;
};

export const AchievementSection = ({ achievements, isPending, error, onRetry }: AchievementSectionProps) => {
    const titleId = useId();
    const [openCode, setOpenCode] = useState<AchievementCode | null>(null);

    // A missing route (backend not deployed yet) or player is not a failure: the section is simply hidden
    if (isMissingResourceError(error)) return null;

    const views = achievements ? toAchievementViews(achievements) : [];

    const renderBody = () => {
        if (error) {
            return (
                <Result
                    status="error"
                    title="Impossible de charger les succès"
                    extra={
                        <Button type="primary" onClick={onRetry}>
                            Réessayer
                        </Button>
                    }
                />
            );
        }

        if (isPending) {
            return (
                <AchievementSectionGrid>
                    {ACHIEVEMENT_CODES.map((code) => (
                        <Card key={code} loading size="small" />
                    ))}
                </AchievementSectionGrid>
            );
        }

        if (views.length === 0) {
            return <Empty description="Aucun succès à afficher" />;
        }

        return (
            <>
                {isNoneObtained(views) && <Text type="secondary">Aucun succès obtenu pour l'instant</Text>}
                <AchievementSectionGrid>
                    {views.map((view) => (
                        <AchievementCard key={view.code} achievement={view} onOpen={setOpenCode} />
                    ))}
                </AchievementSectionGrid>
                <AchievementDetail
                    achievement={views.find(({ code }) => code === openCode) ?? null}
                    onClose={() => setOpenCode(null)}
                />
            </>
        );
    };

    return (
        <AchievementSectionWrapper aria-labelledby={titleId} aria-busy={isPending}>
            <AchievementSectionTitle level={4} id={titleId}>
                Succès
            </AchievementSectionTitle>
            {renderBody()}
        </AchievementSectionWrapper>
    );
};
