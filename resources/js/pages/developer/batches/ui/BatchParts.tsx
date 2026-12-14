import { Plus } from 'lucide-react';
import { usePermission } from '@/hooks/use-permissions';
import type { StatusKind } from '@/types/reusable/status-kind';

const PILL: Partial<Record<StatusKind, string>> = {
    active: 'border-success-600 bg-success-600 text-white pill-solid-green',
    completed: 'border-brand-100 bg-brand-50 text-brand-700',
    terminated: 'border-danger-100 bg-danger-50 text-danger-800',
    pending: 'border-warning-100 bg-warning-50 text-warning-800',
    approved: 'border-success-600 bg-success-600 text-white pill-solid-green',
    declined: 'border-neutral-200 bg-neutral-50 text-danger-700',
};
const PILL_FALLBACK = 'border-neutral-200 bg-neutral-50 text-neutral-500';
const LABEL: Partial<Record<StatusKind, string>> = {
    active: 'Active',
    completed: 'Completed',
    terminated: 'Terminated',
    pending: 'Pending',
    approved: 'Approved',
    declined: 'Declined',
};

/** Batch status pill with a leading dot (redesigned list look). */
export function BatchStatusPill({ status }: { status: StatusKind }) {
    return (
        <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-pill border px-3 py-1 text-xs font-bold ${PILL[status] ?? PILL_FALLBACK}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {LABEL[status] ?? 'Archived'}
        </span>
    );
}

/** Pill-shaped primary "Add batch" action, gated by the manage permission. */
export function AddBatchButton({
    permission,
    onClick,
    label = 'Add batch',
}: {
    permission: string;
    onClick: () => void;
    label?: string;
}) {
    const { can } = usePermission();

    if (!can(permission)) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-brand-500 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-600"
            data-cy="add-record-button"
        >
            <Plus size={16} strokeWidth={2.4} />
            {label}
        </button>
    );
}
