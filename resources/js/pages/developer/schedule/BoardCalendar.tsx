import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { CalendarMonthGrid } from './CalendarMonthGrid';
import { CalendarYearGrid } from './CalendarYearGrid';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import {
    buildDayCoverageIndex,
    formatShortDate,
    getEntryColor,
} from './scheduleUtils';

type Mode = 'year' | 'month';

export function BoardCalendar({
    entries,
    year,
    colorBy,
    onSelect,
}: {
    entries: ScheduleEntry[];
    year: number;
    colorBy: ColorBy;
    onSelect: (entry: ScheduleEntry) => void;
}) {
    const [mode, setMode] = useState<Mode>('year');
    const [month, setMonth] = useState(() => new Date().getMonth());
    const [dayKey, setDayKey] = useState<string | null>(null);
    const index = useMemo(
        () => buildDayCoverageIndex(entries, year),
        [entries, year],
    );
    const dayEntries = dayKey ? (index.get(dayKey) ?? []) : [];
    const toggleDay = (key: string) => setDayKey(dayKey === key ? null : key);

    return (
        <>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div
                    role="group"
                    aria-label="Calendar range"
                    className="flex rounded-pill border border-neutral-200 bg-neutral-50 p-[3px]"
                >
                    {(['year', 'month'] as Mode[]).map((m) => (
                        <button
                            key={m}
                            aria-pressed={mode === m}
                            onClick={() => {
                                setMode(m);
                                setDayKey(null);
                            }}
                            className={cn(
                                'h-9 rounded-pill px-[18px] text-[13px] font-bold capitalize transition-colors',
                                mode === m
                                    ? 'bg-brand-500 text-white'
                                    : 'text-neutral-500 hover:bg-brand-50',
                            )}
                            data-cy={`schedule-calendar-mode-${m}`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
                <span className="text-xs text-neutral-500">
                    Click a day to see every schedule on it.
                </span>
            </div>

            {mode === 'year' ? (
                <CalendarYearGrid
                    year={year}
                    entries={entries}
                    index={index}
                    dayKey={dayKey}
                    colorBy={colorBy}
                    onDay={toggleDay}
                    onOpenMonth={(m) => {
                        setMonth(m);
                        setMode('month');
                        setDayKey(null);
                    }}
                />
            ) : (
                <CalendarMonthGrid
                    year={year}
                    month={month}
                    entries={entries}
                    index={index}
                    dayKey={dayKey}
                    colorBy={colorBy}
                    onMonth={(m) => {
                        setMonth(m);
                        setDayKey(null);
                    }}
                    onDay={toggleDay}
                />
            )}

            <div className="mt-4 border-t border-neutral-200 pt-3.5">
                <h3 className="mb-2 text-[15px] font-extrabold text-ink">
                    {dayKey
                        ? `Schedules on ${formatShortDate(new Date(`${dayKey}T00:00:00`))}`
                        : 'Select a highlighted day to view its schedules'}
                </h3>
                {dayEntries.length === 0 && (
                    <p className="text-[13px] text-neutral-500">
                        {dayKey
                            ? 'No schedules on this date.'
                            : 'Days with schedules show their batch codes.'}
                    </p>
                )}
                <div className="flex flex-col gap-2">
                    {dayEntries.map((e) => (
                        <button
                            key={e.batch.id}
                            onClick={() => onSelect(e)}
                            className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-brand-50"
                            data-cy="schedule-entry-card"
                        >
                            <span
                                className="h-9 w-2.5 rounded-md"
                                style={{
                                    backgroundColor: getEntryColor(e, colorBy)
                                        .solid,
                                }}
                            />
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-extrabold text-ink">
                                    {e.batch.batch_code}
                                </span>
                                <span className="block truncate text-xs text-neutral-500">
                                    {e.batch.program_type} ·{' '}
                                    {formatShortDate(e.start)} –{' '}
                                    {formatShortDate(e.end)}
                                </span>
                                <span className="block truncate text-xs font-semibold text-neutral-500">
                                    {e.primarySchool}
                                    {e.schoolCounts.length > 1 &&
                                        ` +${e.schoolCounts.length - 1} more`}
                                </span>
                            </span>
                            <span className="text-xs font-bold text-neutral-500">
                                {e.trainees.length} trainees
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
}
