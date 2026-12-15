const IDEAS = {
    trainer: [
        'Explains technical topics clearly',
        'Gives hands-on exercises and examples',
        'Is available for questions and feedback',
    ],
    self: [
        'I can explain what I learned to others',
        'I complete my tasks on time',
        'I ask for help when I am stuck',
    ],
    seminar: [
        'The speaker was knowledgeable and engaging',
        'The topic was relevant to my work',
        'I would recommend this seminar to others',
    ],
};

/** Empty set: tap a suggestion to add it as a rated 1–5 question. */
export function QuestionEmptyState({
    setName,
    kind,
    onPick,
}: {
    setName: string;
    kind: 'Trainer' | 'Self' | 'Seminar';
    onPick: (text: string) => void;
}) {
    return (
        <div className="rounded-[20px] border border-dashed border-neutral-300 bg-white px-5 py-7 text-center">
            <p className="text-[15px] font-bold text-ink">
                No questions in this set yet
            </p>
            <p className="mt-1 mb-3.5 text-[13px] text-neutral-500">
                Use Add question, or tap a suggestion to add it to "{setName}".
            </p>
            <div className="flex flex-wrap justify-center gap-2">
                {IDEAS[kind.toLowerCase() as keyof typeof IDEAS].map((text) => (
                    <button
                        key={text}
                        type="button"
                        onClick={() => onPick(text)}
                        className="h-10 rounded-pill border border-neutral-200 bg-brand-50 px-3.5 text-[13px] font-semibold text-brand-700 hover:bg-brand-100"
                    >
                        + {text}
                    </button>
                ))}
            </div>
        </div>
    );
}
