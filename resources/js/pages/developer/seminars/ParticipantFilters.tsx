import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MONTH_NAMES, PARTICIPANT_STATUS_ORDER } from './seminarUtils';

export interface ParticipantFilterValues {
    query: string;
    topic: string;
    status: string;
    year: string;
    month: string;
    from: string;
    to: string;
}

export const EMPTY_PARTICIPANT_FILTERS: ParticipantFilterValues = {
    query: '',
    topic: '',
    status: '',
    year: '',
    month: '',
    from: '',
    to: '',
};

const FIELD_CLS =
    'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm font-semibold text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100';

function SelectField({
    label,
    value,
    options,
    all,
    onChange,
    wide,
}: {
    label: string;
    value: string;
    options: string[];
    all: string;
    onChange: (v: string) => void;
    wide?: boolean;
}) {
    return (
        <label
            className={`flex min-w-0 flex-col gap-1.5 ${wide ? 'sm:col-span-2' : ''}`}
        >
            <span className="text-xs font-bold text-neutral-500">{label}</span>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-label={label}
                className={FIELD_CLS}
            >
                <option value="">{all}</option>
                {options.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
        </label>
    );
}

function DateField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-bold text-neutral-500">{label}</span>
            <input
                type="date"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                aria-label={label}
                className={FIELD_CLS}
            />
        </label>
    );
}

/** Search + "Filters" popover + removable chips for the Participants tab. */
export function ParticipantFilters({
    values,
    onChange,
    topics,
    years,
    total,
}: {
    values: ParticipantFilterValues;
    onChange: (next: ParticipantFilterValues) => void;
    topics: string[];
    years: string[];
    total: number;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const set = (patch: Partial<ParticipantFilterValues>) =>
        onChange({ ...values, ...patch });

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKey = (e: KeyboardEvent) =>
            e.key === 'Escape' && setOpen(false);
        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onDown);

        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onDown);
        };
    }, [open]);

    const chips: { text: string; clear: () => void }[] = [];

    if (values.topic) {
        chips.push({ text: values.topic, clear: () => set({ topic: '' }) });
    }

    if (values.status) {
        chips.push({ text: values.status, clear: () => set({ status: '' }) });
    }

    if (values.year) {
        chips.push({ text: values.year, clear: () => set({ year: '' }) });
    }

    if (values.month) {
        chips.push({ text: values.month, clear: () => set({ month: '' }) });
    }

    if (values.from) {
        chips.push({
            text: `From ${values.from}`,
            clear: () => set({ from: '' }),
        });
    }

    if (values.to) {
        chips.push({ text: `To ${values.to}`, clear: () => set({ to: '' }) });
    }

    const hasAny = chips.length > 0 || !!values.query;

    return (
        <div
            className="mb-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white p-3"
            data-cy="participants-filters"
        >
            <label className="relative max-w-[340px] min-w-[220px] flex-1">
                <Search
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                />
                <input
                    type="search"
                    value={values.query}
                    onChange={(e) => set({ query: e.target.value })}
                    placeholder="Search name or email..."
                    aria-label="Search participants"
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 pr-3 pl-9 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                />
            </label>

            <div ref={ref} className="relative">
                <button
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-brand-50"
                >
                    <SlidersHorizontal size={16} />
                    Filters
                    {chips.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-xs font-extrabold text-white">
                            {chips.length}
                        </span>
                    )}
                </button>
                {open && (
                    <div
                        role="dialog"
                        aria-label="Participant filters"
                        className="absolute top-[52px] left-0 z-30 flex w-[min(560px,88vw)] flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-[18px] shadow-popover"
                    >
                        <div className="grid gap-3.5 sm:grid-cols-2">
                            <SelectField
                                wide
                                label="Seminar topic"
                                value={values.topic}
                                options={topics}
                                all="All topics"
                                onChange={(v) => set({ topic: v })}
                            />
                            <SelectField
                                label="Status"
                                value={values.status}
                                options={PARTICIPANT_STATUS_ORDER}
                                all="All statuses"
                                onChange={(v) => set({ status: v })}
                            />
                            <SelectField
                                label="Year"
                                value={values.year}
                                options={years}
                                all="All years"
                                onChange={(v) => set({ year: v })}
                            />
                            <SelectField
                                label="Month"
                                value={values.month}
                                options={MONTH_NAMES}
                                all="All months"
                                onChange={(v) => set({ month: v })}
                            />
                            <div className="hidden sm:block" />
                            <DateField
                                label="Registered from"
                                value={values.from}
                                onChange={(v) => set({ from: v })}
                            />
                            <DateField
                                label="Registered to"
                                value={values.to}
                                onChange={(v) => set({ to: v })}
                            />
                        </div>
                        <div className="flex items-center justify-between gap-2.5">
                            <button
                                onClick={() =>
                                    onChange(EMPTY_PARTICIPANT_FILTERS)
                                }
                                className="h-11 px-1.5 text-sm font-bold text-brand-600 hover:underline"
                            >
                                Clear all
                            </button>
                            <button
                                onClick={() => setOpen(false)}
                                className="h-11 rounded-pill bg-brand-500 px-[22px] text-sm font-bold text-white hover:bg-brand-600"
                            >
                                Show {total} results
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {chips.map((c) => (
                <button
                    key={c.text}
                    onClick={c.clear}
                    aria-label={`Remove filter ${c.text}`}
                    className="inline-flex h-9 max-w-[260px] items-center gap-2 rounded-pill border border-neutral-200 bg-brand-50 pr-2.5 pl-3.5 text-[13px] font-semibold text-ink"
                >
                    <span className="truncate">{c.text}</span>
                    <X size={14} className="shrink-0 text-neutral-500" />
                </button>
            ))}

            {hasAny && (
                <button
                    onClick={() => onChange(EMPTY_PARTICIPANT_FILTERS)}
                    className="h-11 px-2.5 text-sm font-bold text-brand-600 hover:underline"
                >
                    Clear
                </button>
            )}
        </div>
    );
}
