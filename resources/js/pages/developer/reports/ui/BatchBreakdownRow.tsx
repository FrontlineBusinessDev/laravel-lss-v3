import { Link } from '@inertiajs/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ReportBatch } from '@/api-service-layer/developer/report';
import { StatusBadge } from '@/components/StatusBadge';
import { formatToTwoDecimals } from '@/lib/number';
import { cn } from '@/lib/utils';
import { formatCurrency } from '../reportsUtils';

interface Props {
    batch: ReportBatch;
    isOpen: boolean;
    onToggle: () => void;
    variant: 'annual' | 'batch';
}

const PREVIEW = 5;

function Money({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
    return (
        <div>
            <div className="text-[10px] text-neutral-400">{label}</div>
            <div className={cn('whitespace-nowrap text-xs font-semibold', warn ? 'text-warning-700' : 'text-ink')}>{formatCurrency(value)}</div>
        </div>
    );
}

function TraineeTable({ batch }: { batch: ReportBatch }) {
    const rows = batch.trainees.slice(0, PREVIEW);
    const more = batch.trainees.length - rows.length;

    return (
        <div className="lss-scrollbar overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                    <tr className="bg-neutral-50 text-left text-xs text-neutral-500">
                        {['Trainee', 'School', 'Hours', 'Status', 'Received', 'Balance'].map((h) => (
                            <th key={h} className="px-4 py-2 font-medium">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((t) => (
                        <tr key={t.id} className="border-t border-neutral-100">
                            <td className="px-4 py-2 font-medium text-ink">{t.name}</td>
                            <td className="px-4 py-2 text-neutral-600">{t.school}</td>
                            <td className="px-4 py-2 font-mono text-xs text-neutral-600">{formatToTwoDecimals(t.completedHrs)}/{formatToTwoDecimals(t.requiredHrs)}</td>
                            <td className="px-4 py-2"><StatusBadge status={t.status} /></td>
                            <td className="px-4 py-2 text-neutral-600">{formatCurrency(t.totalAmountPaid)}</td>
                            <td className="px-4 py-2 text-neutral-600">{formatCurrency(Math.max(0, t.outstandingBalance))}</td>
                        </tr>
                    ))}
                    {rows.length === 0 && (
                        <tr><td colSpan={6} className="px-4 py-6 text-center text-xs text-neutral-400">No trainees in this batch.</td></tr>
                    )}
                </tbody>
            </table>
            {more > 0 && <div className="border-t border-neutral-100 px-4 py-2 text-xs text-neutral-500">+{more} more trainees</div>}
        </div>
    );
}

function ActivityList({ batch }: { batch: ReportBatch }) {
    const rows = (batch.activities ?? []).slice(0, PREVIEW);

    return (
        <div className="p-4">
            <div className="mb-2 text-xs font-semibold text-ink">Recent completed activities</div>
            {rows.length === 0 && <p className="text-xs text-neutral-400">No completed activities recorded.</p>}
            {rows.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 border-t border-neutral-100 py-1.5 text-xs first:border-t-0">
                    <span className="font-medium text-ink">{a.task}</span>
                    <span className="text-neutral-500">{a.trainee} · {a.date}</span>
                </div>
            ))}
        </div>
    );
}

export function BatchBreakdownRow({ batch, isOpen, onToggle, variant }: Props) {
    const fin = batch.financials;
    const due = fin.totalReceived + fin.totalBalance;
    const paid = due > 0 ? Math.round((fin.totalReceived / due) * 100) : 0;
    const Chevron = isOpen ? ChevronDown : ChevronRight;
    const meta = variant === 'annual'
        ? `${fin.traineeCount} trainees${fin.completedCount ? ` · ${fin.completedCount} completed` : ''}`
        : `${batch.industry} · ${batch.setup}`;

    return (
        <div className="overflow-hidden border border-neutral-200 bg-white" data-cy={`${variant}-batch-row`}>
            <button
                onClick={onToggle}
                aria-expanded={isOpen}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 p-3.5 text-left transition-colors hover:bg-neutral-50"
            >
                <Chevron size={16} className="shrink-0 text-neutral-400" />
                <div className="min-w-[160px]">
                    <div className="font-mono text-xs font-semibold text-ink">{batch.batchNo}</div>
                    <div className="text-xs text-neutral-500">{batch.programType}</div>
                </div>
                <div className="flex flex-col gap-0.5 text-xs text-neutral-500">
                    <span className="flex items-center gap-2"><StatusBadge status={batch.status} />{batch.started} – {batch.projectedEnd}</span>
                    <span>{meta}{variant === 'batch' ? ` · ${(batch.activities ?? []).length} activities` : ''}</span>
                </div>
                <div className="ml-auto flex items-center gap-5">
                    <div className="w-28">
                        <div className="h-1.5 overflow-hidden rounded-pill bg-neutral-100">
                            <div className="h-full bg-success-600" style={{ width: `${paid}%` }} />
                        </div>
                        <div className="mt-0.5 text-[10px] text-neutral-500">{paid}% paid</div>
                    </div>
                    <Money label="Received" value={fin.totalReceived} />
                    <Money label="Balance" value={fin.totalBalance} warn={fin.totalBalance > 0} />
                </div>
            </button>
            {isOpen && (
                <div className="border-t border-neutral-100">
                    {variant === 'annual' ? <TraineeTable batch={batch} /> : <ActivityList batch={batch} />}
                    <div className="no-print border-t border-neutral-100 px-4 py-2 text-right">
                        <Link href={`/reports/batch/${batch.id}`} className="mr-4 text-xs font-medium text-brand-700 hover:underline">Batch report</Link>
                        <Link href={`/batches/${batch.id}`} className="text-xs font-medium text-brand-700 hover:underline">Open batch →</Link>
                    </div>
                </div>
            )}
        </div>
    );
}
