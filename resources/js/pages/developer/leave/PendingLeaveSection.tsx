import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { leaveRequestService } from '@/api-service-layer/leave-request';
import { PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import type { LeaveRequests } from '@/types/modules/leave/leave-requests';

/** Query-key prefix — invalidate it after approve / decline / delete. */
export const PENDING_LEAVE_KEY = 'leave-pending';

const PREVIEW_COUNT = 3;
const EXPANDED_COUNT = 100;

/**
 * Standalone card above the history table: the oldest pending requests first,
 * three at a time until "View all" is pressed.
 */
export function PendingLeaveSection({
    header,
    renderRow,
}: {
    header: ReactNode;
    renderRow: (row: LeaveRequests) => ReactNode;
}) {
    const [expanded, setExpanded] = useState(false);
    const { data } = useQuery({
        queryKey: [PENDING_LEAVE_KEY, expanded],
        queryFn: () =>
            leaveRequestService.getPaginatedFilterSearch({
                per_page: expanded ? EXPANDED_COUNT : PREVIEW_COUNT,
                sort_by: 'created_at',
                sort_dir: 'asc',
                filters: { status: 'pending' },
            }),
        placeholderData: keepPreviousData,
    });
    const rows = data?.data ?? [];
    const total = data?.meta.total ?? 0;

    return (
        <section
            className="mb-6 overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-card"
            data-cy="leave-pending-section"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-lg font-extrabold tracking-tight text-ink">
                        Pending review
                    </h2>
                    <span className="rounded-pill bg-warning-50 px-2.5 py-0.5 text-xs font-bold text-warning-800">
                        {total}
                    </span>
                </div>
                {total > PREVIEW_COUNT && (
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        className={`${PILL_SECONDARY} h-9 px-4 text-[13px]`}
                        data-cy="leave-pending-toggle"
                    >
                        {expanded ? (
                            <>
                                Show less
                                <ChevronUp size={16} />
                            </>
                        ) : (
                            <>
                                View all ({total})
                                <ChevronDown size={16} />
                            </>
                        )}
                    </button>
                )}
            </div>
            {rows.length === 0 ? (
                <p className="border-t border-neutral-200 px-5 py-8 text-center text-sm text-neutral-500">
                    No pending leave requests.
                </p>
            ) : (
                <>
                    <div className="border-t border-neutral-200">{header}</div>
                    <div className="divide-y divide-neutral-100">
                        {rows.map((row) => (
                            <div key={row.id}>{renderRow(row)}</div>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
