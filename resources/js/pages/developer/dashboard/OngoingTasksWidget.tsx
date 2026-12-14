import { ListTodo } from 'lucide-react';
import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { TaskPriorityBadge } from '@/components/task/TaskPriorityBadge';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { formatDate } from '@/lib/date';
import { useNavigate } from '@/lib/router-compat';
import type { TaskPriority } from '@/types/task';
import { DashCard, DashCardState, InitialsAvatar } from './ui/DashCard';

/** Active (not-yet-completed) tasks across every batch. */
export function OngoingTasksWidget() {
    const navigate = useNavigate();
    const { data, isLoading, error } = useDashboardWidget(
        () => adminDashboardService.getOngoingTasks(),
        [],
    );
    const rows = data?.tasks ?? [];
    const remaining = Math.max(0, (data?.total ?? 0) - rows.length);

    return (
        <DashCard flush title="Ongoing tasks" icon={ListTodo}>
            <DashCardState
                isLoading={isLoading}
                error={error}
                isEmpty={rows.length === 0}
                emptyMessage="No ongoing tasks right now."
            >
                <ul className="mt-1 flex flex-col">
                    {rows.map((row) => (
                        <li
                            key={row.id}
                            className="flex items-center gap-3.5 border-t border-neutral-200 px-5 py-3.5"
                        >
                            <InitialsAvatar name={row.trainee_name} />
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="truncate text-sm font-bold text-ink">
                                    {row.task}
                                </span>
                                <span className="truncate text-xs text-neutral-500">
                                    {row.trainee_name} · {row.batch_code}
                                </span>
                            </div>
                            <TaskPriorityBadge
                                priority={row.priority as TaskPriority | null}
                            />
                            <span className="shrink-0 rounded-pill border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-semibold whitespace-nowrap text-neutral-500">
                                {formatDate(row.date)}
                            </span>
                        </li>
                    ))}
                </ul>
                {remaining > 0 && (
                    <button
                        type="button"
                        onClick={() => navigate('/tasks')}
                        className="flex min-h-12 items-center border-t border-neutral-200 px-5 text-xs font-bold text-brand-600 hover:underline"
                    >
                        View {remaining} more
                    </button>
                )}
            </DashCardState>
        </DashCard>
    );
}
