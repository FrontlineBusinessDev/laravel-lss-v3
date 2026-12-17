import { useEffect, useState } from 'react';
import { Check, Save, Users } from 'lucide-react';
import { useToast } from '@/components/Toast';
import BatchDetailLayout from '@/layouts/batches/BatchDetailLayout';
import { batchViewService } from '@/api-service-layer/admin/batch-view';
import { ApiError } from '@/api-service-layer/client';
import type { LookupOption } from '@/api-service-layer/http';
import { router } from '@inertiajs/react';
import type { AppBatches } from '@/types/modules/batches/batches';

interface Props {
    record: AppBatches;
    registrationUrl: string;
}

export default function BatchTrainersPage({ record, registrationUrl }: Props) {
    const { showToast } = useToast();
    const [options, setOptions] = useState<LookupOption[]>([]);
    const [selected, setSelected] = useState<number[]>(
        (record.trainers ?? []).map((t) => t.id),
    );
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        batchViewService
            .trainerOptions()
            .then(setOptions)
            .catch(() => setOptions([]));
    }, []);

    const toggle = (id: number) =>
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
        );

    const save = async () => {
        setSaving(true);
        try {
            await batchViewService.assignTrainers(record.id, selected);
            showToast('Trainers updated', 'success');
            router.reload();
        } catch (err) {
            showToast(
                err instanceof ApiError
                    ? err.message
                    : 'Failed to update trainers',
                'error',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <BatchDetailLayout batch={record} registrationUrl={registrationUrl}>
            <div
                className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-card"
                data-cy="batch-trainers-page-section"
            >
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h3
                            className="text-base font-bold text-ink"
                            data-cy="batch-trainers-header"
                        >
                            Assigned trainers
                        </h3>
                        <p
                            className="mt-1 max-w-xl text-sm text-neutral-500"
                            data-cy="batch-trainers-description"
                        >
                            Trainers assigned here can see this batch, its
                            trainees, tasks, ratings, leave, and can post
                            batch-scoped announcements.
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => void save()}
                        className="inline-flex h-11 items-center gap-2 rounded-pill bg-brand-500 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-600 disabled:opacity-60"
                        data-cy="batch-trainers-trainers-button-save"
                    >
                        <Save size={16} />
                        {saving ? 'Saving…' : 'Save changes'}
                    </button>
                </div>

                {options.length === 0 ? (
                    <div className="flex flex-col items-center gap-2.5 rounded-[20px] border border-dashed border-neutral-200 px-5 py-10 text-center">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                            <Users size={22} />
                        </span>
                        <h2 className="text-base font-bold text-ink">Trainers</h2>
                        <p className="text-sm text-neutral-500">
                            Trainers assigned to this batch will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {options.map((opt) => {
                            const checked = selected.includes(
                                Number(opt.value),
                            );
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => toggle(Number(opt.value))}
                                    className={`flex min-h-11 items-center gap-2.5 rounded-xl border px-3 text-left text-sm font-semibold transition-colors ${
                                        checked
                                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                                            : 'border-neutral-200 text-ink hover:bg-neutral-50'
                                    }`}
                                    data-cy={`batch-trainers-trainers-button-${opt.value}`}
                                >
                                    <span
                                        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border ${
                                            checked
                                                ? 'border-brand-500 bg-brand-500'
                                                : 'border-neutral-300 bg-white'
                                        }`}
                                        data-cy={`batch-trainers-trainers-span-${opt.value}`}
                                    >
                                        {checked && (
                                            <Check
                                                size={11}
                                                className="text-white"
                                                strokeWidth={3}
                                                data-cy={`batch-trainers-trainers-check-${opt.value}`}
                                            />
                                        )}
                                    </span>
                                    {opt.label}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </BatchDetailLayout>
    );
}
