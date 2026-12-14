import { taskRatingsService } from '@/api-service-layer/admin/task-ratings';
import { formatDateTime } from '@/lib/date';
import { Button } from '@/components/Button';
import { softTextareaCls } from '@/components/form/Field';
import { Modal } from '@/components/Modal';
import { RatingInput } from '@/components/RatingInput';
import { StatCard } from '@/components/StatCard';
import { useToast } from '@/components/Toast';
import { AsyncSelectField } from '@/hooks/use-async-select-field';
import { apiFetchJson } from '@/lib/apiFetch';
import type {
    TaskRating,
    TaskRatingHistoryEntry,
} from '@/types/modules/ratings/task-rating';
import type {
    TaskRatingEntry,
    TaskRatingHistoryApiEntry,
    TaskRatingPerson,
} from '@/types/modules/ratings/task-rating';
import type { FieldOption } from '@/types/reusable/fields';
import { ClipboardList, History, Printer } from 'lucide-react';
import { PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RatingSheetPrint } from './RatingSheetPrint';

interface BatchOption {
    id: number;
    batch_code: string;
}
const SMALL_PILL =
    'inline-flex h-9 items-center justify-center gap-1.5 rounded-pill px-3 text-[13px] font-bold transition-colors disabled:opacity-60';

function SaveButton({
    soft,
    full,
    update,
    onClick,
    'data-cy': dataCy,
}: {
    soft: boolean;
    full: boolean;
    update: boolean;
    onClick: () => void;
    'data-cy': string;
}) {
    const label = update ? 'Update' : 'Save';
    if (soft) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`${SMALL_PILL} bg-brand-500 text-white hover:bg-brand-600 ${full ? 'flex-1' : ''}`}
                data-cy={dataCy}
            >
                {label}
            </button>
        );
    }
    return (
        <Button
            size="sm"
            variant="primary"
            className={full ? 'flex-1' : undefined}
            onClick={onClick}
            data-cy={dataCy}
        >
            {label}
        </Button>
    );
}

function HistoryButton({
    soft,
    onClick,
    'data-cy': dataCy,
}: {
    soft: boolean;
    onClick: () => void;
    'data-cy': string;
}) {
    if (soft) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`${SMALL_PILL} border border-neutral-200 bg-white text-ink hover:bg-brand-50`}
                data-cy={dataCy}
            >
                <History size={14} />
                History
            </button>
        );
    }
    return (
        <Button
            size="sm"
            variant="ghost"
            icon={History}
            onClick={onClick}
            data-cy={dataCy}
        >
            History
        </Button>
    );
}

function personName(p: TaskRatingPerson | null): string {
    return p ? `${p.first_name} ${p.last_name}`.trim() : '—';
}
function toTaskRating(r: TaskRatingEntry): TaskRating {
    return {
        id: String(r.id),
        batchNo: '',
        taskName: r.task_name,
        traineeId: String(r.trainee_id),
        traineeName: personName(r.trainee),
        rating: r.rating,
        comments: r.comments ?? '',
        evaluator: personName(r.evaluator),
        ratedAt: r.rated_at?.slice(0, 10),
        history: [],
    };
}
function toHistoryEntry(h: TaskRatingHistoryApiEntry): TaskRatingHistoryEntry {
    return {
        rating: h.rating,
        comments: h.comments ?? '',
        evaluator: personName(h.evaluator),
        ratedAt: h.rated_at?.slice(0, 10),
    };
}

interface TaskRatingPageProps {
    /** Batch options source for the picker — trainer pages pass their own
     * scoped `/trainer/batches/lookup` so the dropdown never lists batches
     * outside what the backend would actually let them rate. */
    batchLookupUrl?: string;
    /** Redesigned look (developer/admin Ratings). */
    soft?: boolean;
}

export default function TaskRatingPage({
    batchLookupUrl = '/batches/lookup',
    soft = false,
}: TaskRatingPageProps) {
    const { showToast } = useToast();
    const [batchesCache, setBatchesCache] = useState<BatchOption[]>([]);
    const [batchTrainees, setBatchTrainees] = useState<TaskRatingPerson[]>([]);
    const [taskOptions, setTaskOptions] = useState<string[]>([]);
    const [ratings, setRatings] = useState<TaskRatingEntry[]>([]);
    const [batchId, setBatchId] = useState('');
    const [taskName, setTaskName] = useState('');
    const [draftByTrainee, setDraftByTrainee] = useState<
        Record<
            string,
            {
                rating: number;
                comments: string;
                description: string;
            }
        >
    >({});
    const [historyFor, setHistoryFor] = useState<TaskRatingEntry | null>(null);
    const [history, setHistory] = useState<TaskRatingHistoryEntry[]>([]);

    const loadBatchOptions = useCallback(
        async (q: string): Promise<FieldOption[]> => {
            const res = await apiFetchJson<BatchOption[]>(
                `${batchLookupUrl}?status=active&q=${encodeURIComponent(q)}&per_page=50`,
            );
            const data = res.data ?? [];
            setBatchesCache((prev) => {
                const merged = [...prev];
                data.forEach((b) => {
                    if (!merged.some((m) => m.id === b.id)) merged.push(b);
                });
                return merged;
            });
            return data.map((b) => ({
                value: String(b.id),
                label: b.batch_code,
            }));
        },
        [batchLookupUrl],
    );
    const getBatchLabel = useCallback(
        (v: unknown) =>
            batchesCache.find((b) => String(b.id) === String(v))?.batch_code ??
            '',
        [batchesCache],
    );
    const batchLabel = getBatchLabel(batchId);

    const loadTaskOptions = useCallback(
        async (q: string): Promise<FieldOption[]> => {
            const filtered = q
                ? taskOptions.filter((t) =>
                      t.toLowerCase().includes(q.toLowerCase()),
                  )
                : taskOptions;
            return filtered.map((t) => ({ value: t, label: t }));
        },
        [taskOptions],
    );

    useEffect(() => {
        if (!batchId) {
            setTaskOptions([]);
            setBatchTrainees([]);
            return;
        }
        taskRatingsService.taskOptions(batchId).then(setTaskOptions);
        taskRatingsService.trainees(batchId).then(setBatchTrainees);
    }, [batchId]);

    useEffect(() => {
        if (!batchId || !taskName) {
            setRatings([]);
            return;
        }
        taskRatingsService.entries(batchId, taskName).then(setRatings);
    }, [batchId, taskName]);

    const ratingsForTask = useMemo(() => ratings.map(toTaskRating), [ratings]);
    const average = ratingsForTask.length
        ? ratingsForTask.reduce((sum, r) => sum + r.rating, 0) /
          ratingsForTask.length
        : 0;
    function draftFor(traineeId: string, existing?: TaskRatingEntry) {
        return (
            draftByTrainee[traineeId] ?? {
                rating: existing?.rating ?? 0,
                comments: existing?.comments ?? '',
                description: existing?.description ?? '',
            }
        );
    }
    function setDraft(
        traineeId: string,
        patch: Partial<{
            rating: number;
            comments: string;
            description: string;
        }>,
        existing?: TaskRatingEntry,
    ) {
        setDraftByTrainee((prev) => ({
            ...prev,
            [traineeId]: {
                ...draftFor(traineeId, existing),
                ...patch,
            },
        }));
    }
    async function saveRating(traineeId: string, traineeName: string) {
        if (!batchId) return;
        const existing = ratings.find(
            (r) => r.trainee_id === Number(traineeId),
        );
        const draft = draftFor(traineeId, existing);
        if (!draft.rating) {
            showToast(
                'Enter a rating between 1 and 100 before saving.',
                'error',
            );
            return;
        }
        try {
            await taskRatingsService.submit({
                batch_id: batchId,
                task_name: taskName,
                trainee_id: Number(traineeId),
                rating: draft.rating,
                comments: draft.comments,
                description: draft.description,
                hours_spent: null,
            });
            const entries = await taskRatingsService.entries(batchId, taskName);
            setRatings(entries);
            showToast(
                existing
                    ? `Rating updated for ${traineeName}.`
                    : `Rating saved for ${traineeName}.`,
                'success',
            );
        } catch {
            showToast('Failed to save rating.', 'error');
        }
    }
    async function openHistory(rating: TaskRatingEntry) {
        setHistoryFor(rating);
        try {
            const entries = await taskRatingsService.history(rating.id);
            setHistory(entries.map(toHistoryEntry));
        } catch {
            setHistory([]);
        }
    }
    const canPrint = !!taskName && ratingsForTask.length > 0;
    return (
        <div data-cy="task-rating-page-div-1">
            <div
                className="no-print mb-4 flex flex-wrap items-center justify-between gap-3"
                data-cy="task-rating-page-div-2"
            >
                <p
                    className="text-sm text-neutral-500"
                    data-cy="task-rating-page-p-evaluate-trainees-on-completed-tasks-projects"
                >
                    Evaluate trainees on completed tasks, projects, and
                    deliverables.
                </p>
                {soft ? (
                    <button
                        type="button"
                        className={PILL_SECONDARY}
                        disabled={!canPrint}
                        onClick={() => window.print()}
                        data-cy="task-rating-page-button-4"
                    >
                        <Printer size={16} />
                        Print rating sheet
                    </button>
                ) : (
                    <Button
                        variant="secondary"
                        size="sm"
                        icon={Printer}
                        disabled={!canPrint}
                        onClick={() => window.print()}
                        data-cy="task-rating-page-button-4"
                    >
                        Print rating sheet
                    </Button>
                )}
            </div>

            {/* Step 1 + 2 — Batch → Task/Project */}
            <div
                className={
                    soft
                        ? 'no-print mb-4 flex flex-wrap items-end gap-3.5 rounded-[20px] border border-neutral-200 bg-white p-5 shadow-card'
                        : 'no-print mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 bg-white p-3.5'
                }
                data-cy="task-rating-page-div-5"
            >
                <div className="w-56" data-cy="task-rating-page-div-6">
                    <label
                        className={
                            soft
                                ? 'mb-1.5 block text-xs font-bold text-neutral-500'
                                : 'mb-1 block text-[11px] font-medium text-neutral-500'
                        }
                        data-cy="task-rating-page-label-1-batch"
                    >
                        1. Batch
                    </label>
                    <AsyncSelectField
                        value={batchId}
                        placeholder="Select batch"
                        loadOptions={loadBatchOptions}
                        getOptionLabel={getBatchLabel}
                        onChange={(v) => {
                            setBatchId((v as string) ?? '');
                            setTaskName('');
                            setDraftByTrainee({});
                        }}
                    />
                </div>
                <div className="w-64" data-cy="task-rating-page-div-9">
                    <label
                        className={
                            soft
                                ? 'mb-1.5 block text-xs font-bold text-neutral-500'
                                : 'mb-1 block text-[11px] font-medium text-neutral-500'
                        }
                        data-cy="task-rating-page-label-2-task-project"
                    >
                        2. Task / project
                    </label>
                    <AsyncSelectField
                        value={taskName}
                        placeholder="Select task"
                        disabled={!batchId}
                        loadOptions={loadTaskOptions}
                        onChange={(v) => {
                            setTaskName((v as string) ?? '');
                            setDraftByTrainee({});
                        }}
                    />
                </div>
                {taskName &&
                    (soft ? (
                        <div className="min-w-44 rounded-2xl border border-neutral-200 bg-brand-50 px-[18px] py-3">
                            <div className="text-xs font-bold text-neutral-500">
                                Task average rating
                            </div>
                            <div className="text-[26px] font-extrabold tracking-tight text-brand-700">
                                {average ? `${average.toFixed(1)} / 100` : '—'}
                            </div>
                        </div>
                    ) : (
                        <StatCard
                            label="Task average rating"
                            value={
                                average ? `${average.toFixed(1)} / 100` : '—'
                            }
                            tone="accent"
                            className="w-44"
                            data-cy="task-rating-page-stat-card-task-average-rating"
                        />
                    ))}
            </div>

            {!batchId && (
                <div
                    className={
                        soft
                            ? 'no-print rounded-[20px] border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500'
                            : 'no-print rounded-lg border border-dashed border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500'
                    }
                    data-cy="task-rating-page-div-select-a-batch-then-a-task"
                >
                    <ClipboardList
                        size={22}
                        className="mx-auto mb-2 text-neutral-300"
                        data-cy="task-rating-page-clipboard-list-14"
                    />
                    Select a batch, then a task or project, to start rating
                    trainees.
                </div>
            )}

            {batchId && !taskName && (
                <div
                    className={
                        soft
                            ? 'no-print rounded-[20px] border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500'
                            : 'no-print rounded-lg border border-dashed border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500'
                    }
                    data-cy="task-rating-page-div-15"
                >
                    {taskOptions.length === 0
                        ? 'This batch has no tasks yet. Add tasks in Task Module › Task Management first.'
                        : 'Select a task or project to view and rate trainees in this batch.'}
                </div>
            )}

            {/* Step 3 + 4 — Trainees → Ratings */}
            {batchId && taskName && (
                <>
                    <div
                        className={
                            soft
                                ? 'no-print mb-3 rounded-[20px] border border-neutral-200 bg-brand-50 px-5 py-4'
                                : 'no-print mb-3 rounded-lg border border-neutral-200 bg-brand-50 px-4 py-3'
                        }
                        data-cy="task-rating-page-div-16"
                    >
                        <div
                            className={
                                soft
                                    ? 'text-[11px] font-extrabold tracking-widest text-brand-700 uppercase'
                                    : 'text-[11px] font-medium tracking-wide text-brand-600 uppercase'
                            }
                            data-cy="task-rating-page-div-rating-task"
                        >
                            Rating task
                        </div>
                        <div
                            className={
                                soft
                                    ? 'text-[22px] font-extrabold tracking-tight text-ink'
                                    : 'text-lg font-semibold text-ink'
                            }
                            data-cy="task-rating-page-div-18"
                        >
                            {taskName}
                        </div>
                    </div>

                    <div
                        className={
                            soft
                                ? 'no-print hidden overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-card sm:block'
                                : 'no-print hidden overflow-hidden rounded-lg border border-neutral-200 bg-white sm:block'
                        }
                        data-cy="task-rating-page-div-19"
                    >
                        <div
                            className="lss-scrollbar overflow-x-auto"
                            data-cy="task-rating-page-div-20"
                        >
                            <table
                                className="w-full min-w-[720px] border-collapse text-sm"
                                data-cy="task-rating-page-table-21"
                            >
                                <thead data-cy="task-rating-page-thead-22">
                                    <tr
                                        className={
                                            soft
                                                ? 'bg-neutral-50 text-left text-xs font-bold text-neutral-500'
                                                : 'bg-neutral-50 text-left text-xs font-medium text-neutral-500'
                                        }
                                        data-cy="task-rating-page-tr-23"
                                    >
                                        <th
                                            className="px-4 py-2.5 font-medium"
                                            data-cy="task-rating-page-th-trainee"
                                        >
                                            Trainee
                                        </th>
                                        <th
                                            className="px-4 py-2.5 font-medium"
                                            data-cy="task-rating-page-th-rating"
                                        >
                                            Rating
                                        </th>
                                        <th
                                            className="px-4 py-2.5 font-medium"
                                            data-cy="task-rating-page-th-description-optional"
                                        >
                                            Description (optional)
                                        </th>
                                        <th
                                            className="px-4 py-2.5 font-medium"
                                            data-cy="task-rating-page-th-comments-optional"
                                        >
                                            Comments (optional)
                                        </th>
                                        <th
                                            className="px-4 py-2.5 text-right font-medium"
                                            data-cy="task-rating-page-th-actions"
                                        >
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody data-cy="task-rating-page-tbody-28">
                                    {batchTrainees.map((tr) => {
                                        const traineeId = String(tr.id);
                                        const existingApi = ratings.find(
                                            (r) => r.trainee_id === tr.id,
                                        );
                                        const existing = existingApi
                                            ? toTaskRating(existingApi)
                                            : undefined;
                                        const draft = draftFor(
                                            traineeId,
                                            existingApi,
                                        );
                                        const name = personName(tr);
                                        return (
                                            <tr
                                                key={traineeId}
                                                className="border-t border-neutral-100 align-top"
                                                data-cy="task-rating-page-tr-29"
                                            >
                                                <td
                                                    className="px-4 py-3"
                                                    data-cy="task-rating-page-td-30"
                                                >
                                                    <div
                                                        className="font-medium text-ink"
                                                        data-cy="task-rating-page-div-31"
                                                    >
                                                        {name}
                                                    </div>
                                                </td>
                                                <td
                                                    className="px-4 py-3"
                                                    data-cy="task-rating-page-td-33"
                                                >
                                                    <RatingInput
                                                        value={draft.rating}
                                                        soft={soft}
                                                        onChange={(v) =>
                                                            setDraft(
                                                                traineeId,
                                                                {
                                                                    rating: v,
                                                                },
                                                                existingApi,
                                                            )
                                                        }
                                                        data-cy="task-rating-page-rating-input-set-draft"
                                                    />
                                                    {existing && (
                                                        <div
                                                            className="mt-1 text-[11px] text-neutral-400"
                                                            data-cy="task-rating-page-div-last-saved"
                                                        >
                                                            Last saved{' '}
                                                            {existing.ratedAt}{' '}
                                                            by{' '}
                                                            {existing.evaluator}
                                                        </div>
                                                    )}
                                                </td>
                                                <td
                                                    className="px-4 py-3"
                                                    data-cy="task-rating-page-td-description"
                                                >
                                                    <textarea
                                                        rows={2}
                                                        value={
                                                            draft.description
                                                        }
                                                        onChange={(e) =>
                                                            setDraft(
                                                                traineeId,
                                                                {
                                                                    description:
                                                                        e.target
                                                                            .value,
                                                                },
                                                                existingApi,
                                                            )
                                                        }
                                                        placeholder="What this task involved..."
                                                        className={
                                                            soft
                                                                ? `${softTextareaCls} min-w-[180px]`
                                                                : 'w-full min-w-[180px] resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none'
                                                        }
                                                        data-cy="task-rating-page-textarea-description"
                                                    />
                                                </td>
                                                <td
                                                    className="px-4 py-3"
                                                    data-cy="task-rating-page-td-36"
                                                >
                                                    <textarea
                                                        rows={2}
                                                        value={draft.comments}
                                                        onChange={(e) =>
                                                            setDraft(
                                                                traineeId,
                                                                {
                                                                    comments:
                                                                        e.target
                                                                            .value,
                                                                },
                                                                existingApi,
                                                            )
                                                        }
                                                        placeholder="Feedback for this trainee on this task..."
                                                        className={
                                                            soft
                                                                ? `${softTextareaCls} min-w-[220px]`
                                                                : 'w-full min-w-[220px] resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none'
                                                        }
                                                        data-cy="task-rating-page-textarea-set-draft"
                                                    />
                                                </td>
                                                <td
                                                    className="px-4 py-3"
                                                    data-cy="task-rating-page-td-38"
                                                >
                                                    <div
                                                        className={
                                                            soft
                                                                ? 'ml-auto flex w-24 flex-col items-stretch gap-1.5'
                                                                : 'flex flex-col items-end gap-1.5'
                                                        }
                                                        data-cy="task-rating-page-div-39"
                                                    >
                                                        <SaveButton
                                                            soft={soft}
                                                            full={false}
                                                            update={!!existing}
                                                            onClick={() =>
                                                                saveRating(
                                                                    traineeId,
                                                                    name,
                                                                )
                                                            }
                                                            data-cy="task-rating-page-button-save-rating"
                                                        />
                                                        {existingApi && (
                                                            <HistoryButton
                                                                soft={soft}
                                                                onClick={() =>
                                                                    openHistory(
                                                                        existingApi,
                                                                    )
                                                                }
                                                                data-cy="task-rating-page-button-set-history-for"
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {batchTrainees.length === 0 && (
                                        <tr data-cy="task-rating-page-tr-42">
                                            <td
                                                colSpan={4}
                                                className="px-4 py-10 text-center text-xs text-neutral-400"
                                                data-cy="task-rating-page-td-no-trainees-found-in-this-batch"
                                            >
                                                No trainees found in this batch.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile stacked cards — same rating form, one trainee per card */}
                    <div
                        className="no-print flex flex-col gap-3 sm:hidden"
                        data-cy="task-rating-page-div-44"
                    >
                        {batchTrainees.map((tr) => {
                            const traineeId = String(tr.id);
                            const existingApi = ratings.find(
                                (r) => r.trainee_id === tr.id,
                            );
                            const existing = existingApi
                                ? toTaskRating(existingApi)
                                : undefined;
                            const draft = draftFor(traineeId, existingApi);
                            const name = personName(tr);
                            return (
                                <div
                                    key={traineeId}
                                    className={
                                        soft
                                            ? 'rounded-[20px] border border-neutral-200 bg-white p-4 shadow-card'
                                            : 'rounded-lg border border-neutral-200 bg-white p-3.5'
                                    }
                                    data-cy="task-rating-page-div-45"
                                >
                                    <div
                                        className="mb-2"
                                        data-cy="task-rating-page-div-46"
                                    >
                                        <div
                                            className="font-medium text-ink"
                                            data-cy="task-rating-page-div-47"
                                        >
                                            {name}
                                        </div>
                                    </div>
                                    <div
                                        className="mb-2"
                                        data-cy="task-rating-page-div-49"
                                    >
                                        <RatingInput
                                            value={draft.rating}
                                            soft={soft}
                                            onChange={(v) =>
                                                setDraft(
                                                    traineeId,
                                                    {
                                                        rating: v,
                                                    },
                                                    existingApi,
                                                )
                                            }
                                            data-cy="task-rating-page-rating-input-set-draft-2"
                                        />
                                        {existing && (
                                            <div
                                                className="mt-1 text-[11px] text-neutral-400"
                                                data-cy="task-rating-page-div-last-saved-2"
                                            >
                                                Last saved {existing.ratedAt} by{' '}
                                                {existing.evaluator}
                                            </div>
                                        )}
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={draft.description}
                                        onChange={(e) =>
                                            setDraft(
                                                traineeId,
                                                {
                                                    description: e.target.value,
                                                },
                                                existingApi,
                                            )
                                        }
                                        placeholder="What this task involved..."
                                        className={
                                            soft
                                                ? `${softTextareaCls} mb-2.5`
                                                : 'mb-2.5 w-full resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none'
                                        }
                                        data-cy="task-rating-page-textarea-description-2"
                                    />
                                    <textarea
                                        rows={2}
                                        value={draft.comments}
                                        onChange={(e) =>
                                            setDraft(
                                                traineeId,
                                                {
                                                    comments: e.target.value,
                                                },
                                                existingApi,
                                            )
                                        }
                                        placeholder="Feedback for this trainee on this task..."
                                        className={
                                            soft
                                                ? `${softTextareaCls} mb-2.5`
                                                : 'mb-2.5 w-full resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none'
                                        }
                                        data-cy="task-rating-page-textarea-set-draft-2"
                                    />
                                    <div
                                        className="flex gap-2"
                                        data-cy="task-rating-page-div-53"
                                    >
                                        <SaveButton
                                            soft={soft}
                                            full={true}
                                            update={!!existing}
                                            onClick={() =>
                                                saveRating(traineeId, name)
                                            }
                                            data-cy="task-rating-page-button-save-rating-2"
                                        />
                                        {existingApi && (
                                            <HistoryButton
                                                soft={soft}
                                                onClick={() =>
                                                    openHistory(existingApi)
                                                }
                                                data-cy="task-rating-page-button-set-history-for-2"
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {batchTrainees.length === 0 && (
                            <div
                                className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-xs text-neutral-400"
                                data-cy="task-rating-page-div-no-trainees-found-in-this-batch"
                            >
                                No trainees found in this batch.
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* History modal */}
            <Modal
                open={!!historyFor}
                onClose={() => setHistoryFor(null)}
                title={`Rating history – ${historyFor ? personName(historyFor.trainee) : ''}`}
                maxWidth={480}
                variant={soft ? 'soft' : undefined}
                icon={soft ? <History size={20} /> : undefined}
                data-cy="task-rating-page-modal-set-history-for"
            >
                {historyFor && (
                    <div
                        className="flex flex-col gap-2.5"
                        data-cy="task-rating-page-div-58"
                    >
                        <p
                            className="mb-1 text-xs text-neutral-500"
                            data-cy="task-rating-page-p-59"
                        >
                            {historyFor.task_name} · {batchLabel}
                        </p>
                        {history.map((h, i) => (
                            <div
                                key={i}
                                className="rounded-md border border-neutral-200 p-3"
                                data-cy="task-rating-page-div-60"
                            >
                                <div
                                    className="mb-1 flex items-center justify-between"
                                    data-cy="task-rating-page-div-61"
                                >
                                    <RatingInput
                                        value={h.rating}
                                        data-cy="task-rating-page-rating-input-62"
                                    />
                                    <span
                                        className="text-[11px] text-neutral-400"
                                        data-cy="task-rating-page-span-63"
                                    >
                                        {h.ratedAt}
                                    </span>
                                </div>
                                {h.comments && (
                                    <p
                                        className="text-xs text-neutral-600"
                                        data-cy="task-rating-page-p-64"
                                    >
                                        {h.comments}
                                    </p>
                                )}
                                <div
                                    className="mt-1 text-[11px] text-neutral-400"
                                    data-cy="task-rating-page-div-evaluated-by"
                                >
                                    Evaluated by {h.evaluator}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>

            {/* Print layout */}
            {taskName && (
                <RatingSheetPrint
                    batchNo={batchLabel}
                    taskName={taskName}
                    ratings={ratingsForTask}
                    average={average}
                    generatedAt={formatDateTime(new Date())}
                    data-cy="task-rating-page-rating-sheet-print-66"
                />
            )}
        </div>
    );
}
