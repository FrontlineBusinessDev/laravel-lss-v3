import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import {
    formatShortDate,
    getEntryColor,
    getSchoolColor,
} from './scheduleUtils';

/** One batch row in the calendar day list; extra schools expand inline under the row. */
export function DayEntryCard({
    entry,
    colorBy,
    onSelect,
}: {
    entry: ScheduleEntry;
    colorBy: ColorBy;
    onSelect: (entry: ScheduleEntry) => void;
}) {
    const [open, setOpen] = useState(false);
    const extra = entry.schoolCounts.length - 1;

    return (
        <div
            className="rounded-2xl border border-neutral-200 bg-white transition-colors"
            data-cy="schedule-entry-card"
        >
            <button
                onClick={() => onSelect(entry)}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 pt-2.5 pb-1.5 text-left hover:bg-brand-50"
            >
                <span
                    className="h-9 w-2.5 rounded-md"
                    style={{
                        backgroundColor: getEntryColor(entry, colorBy).solid,
                    }}
                />
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-ink">
                        {entry.batch.batch_code}
                    </span>
                    <span className="block truncate text-xs text-neutral-500">
                        {entry.batch.program_type} ·{' '}
                        {formatShortDate(entry.start)} –{' '}
                        {formatShortDate(entry.end)}
                    </span>
                </span>
                <span className="text-xs font-bold text-neutral-500">
                    {entry.trainees.length} trainees
                </span>
            </button>
            <div className="px-3.5 pb-2.5 pl-[34px]">
                {extra > 0 ? (
                    <button
                        onClick={() => setOpen((v) => !v)}
                        aria-expanded={open}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-brand-600"
                    >
                        {entry.primarySchool} +{extra} more
                        <ChevronDown
                            size={14}
                            className={cn(
                                'transition-transform',
                                open && 'rotate-180',
                            )}
                        />
                    </button>
                ) : (
                    <span className="text-xs font-semibold text-neutral-500">
                        {entry.primarySchool}
                    </span>
                )}
                {open && (
                    <ul className="lss-scrollbar mt-2 flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                        {entry.schoolCounts.map((s) => (
                            <li
                                key={s.school}
                                className="flex items-center justify-between gap-2 text-xs font-semibold text-ink"
                            >
                                <span className="flex min-w-0 items-center gap-2">
                                    <span
                                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                                        style={{
                                            backgroundColor: getSchoolColor(
                                                s.school,
                                            ).solid,
                                        }}
                                    />
                                    <span className="truncate">{s.school}</span>
                                </span>
                                <span className="shrink-0 text-neutral-500">
                                    {s.count}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
