import { App, Flex, Form, type FormProps, Grid } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { FlexFullWidth } from '../../App.style.tsx';
import { login } from '../../auth/client.ts';
import { LiveMatchReminder } from '../../components/live-match-reminder/LiveMatchReminder.tsx';
import { PageAlert } from '../../components/page-alert/PageAlert.tsx';
import { PlayerPanel } from '../../components/player-panel/PlayerPanel.tsx';
import { buildPlayerChoices } from '../../components/player-panel/PlayerPanel.utils.tsx';
import { SaveFeedback } from '../../components/save-feedback/SaveFeedback.tsx';
import { getSaveOutcomeText, type SaveOutcome } from '../../components/save-feedback/SaveFeedback.utils.tsx';
import { TeamSizePicker } from '../../components/team-size-picker/TeamSizePicker.tsx';
import { TitleWithoutMargin } from '../../components/typography/Typography.style.tsx';
import { useUser } from '../../context/UserContext.tsx';
import { useGetMatches } from '../../hooks/useApiEndPoint/useMatch.ts';
import { useGetAllPlayers } from '../../hooks/useApiEndPoint/usePlayer.ts';
import { usePlayerPlacement } from '../../hooks/usePlayerPlacement.ts';
import { ROUTES } from '../../routes/constant.ts';
import { getPlayerSlots, LATEST_MATCHES_PARAMS } from '../../utils/matchEntry.ts';
import { TeamCard } from './components/team-card/TeamCard.tsx';
import { useSubmitMatch } from './hooks/useSubmitMatch.tsx';
import {
    NewMatchCodeFormItem,
    NewMatchCodeInput,
    NewMatchCodeRow,
    NewMatchForm,
    NewMatchLiveLink,
    NewMatchLoginButton,
    NewMatchSubmitBar,
    NewMatchSubmitButton,
    NewMatchTeams,
} from './NewMatch.style.tsx';
import type { MatchFormValues } from './NewMatch.type.ts';

const { useBreakpoint } = Grid;

const INITIAL_VALUES: MatchFormValues = { teamSize: 2 };

const FIELDS_IN_SCREEN_ORDER = ['playerA1', 'playerA2', 'scoreA', 'playerB1', 'playerB2', 'scoreB', 'code'] as const;

export const NewMatch = () => {
    const isMobile = !useBreakpoint().md;
    const { message } = App.useApp();
    const { authState } = useUser();
    const [form] = Form.useForm<MatchFormValues>();
    const values: MatchFormValues = Form.useWatch([], form) ?? INITIAL_VALUES;
    const { teamSize } = values;
    const [outcome, setOutcome] = useState<SaveOutcome>();
    const { data: players = [] } = useGetAllPlayers();
    const { data: latestMatches } = useGetMatches(LATEST_MATCHES_PARAMS);

    // Same names as in the panel, players of the latest matches included
    const { latest, others } = buildPlayerChoices(players, latestMatches?.content ?? []);
    const labels = new Map([...latest, ...others].map(({ id, label }) => [id, label]));
    const { submit, isSubmitting } = useSubmitMatch(labels);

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

    const { activeSlot, isPanelOpen, openSlot, selectPlayer, closePanel } = usePlayerPlacement(form, teamSize, () =>
        dismissOutcome('success')
    );

    const handlePanelClosed = () => {
        const currentValues = form.getFieldsValue();
        const hasEveryPlayer = getPlayerSlots(teamSize).every((slot) => currentValues[slot]);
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

    const handleFinish = async (submittedValues: MatchFormValues) => {
        // Sent with Enter, the focused field is about to be locked and would lose the focus
        submitButtonRef.current?.focus();
        const newOutcome = await submit(submittedValues);
        if (!newOutcome) return;
        // The banner left with the page
        if (!isDisplayed.current) {
            message[newOutcome.type](getSaveOutcomeText(newOutcome, labels));
            return;
        }

        setOutcome(newOutcome);
        if (newOutcome.type === 'success') form.resetFields([...getPlayerSlots(2), 'scoreA', 'scoreB']);
        else if (newOutcome.cause === 'code-refused') {
            form.setFields([{ name: 'code', errors: ["Code d'accès non accepté"] }]);
        }
    };

    return (
        <>
            <LiveMatchReminder />
            {outcome && (
                <PageAlert>
                    <SaveFeedback outcome={outcome} labels={labels} onClose={() => setOutcome(undefined)} />
                </PageAlert>
            )}
            <NewMatchForm
                form={form}
                name="newMatch"
                layout="vertical"
                initialValues={INITIAL_VALUES}
                // What is on screen must stay what was sent
                disabled={isSubmitting}
                onValuesChange={handleValuesChange}
                onSubmitCapture={() => dismissOutcome('error')}
                onFinish={handleFinish}
                onFinishFailed={handleFinishFailed}
            >
                <FlexFullWidth vertical gap="middle">
                    <Flex vertical align="flex-start">
                        <TitleWithoutMargin>Nouveau match</TitleWithoutMargin>
                        <NewMatchLiveLink to={ROUTES.LIVE_MATCH}>Noter un match en direct</NewMatchLiveLink>
                    </Flex>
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
                onSelect={selectPlayer}
                onClose={closePanel}
                onClosed={handlePanelClosed}
            />
        </>
    );
};
