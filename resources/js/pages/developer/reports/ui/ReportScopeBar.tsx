import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { loadLookupOptions  } from '@/types/reusable/fields';
import type {FieldOption} from '@/types/reusable/fields';
import { ALL_TIME, periodYears  } from './useReportScope';
import type {ReportScope} from './useReportScope';

const STATUS_OPTIONS: FieldOption[] = [
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'terminated', label: 'Terminated' },
];

interface Props {
    scope: ReportScope;
    activeCount: number;
    scopeText: string;
    onChange: (patch: Partial<ReportScope>) => void;
    onClear: () => void;
    totalResults: number;
}

function useOptions(url: string) {
    return useQuery({ queryKey: ['reports-lookup', url], queryFn: () => loadLookupOptions(url, ''), staleTime: 5 * 60_000 }).data ?? [];
}

function SelectField({ label, allLabel, value, options, onChange }: { label: string; allLabel: string; value: string; options: FieldOption[]; onChange: (v: string) => void }) {
    return (
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-bold text-neutral-500">
            {label}
            <select
                aria-label={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium text-ink"
            >
                <option value="">{allLabel}</option>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
        </label>
    );
}

export function ReportScopeBar({ scope, activeCount, scopeText, onChange, onClear, totalResults }: Props) {
    const [open, setOpen] = useState(false);
    const programs = useOptions('/settings/academic/program-type');
    const tracks = useOptions('/settings/academic/industry');
    const chips = [
        { key: 'program', label: programs.find((o) => o.value === scope.program)?.label },
        { key: 'status', label: STATUS_OPTIONS.find((o) => o.value === scope.status)?.label },
        { key: 'track', label: tracks.find((o) => o.value === scope.track)?.label },
    ].filter((c) => c.label);

    return (
        <div className="no-print mb-4 flex flex-wrap items-center gap-3" data-cy="reports-scope-bar">
            <div role="group" aria-label="Period" className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 p-1 whitespace-nowrap">
                <span className="px-2 text-xs font-bold text-neutral-500">Period</span>
                {[ALL_TIME, ...periodYears()].map((p) => (
                    <button
                        key={p}
                        type="button"
                        aria-pressed={scope.period === p}
                        onClick={() => onChange({ period: p })}
                        className={cn('h-9 rounded-[10px] px-3 text-[13px] font-bold', scope.period === p ? 'bg-brand-500 text-white' : 'text-neutral-600 hover:bg-white')}
                    >
                        {p === ALL_TIME ? 'All time' : p}
                    </button>
                ))}
            </div>

            <div className="relative">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    onClick={() => setOpen((o) => !o)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-bold text-ink hover:bg-brand-50"
                >
                    <SlidersHorizontal size={16} /> Filters
                    {activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-pill bg-brand-500 px-1.5 text-xs text-white">{activeCount}</span>}
                </button>
                {open && (
                    <div role="dialog" aria-label="Filters" className="absolute left-0 top-[52px] z-30 flex w-[min(520px,88vw)] flex-col gap-4 rounded-[20px] border border-neutral-200 bg-white p-[18px] shadow-popover">
                        <div className="flex flex-wrap gap-3">
                            <SelectField label="Program" allLabel="All programs" value={scope.program} options={programs} onChange={(v) => onChange({ program: v })} />
                            <SelectField label="Status" allLabel="All statuses" value={scope.status} options={STATUS_OPTIONS} onChange={(v) => onChange({ status: v })} />
                            <SelectField label="Track" allLabel="All tracks" value={scope.track} options={tracks} onChange={(v) => onChange({ track: v })} />
                        </div>
                        <div className="flex items-center justify-between gap-2.5">
                            <button type="button" onClick={onClear} className="h-11 px-1.5 text-sm font-bold text-brand-600">Clear all</button>
                            <button type="button" onClick={() => setOpen(false)} className={PILL_PRIMARY}>Done{totalResults >= 0 ? ` · ${totalResults} batches` : ''}</button>
                        </div>
                    </div>
                )}
            </div>

            {chips.map((c) => (
                <button
                    key={c.key}
                    type="button"
                    aria-label={`Remove filter ${c.label}`}
                    onClick={() => onChange({ [c.key]: '' })}
                    className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-neutral-200 bg-brand-50 px-3 text-xs font-bold text-brand-700"
                >
                    {c.label} <X size={13} aria-hidden="true" />
                </button>
            ))}
            <span className="ml-auto text-xs text-neutral-500">{scopeText}</span>
        </div>
    );
}
