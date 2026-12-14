import type { EvaluationTrainerQuestion } from '@/types/modules/evaluation/evaluation';

/** "Preview · what trainees see" — the active questions switched on for the chosen batch. */
export function QuestionPreview({
    batchCode,
    questions,
}: {
    batchCode: string;
    questions: EvaluationTrainerQuestion[];
}) {
    return (
        <aside
            aria-label="Preview"
            className="flex w-full shrink-0 flex-col gap-3.5 lg:w-[300px]"
        >
            <section className="flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-[18px] shadow-card">
                <h2 className="text-xs font-extrabold tracking-widest text-neutral-500 uppercase">
                    Preview · {batchCode || 'No batch'}
                </h2>
                {questions.length === 0 && (
                    <div className="rounded-[14px] border border-dashed border-neutral-300 px-3 py-4 text-center text-[13px] leading-snug text-neutral-500">
                        No active questions yet. Add or restore a question to
                        preview it.
                    </div>
                )}
                {questions.map((q) => (
                    <div key={q.id} className="flex flex-col gap-1.5">
                        <span className="text-[13px] font-semibold text-ink">
                            {q.question}
                        </span>
                        {q.type === 'rating' ? (
                            <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <span
                                        key={n}
                                        className="flex h-[30px] flex-1 items-center justify-center rounded-lg border border-neutral-200 text-xs font-bold text-neutral-500"
                                    >
                                        {n}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="h-[52px] rounded-[10px] border border-neutral-200 px-2.5 py-2 text-xs text-neutral-500">
                                Write feedback…
                            </div>
                        )}
                    </div>
                ))}
            </section>
        </aside>
    );
}
