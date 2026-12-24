import { Flex, Form, type FormProps, Grid } from 'antd';
import { type Ref, useId, useImperativeHandle, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { PlayerPanel } from '../../../../components/player-panel/PlayerPanel.tsx';
import { buildPlayerChoices } from '../../../../components/player-panel/PlayerPanel.utils.tsx';
import { PlayerSlot } from '../../../../components/player-slot/PlayerSlot.tsx';
import { TeamSizePicker } from '../../../../components/team-size-picker/TeamSizePicker.tsx';
import { useUser } from '../../../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { useGetMatches } from '../../../../hooks/useApiEndPoint/useMatch.ts';
import { useGetAllPlayers } from '../../../../hooks/useApiEndPoint/usePlayer.ts';
import { useMatchDraft } from '../../../../hooks/useMatchDraft.ts';
import { usePlayerPlacement } from '../../../../hooks/usePlayerPlacement.ts';
import { ROUTES } from '../../../../routes/constant.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import {
    getPlayerSlots,
    getSlotTeam,
    LATEST_MATCHES_PARAMS,
    type MatchDraft,
    type PlayerSlotName,
    type TeamSide,
    type TeamSize,
} from '../../../../utils/matchEntry.ts';
import {
    CompositionKickOffBar,
    CompositionKickOffButton,
    CompositionPlayerFormItem,
    CompositionTeam,
    CompositionTeamTitle,
    CompositionWrapper,
} from './Composition.style.tsx';

const { useBreakpoint } = Grid;

const getPosition = (slot: PlayerSlotName): 1 | 2 => (slot === 'playerA1' || slot === 'playerB1' ? 1 : 2);

// The first player of a team starts as its attacker; in 1 vs 1 nobody has a position
const getSlotName = (slot: PlayerSlotName, teamSize: TeamSize): string => {
    if (teamSize === 1) return 'Joueur 1';

    return getPosition(slot) === 1 ? 'Attaquant' : 'Défenseur';
};

type CompositionTeamSlotsProps = {
    team: TeamSide;
    teamSize: TeamSize;
    labels: Map<string, string>;
    onOpenSlot: (slot: PlayerSlotName) => void;
};

const CompositionTeamSlots = ({ team, teamSize, labels, onOpenSlot }: CompositionTeamSlotsProps) => {
    const titleId = useId();
    const slots = getPlayerSlots(teamSize).filter((slot) => getSlotTeam(slot) === team);

    return (
        <CompositionTeam vertical gap="small" role="group" aria-labelledby={titleId}>
            <CompositionTeamTitle id={titleId} level={4}>
                Équipe {team}
            </CompositionTeamTitle>
            <Flex gap="small">
                {slots.map((slot) => (
                    <CompositionPlayerFormItem
                        key={slot}
                        name={slot}
                        rules={[
                            { required: true, message: 'Veuillez choisir un joueur' },
                            {
                                // The name is kept with the match: without it, the player cannot be shown
                                validator: (_, playerId?: string) =>
                                    playerId && !labels.has(playerId)
                                        ? Promise.reject(new Error('Joueur introuvable, choisissez-le de nouveau'))
                                        : Promise.resolve(),
                            },
                        ]}
                        // Only at kick-off: removing a player is not a mistake yet
                        validateTrigger={[]}
                    >
                        <PlayerSlot
                            team={team}
                            position={getPosition(slot)}
                            slotName={getSlotName(slot, teamSize)}
                            labels={labels}
                            onOpen={() => onOpenSlot(slot)}
                        />
                    </CompositionPlayerFormItem>
                ))}
            </Flex>
        </CompositionTeam>
    );
};

type CompositionProps = {
    initialTeamSize: TeamSize;
    // What is entered so far, for the other way of entering a match
    draftRef: Ref<MatchDraft>;
};

export const Composition = ({ initialTeamSize, draftRef }: CompositionProps) => {
    const isMobile = !useBreakpoint().md;
    const { user } = useUser();
    const [form] = Form.useForm<MatchDraft>();
    const navigate = useNavigate();
    const initialValues: MatchDraft = { teamSize: initialTeamSize, ...useMatchDraft() };
    const values: MatchDraft = Form.useWatch([], form) ?? initialValues;
    const { teamSize } = values;
    useImperativeHandle(draftRef, () => values);
    const { data: players = [], isFetching: arePlayersFetching } = useGetAllPlayers();
    const { data: latestMatches, isFetching: areMatchesFetching } = useGetMatches(LATEST_MATCHES_PARAMS);
    const kickOffButtonRef = useRef<HTMLButtonElement>(null);

    // Same names as in the panel, players of the latest matches included
    const { latest, others } = buildPlayerChoices(players, latestMatches?.content ?? []);
    const labels = new Map([...latest, ...others].map(({ id, label }) => [id, label]));
    const isMissingName = getPlayerSlots(teamSize).some((slot) => {
        const playerId = values[slot];

        return !!playerId && !labels.has(playerId);
    });

    const { activeSlot, isPanelOpen, openSlot, selectPlayer, removePlayer, closePanel } = usePlayerPlacement(
        form,
        teamSize
    );

    const handlePanelClosed = () => {
        const currentValues = form.getFieldsValue();
        const hasEveryPlayer = getPlayerSlots(teamSize).every((slot) => currentValues[slot]);

        if (hasEveryPlayer) kickOffButtonRef.current?.focus();
        else form.focusField(activeSlot);
    };

    const handleValuesChange = (changedValues: Partial<MatchDraft>) => {
        if (changedValues.teamSize === 1) form.setFieldsValue({ playerA2: undefined, playerB2: undefined });
    };

    // Not scrollToFirstError: antd takes the first field to have appeared, wrong once a second player comes back
    const handleFinishFailed: FormProps<MatchDraft>['onFinishFailed'] = ({ errorFields }) => {
        const firstSlot = getPlayerSlots(teamSize).find((slot) => errorFields.some(({ name }) => name[0] === slot));
        if (firstSlot) form.scrollToField(firstSlot, { focus: true, block: 'center' });
    };

    const handleFinish = (submittedValues: MatchDraft) => {
        // The page is only shown to a signed-in user
        if (!user) return;

        const keptPlayers: KeptLiveMatch['players'] = {};
        for (const slot of getPlayerSlots(submittedValues.teamSize)) {
            const id = submittedValues[slot];
            const label = id && labels.get(id);
            // Already refused by the rules of the form
            if (!id || label === undefined) return;
            keptPlayers[slot] = { id, label };
        }

        // The next match starts from empty slots
        void navigate(ROUTES.LIVE_MATCH, { replace: true, state: null });
        // Refused when another tab already keeps a match: the page then shows that one by itself
        keptLiveMatchStore.start({
            version: 1,
            id: crypto.randomUUID(),
            startedAt: Date.now(),
            starterId: user.id,
            teamSize: submittedValues.teamSize,
            players: keptPlayers,
            events: [],
            delivery: 'none',
            isScoreOnly: false,
        });
    };

    return (
        <>
            <Form
                form={form}
                name="liveMatch"
                layout="vertical"
                initialValues={initialValues}
                onValuesChange={handleValuesChange}
                onFinish={handleFinish}
                onFinishFailed={handleFinishFailed}
            >
                <CompositionWrapper vertical gap="large">
                    <Form.Item name="teamSize" noStyle>
                        <TeamSizePicker />
                    </Form.Item>
                    <CompositionTeamSlots team="A" teamSize={teamSize} labels={labels} onOpenSlot={openSlot} />
                    <CompositionTeamSlots team="B" teamSize={teamSize} labels={labels} onOpenSlot={openSlot} />
                    <CompositionKickOffBar isMobile={isMobile}>
                        <CompositionKickOffButton
                            ref={kickOffButtonRef}
                            type="primary"
                            htmlType="submit"
                            block={isMobile}
                            loading={isMissingName && (arePlayersFetching || areMatchesFetching)}
                        >
                            Coup d'envoi
                        </CompositionKickOffButton>
                    </CompositionKickOffBar>
                </CompositionWrapper>
            </Form>
            <PlayerPanel
                isOpen={isPanelOpen}
                slot={activeSlot}
                getSlotName={(slot) => getSlotName(slot, teamSize)}
                placedPlayers={values}
                teamSize={teamSize}
                onSelect={selectPlayer}
                onSlotChange={openSlot}
                onRemove={removePlayer}
                onClose={closePanel}
                onClosed={handlePanelClosed}
            />
        </>
    );
};
