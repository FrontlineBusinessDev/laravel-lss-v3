import { Check, X } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import { RowMenu } from '@/components/RowMenu';
import type { RowMenuAction } from '@/components/RowMenu';
import { SettingsListHeader } from '@/components/settings';
import { formatDate } from '@/lib/date';
import { cn } from '@/lib/utils';
import { PILL_BTN } from '@/pages/developer/batches/ui/BatchDetailParts';
import { BatchStatusPill } from '@/pages/developer/batches/ui/BatchParts';
import type { LeaveRequests } from '@/types/modules/leave/leave-requests';
import { GRID } from '@/types/reusable/data-table';
import type { StatusKind } from '@/types/reusable/status-kind';

const LEAVE_GRID =
    'sm:grid-cols-[minmax(7.5rem,1.8fr)_minmax(4.5rem,0.8fr)_minmax(5rem,1.3fr)_minmax(6.5rem,1.5fr)_minmax(3.5rem,0.7fr)_minmax(5.5rem,0.9fr)_8rem]! xl:grid-cols-[minmax(7.5rem,1.8fr)_minmax(4.5rem,0.8fr)_minmax(5rem,1.3fr)_minmax(6.5rem,1.5fr)_minmax(3.5rem,0.7fr)_minmax(5.5rem,0.9fr)_14rem]!';
/** Icon-only below xl, icon + label from xl up. */
const ACTION_BTN =
    'inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-pill text-[13px] font-bold transition-colors disabled:opacity-60 xl:w-auto xl:px-3.5';
export const leaveListHeader = (
    <SettingsListHeader
        grid={LEAVE_GRID}
        labels={[
            'Trainee',
            'Batch',
            'Leave type',
            'Dates',
            'Duration',
            'Status',
        ]}
        soft
    />
);

const STATUS_BADGE: Record<string, StatusKind> = {
    pending: 'pending',
    approved: 'approved',
    declined: 'declined',
};

function leaveDays(row: LeaveRequests): string {
    const start = new Date(row.leave_date.slice(0, 10));
    const end = new Date(row.return_date.slice(0, 10));
    const days = Math.max(
        1,
        Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1,
    );

    return `${days} ${days === 1 ? 'day' : 'days'}`;
}

interface LeaveRowProps {
    row: LeaveRequests;
    busy: boolean;
    menu: RowMenuAction[];
    onApprove: (row: LeaveRequests) => Promise<void>;
    onDecline: (row: LeaveRequests) => void;
}

/** One leave request line, shared by the admin and trainer Leave lists. */
export function LeaveRow({ row, busy, menu, onApprove: approve, onDecline: setDeclineTarget }: LeaveRowProps) {
    const badge: StatusKind = STATUS_BADGE[row.status] ?? 'pending';
    const name = row.trainee
        ? `${row.trainee.first_name} ${row.trainee.last_name}`
        : '—';

    return (
        <div
            className={cn(
                'flex min-h-16 flex-col gap-1 px-4 py-2 hover:bg-brand-50',
                GRID,
                LEAVE_GRID,
            )}
        >
            <div className="flex min-w-0 items-center gap-3 text-[15px] font-bold text-ink">
                <Avatar name={name} size="sm" />
                <span className="truncate">{name}</span>
            </div>
            <div>
                <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-brand-700">
                    {row.batch?.batch_code ?? '—'}
                </span>
            </div>
            <div className="truncate text-sm text-neutral-500">
                {row.leave_category?.name ?? '—'}
            </div>
            <div className="text-sm">
                {formatDate(row.leave_date)} – {formatDate(row.return_date)}
            </div>
            <div className="text-sm font-semibold whitespace-nowrap">
                {leaveDays(row)}
            </div>
            <BatchStatusPill status={badge} />
            <div className="flex items-center justify-end gap-1.5">
                {row.status === 'pending' && (
                    <>
                        <button
                            type="button"
                            onClick={() => setDeclineTarget(row)}
                            disabled={busy}
                            aria-label={`Decline leave for ${name}`}
                            title="Decline"
                            className={`${ACTION_BTN} text-danger-700 border border-danger-100 bg-danger-50 hover:bg-danger-100`}
                        >
                            <X size={16} strokeWidth={2.4} />
                            <span className="hidden xl:inline">
                                Decline
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => void approve(row)}
                            disabled={busy}
                            aria-label={`Approve leave for ${name}`}
                            title="Approve"
                            className={`${ACTION_BTN} pill-solid-green bg-success-600 text-white hover:bg-success-800`}
                        >
                            <Check size={16} strokeWidth={2.4} />
                            <span className="hidden xl:inline">
                                Approve
                            </span>
                        </button>
                    </>
                )}
                <RowMenu actions={menu} />
            </div>
        </div>
    );
}
