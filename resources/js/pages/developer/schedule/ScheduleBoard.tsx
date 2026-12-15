import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { ColorBy } from './scheduleUtils';

export interface LegendItem {
    label: string;
    color: string;
}

const LEGEND_LIMIT = 6;

const COLOR_TABS: { id: ColorBy; label: string }[] = [
    { id: 'program', label: 'Program' },
    { id: 'school', label: 'School' },
];

/** Card shell for the Timeline / Calendar views: title, year switcher, legend and "Color by" toggle. */
export function ScheduleBoard({
    title,
    year,
    onYearChange,
    colorBy,
    onColorBy,
    legend,
    children,
}: {
    title: string;
    year: number;
    onYearChange: (y: number) => void;
    colorBy: ColorBy;
    onColorBy: (c: ColorBy) => void;
    legend: LegendItem[];
    children: ReactNode;
}) {
    const [expanded, setExpanded] = useState(false);
    const hidden = Math.max(0, legend.length - LEGEND_LIMIT);
    const shown = expanded ? legend : legend.slice(0, LEGEND_LIMIT);

    return (
        <section
            className="rounded-2xl border border-neutral-200 bg-white p-5"
            data-cy="schedule-board"
        >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-ink">{title}</h2>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onYearChange(year - 1)}
                        aria-label="Previous year"
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
                        data-cy="schedule-board-prev-year"
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <span className="w-14 text-center text-base font-extrabold text-ink">
                        {year}
                    </span>
                    <button
                        onClick={() => onYearChange(year + 1)}
                        aria-label="Next year"
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
                        data-cy="schedule-board-next-year"
                    >
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
                <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
                    {shown.map((l) => (
                        <span
                            key={l.label}
                            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500"
                        >
                            <span
                                className="h-3 w-3 shrink-0 rounded"
                                style={{ backgroundColor: l.color }}
                            />
                            {l.label}
                        </span>
                    ))}
                    {hidden > 0 && (
                        <button
                            onClick={() => setExpanded((v) => !v)}
                            className="text-xs font-bold text-brand-600 hover:underline"
                            data-cy="schedule-legend-toggle"
                        >
                            {expanded ? 'Show less' : `+${hidden} more`}
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-neutral-500">
                        Color by
                    </span>
                    <div
                        role="group"
                        aria-label="Color by"
                        className="flex rounded-pill border border-neutral-200 bg-neutral-50 p-[3px]"
                    >
                        {COLOR_TABS.map((t) => (
                            <button
                                key={t.id}
                                aria-pressed={colorBy === t.id}
                                onClick={() => onColorBy(t.id)}
                                className={cn(
                                    'h-[34px] rounded-pill px-3.5 text-xs font-bold transition-colors',
                                    colorBy === t.id
                                        ? 'bg-brand-500 text-white'
                                        : 'text-neutral-500 hover:bg-brand-50',
                                )}
                                data-cy={`schedule-color-by-${t.id}`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {children}
        </section>
    );
}
