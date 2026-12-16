import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckSquare, FileText, Upload } from 'lucide-react';
import { documentsService } from '@/api-service-layer/developer/documents';
import { cn } from '@/lib/utils';
import { documentTypeLabel } from '@/types/modules/developer/documents';
import { typeStyle } from './typeStyle';

const TILE = 'flex items-center gap-3.5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm';

function Tile({ label, value, sub, icon: Icon, tone }: { label: string; value: string | number; sub: string; icon: typeof FileText; tone: string }) {
    return (
        <div className={TILE}>
            <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-[14px]', tone)}><Icon size={20} /></span>
            <div className="min-w-0">
                <div className="text-[13px] font-semibold text-neutral-500">{label}</div>
                <div className="text-2xl font-extrabold tracking-tight text-ink">{value}</div>
                <div className="truncate text-xs text-neutral-500">{sub}</div>
            </div>
        </div>
    );
}

/** Summary tiles and per-type coverage bars shown above the documents list. */
export function DocumentsSummary() {
    const { data } = useQuery({ queryKey: ['documents-overview'], queryFn: documentsService.overview });
    const trainees = data?.trainees ?? 0;
    const complete = data?.complete ?? 0;
    const maxType = Math.max(...(data?.byType ?? []).map((b) => b.count), 1);

    return (
        <div className="mb-4 flex flex-col gap-3.5" data-cy="documents-summary">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                <Tile label="Total documents" value={data?.documents ?? 0} sub={`Across ${trainees} active trainees`} icon={FileText} tone="bg-brand-50 text-brand-700" />
                <Tile label="Complete trainees" value={`${complete} / ${trainees}`} sub={`${trainees ? Math.round((complete / trainees) * 100) : 0}% have every document`} icon={CheckSquare} tone="bg-success-50 text-success-800" />
                <Tile label="Missing documents" value={data?.missing ?? 0} sub={`${trainees - complete} trainees still incomplete`} icon={AlertTriangle} tone="bg-danger-50 text-danger-800" />
                <Tile label="Uploaded this month" value={data?.thisMonth ?? 0} sub={new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })} icon={Upload} tone="bg-brand-50 text-brand-700" />
            </div>
            <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm" aria-label="Documents by type">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-[15px] font-extrabold text-ink">Documents on file by type</div>
                    <div className="text-xs text-neutral-500">Trainees who have each document</div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {(data?.byType ?? []).map(({ type, count }) => {
                        const { icon: Icon, tile, bar } = typeStyle(type);

                        return (
                            <div key={type} className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2 text-[13px]">
                                    <span className={cn('inline-flex size-[26px] items-center justify-center rounded-[9px]', tile)}><Icon size={14} /></span>
                                    <span className="flex-1 font-bold text-ink">{documentTypeLabel(type)}</span>
                                    <b className="text-ink">{count}</b>
                                </div>
                                <div className="h-2 rounded-pill bg-neutral-100"><div className={cn('h-full rounded-pill', bar)} style={{ width: `${(count / maxType) * 100}%` }} /></div>
                                <span className="text-xs text-neutral-500">{Math.max(trainees - count, 0)} trainees still missing this</span>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
