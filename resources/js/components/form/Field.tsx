import type { ReactNode } from 'react';
import { formatDateShort } from '@/lib/date';

/**
 * Shared form-field atoms — the single source of truth for label / input / error
 * styling used by both the batch create/edit modal (CreateBatchModal) and the
 * generic DataTableField record modal (RecordModal). Extracted here so the two
 * modals stay visually identical without duplicating the utility strings.
 */
export const labelCls = 'mb-1.5 block text-sm font-medium text-neutral-700';

/**
 * Red border/ring appended to inputCls/textareaCls when a field is invalid.
 * Kept separate from inputCls/textareaCls (rather than a wrapping ring div)
 * because a wrapper's own border-radius never lines up with every element
 * Field can wrap (plain inputs are rounded-md, AsyncSelectField/
 * FileUploadField are rounded-xl) — the mismatch left a visible gap at the
 * corners. Applying the color straight onto the element's own border uses
 * that element's own radius, so it always fits exactly.
 */
export const errorInputCls = 'border-danger-400 ring-2 ring-danger-100';

/** Single-line input / select styling. */
export const inputCls =
    'w-full rounded-md border border-neutral-200 bg-white px-2.5 h-9 text-sm text-ink placeholder:text-neutral-400 transition-colors hover:border-neutral-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-neutral-50';

/** Multi-line textarea styling (same look, no fixed height, no resize handle). */
export const textareaCls =
    'w-full rounded-md border border-neutral-200 bg-white px-2.5 py-2 text-sm text-ink placeholder:text-neutral-400 transition-colors hover:border-neutral-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-neutral-50 resize-none';

/** Redesigned (opt-in) variants: 44px tall, rounded-xl. */
export const softInputCls =
    'w-full rounded-xl border border-neutral-200 bg-white px-3.5 h-11 text-sm text-ink placeholder:text-neutral-400 transition-colors hover:border-neutral-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-neutral-50';
export const softTextareaCls =
    'w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-ink placeholder:text-neutral-400 transition-colors hover:border-neutral-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-neutral-50 resize-none';

/** "Mon D, YYYY" — the read-only Created-date display format. */
export const formatDate = formatDateShort;
export function Field({
    label,
    error,
    required,
    helpText,
    soft,
    children,
}: {
    label: string;
    error?: string;
    required?: boolean;
    helpText?: string;
    /** Redesigned label look (bold 13px, ink). */
    soft?: boolean;
    children: ReactNode;
}) {
    return (
        <div data-cy="field-div-1">
            <label
                className={
                    soft
                        ? 'mb-1.5 block text-[13px] font-bold text-ink'
                        : labelCls
                }
                data-cy="field-label-2"
            >
                {label}
                {required && (
                    <span
                        className="ml-0.5 text-danger-600"
                        data-cy="field-span-3"
                    >
                        *
                    </span>
                )}
            </label>
            {children}
            {/* Fixed-height slot reserved whether or not a message is shown, so
                a validation error appearing/disappearing never shifts anything
                below it (position:absolute inside a slot that never resizes). */}
            <div className="relative h-4" data-cy="field-message-slot">
                {error ? (
                    <p
                        className="absolute inset-x-0 top-0 truncate text-xs text-danger-600"
                        title={error}
                        data-cy="field-p-5"
                    >
                        {error}
                    </p>
                ) : (
                    helpText && (
                        <p
                            className="absolute inset-x-0 top-0 truncate text-xs text-neutral-400"
                            title={helpText}
                            data-cy="field-p-help"
                        >
                            {helpText}
                        </p>
                    )
                )}
            </div>
        </div>
    );
}
export function ReadonlyField({
    label,
    value,
    mono,
}: {
    label: string;
    value: string;
    mono?: boolean;
}) {
    return (
        <div data-cy="field-div-6">
            <label className={labelCls} data-cy="field-label-7">
                {label}
            </label>
            <div
                className={`flex h-9 items-center rounded-md border border-neutral-200 bg-neutral-50 px-2.5 text-sm text-neutral-500 ${mono ? 'font-mono' : ''}`}
                data-cy="field-div-8"
            >
                {value}
            </div>
        </div>
    );
}
