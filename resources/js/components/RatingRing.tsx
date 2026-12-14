import { cn } from '@/lib/utils';

const SIZES = {
    sm: { box: 'h-12 w-12', text: 'text-[11px]', stroke: 4 },
    md: { box: 'h-20 w-20', text: 'text-lg', stroke: 4 },
    lg: { box: 'h-28 w-28', text: 'text-2xl', stroke: 3.5 },
} as const;

/**
 * Circular progress for 0–100 ratings (task ratings). The ring fills clockwise
 * from the top; a full ring is 100%. The rounded value sits in the centre.
 */
export function RatingRing({
    value,
    size = 'md',
    className,
}: {
    value: number | null | undefined;
    size?: keyof typeof SIZES;
    className?: string;
}) {
    const { box, text, stroke } = SIZES[size];
    const percent = Math.max(0, Math.min(100, Math.round(value ?? 0)));
    const hasValue = value != null;

    return (
        <div
            role="img"
            aria-label={hasValue ? `${percent} percent` : 'Not rated'}
            className={cn('relative shrink-0', box, className)}
            data-cy="rating-ring"
        >
            <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    strokeWidth={stroke}
                    className="stroke-brand-50"
                />
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${percent} 100`}
                    className="stroke-brand-500 transition-[stroke-dasharray] duration-500"
                />
            </svg>
            <span
                className={cn(
                    'absolute inset-0 flex items-center justify-center font-extrabold text-ink',
                    text,
                )}
            >
                {hasValue ? `${percent}%` : '—'}
            </span>
        </div>
    );
}
