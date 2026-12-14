import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { cn } from '@/lib/utils';
import { DashCard } from './ui/DashCard';

const CHART_HEIGHT = 160;

/** Trainees accommodated per year (bucketed by enrollment record creation year). */
export function TraineeGrowthWidget() {
    const { data, isLoading, error } = useDashboardWidget(
        () => adminDashboardService.getTraineeGrowth(),
        [],
    );
    const rows = data ?? [];
    const max = Math.max(...rows.map((r) => r.count), 1);
    const latest = rows[rows.length - 1]?.year;

    return (
        <DashCard
            title="Trainees accommodated per year"
            className="h-full gap-4"
        >
            {error && !isLoading ? (
                <p className="text-danger-700 rounded-lg bg-danger-50 px-3 py-2 text-xs">
                    {error}
                </p>
            ) : rows.length === 0 && !isLoading ? (
                <p className="py-5 text-center text-sm text-neutral-400">
                    No trainee data yet.
                </p>
            ) : (
                <div
                    className={cn(
                        'flex flex-col gap-2',
                        isLoading && 'animate-pulse',
                    )}
                >
                    <div
                        className="flex items-end gap-4 border-b border-neutral-200"
                        style={{ height: CHART_HEIGHT + 28 }}
                    >
                        {rows.map((row) => (
                            <div
                                key={row.year}
                                className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                            >
                                <span className="text-xs font-bold text-ink">
                                    {row.count}
                                </span>
                                <div
                                    className={cn(
                                        'w-full rounded-t-[10px] transition-all',
                                        row.year === latest
                                            ? 'bg-brand-500'
                                            : 'bg-brand-200',
                                    )}
                                    style={{
                                        height: Math.max(
                                            6,
                                            Math.round(
                                                (row.count / max) *
                                                    CHART_HEIGHT,
                                            ),
                                        ),
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-4">
                        {rows.map((row) => (
                            <span
                                key={row.year}
                                className="flex-1 text-center text-xs font-semibold text-neutral-500"
                            >
                                {row.year}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </DashCard>
    );
}
