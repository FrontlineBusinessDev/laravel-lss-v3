import { cn } from '@/lib/utils';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import {
    MONTH_NAMES,
    getEntryColor,
    overlapsMonth,
    toKey,
} from './scheduleUtils';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarMonthGrid({
    year,
    month,
    entries,
    index,
    dayKey,
    colorBy,
    onMonth,
    onDay,
}: {
    year: number;
    month: number;
    entries: ScheduleEntry[];
    index: Map<string, ScheduleEntry[]>;
    dayKey: string | null;
    colorBy: ColorBy;
    onMonth: (month: number) => void;
    onDay: (key: string) => void;
}) {
    const first = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    const cells = Array.from(
        { length: Math.ceil((first + total) / 7) * 7 },
        (_, i) => i - first + 1,
    );

    return (
        <>
            <div className="mb-3.5 flex flex-wrap gap-1.5">
                {MONTH_NAMES.map((name, m) => {
                    const on = month === m;
                    const has = entries.some((e) => overlapsMonth(e, year, m));

                    return (
                        <button
                            key={name}
                            onClick={() => onMonth(m)}
                            aria-pressed={on}
                            className={cn(
                                'inline-flex h-10 items-center gap-1.5 rounded-pill border px-3.5 text-[13px] font-bold transition-colors',
                                on
                                    ? 'border-brand-500 bg-brand-500 text-white'
                                    : 'border-neutral-200 bg-white text-ink hover:bg-brand-50',
                            )}
                        >
                            {name.slice(0, 3)}
                            {has && (
                                <span
                                    className={cn(
                                        'h-1.5 w-1.5 rounded-full',
                                        on ? 'bg-white' : 'bg-brand-500',
                                    )}
                                />
                            )}
                        </button>
                    );
                })}
            </div>
            <div className="mb-1 grid grid-cols-7 gap-1">
                {DOW.map((d) => (
                    <span
                        key={d}
                        className="py-1 text-center text-xs font-bold text-neutral-500"
                    >
                        {d}
                    </span>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                    if (d < 1 || d > total) {
return (
                            <span key={i} className="min-h-[86px] opacity-35" />
                        );
}

                    const key = toKey(year, month, d);
                    const list = index.get(key) ?? [];
                    const weekend = i % 7 === 0 || i % 7 === 6;

                    return (
                        <button
                            key={i}
                            onClick={() => onDay(key)}
                            aria-label={`${MONTH_NAMES[month]} ${d}: ${list.length} schedules`}
                            className={cn(
                                'flex min-h-[86px] flex-col gap-[3px] overflow-hidden rounded-xl border p-1.5 text-left',
                                dayKey === key
                                    ? 'border-brand-500'
                                    : 'border-neutral-200',
                                list.length ? 'bg-white' : 'bg-neutral-50',
                            )}
                        >
                            <span
                                className={cn(
                                    'text-xs font-bold',
                                    weekend ? 'text-neutral-500' : 'text-ink',
                                )}
                            >
                                {d}
                            </span>
                            {list.slice(0, 2).map((e) => (
                                <span
                                    key={e.batch.id}
                                    className="block truncate rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                                    style={{
                                        backgroundColor: getEntryColor(
                                            e,
                                            colorBy,
                                        ).solid,
                                    }}
                                >
                                    {e.batch.batch_code}
                                </span>
                            ))}
                            {list.length > 2 && (
                                <span className="text-[10px] font-bold text-neutral-500">
                                    +{list.length - 2} more
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </>
    );
}
