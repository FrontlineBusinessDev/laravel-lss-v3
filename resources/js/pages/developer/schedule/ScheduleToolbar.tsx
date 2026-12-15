import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MultiSelectDropdown } from '@/components/MultiSelectDropdown';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import {
    EMPTY_FILTERS,
    STATUS_LABELS
    
} from './ScheduleFilters';
import type {ScheduleFilterState} from './ScheduleFilters';

type Key = keyof ScheduleFilterState;
interface Options {
    schools: string[];
    programs: string[];
    batches: string[];
    industries: string[];
    statuses: string[];
}

const FIELDS: { key: Key; label: string; placeholder: string }[] = [
    { key: 'schools', label: 'School', placeholder: 'All schools' },
    { key: 'programs', label: 'Program', placeholder: 'All programs' },
    { key: 'batches', label: 'Batch', placeholder: 'All batches' },
    { key: 'industries', label: 'Industry', placeholder: 'All industries' },
    { key: 'statuses', label: 'Status', placeholder: 'All statuses' },
];

const label = (key: Key, v: string) =>
    key === 'statuses' ? (STATUS_LABELS[v] ?? v) : v;
const reverseStatus = (l: string) =>
    Object.entries(STATUS_LABELS).find(([, v]) => v === l)?.[0] ?? l;

export function ScheduleToolbar({
    q,
    onQ,
    filters,
    onChange,
    options,
    resultCount,
}: {
    q: string;
    onQ: (q: string) => void;
    filters: ScheduleFilterState;
    onChange: (f: ScheduleFilterState) => void;
    options: Options;
    resultCount: number;
}) {
    const [open, setOpen] = useState(false);
    const popRef = useRef<HTMLDivElement>(null);
    const chips = FIELDS.flatMap((f) =>
        filters[f.key].map((v) => ({ key: f.key, value: v })),
    );
    const hasFilter = chips.length > 0 || q.trim() !== '';

    useEffect(() => {
        if (!open) {
return;
}

        const onKey = (e: KeyboardEvent) =>
            e.key === 'Escape' && setOpen(false);
        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    const clearAll = () => {
        onChange(EMPTY_FILTERS);
        onQ('');
    };

    return (
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <label className="flex h-11 max-w-xs min-w-60 flex-1 items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-neutral-500">
                <Search size={16} />
                <input
                    type="search"
                    value={q}
                    onChange={(e) => onQ(e.target.value)}
                    placeholder="Search batch or program..."
                    aria-label="Search schedules"
                    className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
                    data-cy="schedule-search"
                />
            </label>

            <div className="relative" ref={popRef}>
                <button
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-brand-50"
                    data-cy="schedule-filters-button"
                >
                    <SlidersHorizontal size={16} />
                    Filters
                    {chips.length > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-xs font-extrabold text-white">
                            {chips.length}
                        </span>
                    )}
                </button>
                {open && (
                    <div
                        role="dialog"
                        aria-label="Filters"
                        className="absolute top-[52px] left-0 z-30 flex w-[min(560px,88vw)] flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-[18px] shadow-popover"
                    >
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
                            {FIELDS.map((f) => (
                                <div
                                    key={f.key}
                                    className="flex min-w-0 flex-col gap-1.5"
                                >
                                    <span className="text-xs font-bold text-neutral-500">
                                        {f.label}
                                    </span>
                                    <MultiSelectDropdown
                                        options={options[f.key].map((o) =>
                                            label(f.key, o),
                                        )}
                                        value={filters[f.key].map((o) =>
                                            label(f.key, o),
                                        )}
                                        placeholder={f.placeholder}
                                        onChange={(vals) =>
                                            onChange({
                                                ...filters,
                                                [f.key]:
                                                    f.key === 'statuses'
                                                        ? vals.map(
                                                              reverseStatus,
                                                          )
                                                        : vals,
                                            })
                                        }
                                        className="w-full"
                                        data-cy={`schedule-filter-${f.key}`}
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center justify-between gap-2.5">
                            <button
                                onClick={clearAll}
                                className="h-11 px-1.5 text-sm font-bold text-brand-600 hover:underline"
                            >
                                Clear all
                            </button>
                            <button
                                onClick={() => setOpen(false)}
                                className={PILL_PRIMARY}
                                data-cy="schedule-filters-apply"
                            >
                                Show {resultCount} results
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {chips.map((c) => (
                <button
                    key={`${c.key}-${c.value}`}
                    onClick={() =>
                        onChange({
                            ...filters,
                            [c.key]: filters[c.key].filter(
                                (v) => v !== c.value,
                            ),
                        })
                    }
                    aria-label={`Remove filter ${label(c.key, c.value)}`}
                    className="inline-flex h-9 max-w-64 items-center gap-2 rounded-pill border border-neutral-200 bg-brand-50 pr-2.5 pl-3.5 text-[13px] font-semibold text-ink"
                >
                    <span className="truncate">{label(c.key, c.value)}</span>
                    <X size={14} className="shrink-0 text-neutral-500" />
                </button>
            ))}
            {hasFilter && (
                <button
                    onClick={clearAll}
                    className="h-11 px-2.5 text-sm font-bold text-brand-600 hover:underline"
                >
                    Clear
                </button>
            )}
        </div>
    );
}
