import { Eye } from 'lucide-react';
import { useRef, useState } from 'react';
import { leaveRequestService } from '@/api-service-layer/leave-request';
import { Modal } from '@/components/Modal';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { useToast } from '@/components/Toast';
import { PILL_BTN, PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { LeaveRow, leaveListHeader } from '@/pages/developer/leave/LeaveRow';
import TrainerLayout from '@/layouts/trainer/TrainerLayout';
import { LeaveDetailsModal } from '@/pages/developer/leave/LeaveDetailsModal';
import type { LeaveRequests } from '@/types/modules/leave/leave-requests';
import { columns as baseColumns } from '@/types/modules/leave/leave-requests';

// Batch column dropped — every row visible here already belongs to one of
// this trainer's assigned batches (LeaveRequestController::newQuery()).
const columns = baseColumns.filter((col) => col.key !== 'batch_id');

/**
 * Approve/decline/view leave requests from this trainer's assigned batches
 * only — the shared /leave JSON API scopes rows (pending-first + recency)
 * and re-checks batch assignment on every approve/decline
 * (LeaveRequestPolicy::assignedToBatch()). No delete — that stays admin-only.
 */
export default function TrainerLeavePage() {
    const { showToast } = useToast();
    const refreshRef = useRef<(() => void) | null>(null);
    const [declineTarget, setDeclineTarget] = useState<LeaveRequests | null>(
        null,
    );
    const [decisionRemarks, setDecisionRemarks] = useState('');
    const [busyId, setBusyId] = useState<number | null>(null);
    const [detailsTarget, setDetailsTarget] = useState<LeaveRequests | null>(
        null,
    );

    const refresh = () => refreshRef.current?.();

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

    const renderRow = (row: LeaveRequests) => (
        <LeaveRow
            row={row}
            busy={busyId === row.id}
            menu={[{ label: 'View details', icon: Eye, onClick: () => setDetailsTarget(row) }]}
            onApprove={approve}
            onDecline={setDeclineTarget}
        />
    );

    return (
        <TrainerLayout title="Leave" description="Review, approve, or decline leave requests from your assigned batches.">

            <DataTableCardField<LeaveRequests>
                variant="soft"
                viewType="table"
                listHeader={leaveListHeader}
                apiUrl="/leave"
                apiQueryKey="trainer-leave-requests"
                columns={columns}
                defaultSortBy="leave_date"
                defaultSortDir="desc"
                renderCard={renderRow}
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
                <div className="mb-3.5">
                    <label className="mb-1.5 block text-xs font-medium text-neutral-600">
                        Remarks (optional)
                    </label>
                    <textarea
                        className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-2 text-sm text-ink placeholder:text-neutral-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                        rows={3}
                        value={decisionRemarks}
                        onChange={(e) => setDecisionRemarks(e.target.value)}
                        placeholder="Reason for declining…"
                    />
                </div>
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
        </TrainerLayout>
    );
}
