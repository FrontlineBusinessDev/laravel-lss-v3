import { useMutation, useQuery, keepPreviousData } from '@tanstack/react-query';
import { Check, Search, X } from 'lucide-react';
import { useState } from 'react';
import { documentsService  } from '@/api-service-layer/developer/documents';
import type {ChecklistStatus} from '@/api-service-layer/developer/documents';
import { PaginationBar } from '@/components/table/components/Pagination';
import { StatusSegments } from '@/components/table/components/StatusSegments';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/utils';
import { documentTypeLabel } from '@/types/modules/developer/documents';
import type { PaginationMeta } from '@/types/reusable/pagination';
import { typeStyle } from './typeStyle';

const PER_PAGE = 10;
const TABS = [
    { value: 'all', label: 'All' },
    { value: 'incomplete', label: 'Incomplete' },
    { value: 'complete', label: 'Complete' },
];

/** Per-trainee grid: which required documents are on file and which are missing. */
export function DocumentsChecklist() {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState<ChecklistStatus>('incomplete');
    const [page, setPage] = useState(1);
    const { data } = useQuery({
        queryKey: ['documents-checklist', search, status, page],
        queryFn: () => documentsService.checklist({ search, status, page }),
        placeholderData: keepPreviousData,
    });
    const { showToast } = useToast();
    const remind = useMutation({
        mutationFn: (row: { id: number; name: string }) => documentsService.remind(row.id),
        onSuccess: ({ missing }, row) => showToast(`Reminder sent to ${row.name} for: ${missing.join(', ')}.`, 'success'),
        onError: (e: Error) => showToast(e.message, 'error'),
    });
    const types = data?.types ?? [];
    const total = data?.total ?? 0;
    const meta: PaginationMeta = { total, current_page: page, per_page: PER_PAGE, from: total ? (page - 1) * PER_PAGE + 1 : null, to: Math.min(page * PER_PAGE, total), last_page: Math.max(1, Math.ceil(total / PER_PAGE)) };
    const grid = { gridTemplateColumns: `minmax(190px,1.3fr) repeat(${types.length || 5},minmax(110px,1fr)) 130px 140px` };

    return (
        <div className="flex flex-col gap-3" data-cy="documents-checklist">
            <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex h-11 max-w-[380px] min-w-[220px] flex-1 items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-neutral-500">
                    <Search size={16} />
                    <input type="search" value={search} onChange={(e) => {
 setSearch(e.target.value); setPage(1); 
}} placeholder="Search trainee or batch…" aria-label="Search trainees" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" />
                </label>
                <StatusSegments tabs={TABS} value={status} onChange={(v) => {
 setStatus(v as ChecklistStatus); setPage(1); 
}} counts={data?.counts} />
            </div>
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <div className="min-w-[1140px]">
                        <div className="grid gap-3 bg-neutral-50 px-5 py-3 text-xs font-bold text-neutral-500" style={grid}>
                            <span>Trainee</span>
                            {types.map((t) => <span key={t}>{documentTypeLabel(t)}</span>)}
                            <span>Completion</span>
                            <span />
                        </div>
                        {(data?.rows ?? []).map((r) => (
                            <div key={r.id} className="grid items-center gap-3 border-t border-neutral-200 px-5 py-3 text-[13px]" style={grid}>
                                <span className="min-w-0"><b className="block truncate text-sm text-ink">{r.name}</b><span className="font-mono text-xs text-neutral-500">{r.batch ?? '—'}</span></span>
                                {types.map((t) => {
                                    const ok = r.types.includes(t);

                                    return (
                                        <span key={t}>
                                            <span title={`${documentTypeLabel(t)}: ${ok ? 'On file' : 'Missing'}`} className={cn('inline-flex items-center gap-1.5 rounded-pill border py-1 pr-2.5 pl-2 text-xs font-bold', ok ? 'border-success-100 bg-success-50 text-success-800' : 'border-danger-100 bg-danger-50 text-danger-800')}>
                                                {ok ? <Check size={12} strokeWidth={2.6} /> : <X size={12} strokeWidth={2.6} />}{ok ? 'On file' : 'Missing'}
                                            </span>
                                        </span>
                                    );
                                })}
                                <span className="flex flex-col gap-1.5">
                                    <span className="h-1.5 overflow-hidden rounded-pill bg-neutral-100"><span className={cn('block h-full', r.count === types.length ? 'bg-success-400' : r.count === 0 ? 'bg-danger-400' : typeStyle('resume').bar)} style={{ width: `${types.length ? (r.count / types.length) * 100 : 0}%` }} /></span>
                                    <span className="text-xs font-semibold text-neutral-500">{r.count}/{types.length} documents</span>
                                </span>
                                <span className="flex justify-end">
                                    {r.count < types.length && (
                                        <button type="button" disabled={remind.isPending} onClick={() => remind.mutate({ id: r.id, name: r.name })} aria-label={`Send reminder to ${r.name}`} className="inline-flex h-9 items-center rounded-pill border border-neutral-200 bg-white px-3.5 text-[13px] font-bold whitespace-nowrap text-brand-600 transition-colors hover:bg-brand-50 disabled:opacity-60">
                                            Send reminder
                                        </button>
                                    )}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
                {data && data.rows.length === 0 && <div className="border-t border-neutral-200 p-8 text-center text-sm text-neutral-500">No trainees match your search.</div>}
            </div>
            <PaginationBar soft loading={false} page={page} onPageChange={setPage} meta={meta} />
        </div>
    );
}
