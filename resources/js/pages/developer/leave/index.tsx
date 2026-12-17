import type { PageProps } from '@inertiajs/core';
import { leaveRequestService } from '@/api-service-layer/leave-request';
import { Avatar } from '@/components/Avatar';
import { Modal } from '@/components/Modal';
import { RowMenu } from '@/components/RowMenu';
import type { RowMenuAction } from '@/components/RowMenu';
import { SettingsListHeader } from '@/components/settings';
import { StatChips } from '@/components/StatChips';
import DataTableCardField from '@/components/table/DataTableCardField';
import { useToast } from '@/components/Toast';
import { formatDate } from '@/lib/date';
import { cn } from '@/lib/utils';
import {
    PILL_BTN,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import { BatchStatusPill } from '@/pages/developer/batches/ui/BatchParts';
import { GRID } from '@/types/reusable/data-table';
import type { StatusKind } from '@/types/reusable/status-kind';
import type { LeaveRequests } from '@/types/modules/leave/leave-requests';
import { columns as baseColumns } from '@/types/modules/leave/leave-requests';
import { Check, Eye, Trash2, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { LeaveDetailsModal } from './LeaveDetailsModal';
import { PENDING_LEAVE_KEY, PendingLeaveSection } from './PendingLeaveSection';

const PERMISSION = 'manage leave';

const LEAVE_GRID =
    'sm:grid-cols-[minmax(7.5rem,1.8fr)_minmax(4.5rem,0.8fr)_minmax(5rem,1.3fr)_minmax(6.5rem,1.5fr)_minmax(3.5rem,0.7fr)_minmax(5.5rem,0.9fr)_8rem]! xl:grid-cols-[minmax(7.5rem,1.8fr)_minmax(4.5rem,0.8fr)_minmax(5rem,1.3fr)_minmax(6.5rem,1.5fr)_minmax(3.5rem,0.7fr)_minmax(5.5rem,0.9fr)_14rem]!';
/** Icon-only below xl, icon + label from xl up. */
const ACTION_BTN =
    'inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-pill text-[13px] font-bold transition-colors disabled:opacity-60 xl:w-auto xl:px-3.5';
const listHeader = (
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

// The history table never lists pending requests, so its status filter doesn't offer them.
const columns = baseColumns.map((col) =>
    col.key === 'status'
        ? {
              ...col,
              typeData: (col.typeData as { value: string }[]).filter(
                  (o) => o.value !== 'pending',
              ),
          }
        : col,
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

export default function LeaveManagementPage() {
    const { counts } = usePage<
        PageProps & {
            counts: { pending: number; approved: number; declined: number };
        }
    >().props;
    const { showToast } = useToast();
    const queryClient = useQueryClient();
    const refreshRef = useRef<(() => void) | null>(null);
    const [declineTarget, setDeclineTarget] = useState<LeaveRequests | null>(
        null,
    );
    const [decisionRemarks, setDecisionRemarks] = useState('');
    const [busyId, setBusyId] = useState<number | null>(null);
    const [detailsTarget, setDetailsTarget] = useState<LeaveRequests | null>(
        null,
    );

    const refresh = () => {
        refreshRef.current?.();
        void queryClient.invalidateQueries({ queryKey: [PENDING_LEAVE_KEY] });
    };

    async function approve(row: LeaveRequests) {
        setBusyId(row.id);
        try {
            await leaveRequestService.approve(row.id);
            showToast('Leave request approved', 'success');
            refresh();
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : 'Approve failed',
                'error',
            );
        } finally {
            setBusyId(null);
        }
    }

    async function confirmDecline() {
        if (!declineTarget) return;
        setBusyId(declineTarget.id);
        try {
            await leaveRequestService.decline(
                declineTarget.id,
                decisionRemarks,
            );
            showToast('Leave request declined', 'info');
            setDeclineTarget(null);
            setDecisionRemarks('');
            refresh();
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : 'Decline failed',
                'error',
            );
        } finally {
            setBusyId(null);
        }
    }

    async function deleteRow(row: LeaveRequests) {
        setBusyId(row.id);
        try {
            await leaveRequestService.delete(row.id);
            showToast('Leave request deleted', 'success');
            refresh();
        } finally {
            setBusyId(null);
        }
    }

    const renderRow = (row: LeaveRequests) => {
        const badge: StatusKind = STATUS_BADGE[row.status] ?? 'pending';
        const busy = busyId === row.id;
        const name = row.trainee
            ? `${row.trainee.first_name} ${row.trainee.last_name}`
            : '—';
        const menu: RowMenuAction[] = [
            {
                label: 'View details',
                icon: Eye,
                onClick: () => setDetailsTarget(row),
            },
            row.status !== 'approved'
                ? {
                      label: 'Delete',
                      icon: Trash2,
                      danger: true,
                      disabled: busy,
                      onClick: () => void deleteRow(row),
                  }
                : null,
        ];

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
    };

    return (
        <div>
            <div className="mb-5">
                <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                    Leave Management
                </h1>
                <p className="mt-1 text-sm text-neutral-500">
                    Review, approve, or decline trainee leave applications.
                </p>
            </div>

            <StatChips
                items={[
                    { label: 'pending', value: counts.pending },
                    { label: 'approved', value: counts.approved },
                    { label: 'declined', value: counts.declined },
                ]}
            />

            <PendingLeaveSection header={listHeader} renderRow={renderRow} />

            <h2 className="mb-3 text-lg font-extrabold tracking-tight text-ink">
                History
            </h2>
            <DataTableCardField<LeaveRequests>
                variant="soft"
                viewType="table"
                listHeader={listHeader}
                apiUrl="/leave"
                apiQueryKey="leave-requests"
                columns={columns}
                defaultSortBy="leave_date"
                defaultSortDir="desc"
                archivePermission={PERMISSION}
                deletePermission={PERMISSION}
                renderCard={renderRow}
                extraFilters={{ exclude_status: 'pending' }}
                onRefreshRef={(fn) => (refreshRef.current = fn)}
            />

            <Modal
                variant="soft"
                open={declineTarget !== null}
                onClose={() => !busyId && setDeclineTarget(null)}
                title="Decline leave request"
                description={
                    declineTarget
                        ? `Decline ${declineTarget.trainee?.first_name ?? ''} ${declineTarget.trainee?.last_name ?? ''}'s leave request?`
                        : undefined
                }
            >
                <TextAreaRemarks
                    value={decisionRemarks}
                    onChange={setDecisionRemarks}
                />
                <div className="mt-2 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setDeclineTarget(null)}
                        disabled={busyId !== null}
                        className={PILL_SECONDARY}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => void confirmDecline()}
                        disabled={busyId !== null}
                        className={`${PILL_BTN} bg-danger-600 font-bold text-white hover:bg-danger-600/90`}
                    >
                        {busyId !== null ? 'Declining…' : 'Decline'}
                    </button>
                </div>
            </Modal>

            <LeaveDetailsModal
                soft
                record={detailsTarget}
                onClose={() => setDetailsTarget(null)}
                onRequestApprove={(record) => {
                    setDetailsTarget(null);
                    void approve(record);
                }}
                onRequestDecline={(record) => {
                    setDetailsTarget(null);
                    setDeclineTarget(record);
                }}
            />
        </div>
    );
}

function TextAreaRemarks({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: string) => void;
}) {
    return (
        <div className="mb-3.5">
            <label className="mb-1.5 block text-[13px] font-bold text-ink">
                Remarks (optional)
            </label>
            <textarea
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-ink placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                rows={3}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Reason for declining…"
            />
        </div>
    );
}
