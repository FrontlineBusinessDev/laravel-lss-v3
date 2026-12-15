import { useMemo } from 'react';
import { RatingStars } from '@/components/RatingStars';
import type { TrainerEvaluationQuestion } from '@/types/modules/evaluation/trainer-evaluation';

const TEXTAREA =
    'w-full resize-none rounded-md border border-neutral-200 bg-white px-2.5 py-2 text-sm text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';

function groupBySection(questions: TrainerEvaluationQuestion[]) {
    const map = new Map<string, TrainerEvaluationQuestion[]>();
    questions.forEach((q) => {
        map.set(q.section, [...(map.get(q.section) ?? []), q]);
    });

    return Array.from(map.entries());
}

interface Props {
    questions: TrainerEvaluationQuestion[];
    scores: Record<string, number>;
    texts: Record<string, string>;
    onScore: (questionId: number, value: number) => void;
    onText: (questionId: number, value: string) => void;
}

/** Section-grouped rating/text answer fields shared by the trainer evaluation and self-assessment forms. */
export function EvaluationQuestionFields({
    questions,
    scores,
    texts,
    onScore,
    onText,
}: Props) {
    const sections = useMemo(() => groupBySection(questions), [questions]);

    if (questions.length === 0) {
        return (
            <div className="rounded-md border border-dashed border-neutral-200 p-6 text-center text-sm text-neutral-500">
                No active questions yet. Please check back later.
            </div>
        );
    }

    return (
        <>
            {sections.map(([section, qs]) => (
                <div key={section}>
                    <div className="mb-2 text-xs font-semibold tracking-wide text-brand-600 uppercase">
                        {section}
                    </div>
                    <div className="flex flex-col gap-2.5">
                        {qs.map((q, i) => (
                            <div
                                key={q.id}
                                className="rounded-md border border-neutral-200 p-3"
                            >
                                {q.type === 'rating' ? (
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-sm text-ink">
                                            <span className="mr-1.5 text-neutral-400">
                                                {i + 1}.
                                            </span>
                                            {q.question}
                                        </span>
                                        <RatingStars
                                            value={scores[q.id] ?? 0}
                                            onChange={(v) => onScore(q.id, v)}
                                            size={18}
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <label className="mb-1.5 block text-sm text-ink">
                                            <span className="mr-1.5 text-neutral-400">
                                                {i + 1}.
                                            </span>
                                            {q.question}
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={texts[q.id] ?? ''}
                                            onChange={(e) =>
                                                onText(q.id, e.target.value)
                                            }
                                            placeholder="Write your response..."
                                            className={TEXTAREA}
                                        />
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </>
    );
}
