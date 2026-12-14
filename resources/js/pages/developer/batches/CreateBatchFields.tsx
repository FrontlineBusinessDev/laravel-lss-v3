import { Building2, Video } from 'lucide-react';

/**
 * Presentational atoms for the batch create/edit modal (see CreateBatchModal).
 * The generic field/input/label atoms now live in the shared form module so the
 * batch modal and the DataTableField record modal render identically; only the
 * batch-specific SetupToggle stays here. Re-exported for existing call sites.
 */
export {
    errorInputCls,
    Field,
    formatDate,
    inputCls,
    labelCls,
    ReadonlyField,
    textareaCls,
} from '@/components/form/Field';
const SETUP_CHOICES = [
    {
        value: 'f2f',
        label: 'Face-to-face',
        icon: Building2,
    },
    {
        value: 'online',
        label: 'Online',
        icon: Video,
    },
] as const;
export function SetupToggle({
    value,
    onChange,
}: {
    value: string;
    onChange: (v: 'f2f' | 'online') => void;
}) {
    return (
        <div
            className="grid grid-cols-2 gap-3"
            data-cy="create-batch-fields-div-1"
        >
            {SETUP_CHOICES.map(({ value: v, label, icon: Icon }) => {
                const active = value === v;

                return (
                    <button
                        key={v}
                        type="button"
                        onClick={() => onChange(v)}
                        className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-[14px] border-2 text-sm font-bold transition-colors ${active ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-neutral-200 bg-white text-ink hover:border-neutral-300'}`}
                        data-cy="create-batch-fields-button-button"
                    >
                        <Icon
                            className="h-5 w-5"
                            data-cy="create-batch-fields-icon-3"
                        />
                        {label}
                    </button>
                );
            })}
        </div>
    );
}
