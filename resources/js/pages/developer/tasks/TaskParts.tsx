import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TaskPriority } from '@/types/task';
import { GROUP_STATUS_LABEL } from '@/types/task';

const STATUS_PILL: Record<string, string> = {
    open: 'border-warning-100 bg-warning-50 text-warning-800',
    completed: 'border-success-600 bg-success-600 text-white pill-solid-green',
    locked: 'border-neutral-200 bg-neutral-50 text-neutral-600',
    mixed: 'border-brand-100 bg-brand-50 text-brand-700',
};

const PRIORITY_PILL: Record<TaskPriority, string> = {
    high: 'bg-danger-50 text-danger-800',
    medium: 'bg-warning-50 text-warning-800',
    low: 'bg-neutral-100 text-neutral-600',
};

/** Task status pill (redesigned list look). */
export function TaskStatusPill({
    status,
    'data-cy': dataCy,
}: {
    status: string;
    'data-cy'?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex w-fit items-center gap-1.5 rounded-pill border px-3 py-1 text-xs font-bold whitespace-nowrap',
                STATUS_PILL[status] ?? STATUS_PILL.locked,
            )}
            data-cy={dataCy}
        >
            {status === 'locked' ? (
                <Lock size={11} />
            ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
            )}
            {GROUP_STATUS_LABEL[status] ?? status}
        </span>
    );
}

/** Priority capsule used by the redesigned task lists. */
export function TaskPriorityPill({
    priority,
    'data-cy': dataCy,
}: {
    priority: TaskPriority | null;
    'data-cy'?: string;
}) {
    if (!priority) {
        return <span className="text-sm text-neutral-400">—</span>;
    }

    return (
        <span
            className={cn(
                'inline-flex w-fit items-center rounded-pill px-3 py-1 text-xs font-bold capitalize',
                PRIORITY_PILL[priority],
            )}
            data-cy={dataCy}
        >
            {priority}
        </span>
    );
}
