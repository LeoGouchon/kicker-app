import { Flex, Typography } from 'antd';

import type { LiveMatchDelivery } from '../../utils/live-match/liveMatch.type.ts';

const { Text } = Typography;

const MAYBE_SAVED_DELIVERIES: LiveMatchDelivery[] = ['live-unknown', 'live-refused-after-unknown', 'score-unknown'];

type LiveMatchLossProps = {
    delivery: LiveMatchDelivery;
    text?: string;
};

export const LiveMatchLoss = ({ delivery, text = 'Le score et les buts seront perdus.' }: LiveMatchLossProps) => (
    <Flex vertical gap="small">
        <Text>{text}</Text>
        {MAYBE_SAVED_DELIVERIES.includes(delivery) && (
            <Text>Le match est peut-être déjà enregistré : vérifiez l'historique.</Text>
        )}
    </Flex>
);
