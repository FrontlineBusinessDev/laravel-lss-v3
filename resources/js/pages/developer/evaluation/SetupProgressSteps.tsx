import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
    ['Create a set', 'One set per program, e.g. IT or Accounting'],
    ['Add questions', 'Rated 1–5 or written feedback'],
    ['Enable per batch', 'Turn each question on or off for a batch'],
] as const;

/** Three-step "Setup progress" strip; the first unfinished step is highlighted. */
export function SetupProgressSteps({
    done,
}: {
    done: [boolean, boolean, boolean];
}) {
    const current = done.indexOf(false);

    return (
        <ol aria-label="Setup progress" className="flex flex-wrap gap-2.5">
            {STEPS.map(([title, hint], i) => {
                const isDone = done[i];
                const isCurrent = i === current;

                return (
                    <li
                        key={title}
                        className={cn(
                            'flex min-w-[220px] flex-1 items-center gap-3 rounded-2xl border px-4 py-3',
                            isCurrent
                                ? 'border-brand-500 bg-brand-50'
                                : 'border-neutral-200 bg-white',
                        )}
                    >
                        <span
                            className={cn(
                                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold',
                                isDone
                                    ? 'bg-success-50 text-success-800'
                                    : isCurrent
                                      ? 'bg-brand-500 text-white'
                                      : 'bg-neutral-100 text-neutral-500',
                            )}
                        >
                            {isDone ? <Check size={14} /> : i + 1}
                        </span>
                        <span className="flex flex-col">
                            <span
                                className={cn(
                                    'text-sm font-bold',
                                    isCurrent || isDone
                                        ? 'text-ink'
                                        : 'text-neutral-500',
                                )}
                            >
                                {title}
                            </span>
                            <span className="text-xs text-neutral-500">
                                {hint}
                            </span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
