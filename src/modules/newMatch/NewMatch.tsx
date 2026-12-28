import { App, Form, type FormProps, Grid } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { FlexFullWidth } from '../../App.style.tsx';
import { login } from '../../auth/client.ts';
import { LiveMatchReminder } from '../../components/live-match-reminder/LiveMatchReminder.tsx';
import { MatchModeHeader } from '../../components/match-mode-header/MatchModeHeader.tsx';
import { PageAlert } from '../../components/page-alert/PageAlert.tsx';
import { PlayerPanel } from '../../components/player-panel/PlayerPanel.tsx';
import { buildPlayerChoices } from '../../components/player-panel/PlayerPanel.utils.tsx';
import { SaveFeedback } from '../../components/save-feedback/SaveFeedback.tsx';
import { getSaveOutcomeText, type SaveOutcome } from '../../components/save-feedback/SaveFeedback.utils.tsx';
import { TeamSizePicker } from '../../components/team-size-picker/TeamSizePicker.tsx';
import { useUser } from '../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { useGetMatches } from '../../hooks/useApiEndPoint/useMatch.ts';
import { useGetAllPlayers } from '../../hooks/useApiEndPoint/usePlayer.ts';
import { useMatchDraft } from '../../hooks/useMatchDraft.ts';
import { usePlayerPlacement } from '../../hooks/usePlayerPlacement.ts';
import { ROUTES } from '../../routes/constant.ts';
import type { KeptLiveMatch } from '../../utils/live-match/liveMatch.type.ts';
import { getPlayerSlots, LATEST_MATCHES_PARAMS, type MatchDraft } from '../../utils/matchEntry.ts';
import { TeamCard } from './components/team-card/TeamCard.tsx';
import { useDropMissingPlayers } from './hooks/useDropMissingPlayers.ts';
import { useSubmitMatch } from './hooks/useSubmitMatch.tsx';
import {
    NewMatchCodeFormItem,
    NewMatchCodeInput,
    NewMatchCodeRow,
    NewMatchForm,
    NewMatchLoginButton,
    NewMatchSubmitBar,
    NewMatchSubmitButton,
    NewMatchTeams,
} from './NewMatch.style.tsx';
import type { MatchFormValues } from './NewMatch.type.ts';
import { getPrefilledValues } from './NewMatch.utils.tsx';

const { useBreakpoint } = Grid;

const INITIAL_VALUES: MatchFormValues = { teamSize: 2 };

const FIELDS_IN_SCREEN_ORDER = ['playerA1', 'playerA2', 'scoreA', 'playerB1', 'playerB2', 'scoreB', 'code'] as const;

const EMPTY_ENTRY: Partial<MatchFormValues> = {
    playerA1: undefined,
    playerA2: undefined,
    playerB1: undefined,
    playerB2: undefined,
    scoreA: undefined,
    scoreB: undefined,
};

const readScoreOnlyMatch = (): KeptLiveMatch | undefined => {
    const kept = keptLiveMatchStore.get();

    return kept.status === 'kept' && kept.match.isScoreOnly ? kept.match : undefined;
};

export const NewMatch = () => {
    const isMobile = !useBreakpoint().md;
    const { message } = App.useApp();
    const { authState } = useUser();
    const navigate = useNavigate();
    const draft = useMatchDraft();
    const [form] = Form.useForm<MatchFormValues>();
    // Read once: a change made in another tab must not replace what is being entered
    const [scoreOnlyMatch, setScoreOnlyMatch] = useState(readScoreOnlyMatch);
    const initialValues = scoreOnlyMatch ? getPrefilledValues(scoreOnlyMatch) : { ...INITIAL_VALUES, ...draft };
    const values: MatchFormValues = Form.useWatch([], form) ?? initialValues;
    const { teamSize } = values;
    const [outcome, setOutcome] = useState<SaveOutcome | undefined>(() =>
        // The answer never came, or the page was left before it
        scoreOnlyMatch?.delivery === 'score-unknown' ? { type: 'error', cause: 'no-response' } : undefined
    );
    const { data: players = [] } = useGetAllPlayers();
    const { data: latestMatches } = useGetMatches(LATEST_MATCHES_PARAMS);

    // Same names as in the panel, players of the latest matches included
    const { latest, others } = buildPlayerChoices(players, latestMatches?.content ?? []);
    const labels = new Map(
        // The kept names first: they only serve until the players are loaded
        [...Object.values(scoreOnlyMatch?.players ?? {}), ...latest, ...others].map(({ id, label }) => [id, label])
    );
    const { submit, isSubmitting } = useSubmitMatch(labels, scoreOnlyMatch);
    // While saving, what is on screen must stay what was sent
    useDropMissingPlayers(form, !!scoreOnlyMatch && !isSubmitting);

    const submitButtonRef = useRef<HTMLButtonElement>(null);
    const isDisplayed = useRef(false);
    useEffect(() => {
        isDisplayed.current = true;
        return () => {
            isDisplayed.current = false;
        };
    }, []);

    const dismissOutcome = (type: SaveOutcome['type']) =>
        setOutcome((current) => (current?.type === type ? undefined : current));

    const { activeSlot, isPanelOpen, openSlot, selectPlayer, removePlayer, closePanel } = usePlayerPlacement(form, () =>
        dismissOutcome('success')
    );

    const handlePanelClosed = () => {
        const currentValues = form.getFieldsValue();
        const hasEveryPlayer = getPlayerSlots(currentValues.teamSize).every((slot) => currentValues[slot]);
        const isOnlyScoreBMissing = currentValues.scoreA !== undefined && currentValues.scoreB === undefined;

        if (hasEveryPlayer) form.focusField(isOnlyScoreBMissing ? 'scoreB' : 'scoreA');
        else form.focusField(activeSlot);
    };

    const handleValuesChange = (changedValues: Partial<MatchFormValues>) => {
        dismissOutcome('success');
        if (changedValues.teamSize === 1) form.setFieldsValue({ playerA2: undefined, playerB2: undefined });
    };

    // Not scrollToFirstError: antd takes the first field to have appeared, wrong once a second player or the code comes back
    const handleFinishFailed: FormProps<MatchFormValues>['onFinishFailed'] = ({ errorFields }) => {
        const firstField = FIELDS_IN_SCREEN_ORDER.find((field) => errorFields.some(({ name }) => name[0] === field));
        if (firstField) form.scrollToField(firstField, { focus: true, block: 'center' });
    };

    // With a live match, the entry goes back to its score, as after a reload
    const restartEntry = (match?: KeptLiveMatch) => {
        form.resetFields([...getPlayerSlots(2), 'scoreA', 'scoreB']);
        // The reset alone would bring the players of the live match back
        form.setFieldsValue({ ...EMPTY_ENTRY, ...(match && getPrefilledValues(match)) });
        setScoreOnlyMatch(match);
        // Otherwise a reload would bring back the players chosen on the other tab
        void navigate(ROUTES.NEW_MATCH, { replace: true, state: null });
    };

    const handleAbandoned = () => {
        // The dialog outlives the page: once it is left, emptying the entry would bring the user back to it.
        // And an ordinary entry has nothing to do with the abandoned match
        if (!isDisplayed.current || !scoreOnlyMatch) return;
        setOutcome(undefined);
        restartEntry();
    };

    const getDraft = (): MatchDraft => {
        const { teamSize: draftTeamSize, playerA1, playerA2, playerB1, playerB2 } = form.getFieldsValue();

        return { teamSize: draftTeamSize, playerA1, playerA2, playerB1, playerB2 };
    };

    const handleFinish = async (submittedValues: MatchFormValues) => {
        // Sent with Enter, the focused field is about to be locked and would lose the focus
        submitButtonRef.current?.focus();
        const newOutcome = await submit(submittedValues);
        if (!newOutcome) return;
        // The banner left with the page
        if (!isDisplayed.current) {
            // Nothing was sent, and there is no page left to reload
            if (newOutcome.type === 'error' && newOutcome.cause === 'live-match-changed') return;
            message[newOutcome.type](getSaveOutcomeText(newOutcome, labels));
            return;
        }

        setOutcome(newOutcome);
        if (newOutcome.type === 'success') {
            // Still kept when another match was saved: its score is yet to be sent
            const pendingMatch = readScoreOnlyMatch();
            restartEntry(pendingMatch?.id === scoreOnlyMatch?.id ? pendingMatch : undefined);
        } else if (newOutcome.cause === 'code-refused') {
            form.setFields([{ name: 'code', errors: ["Code d'accès non accepté"] }]);
        }
    };

    return (
        <>
            <LiveMatchReminder onAbandoned={handleAbandoned} isAbandonDisabled={!!scoreOnlyMatch && isSubmitting} />
            {outcome && (
                <PageAlert>
                    <SaveFeedback outcome={outcome} labels={labels} onClose={() => setOutcome(undefined)} />
                </PageAlert>
            )}
            <NewMatchForm
                form={form}
                name="newMatch"
                layout="vertical"
                initialValues={initialValues}
                // What is on screen must stay what was sent
                disabled={isSubmitting}
                onValuesChange={handleValuesChange}
                onSubmitCapture={() => dismissOutcome('error')}
                onFinish={handleFinish}
                onFinishFailed={handleFinishFailed}
            >
                <FlexFullWidth vertical gap="large">
                    <MatchModeHeader mode="score" getDraft={getDraft} />
                    <Form.Item name="teamSize" noStyle>
                        <TeamSizePicker disabled={isSubmitting} />
                    </Form.Item>
                    <NewMatchTeams>
                        <TeamCard team="A" teamSize={teamSize} labels={labels} onOpenSlot={openSlot} />
                        <TeamCard team="B" teamSize={teamSize} labels={labels} onOpenSlot={openSlot} />
                    </NewMatchTeams>
                    {authState === 'anonymous' && (
                        <NewMatchCodeFormItem label="Code d'accès" htmlFor="newMatch_code">
                            <NewMatchCodeRow gap="small">
                                <NewMatchCodeFormItem
                                    name="code"
                                    normalize={(value?: string) => value?.trim().toUpperCase()}
                                    rules={[
                                        { required: true, message: "Veuillez entrer un code d'accès" },
                                        {
                                            pattern: /^[A-Z0-9]{4,64}$/,
                                            message: 'Le code doit contenir 4 à 64 caractères alphanumériques',
                                        },
                                    ]}
                                >
                                    <NewMatchCodeInput size="large" autoComplete="one-time-code" />
                                </NewMatchCodeFormItem>
                                <NewMatchLoginButton type="link" onClick={() => void login()}>
                                    Se connecter
                                </NewMatchLoginButton>
                            </NewMatchCodeRow>
                        </NewMatchCodeFormItem>
                    )}
                    <NewMatchSubmitBar isMobile={isMobile}>
                        <NewMatchSubmitButton
                            ref={submitButtonRef}
                            type="primary"
                            htmlType="submit"
                            block={isMobile}
                            // Not locked with the form: it would lose the focus
                            disabled={false}
                            loading={isSubmitting || authState === 'initializing'}
                        >
                            Enregistrer
                        </NewMatchSubmitButton>
                    </NewMatchSubmitBar>
                </FlexFullWidth>
            </NewMatchForm>
            <PlayerPanel
                isOpen={isPanelOpen}
                slot={activeSlot}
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
