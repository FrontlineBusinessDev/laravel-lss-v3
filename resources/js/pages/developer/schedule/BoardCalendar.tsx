import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { CalendarMonthGrid } from './CalendarMonthGrid';
import { CalendarYearGrid } from './CalendarYearGrid';
import { DayEntryCard } from './DayEntryCard';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import { buildDayCoverageIndex, formatShortDate } from './scheduleUtils';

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
                        <DayEntryCard
                            key={e.batch.id}
                            entry={e}
                            colorBy={colorBy}
                            onSelect={onSelect}
                        />
                    ))}
                </div>
            </div>
        </>
    );
}
