import { MarqueeTextCopy, MarqueeTextTrack, MarqueeTextWrapper } from './MarqueeText.style.tsx';

type MarqueeTextProps = {
    children: string;
};

/** Text that scrolls in a loop inside an `Alert`; hovering or touching the alert pauses it. */
export const MarqueeText = ({ children }: MarqueeTextProps) => (
    <MarqueeTextWrapper>
        <MarqueeTextTrack>
            <MarqueeTextCopy>{children}</MarqueeTextCopy>
            <MarqueeTextCopy aria-hidden="true">{children}</MarqueeTextCopy>
        </MarqueeTextTrack>
    </MarqueeTextWrapper>
);
