import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import type { CalendarEvent } from '@/types/modules/dashboard/calendar-event';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const TYPE_DOT: Record<CalendarEvent['type'], string> = {
    batch: 'bg-brand-500',
    evaluation: 'bg-warning-400',
    meeting: 'bg-success-400',
    holiday: 'bg-danger-400',
    leave: 'bg-orange-400',
    task: 'bg-violet-400',
};

function toKey(y: number, m: number, d: number) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function NavButton({
    label,
    onClick,
    children,
}: {
    label: string;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-100"
        >
            {children}
        </button>
    );
}

interface DashCalendarProps {
    events: CalendarEvent[];
    initialDate: Date;
    onMonthChange: (year: number, month: number) => void;
    onSelectDate: (dateKey: string, events: CalendarEvent[]) => void;
}

/** Month grid for the admin dashboard; date clicks are reported to the caller (modal), never expanded inline. */
export function DashCalendar({
    events,
    initialDate,
    onMonthChange,
    onSelectDate,
}: DashCalendarProps) {
    const [cursor, setCursor] = useState(
        new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
    );
    const eventsByDate = useMemo(() => {
        const map = new Map<string, CalendarEvent[]>();

        for (const ev of events) {
            map.set(ev.date, [...(map.get(ev.date) ?? []), ev]);
        }

        return map;
    }, [events]);

    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = [
        ...Array.from(
            { length: new Date(year, month, 1).getDay() },
            () => null,
        ),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    const todayKey = toKey(
        initialDate.getFullYear(),
        initialDate.getMonth(),
        initialDate.getDate(),
    );

    const shiftMonth = (delta: number) => {
        const next = new Date(year, month + delta, 1);
        setCursor(next);
        onMonthChange(next.getFullYear(), next.getMonth());
    };

    return (
        <div data-cy="dashboard-calendar-widget">
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-base font-bold text-ink">
                    {cursor.toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                    })}
                </h2>
                <div className="flex gap-0.5">
                    <NavButton
                        label="Previous month"
                        onClick={() => shiftMonth(-1)}
                    >
                        <ChevronLeft size={16} />
                    </NavButton>
                    <NavButton label="Next month" onClick={() => shiftMonth(1)}>
                        <ChevronRight size={16} />
                    </NavButton>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((w, i) => (
                    <div key={i} className="text-xs font-bold text-neutral-500">
                        {w}
                    </div>
                ))}
                {cells.map((day, i) => {
                    if (day === null) {
return <div key={i} />;
}

                    const key = toKey(year, month, day);
                    const dayEvents = eventsByDate.get(key) ?? [];
                    const isToday = key === todayKey;

                    return (
                        <button
                            key={i}
                            type="button"
                            onClick={() => onSelectDate(key, dayEvents)}
                            className={cn(
                                'flex h-9.5 flex-col items-center justify-center gap-0.5 rounded-xl text-sm transition-colors',
                                isToday
                                    ? 'bg-brand-500 font-extrabold text-white'
                                    : 'font-medium text-ink hover:bg-brand-50',
                            )}
                            data-cy="calendar-date-cell"
                        >
                            <span className="leading-none">{day}</span>
                            <span className="flex h-1 gap-0.5">
                                {dayEvents.slice(0, 3).map((ev, idx) => (
                                    <span
                                        key={idx}
                                        className={cn(
                                            'h-1 w-1 rounded-full',
                                            isToday
                                                ? 'bg-white'
                                                : TYPE_DOT[ev.type],
                                        )}
                                        data-cy="calendar-event-dot"
                                    />
                                ))}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
