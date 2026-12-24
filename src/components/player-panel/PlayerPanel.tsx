import { Empty, Flex, Grid, Result, Skeleton, Tag } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useGetMatches } from '../../hooks/useApiEndPoint/useMatch.ts';
import { useGetAllPlayers } from '../../hooks/useApiEndPoint/usePlayer.ts';
import {
    getPlayerSlots,
    getSlotTeam,
    LATEST_MATCHES_PARAMS,
    type PlacedPlayers,
    type PlayerSlotName,
} from '../../utils/matchEntry.ts';
import {
    PlayerPanelContentWrapper,
    PlayerPanelDrawer,
    PlayerPanelGrid,
    PlayerPanelList,
    PlayerPanelModal,
    PlayerPanelPlayerButton,
    PlayerPanelRetryButton,
    PlayerPanelSearchInput,
    PlayerPanelSectionTitle,
    PlayerPanelSkeletonButton,
} from './PlayerPanel.style.tsx';
import { buildPlayerChoices, filterPlayerChoices, type PlayerChoice } from './PlayerPanel.utils.tsx';

const { useBreakpoint } = Grid;

const SKELETON_BUTTONS_COUNT = 20;

type PlayerPanelSectionProps = {
    title: string;
    choices: PlayerChoice[];
    placedPlayers: PlacedPlayers;
    onSelect: (playerId: string) => void;
};

const PlayerPanelSection = ({ title, choices, placedPlayers, onSelect }: PlayerPanelSectionProps) => {
    if (choices.length === 0) return null;

    return (
        <Flex vertical gap="small" role="group" aria-label={title}>
            <PlayerPanelSectionTitle level={5}>{title}</PlayerPanelSectionTitle>
            <PlayerPanelGrid>
                {choices.map(({ id, label }) => {
                    const placedSlot = getPlayerSlots(2).find((slot) => placedPlayers[slot] === id);

                    return (
                        <PlayerPanelPlayerButton key={id} disabled={!!placedSlot} onClick={() => onSelect(id)}>
                            {placedSlot ? (
                                <>
                                    <del>{label}</del> <Tag variant="outlined">Équipe {getSlotTeam(placedSlot)}</Tag>
                                </>
                            ) : (
                                label
                            )}
                        </PlayerPanelPlayerButton>
                    );
                })}
            </PlayerPanelGrid>
        </Flex>
    );
};

type PlayerPanelContentProps = {
    title: string;
    players: ReturnType<typeof useGetAllPlayers>;
    matches: ReturnType<typeof useGetMatches>;
    placedPlayers: PlacedPlayers;
    onSelect: (playerId: string) => void;
};

const PlayerPanelContent = ({ title, players, matches, placedPlayers, onSelect }: PlayerPanelContentProps) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [search, setSearch] = useState('');

    // Never on the search field: it would open the phone keyboard
    useEffect(() => wrapperRef.current?.focus({ preventScroll: true }), []);

    const handleRetry = () => {
        players.refetch();
        // The button disappears during the loading and would take the focus with it
        wrapperRef.current?.focus();
    };

    const renderPlayers = () => {
        if (players.isError && !players.data) {
            return (
                <Result
                    status="error"
                    title="Impossible de charger les joueurs."
                    extra={
                        <PlayerPanelRetryButton type="primary" onClick={handleRetry}>
                            Réessayer
                        </PlayerPanelRetryButton>
                    }
                />
            );
        }

        // The list can do without the matches: it waits neither for their retries nor for the network to come back
        const isWaitingForMatches =
            !matches.isFetched && matches.failureCount === 0 && matches.fetchStatus !== 'paused';
        if (players.isPending || isWaitingForMatches) {
            return (
                <Flex vertical gap="small">
                    <Skeleton.Input active size="small" />
                    <PlayerPanelGrid>
                        {Array.from({ length: SKELETON_BUTTONS_COUNT }, (_, index) => (
                            <PlayerPanelSkeletonButton key={index} active block />
                        ))}
                    </PlayerPanelGrid>
                </Flex>
            );
        }

        const { latest, others } = buildPlayerChoices(players.data, matches.data?.content ?? []);
        if (latest.length + others.length === 0) return <Empty description="Aucun joueur enregistré" />;

        const latestFound = filterPlayerChoices(latest, search);
        const othersFound = filterPlayerChoices(others, search);
        if (latestFound.length + othersFound.length === 0) return <Empty description="Aucun joueur trouvé" />;

        const sectionProps = { placedPlayers, onSelect };
        return (
            <>
                <PlayerPanelSection title="Derniers à avoir joué" choices={latestFound} {...sectionProps} />
                <PlayerPanelSection title="Tous les joueurs" choices={othersFound} {...sectionProps} />
            </>
        );
    };

    return (
        <PlayerPanelContentWrapper ref={wrapperRef} vertical gap="small" tabIndex={-1} role="group" aria-label={title}>
            <PlayerPanelSearchInput
                size="large"
                allowClear={{ label: 'Effacer la recherche' }}
                aria-label="Rechercher un joueur"
                placeholder="Rechercher un joueur"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />
            <PlayerPanelList vertical gap="middle">
                {renderPlayers()}
            </PlayerPanelList>
        </PlayerPanelContentWrapper>
    );
};

type PlayerPanelProps = {
    isOpen: boolean;
    slot: PlayerSlotName;
    slotName?: string;
    placedPlayers: PlacedPlayers;
    onSelect: (playerId: string) => void;
    onClose: () => void;
    onClosed: () => void;
};

export const PlayerPanel = ({
    isOpen,
    slot,
    slotName = `Joueur ${slot.endsWith('1') ? 1 : 2}`,
    placedPlayers,
    onSelect,
    onClose,
    onClosed,
}: PlayerPanelProps) => {
    const isMobile = !useBreakpoint().md;
    const [closingsCount, setClosingsCount] = useState(0);
    // Read here rather than in the content, so they load before the panel is first opened
    const players = useGetAllPlayers();
    const matches = useGetMatches(LATEST_MATCHES_PARAMS);
    const title = `Équipe ${getSlotTeam(slot)}, ${slotName.toLowerCase()}`;

    const handleOpenChange = (isVisible: boolean) => {
        if (isVisible) return;
        setClosingsCount((count) => count + 1);
        onClosed();
    };

    const sharedProps = {
        open: isOpen,
        title,
        closable: { 'aria-label': 'Fermer' },
        // The page takes the focus on closing
        focusable: { focusTriggerAfterClose: false },
        afterOpenChange: handleOpenChange,
    };

    const content = (
        // The key clears the search and brings the list back to the top for each slot
        <PlayerPanelContent
            key={slot}
            title={title}
            players={players}
            matches={matches}
            placedPlayers={placedPlayers}
            onSelect={onSelect}
        />
    );

    // The key resets the panel after each closing; destroyOnHidden would skip afterOpenChange when closed during the opening
    if (!isMobile) {
        return (
            <PlayerPanelModal
                key={closingsCount}
                {...sharedProps}
                centered
                width={640}
                footer={null}
                onCancel={onClose}
            >
                {content}
            </PlayerPanelModal>
        );
    }

    return (
        <PlayerPanelDrawer
            key={closingsCount}
            {...sharedProps}
            placement="bottom"
            size="85%"
            // The content takes the focus on opening
            autoFocus={false}
            onClose={onClose}
        >
            {content}
        </PlayerPanelDrawer>
    );
};
