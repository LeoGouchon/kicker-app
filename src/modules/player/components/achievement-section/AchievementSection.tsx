import { faChevronDown, faChevronUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Card, Empty, Flex, Grid, Result, Skeleton, Typography } from 'antd';
import { useId, useState } from 'react';

import {
    ACHIEVEMENT_CODES,
    type AchievementCode,
    type PlayerAchievement,
} from '../../../../types/PlayerAchievement.type.ts';
import { isMissingResourceError } from '../../../../utils/apiError.ts';
import { useGridColumnCount } from '../../hooks/useGridColumnCount.ts';
import {
    AchievementSectionGrid,
    AchievementSectionTitle,
    AchievementSectionWrapper,
} from './AchievementSection.style.tsx';
import {
    getShowMoreLabel,
    getVisibleCount,
    isNoneObtained,
    sortByLevel,
    toAchievementViews,
} from './AchievementSection.utils.tsx';
import { AchievementCardSkeleton } from './components/achievement-card/AchievementCard.skeleton.tsx';
import { AchievementCard } from './components/achievement-card/AchievementCard.tsx';
import { AchievementDetail } from './components/achievement-detail/AchievementDetail.tsx';

const { Text } = Typography;
const { useBreakpoint } = Grid;

type AchievementSectionProps = {
    achievements: PlayerAchievement[] | undefined;
    isPending: boolean;
    error: Error | null;
    onRetry: () => void;
};

export const AchievementSection = ({ achievements, isPending, error, onRetry }: AchievementSectionProps) => {
    const titleId = useId();
    const gridId = useId();
    const [openCode, setOpenCode] = useState<AchievementCode | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    // State rather than a ref object: the grid is measured again when the skeleton gives way to the cards
    const [grid, setGrid] = useState<HTMLDivElement | null>(null);
    const columnCount = useGridColumnCount(grid);
    const isCompact = !useBreakpoint().md;

    // A missing route (backend not deployed yet) or player is not a failure: the section is simply hidden
    if (isMissingResourceError(error)) return null;

    const views = achievements ? sortByLevel(toAchievementViews(achievements)) : [];
    const collapsedCount = getVisibleCount(views.length, columnCount, isCompact);
    const hiddenCount = views.length - collapsedCount;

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
            const skeletonCount = getVisibleCount(ACHIEVEMENT_CODES.length, columnCount, isCompact);

            return (
                <>
                    <AchievementSectionGrid ref={setGrid} isCompact={isCompact}>
                        {ACHIEVEMENT_CODES.slice(0, skeletonCount).map((code) =>
                            isCompact ? (
                                // About as low as a compact row: one line, spaced by the margins of its list
                                <Card key={code} size="small">
                                    <Skeleton active title={false} paragraph={{ rows: 1 }} />
                                </Card>
                            ) : (
                                <AchievementCardSkeleton key={code} />
                            )
                        )}
                    </AchievementSectionGrid>
                    {/* Room for the « Voir plus » button of the loaded section, so that nothing moves below it */}
                    {skeletonCount < ACHIEVEMENT_CODES.length && (
                        <Flex justify="center">
                            <Skeleton.Button active />
                        </Flex>
                    )}
                </>
            );
        }

        if (views.length === 0) {
            return <Empty description="Aucun succès à afficher" />;
        }

        return (
            <>
                {isNoneObtained(views) && <Text type="secondary">Aucun succès obtenu pour l'instant</Text>}
                <AchievementSectionGrid ref={setGrid} id={gridId} isCompact={isCompact}>
                    {views.slice(0, isExpanded ? views.length : collapsedCount).map((view) => (
                        <AchievementCard
                            key={view.code}
                            achievement={view}
                            isCompact={isCompact}
                            onOpen={setOpenCode}
                        />
                    ))}
                </AchievementSectionGrid>
                {hiddenCount > 0 && (
                    <Flex justify="center">
                        <Button
                            aria-expanded={isExpanded}
                            aria-controls={gridId}
                            icon={<FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />}
                            iconPlacement="end"
                            onClick={() => setIsExpanded(!isExpanded)}
                        >
                            {isExpanded ? 'Voir moins' : getShowMoreLabel(hiddenCount)}
                        </Button>
                    </Flex>
                )}
            </>
        );
    };

    return (
        <AchievementSectionWrapper aria-labelledby={titleId} aria-busy={isPending}>
            <AchievementSectionTitle level={4} id={titleId}>
                Succès
            </AchievementSectionTitle>
            {renderBody()}
            {/* Outside the body: a failed refetch keeps the data, so the open detail stays until the user closes it */}
            <AchievementDetail
                achievement={views.find(({ code }) => code === openCode) ?? null}
                isCompact={isCompact}
                onClose={() => setOpenCode(null)}
            />
        </AchievementSectionWrapper>
    );
};
