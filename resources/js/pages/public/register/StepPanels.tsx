import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { RegisterPayload } from '@/types/modules/public/register';
import type { FieldErrors, FieldKey } from './steps';
import { errorCls, Field, FileField, inputCls } from './ui';

export interface Option {
    id: number;
    name: string;
}

export interface PanelProps {
    data: RegisterPayload;
    errors: FieldErrors;
    setField: <K extends FieldKey>(key: K, value: RegisterPayload[K]) => void;
}

const grid = 'grid grid-cols-1 gap-4 sm:grid-cols-2';

function cls(errors: FieldErrors, key: FieldKey, extra = '') {
    return cn(inputCls, extra, errors[key] && errorCls);
}

function TextField({
    name,
    label,
    type = 'text',
    placeholder,
    hint,
    props,
}: {
    name: Exclude<
        FieldKey,
        'resume' | 'endorsement_letter' | 'moa' | 'liability_waiver'
    >;
    label: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    props: PanelProps;
}) {
    const { data, errors, setField } = props;

    return (
        <Field label={label} error={errors[name]} hint={hint}>
            <input
                type={type}
                inputMode={type === 'email' ? 'email' : undefined}
                placeholder={placeholder}
                className={cls(errors, name)}
                value={data[name]}
                onChange={(e) => setField(name, e.target.value)}
                data-cy={`index-input-${name}`}
            />
        </Field>
    );
}

function SelectField({
    name,
    label,
    placeholder,
    options,
    props,
}: {
    name: 'gender' | 'school_id' | 'academic_program_id' | 'academic_level_id';
    label: string;
    placeholder: string;
    options: { value: string | number; label: string }[];
    props: PanelProps;
}) {
    const { data, errors, setField } = props;

    return (
        <Field label={label} error={errors[name]}>
            <select
                className={cls(errors, name)}
                value={data[name]}
                onChange={(e) => setField(name, e.target.value)}
                data-cy={`index-select-${name}`}
            >
                <option value="" disabled>
                    {placeholder}
                </option>
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </Field>
    );
}

export function AboutStep(props: PanelProps): ReactNode {
    return (
        <div className={grid}>
            <TextField name="first_name" label="First name" props={props} />
            <TextField name="last_name" label="Last name" props={props} />
            <TextField
                name="email"
                label="Email"
                type="email"
                placeholder="name@email.com"
                props={props}
            />
            <TextField
                name="mobile_number"
                label="Mobile number"
                placeholder="09XX XXX XXXX"
                props={props}
            />
            <TextField
                name="birthday"
                label="Date of birth"
                type="date"
                props={props}
            />
            <TextField
                name="birth_place"
                label="Place of birth"
                props={props}
            />
            <SelectField
                name="gender"
                label="Gender"
                placeholder="Select gender…"
                options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                ]}
                props={props}
            />
        </div>
    );
}

export function ContactStep(props: PanelProps): ReactNode {
    const { data, errors, setField } = props;

    return (
        <div className="space-y-4">
            <Field label="Complete address" error={errors.address}>
                <textarea
                    rows={3}
                    className={cls(
                        errors,
                        'address',
                        'h-auto resize-none py-2.5',
                    )}
                    value={data.address}
                    onChange={(e) => setField('address', e.target.value)}
                    data-cy="index-textarea-address"
                />
            </Field>
            <div className={grid}>
                <TextField
                    name="emergency_contact_name"
                    label="Emergency contact name"
                    props={props}
                />
                <TextField
                    name="emergency_contact_number"
                    label="Emergency contact number"
                    placeholder="09XX XXX XXXX"
                    props={props}
                />
            </div>
        </div>
    );
}

export function SchoolStep({
    schools,
    programs,
    levels,
    ...props
}: PanelProps & {
    schools: Option[];
    programs: Option[];
    levels: Option[];
}): ReactNode {
    const toOptions = (list: Option[]) =>
        list.map((o) => ({ value: o.id, label: o.name }));

    return (
        <div className={grid}>
            <SelectField
                name="school_id"
                label="Partner school"
                placeholder="Select school…"
                options={toOptions(schools)}
                props={props}
            />
            <SelectField
                name="academic_program_id"
                label="Academic program"
                placeholder="Select academic program…"
                options={toOptions(programs)}
                props={props}
            />
            <SelectField
                name="academic_level_id"
                label="Academic level"
                placeholder="Select academic level…"
                options={toOptions(levels)}
                props={props}
            />
            <Field label="Required hours" error={props.errors.required_hours}>
                <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    className={cls(props.errors, 'required_hours')}
                    value={props.data.required_hours}
                    onChange={(e) =>
                        props.setField('required_hours', e.target.value)
                    }
                    data-cy="index-input-required_hours"
                />
            </Field>
        </div>
    );
}

export function DocumentsStep({
    data,
    errors,
    setField,
}: PanelProps): ReactNode {
    const doc = (
        key: 'resume' | 'endorsement_letter' | 'moa' | 'liability_waiver',
        label: string,
        optional = false,
    ) => (
        <Field label={label} optional={optional} error={errors[key]}>
            <FileField
                file={data[key]}
                onChange={(f) => setField(key, f)}
                error={errors[key]}
            />
        </Field>
    );

    return (
        <div className="space-y-4">
            {doc('resume', 'Resume / CV')}
            {doc('endorsement_letter', 'Endorsement letter', true)}
            {doc('moa', 'MOA', true)}
            {doc('liability_waiver', 'Liability waiver', true)}
            <p className="text-xs text-neutral-500">
                Accepted: PDF, DOC/DOCX, JPG, PNG (max 5&nbsp;MB each).
            </p>
        </div>
    );
}
