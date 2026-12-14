import { Clock } from 'lucide-react';
import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { formatDate } from '@/lib/date';
import { useNavigate } from '@/lib/router-compat';
import { cn } from '@/lib/utils';
import { DashCard, DashCardState } from './ui/DashCard';

function daysUntil(dateStr: string): number {
    const MS_PER_DAY = 1000 * 60 * 60 * 24;
    const target = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.ceil((target.getTime() - today.getTime()) / MS_PER_DAY);
}

/** Batches (and their trainee counts) whose projected end date falls within the next 14 days. */
export function NearingEndWidget() {
    const navigate = useNavigate();
    const { data, isLoading, error } = useDashboardWidget(
        () => adminDashboardService.getUpcomingEnds(),
        [],
    );
    const rows = data ?? [];

    return (
        <DashCard flush title="Nearing training end date" icon={Clock}>
            <DashCardState
                isLoading={isLoading}
                error={error}
                isEmpty={rows.length === 0}
                emptyMessage="No batches ending within the next 2 weeks."
            >
                <ul className="mt-1 flex flex-col gap-1 px-3 pb-3">
                    {rows.map((row) => {
                        const daysLeft = row.projected_end_date
                            ? daysUntil(row.projected_end_date)
                            : 0;

                        return (
                            <li key={row.batch_id}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate(`/batches/${row.batch_id}`)
                                    }
                                    className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-neutral-50"
                                >
                                    <div className="min-w-0">
                                        <div className="text-sm font-medium text-ink">
                                            {row.batch_code}
                                        </div>
                                        <div className="text-xs text-neutral-500">
                                            {row.trainee_count} trainee
                                            {row.trainee_count === 1
                                                ? ''
                                                : 's'}{' '}
                                            · ends{' '}
                                            {formatDate(row.projected_end_date)}
                                        </div>
                                    </div>
                                    <span
                                        className={cn(
                                            'shrink-0 rounded-pill px-2.5 py-0.5 text-xs font-medium',
                                            daysLeft <= 3
                                                ? 'bg-danger-50 text-danger-800'
                                                : 'bg-warning-50 text-warning-800',
                                        )}
                                    >
                                        {daysLeft <= 0
                                            ? 'Ends today'
                                            : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </DashCardState>
        </DashCard>
    );
}
