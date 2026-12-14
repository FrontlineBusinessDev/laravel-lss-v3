import type { LucideIcon } from 'lucide-react';
import { ClipboardCheck, ListChecks, Users } from 'lucide-react';

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: Users,
        title: 'Batches and trainees',
        text: 'Enrolment, documents and progress in one view.',
    },
    {
        icon: ListChecks,
        title: 'Tasks and ratings',
        text: 'Daily tasks, scores and trainer feedback.',
    },
    {
        icon: ClipboardCheck,
        title: 'Evaluation and reports',
        text: 'Questionnaires per program and batch.',
    },
];

/** Brand panel shown beside the login form on large screens. */
export function LoginHero() {
    return (
        <section
            aria-label="Frontline Learning Solutions"
            className="relative hidden min-h-screen flex-1 flex-col justify-between gap-10 overflow-hidden bg-linear-to-br from-brand-700 via-brand-500 to-brand-300 p-14 text-white lg:flex"
        >
            <span className="pointer-events-none absolute -top-28 -right-36 h-105 w-105 rounded-full bg-white/10" />
            <span className="pointer-events-none absolute -bottom-24 -left-24 h-70 w-70 rounded-full bg-white/8" />

            <div className="relative flex flex-col leading-tight">
                <span className="text-base font-extrabold tracking-wide">
                    FRONTLINE
                </span>
                <span className="text-xs opacity-85">business solutions</span>
            </div>

            <div className="relative flex max-w-115 flex-col gap-7">
                <div>
                    <span className="inline-block rounded-pill border border-white/30 bg-white/18 px-3 py-1 text-[11px] font-extrabold tracking-widest">
                        LEARNING SOLUTIONS
                    </span>
                    <h2 className="mt-4 text-[40px] leading-[1.1] font-extrabold tracking-tight">
                        Run every batch from one place.
                    </h2>
                    <p className="mt-3 text-base leading-relaxed opacity-90">
                        The admin workspace for trainees, tasks, ratings and
                        evaluations.
                    </p>
                </div>
                <ul className="flex flex-col gap-4.5">
                    {FEATURES.map(({ icon: Icon, title, text }) => (
                        <li key={title} className="flex items-start gap-3.5">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-white/30 bg-white/15">
                                <Icon size={20} strokeWidth={2} />
                            </span>
                            <span>
                                <span className="block text-sm font-bold">
                                    {title}
                                </span>
                                <span className="mt-0.5 block text-xs opacity-85">
                                    {text}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <p className="relative text-xs opacity-75">
                LS Admin · Frontline Business Solutions
            </p>
        </section>
    );
}
