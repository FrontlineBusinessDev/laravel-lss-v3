/**
 * @file components/table/components/RecordModalField.tsx
 * The dynamic input renderer for RecordModal. Split out of RecordModal so each
 * file stays focused (and under the line cap), and restyled onto the shared
 * form atoms (Field / inputCls / textareaCls) so the generic record modal looks
 * identical to CreateBatchModal.
 *
 * Supported types: text, number, email, password, date, datetime-local,
 *                  textarea, select, multi-select, checkbox, async-select, file.
 */

import {
    Field,
    inputCls,
    softInputCls,
    softTextareaCls,
    textareaCls,
} from '@/components/form/Field';
import { AsyncSelectField } from '@/hooks/use-async-select-field';
import { FileUploadField } from '@/hooks/use-file-upload-field';
import type { FileFieldValue } from '@/types/reusable/fields';
import type { FieldDef } from '../types';
interface DynamicFieldProps<T> {
    field: FieldDef<T>;
    value: unknown;
    error?: string;
    disabled?: boolean;
    /** Preset label for async-select edit mode (resolved from the row). */
    initialLabel?: string;
    onChange: (value: unknown) => void;
    /** Redesigned (opt-in) look: soft labels and 44px rounded-xl controls. */
    soft?: boolean;
}
export function DynamicField<T>({
    field,
    value,
    error,
    disabled,
    initialLabel,
    onChange,
    soft,
}: DynamicFieldProps<T>) {
    const fieldDataCy = field.dataCy ?? `input-${field.key.replace(/_/g, '-')}`;

    if (field.type === 'file') {
        return (
            <Field
                soft={soft}
                label={field.label}
                required={field.required}
                helpText={field.helpText}
                error={error}
                data-cy={`${fieldDataCy}-field`}
            >
                <FileUploadField
                    value={
                        (value as FileFieldValue) ?? {
                            existing: [],
                            files: [],
                            removedIds: [],
                        }
                    }
                    onChange={onChange}
                    multiple={field.multiple}
                    accept={field.accept}
                    maxSizeMB={field.maxSizeMB}
                    maxFiles={field.maxFiles}
                    preview={field.preview}
                    disabled={disabled}
                    error={error}
                    data-cy={fieldDataCy}
                />
            </Field>
        );
    }

    if (field.type === 'async-select') {
        return (
            <Field
                soft={soft}
                label={field.label}
                required={field.required}
                error={error}
                data-cy="record-modal-field-field-field-label-2"
            >
                <AsyncSelectField
                    value={value}
                    onChange={onChange}
                    loadOptions={field.loadOptions!}
                    getOptionLabel={field.getOptionLabel}
                    initialLabel={initialLabel}
                    placeholder={field.placeholder}
                    debounceMs={field.debounceMs}
                    minSearchLength={field.minSearchLength}
                    disabled={disabled}
                    error={error}
                    data-cy="record-modal-field-async-select-field-field-placeholder"
                />
            </Field>
        );
    }

    if (field.type === 'multi-select') {
        const selected = Array.isArray(value) ? (value as string[]) : [];
        const toggle = (optionValue: string) => {
            onChange(
                selected.includes(optionValue)
                    ? selected.filter((v) => v !== optionValue)
                    : [...selected, optionValue],
            );
        };

        return (
            <Field
                soft={soft}
                label={field.label}
                required={field.required}
                helpText={field.helpText}
                error={error}
                data-cy={`${fieldDataCy}-field`}
            >
                <div className="flex flex-col gap-1.5" data-cy={fieldDataCy}>
                    {field.options?.map((opt) => (
                        <label
                            key={opt.value}
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-neutral-200 px-3 py-2.5"
                            data-cy={`${fieldDataCy}-option-${opt.value}`}
                        >
                            <input
                                type="checkbox"
                                checked={selected.includes(opt.value)}
                                disabled={disabled}
                                onChange={() => toggle(opt.value)}
                                className="h-4 w-4 rounded border-neutral-300 text-brand-500 focus:ring-brand-100"
                            />
                            <span className="text-sm font-medium text-neutral-700">
                                {opt.label}
                            </span>
                        </label>
                    ))}
                </div>
            </Field>
        );
    }

    if (field.type === 'checkbox') {
        return (
            <div className="mb-3" data-cy="record-modal-field-div-checkbox-wrapper">
                <label
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-neutral-200 px-3 py-2.5"
                    data-cy="record-modal-field-label-5"
                >
                    <input
                        type="checkbox"
                        checked={Boolean(value)}
                        disabled={disabled}
                        onChange={(e) => onChange(e.target.checked)}
                        className="h-4 w-4 rounded border-neutral-300 text-brand-500 focus:ring-brand-100"
                        data-cy="record-modal-field-input-checkbox"
                    />
                    <span
                        className="text-sm font-medium text-neutral-700"
                        data-cy="record-modal-field-span-7"
                    >
                        {field.label}
                    </span>
                </label>
                {error && (
                    <p
                        className="mt-1 text-xs text-danger-600"
                        data-cy="record-modal-field-p-checkbox-error"
                    >
                        {error}
                    </p>
                )}
            </div>
        );
    }

    return (
        <Field
            soft={soft}
            label={field.label}
            required={field.required}
            helpText={field.helpText}
            error={error}
            data-cy={`${fieldDataCy}-field`}
        >
            <FieldControl
                field={field}
                value={value}
                disabled={disabled}
                onChange={onChange}
                dataCy={fieldDataCy}
                soft={soft}
            />
        </Field>
    );
}

/** The bare control for text-like / select / textarea fields (no label wrapper). */
function FieldControl<T>({
    field,
    value,
    disabled,
    onChange,
    dataCy,
    soft,
}: {
    field: FieldDef<T>;
    value: unknown;
    disabled?: boolean;
    onChange: (value: unknown) => void;
    dataCy: string;
    soft?: boolean;
}) {
    const inputClass = soft ? softInputCls : inputCls;

    if (field.type === 'textarea') {
        return (
            <textarea
                rows={3}
                value={(value as string) ?? ''}
                disabled={disabled}
                placeholder={field.placeholder}
                onChange={(e) => onChange(e.target.value)}
                className={soft ? softTextareaCls : textareaCls}
                data-cy={dataCy}
            />
        );
    }

    if (field.type === 'select') {
        return (
            <select
                value={(value as string | number) ?? ''}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
                className={inputClass}
                data-cy={dataCy}
            >
                <option
                    value=""
                    disabled
                    data-cy="record-modal-field-option-12"
                >
                    {field.placeholder ??
                        `Select ${field.label.toLowerCase()}…`}
                </option>
                {field.options?.map((opt) => (
                    <option
                        key={opt.value}
                        value={opt.value}
                        data-cy="record-modal-field-option-13"
                    >
                        {opt.label}
                    </option>
                ))}
            </select>
        );
    }

    return (
        <input
            type={field.type ?? 'text'}
            value={(value as string | number) ?? ''}
            disabled={disabled}
            placeholder={field.placeholder}
            onChange={(e) =>
                onChange(
                    field.type === 'number'
                        ? e.target.valueAsNumber
                        : e.target.value,
                )
            }
            className={inputClass}
            data-cy={dataCy}
        />
    );
}
