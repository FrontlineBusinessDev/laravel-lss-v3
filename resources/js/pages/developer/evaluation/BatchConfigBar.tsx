import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { evaluationBatchConfigService } from '@/api-service-layer/admin/evaluation';
import type { EvaluationBankKind } from '@/api-service-layer/admin/evaluation';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/utils';
import type { EvaluationBatchOption } from '@/types/modules/evaluation/evaluation';

const CHIP =
    'h-10 rounded-pill border px-3.5 text-[13px] font-bold transition-colors';
const GHOST =
    'h-10 rounded-pill border border-neutral-200 bg-white px-4 text-[13px] font-bold text-ink hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40';

interface Props {
    kind: EvaluationBankKind;
    batch: EvaluationBatchOption | null;
    onBatchChange: (batch: EvaluationBatchOption) => void;
    sets: Array<{ id: number; name: string }>;
    /** Every known program, used to name the batch's current program in the lock notice. */
    knownPrograms: Array<{ id: number; name: string }>;
    selectedSetId: number | null;
    setName: string;
    locked: boolean;
    onChanged: () => void;
}

/** "Configure for batch": pick a batch, choose its program, enable/disable a whole set. */
export function BatchConfigBar({
    kind,
    batch,
    onBatchChange,
    sets,
    knownPrograms,
    selectedSetId,
    setName,
    locked,
    onChanged,
}: Props) {
    const { showToast } = useToast();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [busy, setBusy] = useState(false);

    const { data: batches = [] } = useQuery({
        queryKey: ['evaluation-config-batches', kind, search],
        queryFn: () => evaluationBatchConfigService.batches(search, kind),
    });

    useEffect(() => {
        if (!batch && batches.length > 0) {
            onBatchChange(batches[0]);
        }
    }, [batch, batches, onBatchChange]);

    const programName = [...sets, ...knownPrograms].find(
        (s) => s.id === batch?.academic_industry_id,
    )?.name;

    async function run(action: () => Promise<unknown>, success: string) {
        setBusy(true);

        try {
            await action();
            onChanged();
            showToast(success, 'success');
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Something went wrong.',
                'error',
            );
        } finally {
            setBusy(false);
        }
    }

    function pickProgram(setId: number) {
        if (!batch || batch.academic_industry_id === setId) {
            return;
        }

        void run(
            async () => {
                const updated = await evaluationBatchConfigService.setProgram(
                    batch.id,
                    setId,
                    kind,
                );
                onBatchChange(updated);
                await queryClient.invalidateQueries({
                    queryKey: ['evaluation-config-batches'],
                });
            },
            `${batch.batch_code} now uses ${sets.find((s) => s.id === setId)?.name}.`,
        );
    }

    function toggleAll(enabled: boolean) {
        if (!batch || selectedSetId === null) {
            return;
        }

        void run(
            () =>
                evaluationBatchConfigService.toggleAll(
                    selectedSetId,
                    batch.id,
                    enabled,
                    kind,
                ),
            enabled ? 'All questions enabled.' : 'All questions disabled.',
        );
    }

    return (
        <section
            aria-label="Batch configuration"
            className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white px-[18px] py-4 shadow-card"
        >
            <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-extrabold tracking-widest text-neutral-500 uppercase">
                    Configure for batch
                </span>
                <label className="relative w-[150px]">
                    <Search
                        size={14}
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Find batch..."
                        aria-label="Find batch"
                        className="h-10 w-full rounded-xl border border-neutral-200 bg-white pr-2 pl-8 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                    />
                </label>
                {batches.map((b) => (
                    <button
                        key={b.id}
                        type="button"
                        aria-pressed={b.id === batch?.id}
                        onClick={() => onBatchChange(b)}
                        className={cn(
                            CHIP,
                            b.id === batch?.id
                                ? 'border-brand-500 bg-brand-500 text-white'
                                : 'border-neutral-200 bg-white text-ink hover:bg-brand-50',
                        )}
                    >
                        {b.batch_code}
                    </button>
                ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-ink">
                        {batch?.batch_code ?? 'No batch'} uses
                    </span>
                    <div
                        role="group"
                        aria-label="Program"
                        className="flex rounded-pill border border-neutral-200 bg-neutral-50 p-1"
                    >
                        {sets.map((s) => (
                            <button
                                key={s.id}
                                type="button"
                                aria-pressed={
                                    batch?.academic_industry_id === s.id
                                }
                                disabled={busy || !batch}
                                onClick={() => pickProgram(s.id)}
                                className={cn(
                                    'h-9 rounded-pill px-4 text-[13px] font-bold transition-colors',
                                    batch?.academic_industry_id === s.id
                                        ? 'bg-brand-500 text-white'
                                        : 'text-neutral-500 hover:text-neutral-700',
                                )}
                            >
                                {s.name}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        className={GHOST}
                        disabled={locked || busy || !batch}
                        onClick={() => toggleAll(true)}
                    >
                        Enable all
                    </button>
                    <button
                        type="button"
                        className={GHOST}
                        disabled={locked || busy || !batch}
                        onClick={() => toggleAll(false)}
                    >
                        Disable all
                    </button>
                </div>
            </div>
            {locked && batch && (
                <p
                    role="status"
                    className="rounded-xl border border-warning-400 bg-warning-50 px-3.5 py-2.5 text-[13px] text-warning-800"
                >
                    {batch.batch_code} uses{' '}
                    {programName ?? 'a different program'}&apos;s questions, so
                    the toggles below are locked. Switch its program above to{' '}
                    {setName} to enable them.
                </p>
            )}
        </section>
    );
}
