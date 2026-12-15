import type { ReactNode } from 'react';
import type { Question } from './QuestionRow';

/** Questions grouped under uppercase section headings. */
export function QuestionSections({
    sections,
    renderRow,
}: {
    sections: Array<[string, Question[]]>;
    renderRow: (question: Question) => ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2.5">
            {sections.map(([section, qs]) => (
                <div key={section} className="flex flex-col gap-2.5">
                    <div className="mt-1.5 text-xs font-extrabold tracking-widest text-neutral-500 uppercase">
                        {section}
                    </div>
                    {qs.map(renderRow)}
                </div>
            ))}
        </div>
    );
}
