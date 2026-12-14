import { UsersRound } from 'lucide-react';
import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { StatusBadge } from '@/components/StatusBadge';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { useNavigate } from '@/lib/router-compat';
import type { StatusKind } from '@/types/reusable/status-kind';
import { DashCard, DashCardState } from './ui/DashCard';

/** The 4 most recently created batches. */
export function RecentBatchesWidget() {
    const navigate = useNavigate();
    const { data, isLoading, error } = useDashboardWidget(
        () => adminDashboardService.getRecentBatches(),
        [],
    );
    const rows = data ?? [];

    return (
        <DashCard flush title="Recent batches" icon={UsersRound}>
            <DashCardState
                isLoading={isLoading}
                error={error}
                isEmpty={rows.length === 0}
                emptyMessage="No batches yet."
            >
                <ul className="mt-1 flex flex-col">
                    {rows.map((batch) => (
                        <li
                            key={batch.id}
                            className="border-t border-neutral-200"
                        >
                            <button
                                type="button"
                                onClick={() => navigate(`/batches/${batch.id}`)}
                                className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-neutral-50"
                            >
                                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                    <span className="truncate text-sm font-bold text-ink">
                                        {batch.batch_code}
                                    </span>
                                    <span className="truncate text-xs text-neutral-500">
                                        {batch.program_type ?? '—'}
                                    </span>
                                </div>
                                <StatusBadge
                                    status={batch.status as StatusKind}
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            </DashCardState>
        </DashCard>
    );
}
