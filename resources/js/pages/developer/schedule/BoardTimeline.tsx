import { Users } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { cn } from '@/lib/utils';
import type { ColorBy, ScheduleEntry } from './scheduleUtils';
import {
    dayOfYear,
    daysInYear,
    formatShortDate,
    getEntryColor,
} from './scheduleUtils';

const MONTH_LABELS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];

export function BoardTimeline({
    entries,
    year,
    colorBy,
    selectedId,
    onSelect,
}: {
    entries: ScheduleEntry[];
    year: number;
    colorBy: ColorBy;
    selectedId: number | null;
    onSelect: (entry: ScheduleEntry) => void;
}) {
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31);
    const totalDays = daysInYear(year);
    const visible = entries.filter(
        (e) => e.end >= yearStart && e.start <= yearEnd,
    );
    const monthDays = Array.from({ length: 12 }, (_, m) =>
        new Date(year, m + 1, 0).getDate(),
    );
    let acc = 0;
    const lines = monthDays.map((d) => {
        const left = (acc / totalDays) * 100;
        acc += d;

        return left;
    });
    const empty = (
        <div className="py-10 text-center text-sm text-neutral-500">
            No schedules match your filters for {year}.
        </div>
    );

    return (
        <>
            <div className="lss-scrollbar hidden overflow-x-auto sm:block">
                <div className="min-w-[760px]">
                    <div className="ml-[210px] flex border-b border-neutral-200">
                        {monthDays.map((days, m) => (
                            <span
                                key={m}
                                className="py-1.5 text-center text-xs font-bold text-neutral-500"
                                style={{ flex: `${days} 1 0` }}
                            >
                                {MONTH_LABELS[m]}
                            </span>
                        ))}
                    </div>
                    <div className="relative">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 bottom-0 left-[210px]"
                        >
                            {lines.map((left, i) => (
                                <span
                                    key={i}
                                    className="absolute top-0 bottom-0 w-px bg-neutral-200/70"
                                    style={{ left: `${left}%` }}
                                />
                            ))}
                        </div>
                        {visible.map((entry) => {
                            const color = getEntryColor(entry, colorBy);
                            const rangeStart =
                                entry.start < yearStart
                                    ? yearStart
                                    : entry.start;
                            const rangeEnd =
                                entry.end > yearEnd ? yearEnd : entry.end;
                            const left =
                                (dayOfYear(rangeStart) / totalDays) * 100;
                            const width = Math.max(
                                1.5,
                                ((dayOfYear(rangeEnd) -
                                    dayOfYear(rangeStart) +
                                    1) /
                                    totalDays) *
                                    100,
                            );
                            const on = selectedId === entry.batch.id;
                            const tip = `${entry.batch.batch_code} · ${formatShortDate(entry.start)} – ${formatShortDate(entry.end)} · ${entry.trainees.length} trainees`;

                            return (
                                <div
                                    key={entry.batch.id}
                                    className={cn(
                                        'relative flex min-h-[52px] items-center rounded-xl',
                                        on && 'bg-brand-50',
                                    )}
                                    data-cy="schedule-entry-row"
                                >
                                    <button
                                        onClick={() => onSelect(entry)}
                                        className="min-h-11 w-[210px] shrink-0 px-2.5 py-1.5 text-left"
                                        data-cy="schedule-entry-card"
                                    >
                                        <span className="block font-mono text-[13px] font-extrabold text-ink">
                                            {entry.batch.batch_code}
                                        </span>
                                        <span className="block max-w-[190px] truncate text-xs text-neutral-500">
                                            {entry.batch.program_type}
                                        </span>
                                    </button>
                                    <div className="relative h-[52px] flex-1">
                                        <button
                                            onClick={() => onSelect(entry)}
                                            title={tip}
                                            aria-label={tip}
                                            className={cn(
                                                'absolute top-2.5 flex h-8 min-w-7 items-center justify-center overflow-hidden rounded-pill px-2 text-xs font-extrabold text-white',
                                                on &&
                                                    'ring-2 ring-brand-500 ring-offset-2',
                                            )}
                                            style={{
                                                left: `${left}%`,
                                                width: `${width}%`,
                                                backgroundColor: color.solid,
                                            }}
                                            data-cy="schedule-entry-card"
                                        >
                                            {width > 6
                                                ? entry.trainees.length
                                                : ''}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                        {visible.length === 0 && empty}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-2 sm:hidden">
                {visible.map((entry) => (
                    <button
                        key={entry.batch.id}
                        onClick={() => onSelect(entry)}
                        className="rounded-2xl border border-neutral-200 p-4 text-left transition-colors active:bg-brand-50"
                        style={{
                            borderLeft: `4px solid ${getEntryColor(entry, colorBy).solid}`,
                        }}
                        data-cy="schedule-entry-card"
                    >
                        <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold text-ink">
                                {entry.batch.batch_code}
                            </span>
                            <StatusBadge status={entry.batch.status} />
                        </div>
                        <p className="text-xs text-neutral-500">
                            {entry.batch.program_type}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-xs text-neutral-500">
                            <span>
                                {formatShortDate(entry.start)} &ndash;{' '}
                                {formatShortDate(entry.end)}
                            </span>
                            <span className="flex items-center gap-1">
                                <Users size={12} />
                                {entry.trainees.length}
                            </span>
                        </div>
                    </button>
                ))}
                {visible.length === 0 && empty}
            </div>
        </>
    );
}
