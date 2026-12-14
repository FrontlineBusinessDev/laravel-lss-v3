import { Filter } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Field, softInputCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { AsyncMultiSelectField } from '@/hooks/use-async-multi-select-field';
import { AsyncSelectField } from '@/hooks/use-async-select-field';
import { apiFetchJson } from '@/lib/apiFetch';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { FieldOption } from '@/types/reusable/fields';
import { loadLookupOptions } from '@/types/reusable/fields';

export type DailyTaskFilters = Record<string, string | string[]>;

interface PersonOption {
    id: number;
    first_name: string;
    last_name: string;
}

function personLabel(p: PersonOption): string {
    return `${p.first_name} ${p.last_name}`.trim();
}

async function loadTraineeOptions(q: string): Promise<FieldOption[]> {
    const res = await apiFetchJson<PersonOption[]>(
        `/trainees/lookup?status=active&per_page=50&q=${encodeURIComponent(q)}`,
    );

    return (res.data ?? []).map((p) => ({
        value: String(p.id),
        label: personLabel(p),
    }));
}

async function loadTrainerOptions(q: string): Promise<FieldOption[]> {
    const res = await apiFetchJson<PersonOption[]>('/tasks/trainers');
    const needle = q.trim().toLowerCase();

    return (res.data ?? [])
        .filter((p) => !needle || personLabel(p).toLowerCase().includes(needle))
        .map((p) => ({ value: String(p.id), label: personLabel(p) }));
}

const asString = (v: string | string[] | undefined) =>
    typeof v === 'string' ? v : '';
const asList = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v : [];

/** "Filter task" modal for the Daily Task Sheet. */
export function DailyTaskFilterDrawer({
    open,
    filters,
    onApply,
    onClose,
}: {
    open: boolean;
    filters: DailyTaskFilters;
    onApply: (filters: DailyTaskFilters) => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState<DailyTaskFilters>(filters);

    useEffect(() => {
        if (open) {
            setDraft(filters);
        }
    }, [open, filters]);

    if (!open) {
        return null;
    }

    const set = (key: string, value: string | string[]) =>
        setDraft((d) => ({ ...d, [key]: value }));

    function apply() {
        const next: DailyTaskFilters = {};
        for (const [key, value] of Object.entries(draft)) {
            if (Array.isArray(value) ? value.length > 0 : value) {
                next[key] = value;
            }
        }
        onApply(next);
    }

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Filter task"
            description="Narrow the Daily Task Sheet by date range, batch, trainee or trainer."
            maxWidth={520}
            variant="soft"
            icon={<Filter size={20} />}
            data-cy="daily-task-filter-drawer"
        >
            <div className="grid grid-cols-2 gap-3">
                <Field soft label="Date from">
                    <input
                        type="date"
                        className={softInputCls}
                        value={asString(draft.date_from)}
                        onChange={(e) => set('date_from', e.target.value)}
                    />
                </Field>
                <Field soft label="Date to">
                    <input
                        type="date"
                        className={softInputCls}
                        value={asString(draft.date_to)}
                        onChange={(e) => set('date_to', e.target.value)}
                    />
                </Field>
            </div>
            <Field soft label="Batch">
                <AsyncSelectField
                    clearable
                    value={asString(draft.batch_id)}
                    placeholder="Search batch here"
                    loadOptions={(q) =>
                        loadLookupOptions('/batches', q, 'batch_code')
                    }
                    onChange={(v) => set('batch_id', (v as string) ?? '')}
                />
            </Field>
            <Field soft label="Trainee">
                <AsyncMultiSelectField
                    value={asList(draft.trainee_id)}
                    placeholder="Search trainee here"
                    loadOptions={loadTraineeOptions}
                    onChange={(v) => set('trainee_id', v)}
                />
            </Field>
            <Field soft label="Trainer">
                <AsyncMultiSelectField
                    value={asList(draft.trainer_id)}
                    placeholder="Search trainer here"
                    loadOptions={loadTrainerOptions}
                    onChange={(v) => set('trainer_id', v)}
                />
            </Field>
            <div className="mt-2 flex gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className={`${PILL_SECONDARY} flex-1 justify-center`}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={apply}
                    className={`${PILL_PRIMARY} flex-1 justify-center`}
                    data-cy="daily-task-filter-apply"
                >
                    Filter
                </button>
            </div>
        </Modal>
    );
}
