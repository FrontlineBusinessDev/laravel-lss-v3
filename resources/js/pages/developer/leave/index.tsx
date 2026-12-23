import type { PageProps } from '@inertiajs/core';
import { leaveRequestService } from '@/api-service-layer/leave-request';
import { Modal } from '@/components/Modal';
import type { RowMenuAction } from '@/components/RowMenu';
import { StatChips } from '@/components/StatChips';
import DataTableCardField from '@/components/table/DataTableCardField';
import { useToast } from '@/components/Toast';
import {
    PILL_BTN,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { LeaveRequests } from '@/types/modules/leave/leave-requests';
import { columns as baseColumns } from '@/types/modules/leave/leave-requests';
import { Eye, Trash2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { LeaveDetailsModal } from './LeaveDetailsModal';
import { LeaveRow, leaveListHeader as listHeader } from './LeaveRow';
import { PENDING_LEAVE_KEY, PendingLeaveSection } from './PendingLeaveSection';

const PERMISSION = 'manage leave';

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
        const busy = busyId === row.id;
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
            <LeaveRow
                row={row}
                busy={busy}
                menu={menu}
                onApprove={approve}
                onDecline={setDeclineTarget}
            />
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
