import type { ReactNode } from 'react';
import { AlertTriangle, CalendarOff, Clock, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';

export type RemarkTone = 'missing' | 'leave' | 'late' | 'undertime';

const TONE: Record<RemarkTone, string> = {
    missing: 'bg-danger-50 text-danger-800',
    leave: 'remark-yellow bg-yellow-400/20 text-yellow-800',
    late: 'remark-orange bg-orange-500/15 text-orange-700',
    undertime: 'remark-purple bg-purple-500/15 text-purple-700',
};

const ICON = {
    missing: AlertTriangle,
    leave: CalendarOff,
    late: Clock,
    undertime: Timer,
};

export function remarkTone(text: string | null): RemarkTone | null {
    if (!text) return null;
    if (/under\s?time/i.test(text)) return 'undertime';
    if (/\blate\b/i.test(text)) return 'late';
    return null;
}

export function RemarkPill({
    tone,
    size = 'md',
    children,
    ...rest
}: {
    tone: RemarkTone;
    size?: 'sm' | 'md';
    children: ReactNode;
    'data-cy'?: string;
}) {
    const Icon = ICON[tone];
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-pill font-bold whitespace-nowrap',
                size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
                TONE[tone],
            )}
            {...rest}
        >
            <Icon size={size === 'sm' ? 11 : 13} />
            {children}
        </span>
    );
}
