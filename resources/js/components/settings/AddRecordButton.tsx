/**
 * @file components/settings/AddRecordButton.tsx
 * The isolated "create" button for settings pages. Markup + classes are a 1:1
 * copy of the create button that DataTableField renders internally, so pages
 * migrated off DataTableField keep an identical button (same styling/position).
 * Permission-gated exactly like DataTableField's `canCreate`.
 */

import { Plus } from 'lucide-react';
import { usePermission } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';

interface AddRecordButtonProps {
    label: string;
    onClick: () => void;
    /** When set, the button only renders if the user holds this permission. */
    permission?: string;
    className?: string;
}

export function AddRecordButton({
    label,
    onClick,
    permission,
    className = '',
}: AddRecordButtonProps) {
    const { can } = usePermission();

    if (permission && !can(permission)) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                'ml-2! inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pill bg-brand-500 px-5 text-sm font-bold text-white shadow-popover transition-colors hover:bg-brand-600',
                // '[@media(min-width:300px)]:float-right',
                className,
            )}
            data-cy="add-record-button"
        >
            <Plus
                className="h-4 w-4"
                strokeWidth={2}
                data-cy="add-record-button-plus"
            />
            <span className="hidden sm:inline" aria-hidden={false}>
                {label}
            </span>
            <span className="sm:hidden" aria-hidden="true">
                Add
            </span>
        </button>
    );
}

export default AddRecordButton;
