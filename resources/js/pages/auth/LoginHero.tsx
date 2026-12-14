import type { LucideIcon } from 'lucide-react';
import { BookOpen, Briefcase, GraduationCap, School } from 'lucide-react';
import { cn } from '@/lib/utils';

const PROGRAMS: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: School,
        title: 'Work Immersion',
        text: 'Senior high school learners gaining real workplace exposure.',
    },
    {
        icon: Briefcase,
        title: 'On-the-Job Training',
        text: 'College interns completing their required training hours.',
    },
    {
        icon: BookOpen,
        title: 'Continuing Studies',
        text: 'Skills programs for learners building on what they know.',
    },
];

const FLOATERS: { icon: LucideIcon; className: string }[] = [
    { icon: GraduationCap, className: 'top-[14%] right-[12%] lh-float' },
    { icon: BookOpen, className: 'top-[46%] right-[5%] lh-float-slow' },
    { icon: Briefcase, className: 'bottom-[16%] right-[18%] lh-float' },
];

/** Keyframes live here so the animation is scoped to the login page and respects reduced motion. */
const MOTION_CSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes lh-drift { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(24px,-30px) scale(1.06) } }
  @keyframes lh-float { 0%,100% { transform: translateY(0) rotate(-4deg) } 50% { transform: translateY(-16px) rotate(4deg) } }
  @keyframes lh-spin { to { transform: rotate(360deg) } }
  @keyframes lh-rise { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: translateY(0) } }
  @keyframes lh-ping { 0% { transform: scale(1); opacity: .7 } 80%,100% { transform: scale(2.6); opacity: 0 } }
  @keyframes lh-sheen { from { transform: translateX(-120%) } to { transform: translateX(220%) } }
  .lh-drift { animation: lh-drift 14s ease-in-out infinite }
  .lh-drift-slow { animation: lh-drift 20s ease-in-out infinite reverse }
  .lh-float { animation: lh-float 7s ease-in-out infinite }
  .lh-float-slow { animation: lh-float 10s ease-in-out infinite reverse }
  .lh-spin { animation: lh-spin 60s linear infinite }
  .lh-rise { opacity: 0; animation: lh-rise .7s cubic-bezier(.16,1,.3,1) forwards }
  .lh-ping { animation: lh-ping 2.2s ease-out infinite }
  .lh-sheen { animation: lh-sheen 5s ease-in-out infinite }
}`;

/** Brand panel shown beside the login form on large screens. */
export function LoginHero({ dark = false }: { dark?: boolean }) {
    return (
        <section
            aria-label="Frontline Learning Solutions"
            className={cn(
                'relative hidden min-h-screen flex-1 flex-col justify-between gap-10 overflow-hidden bg-linear-to-br p-14 text-white transition-colors duration-500 lg:flex',
                dark
                    ? 'from-brand-900 via-brand-800 to-brand-600'
                    : 'from-brand-700 via-brand-500 to-brand-300',
            )}
        >
            <style>{MOTION_CSS}</style>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
            >
                <span className="lh-drift absolute -top-28 -right-36 h-105 w-105 rounded-full bg-white/10" />
                <span className="lh-drift-slow absolute -bottom-24 -left-24 h-70 w-70 rounded-full bg-white/8" />
                <span className="lh-spin absolute top-1/3 -right-40 h-120 w-120 rounded-full border-2 border-dashed border-white/20" />
                {FLOATERS.map(({ icon: Icon, className }) => (
                    <span
                        key={className}
                        className={`absolute flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/12 backdrop-blur-sm ${className}`}
                    >
                        <Icon size={22} strokeWidth={1.8} />
                    </span>
                ))}
            </div>

            <div className="lh-rise relative w-fit rounded-2xl bg-white px-5 py-3 shadow-card">
                <img
                    src="/images/frontline-logo.webp"
                    alt="Frontline business solutions"
                    width={240}
                    className="block h-auto w-60"
                />
            </div>

            <div className="relative flex max-w-120 flex-col gap-7">
                <div className="lh-rise" style={{ animationDelay: '0.1s' }}>
                    <span className="inline-flex items-center gap-2 rounded-pill border border-white/30 bg-white/18 px-3 py-1 text-[11px] font-extrabold tracking-widest">
                        <span className="relative flex h-2 w-2">
                            <span className="lh-ping absolute inset-0 rounded-full bg-white" />
                            <span className="relative h-2 w-2 rounded-full bg-white" />
                        </span>
                        LEARNING SOLUTIONS
                    </span>
                    <h2 className="mt-4 text-[40px] leading-[1.1] font-extrabold tracking-tight">
                        Training that gets learners work-ready.
                    </h2>
                    <p className="mt-3 text-base leading-relaxed opacity-90">
                        Our internal workspace for running the Learning
                        Solutions program, from enrolment to certificates.
                    </p>
                </div>

                <ul className="flex flex-col gap-3">
                    {PROGRAMS.map(({ icon: Icon, title, text }, i) => (
                        <li
                            key={title}
                            className="lh-rise relative flex items-start gap-3.5 overflow-hidden rounded-2xl border border-white/25 bg-white/12 p-4 backdrop-blur-sm"
                            style={{ animationDelay: `${0.3 + i * 0.15}s` }}
                        >
                            <span className="lh-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/10" />
                            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white/20">
                                <Icon size={20} strokeWidth={2} />
                            </span>
                            <span className="relative">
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

            <p
                className="lh-rise relative text-xs opacity-75"
                style={{ animationDelay: '0.8s' }}
            >
                For authorized Frontline staff only · LS Admin
            </p>
        </section>
    );
}
