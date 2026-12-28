import { Flex, Typography } from 'antd';

import { isMaybeSaved } from '../../utils/live-match/liveMatch.ts';
import type { LiveMatchDelivery } from '../../utils/live-match/liveMatch.type.ts';

const { Text } = Typography;

type LiveMatchLossProps = {
    delivery: LiveMatchDelivery;
    text?: string;
};

export const LiveMatchLoss = ({ delivery, text = 'Le score et les buts seront perdus.' }: LiveMatchLossProps) => (
    <Flex vertical gap="small">
        <Text>{text}</Text>
        {isMaybeSaved(delivery) && <Text>Le match est peut-être déjà enregistré : vérifiez l'historique.</Text>}
    </Flex>
);
