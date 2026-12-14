import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { evaluationOverviewService } from '@/api-service-layer/admin/evaluation';
import { cn } from '@/lib/utils';

const EMPTY_SEMINARS =
    'No seminar responses yet. They will appear here once participants submit the Seminar questionnaire.';

type Scope = 'batch' | 'seminar';

/** "Answers received per batch & seminar" — response-ratio cards, toggled between Batch and Seminar scope. */
export function EvaluationProgressCards() {
    const [scope, setScope] = useState<Scope>('batch');
    const [pickedId, setPickedId] = useState<number | null>(null);

    const { data: batches = [], isLoading: loadingBatches } = useQuery({
        queryKey: ['evaluation-batch-progress'],
        queryFn: evaluationOverviewService.batchProgress,
        enabled: scope === 'batch',
    });

    const { data: seminars = [], isLoading: loadingSeminars } = useQuery({
        queryKey: ['evaluation-seminar-progress'],
        queryFn: evaluationOverviewService.seminarProgress,
        enabled: scope === 'seminar',
    });

    const respondentsQuery = useQuery({
        queryKey: ['evaluation-respondents', scope, pickedId],
        queryFn: () =>
            evaluationOverviewService.respondents(scope, pickedId as number),
        enabled: pickedId !== null,
    });

    function switchScope(next: Scope) {
        setScope(next);
        setPickedId(null);
    }

    const isLoading = scope === 'batch' ? loadingBatches : loadingSeminars;
    const rows =
        scope === 'batch'
            ? batches.map((b) => ({
                  id: b.batch_id,
                  title: b.batch_code,
                  subtitle: null as string | null,
                  status: b.status,
                  submitted: b.submitted,
                  expected: b.expected,
              }))
            : seminars.map((s) => ({
                  id: s.seminar_id,
                  title: s.topic,
                  subtitle: null,
                  status: s.status,
                  submitted: s.submitted,
                  expected: s.expected,
              }));

    return (
        <div className="rounded-[20px] border border-neutral-200 bg-white p-5 shadow-card">
            <div className="mb-1 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-extrabold text-ink">
                        Answers received per batch & seminar
                    </h3>
                    <p className="text-[13px] text-neutral-500">
                        Click a batch to see every individual who answered.
                    </p>
                </div>
                <div className="flex rounded-pill border border-neutral-200 bg-neutral-50 p-1">
                    <button
                        type="button"
                        onClick={() => switchScope('batch')}
                        className={cn(
                            'h-9 rounded-pill px-[18px] text-[13px] font-bold transition-colors',
                            scope === 'batch'
                                ? 'bg-brand-500 text-white'
                                : 'text-neutral-500 hover:text-neutral-700',
                        )}
                    >
                        Batch
                    </button>
                    <button
                        type="button"
                        onClick={() => switchScope('seminar')}
                        className={cn(
                            'h-9 rounded-pill px-[18px] text-[13px] font-bold transition-colors',
                            scope === 'seminar'
                                ? 'bg-brand-500 text-white'
                                : 'text-neutral-500 hover:text-neutral-700',
                        )}
                    >
                        Seminar
                    </button>
                </div>
            </div>

            <div className="mt-4 grid max-h-[380px] grid-cols-1 gap-3 overflow-auto p-0.5 sm:grid-cols-2 lg:grid-cols-3">
                {isLoading && (
                    <div className="col-span-full py-6 text-center text-sm text-neutral-400">
                        Loading...
                    </div>
                )}
                {!isLoading && rows.length === 0 && (
                    <p className="col-span-full rounded-2xl border border-dashed border-neutral-300 p-7 text-center text-sm text-neutral-500">
                        {scope === 'batch'
                            ? 'No batches found.'
                            : EMPTY_SEMINARS}
                    </p>
                )}
                {!isLoading &&
                    rows.map((row) => {
                        const pct =
                            row.expected > 0
                                ? Math.min(
                                      100,
                                      (row.submitted / row.expected) * 100,
                                  )
                                : 0;

                        return (
                            <button
                                type="button"
                                key={row.id}
                                aria-pressed={pickedId === row.id}
                                onClick={() =>
                                    setPickedId(
                                        pickedId === row.id ? null : row.id,
                                    )
                                }
                                className={cn(
                                    'rounded-2xl border px-4 py-3.5 text-left transition-colors',
                                    pickedId === row.id
                                        ? 'border-brand-500 bg-brand-50'
                                        : 'border-neutral-200 bg-white hover:bg-neutral-50',
                                )}
                            >
                                <div className="mb-1 flex items-center justify-between gap-2">
                                    <span className="truncate text-[15px] font-extrabold text-ink">
                                        {row.title}
                                    </span>
                                    <span className="rounded-pill bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 capitalize">
                                        {row.status}
                                    </span>
                                </div>
                                <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-500">
                                    <span>Responses</span>
                                    <span className="font-medium text-ink">
                                        {row.submitted} / {row.expected}
                                    </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-pill bg-neutral-200">
                                    <div
                                        className="h-full rounded-pill bg-brand-500"
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </button>
                        );
                    })}
            </div>
            {pickedId !== null && (
                <p role="status" className="mt-3 text-[13px] text-neutral-500">
                    {respondentsQuery.isLoading
                        ? 'Loading...'
                        : (respondentsQuery.data ?? []).length === 0
                          ? 'No one has answered yet.'
                          : `Answered: ${(respondentsQuery.data ?? [])
                                .map(
                                    (r) =>
                                        `${r.name}${r.score != null ? ` (${Number(r.score).toFixed(1)}/5)` : ''}`,
                                )
                                .join(', ')}`}
                </p>
            )}
        </div>
    );
}
