import { Plus } from 'lucide-react';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import type { QuestionnaireCategory } from './useQuestionnaireData';

const TITLE: Record<QuestionnaireCategory, string> = {
    Trainer: 'Trainer / program assessment questions',
    Self: 'Self assessment questions',
    Seminar: 'Seminar evaluation questions',
};
const USED_BY: Record<QuestionnaireCategory, string> = {
    Trainer: 'trainees to assess their trainers and program',
    Self: 'trainees to assess their own progress',
    Seminar: 'participants to assess resource speakers',
};

interface Props {
    category: QuestionnaireCategory;
    activeCount: number;
    total: number;
    setName: string;
    canAdd: boolean;
    onAdd: () => void;
}

/** Questionnaire title, active/total summary and the "Add question" button. */
export function QuestionnaireHeader({
    category,
    activeCount,
    total,
    setName,
    canAdd,
    onAdd,
}: Props) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
                <h2 className="text-lg font-extrabold text-ink">
                    {TITLE[category]}
                </h2>
                <p className="mt-1 text-[13px] leading-normal text-neutral-500">
                    {activeCount} active of {total} total
                    {setName ? ` in "${setName}"` : ''} &middot; used by{' '}
                    {USED_BY[category]}
                </p>
            </div>
            <button
                type="button"
                className={`${PILL_PRIMARY} disabled:opacity-50`}
                disabled={!canAdd}
                onClick={onAdd}
            >
                <Plus size={16} />
                Add question
            </button>
        </div>
    );
}
