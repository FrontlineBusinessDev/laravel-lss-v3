import type { PageProps } from '@inertiajs/core';
import { usePage } from '@inertiajs/react';
import { CalendarDays, GanttChartSquare } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import type { ScheduleApiEntry } from '@/types/modules/schedule/schedule';
import { BatchDetailPanel } from './BatchDetailPanel';
import { BoardCalendar } from './BoardCalendar';
import { BoardTimeline } from './BoardTimeline';
import { ScheduleBoard  } from './ScheduleBoard';
import type {LegendItem} from './ScheduleBoard';
import { EMPTY_FILTERS  } from './ScheduleFilters';
import type {ScheduleFilterState} from './ScheduleFilters';
import { ScheduleToolbar } from './ScheduleToolbar';
import {
    adaptScheduleEntries,
    getEntryColor,
    getEntryColorLabel
    
    
} from './scheduleUtils';
import type {ColorBy, ScheduleEntry} from './scheduleUtils';
import { SchoolColorKey } from './SchoolColorKey';
import { SummaryPanel } from './SummaryPanel';

type ViewMode = 'timeline' | 'calendar';

const VIEWS: { id: ViewMode; label: string; icon: typeof GanttChartSquare }[] =
    [
        { id: 'timeline', label: 'Timeline', icon: GanttChartSquare },
        { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    ];

export default function SchedulePage() {
    const { entries: apiEntries } = usePage<
        PageProps & { entries: ScheduleApiEntry[] }
    >().props;
    const [view, setView] = useState<ViewMode>('timeline');
    const [year, setYear] = useState(() => new Date().getFullYear());
    const [filters, setFilters] = useState<ScheduleFilterState>(EMPTY_FILTERS);
    const [q, setQ] = useState('');
    const [colorBy, setColorBy] = useState<ColorBy>('program');
    const [selected, setSelected] = useState<ScheduleEntry | null>(null);
    const allEntries = useMemo(
        () => adaptScheduleEntries(apiEntries),
        [apiEntries],
    );

    const options = useMemo(() => {
        const set = () => new Set<string>();
        const [schools, programs, industries, statuses, batches] = [
            set(),
            set(),
            set(),
            set(),
            set(),
        ];

        for (const e of allEntries) {
            batches.add(e.batch.batch_code);

            if (e.batch.industry) {
industries.add(e.batch.industry);
}

            statuses.add(e.batch.status);

            for (const p of e.programs) {
programs.add(p);
}

            for (const { school } of e.schoolCounts) {
schools.add(school);
}
        }

        const sorted = (s: Set<string>) => Array.from(s).sort();

        return {
            schools: sorted(schools),
            programs: sorted(programs),
            industries: sorted(industries),
            statuses: sorted(statuses),
            batches: sorted(batches),
        };
    }, [allEntries]);

    const filteredEntries = useMemo(() => {
        const term = q.trim().toLowerCase();

        return allEntries.filter((e) => {
            if (
                term &&
                !`${e.batch.batch_code} ${e.batch.program_type ?? ''} ${e.programs.join(' ')}`
                    .toLowerCase()
                    .includes(term)
            ) {
return false;
}

            if (
                filters.schools.length &&
                !e.schoolCounts.some((s) => filters.schools.includes(s.school))
            ) {
return false;
}

            if (
                filters.programs.length &&
                !e.programs.some((p) => filters.programs.includes(p))
            ) {
return false;
}

            if (
                filters.batches.length &&
                !filters.batches.includes(e.batch.batch_code)
            ) {
return false;
}

            if (
                filters.industries.length &&
                !filters.industries.includes(e.batch.industry ?? '')
            ) {
return false;
}

            if (
                filters.statuses.length &&
                !filters.statuses.includes(e.batch.status)
            ) {
return false;
}

            return true;
        });
    }, [allEntries, filters, q]);

    const legend = useMemo<LegendItem[]>(() => {
        const map = new Map<string, string>();

        for (const e of filteredEntries) {
map.set(
                getEntryColorLabel(e, colorBy),
                getEntryColor(e, colorBy).solid,
            );
}

        return Array.from(map, ([label, color]) => ({ label, color }));
    }, [filteredEntries, colorBy]);

    const selectedId = selected?.batch.id ?? null;
    const boardTitle =
        view === 'timeline' ? 'Yearly batch timeline' : 'Calendar';

    return (
        <div data-cy="schedule-page">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                        Schedule
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500">
                        {filteredEntries.length} of {allEntries.length} training
                        schedules · batch timelines &amp; calendar
                    </p>
                </div>
                <div
                    role="tablist"
                    aria-label="Schedule view"
                    className="flex rounded-pill border border-neutral-200 bg-white p-1"
                >
                    {VIEWS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            role="tab"
                            aria-selected={view === id}
                            onClick={() => setView(id)}
                            className={cn(
                                'flex h-10 items-center gap-2 rounded-pill px-[18px] text-sm font-bold transition-colors',
                                view === id
                                    ? 'bg-brand-500 text-white'
                                    : 'text-neutral-500 hover:bg-brand-50',
                            )}
                            data-cy={`schedule-view-${id}`}
                        >
                            <Icon size={16} /> {label}
                        </button>
                    ))}
                </div>
            </div>

            <ScheduleToolbar
                q={q}
                onQ={setQ}
                filters={filters}
                onChange={setFilters}
                options={options}
                resultCount={filteredEntries.length}
            />

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_320px]">
                <div className="min-w-0" data-cy="schedule-year-view">
                    <ScheduleBoard
                        title={boardTitle}
                        year={year}
                        onYearChange={setYear}
                        colorBy={colorBy}
                        onColorBy={setColorBy}
                        legend={legend}
                    >
                        {view === 'timeline' ? (
                            <BoardTimeline
                                entries={filteredEntries}
                                year={year}
                                colorBy={colorBy}
                                selectedId={selectedId}
                                onSelect={setSelected}
                            />
                        ) : (
                            <BoardCalendar
                                entries={filteredEntries}
                                year={year}
                                colorBy={colorBy}
                                onSelect={setSelected}
                            />
                        )}
                    </ScheduleBoard>
                </div>

                <aside
                    className="flex flex-col gap-4 lg:sticky lg:top-4"
                    aria-label="Summary and details"
                >
                    <SummaryPanel entries={filteredEntries} tab={colorBy} onTabChange={setColorBy} />
                    <BatchDetailPanel
                        entry={selected}
                        onClose={() => setSelected(null)}
                    />
                </aside>
            </div>

            <div className="mt-5">
                <SchoolColorKey
                    schools={options.schools.length ? options.schools : []}
                />
            </div>
        </div>
    );
}
