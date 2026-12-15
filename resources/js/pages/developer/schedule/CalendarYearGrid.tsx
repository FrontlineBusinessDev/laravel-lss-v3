import { cn } from '@/lib/utils';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import {
    MONTH_NAMES,
    getEntryColor,
    overlapsMonth,
    toKey,
} from './scheduleUtils';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarYearGrid({
    year,
    entries,
    index,
    dayKey,
    colorBy,
    onDay,
    onOpenMonth,
}: {
    year: number;
    entries: ScheduleEntry[];
    index: Map<string, ScheduleEntry[]>;
    dayKey: string | null;
    colorBy: ColorBy;
    onDay: (key: string) => void;
    onOpenMonth: (month: number) => void;
}) {
    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
            {MONTH_NAMES.map((name, month) => {
                const first = new Date(year, month, 1).getDay();
                const total = new Date(year, month + 1, 0).getDate();
                const cells = Array.from(
                    { length: Math.ceil((first + total) / 7) * 7 },
                    (_, i) => i - first + 1,
                );
                const count = entries.filter((e) =>
                    overlapsMonth(e, year, month),
                ).length;

                return (
                    <div
                        key={name}
                        className="rounded-2xl border border-neutral-200 bg-white px-2.5 pt-2.5 pb-3"
                    >
                        <button
                            onClick={() => onOpenMonth(month)}
                            aria-label={`Open ${name} month view`}
                            className="flex min-h-9 w-full items-center justify-between px-1 pb-2 text-sm font-extrabold text-ink"
                        >
                            {name}
                            <span className="text-[11px] font-bold text-neutral-500">
                                {count ? `${count} batches` : ''}
                            </span>
                        </button>
                        <div className="grid grid-cols-7 gap-0.5">
                            {WEEKDAYS.map((w, i) => (
                                <span
                                    key={i}
                                    className="text-center text-[10px] font-bold text-neutral-500"
                                >
                                    {w}
                                </span>
                            ))}
                            {cells.map((d, i) => {
                                if (d < 1 || d > total) {
return <span key={i} />;
}

                                const key = toKey(year, month, d);
                                const list = index.get(key) ?? [];
                                const on = dayKey === key;

                                return (
                                    <button
                                        key={i}
                                        onClick={() => onDay(key)}
                                        disabled={list.length === 0}
                                        aria-label={`${name} ${d}: ${list.length} schedules`}
                                        className={cn(
                                            'flex h-[34px] flex-col items-center justify-start gap-0.5 rounded-lg border pt-0.5 text-[11px]',
                                            on
                                                ? 'border-brand-500 bg-brand-50'
                                                : list.length
                                                  ? 'border-neutral-200 bg-white'
                                                  : 'border-transparent',
                                            list.length
                                                ? 'cursor-pointer font-extrabold text-ink'
                                                : 'font-medium text-neutral-400',
                                        )}
                                    >
                                        {d}
                                        <span className="flex h-[5px] gap-0.5">
                                            {list.slice(0, 3).map((e) => (
                                                <span
                                                    key={e.batch.id}
                                                    className="h-[5px] w-[5px] rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            getEntryColor(
                                                                e,
                                                                colorBy,
                                                            ).solid,
                                                    }}
                                                />
                                            ))}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
