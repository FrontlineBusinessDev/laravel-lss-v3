import { cn } from '@/lib/utils';
import type { StatusFilterTab } from '../types';

interface StatusSegmentsProps {
    tabs: StatusFilterTab[];
    value: string;
    onChange: (scope: string) => void;
    counts?: Record<string, number>;
}

/** Redesigned status filter: pill-shaped segmented group with a count per option. */
export function StatusSegments({
    tabs,
    value,
    onChange,
    counts,
}: StatusSegmentsProps) {
    return (
        <div
            role="group"
            aria-label="Status"
            className="flex shrink-0 gap-1 rounded-pill border border-neutral-200 bg-neutral-50 p-[3px]"
        >
            {tabs.map((tab) => {
                const on = value === tab.value;
                const count = counts?.[tab.value];

                return (
                    <button
                        key={tab.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onChange(tab.value)}
                        className={cn(
                            'inline-flex h-[38px] whitespace-nowrap items-center gap-1.5 rounded-pill px-3.5 text-[13px] font-bold transition-colors',
                            on
                                ? 'bg-brand-500 text-white'
                                : 'text-neutral-500 hover:text-ink',
                        )}
                    >
                        {tab.label}
                        {typeof count === 'number' && (
                            <span className="text-xs opacity-80">{count}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
