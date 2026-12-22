import { Skeleton } from 'antd';

import { AccountMenuSkeletonCard, AccountMenuSkeletonContent, AccountMenuSkeletonLines } from './AccountMenu.style.tsx';

type AccountMenuSkeletonProps = {
    isCompact?: boolean;
};

export const AccountMenuSkeleton = ({ isCompact = false }: AccountMenuSkeletonProps) => (
    <AccountMenuSkeletonCard isCompact={isCompact} styles={{ body: { padding: 0 } }}>
        <AccountMenuSkeletonContent
            isCompact={isCompact}
            align="center"
            justify={isCompact ? 'center' : 'start'}
            gap="small"
        >
            <Skeleton.Avatar active shape="square" />
            {!isCompact && <AccountMenuSkeletonLines active title={false} paragraph={{ rows: 2 }} />}
        </AccountMenuSkeletonContent>
    </AccountMenuSkeletonCard>
);
