import { Flex, Form, Typography } from 'antd';
import { useId } from 'react';

import { PlayerSlot } from '../../../../components/player-slot/PlayerSlot.tsx';
import {
    getPlayerSlots,
    getSlotTeam,
    type PlayerSlotName,
    type TeamSide,
    type TeamSize,
} from '../../../../utils/matchEntry.ts';
import type { MatchFormValues } from '../../NewMatch.type.ts';
import { getScoreError } from '../../NewMatch.utils.tsx';
import { ScorePicker } from '../score-picker/ScorePicker.tsx';
import { TeamCardPlayerFormItem, TeamCardTitle, TeamCardWrapper } from './TeamCard.style.tsx';

const { Text } = Typography;

type TeamCardProps = {
    team: TeamSide;
    teamSize: TeamSize;
    labels: Map<string, string>;
    onOpenSlot: (slot: PlayerSlotName) => void;
};

export const TeamCard = ({ team, teamSize, labels, onOpenSlot }: TeamCardProps) => {
    const titleId = useId();
    const slots = getPlayerSlots(teamSize).filter((slot) => getSlotTeam(slot) === team);
    const otherScoreName = team === 'A' ? 'scoreB' : 'scoreA';

    return (
        <TeamCardWrapper vertical gap="middle" role="group" aria-labelledby={titleId}>
            <Flex vertical gap="small">
                <TeamCardTitle id={titleId} level={4}>
                    Équipe {team}
                </TeamCardTitle>
                <Flex gap="small">
                    {slots.map((slot, index) => (
                        <TeamCardPlayerFormItem
                            key={slot}
                            name={slot}
                            rules={[{ required: true, message: 'Veuillez choisir un joueur' }]}
                            // Only on submit: removing a player is not a mistake yet
                            validateTrigger={[]}
                        >
                            <PlayerSlot
                                team={team}
                                position={index === 0 ? 1 : 2}
                                labels={labels}
                                onOpen={() => onOpenSlot(slot)}
                            />
                        </TeamCardPlayerFormItem>
                    ))}
                </Flex>
            </Flex>
            <Flex vertical gap="small">
                <Text>Score</Text>
                <Form.Item<MatchFormValues>
                    name={`score${team}`}
                    dependencies={[otherScoreName]}
                    rules={[
                        ({ getFieldValue }) => ({
                            validator: async (_, score?: number) => {
                                const error = getScoreError(score, getFieldValue(otherScoreName));
                                if (error) throw new Error(error);
                            },
                        }),
                    ]}
                >
                    <ScorePicker team={team} />
                </Form.Item>
            </Flex>
        </TeamCardWrapper>
    );
};
