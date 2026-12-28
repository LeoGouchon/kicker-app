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
    type TeamSize,
} from '../../utils/matchEntry.ts';
import { PlayerPanelSteps } from './components/player-panel-steps/PlayerPanelSteps.tsx';
import {
    PlayerPanelContentWrapper,
    PlayerPanelDoneButton,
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
// Nearly the whole screen of a small phone, but still in reach of the thumb on a tall one
const DRAWER_HEIGHT = 'min(100% - 24px, 720px)';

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
    slot: PlayerSlotName;
    teamSize: TeamSize;
    getSlotName: (slot: PlayerSlotName) => string;
    players: ReturnType<typeof useGetAllPlayers>;
    matches: ReturnType<typeof useGetMatches>;
    placedPlayers: PlacedPlayers;
    onSelect: (playerId: string) => void;
    onSlotChange: (slot: PlayerSlotName) => void;
    onRemove: (slot: PlayerSlotName) => void;
};

const PlayerPanelContent = ({
    slot,
    teamSize,
    getSlotName,
    players,
    matches,
    placedPlayers,
    onSelect,
    onSlotChange,
    onRemove,
}: PlayerPanelContentProps) => {
    const title = `Équipe ${getSlotTeam(slot)}, ${getSlotName(slot).toLowerCase()}`;
    const { latest: latestChoices, others: otherChoices } = buildPlayerChoices(
        players.data ?? [],
        matches.data?.content ?? []
    );
    const labels = new Map([...latestChoices, ...otherChoices].map(({ id, label }) => [id, label]));
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [search, setSearch] = useState('');

    // Never on the search field: it would open the phone keyboard
    useEffect(() => wrapperRef.current?.focus({ preventScroll: true }), []);

    const handleRemove = (removedSlot: PlayerSlotName) => {
        onRemove(removedSlot);
        // The cross disappears with the player and would take the focus with it
        wrapperRef.current?.focus({ preventScroll: true });
    };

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

        if (latestChoices.length + otherChoices.length === 0) return <Empty description="Aucun joueur enregistré" />;

        const latestFound = filterPlayerChoices(latestChoices, search);
        const othersFound = filterPlayerChoices(otherChoices, search);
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
            <PlayerPanelSteps
                onRemove={handleRemove}
                teamSize={teamSize}
                onSlotChange={onSlotChange}
                slot={slot}
                placedPlayers={placedPlayers}
                labels={labels}
                getSlotName={getSlotName}
            />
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

const getDefaultSlotName = (slot: PlayerSlotName): string => `Joueur ${slot.endsWith('1') ? 1 : 2}`;

type PlayerPanelProps = {
    isOpen: boolean;
    slot: PlayerSlotName;
    teamSize: TeamSize;
    getSlotName?: (slot: PlayerSlotName) => string;
    placedPlayers: PlacedPlayers;
    onSelect: (playerId: string) => void;
    onSlotChange: (slot: PlayerSlotName) => void;
    onRemove: (slot: PlayerSlotName) => void;
    onClose: () => void;
    onClosed: () => void;
};

export const PlayerPanel = ({
    isOpen,
    slot,
    teamSize,
    getSlotName = getDefaultSlotName,
    placedPlayers,
    onSelect,
    onSlotChange,
    onRemove,
    onClose,
    onClosed,
}: PlayerPanelProps) => {
    const isMobile = !useBreakpoint().md;
    const [closingsCount, setClosingsCount] = useState(0);
    // Read here rather than in the content, so they load before the panel is first opened
    const players = useGetAllPlayers();
    const matches = useGetMatches(LATEST_MATCHES_PARAMS);

    const handleOpenChange = (isVisible: boolean) => {
        if (isVisible) return;
        setClosingsCount((count) => count + 1);
        onClosed();
    };

    const sharedProps = {
        open: isOpen,
        title: 'Choix des joueurs',
        closable: { 'aria-label': 'Fermer' },
        // The page takes the focus on closing
        focusable: { focusTriggerAfterClose: false },
        afterOpenChange: handleOpenChange,
        // The players are placed as they are chosen: there is nothing left to save
        footer: (
            <PlayerPanelDoneButton block={isMobile} onClick={onClose}>
                Terminé
            </PlayerPanelDoneButton>
        ),
    };

    const content = (
        // The key clears the search and brings the list back to the top for each slot
        <PlayerPanelContent
            key={slot}
            slot={slot}
            teamSize={teamSize}
            getSlotName={getSlotName}
            players={players}
            matches={matches}
            placedPlayers={placedPlayers}
            onSelect={onSelect}
            onRemove={onRemove}
            onSlotChange={onSlotChange}
        />
    );

    // The key resets the panel after each closing; destroyOnHidden would skip afterOpenChange when closed during the opening
    if (!isMobile) {
        return (
            <PlayerPanelModal key={closingsCount} {...sharedProps} centered width={640} onCancel={onClose}>
                {content}
            </PlayerPanelModal>
        );
    }

    return (
        <PlayerPanelDrawer
            key={closingsCount}
            {...sharedProps}
            placement="bottom"
            size={DRAWER_HEIGHT}
            // The content takes the focus on opening
            autoFocus={false}
            onClose={onClose}
        >
            {content}
        </PlayerPanelDrawer>
    );
};
