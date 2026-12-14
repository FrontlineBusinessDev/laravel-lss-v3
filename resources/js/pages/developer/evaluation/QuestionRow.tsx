import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/date';
import type {
    EvaluationSeminarQuestion,
    EvaluationTrainerQuestion,
} from '@/types/modules/evaluation/evaluation';
import { SoftSwitch } from './SoftSwitch';

export type Question = EvaluationTrainerQuestion | EvaluationSeminarQuestion;

export const TYPE_LABEL = {
    rating: 'Rated 1–5',
    text: 'Written feedback',
} as const;

const ICON_BTN =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-100 disabled:opacity-40';

interface Props {
    question: Question;
    busy: boolean;
    /** Trainer rows only: per-batch switch state. */
    showSwitch: boolean;
    enabled: boolean;
    locked: boolean;
    onSwitch: (next: boolean) => void;
    onEdit: () => void;
    onToggleArchive: () => void;
    onDelete: () => void;
}

/** One question card: badges, author line, optional batch switch and row actions. */
export function QuestionRow({
    question: q,
    busy,
    showSwitch,
    enabled,
    locked,
    onSwitch,
    onEdit,
    onToggleArchive,
    onDelete,
}: Props) {
    const archived = q.status !== 'active';
    const batches = (q as EvaluationTrainerQuestion).enabled_batches_count;
    const archiveLabel = archived ? 'Restore question' : 'Archive question';

    return (
        <div className="flex items-center gap-2 rounded-[20px] border border-neutral-200 bg-white py-2.5 pr-2 pl-[18px] shadow-card">
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold text-ink">
                        {q.question}
                    </span>
                    <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                        {TYPE_LABEL[q.type]}
                    </span>
                    {showSwitch && batches !== undefined && (
                        <span className="rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-bold text-neutral-500">
                            {batches} {batches === 1 ? 'batch' : 'batches'}
                        </span>
                    )}
                    {q.is_critical && (
                        <span className="rounded-lg border border-warning-400 bg-warning-50 px-2 py-0.5 text-[11px] font-bold text-warning-800">
                            Critical
                        </span>
                    )}
                    {archived && (
                        <span className="rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-bold text-neutral-500">
                            Archived
                        </span>
                    )}
                </div>
                <p className="mt-0.5 text-xs text-neutral-500">
                    Added by{' '}
                    {q.creator
                        ? `${q.creator.first_name} ${q.creator.last_name}`
                        : 'Unknown'}{' '}
                    &middot; {formatDate(q.created_at)}
                </p>
            </div>
            {showSwitch && (
                <SoftSwitch
                    checked={enabled}
                    disabled={locked || busy || archived}
                    onChange={onSwitch}
                    ariaLabel="Enable question for selected batch"
                    title="Enable for selected batch"
                />
            )}
            <button
                type="button"
                onClick={onEdit}
                disabled={busy}
                title="Edit question"
                aria-label="Edit question"
                className={ICON_BTN}
            >
                <Pencil size={18} />
            </button>
            <button
                type="button"
                onClick={onToggleArchive}
                disabled={busy}
                title={archiveLabel}
                aria-label={archiveLabel}
                className={ICON_BTN}
            >
                {archived ? (
                    <ArchiveRestore size={18} />
                ) : (
                    <Archive size={18} />
                )}
            </button>
            <button
                type="button"
                onClick={onDelete}
                disabled={busy}
                title="Delete question"
                aria-label="Delete question"
                className={`${ICON_BTN} text-danger-600 hover:bg-danger-50`}
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}
