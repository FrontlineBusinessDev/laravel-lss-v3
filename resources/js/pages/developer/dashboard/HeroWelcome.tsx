import { Link, usePage } from '@inertiajs/react';
import { useNotifications } from '@/contexts/NotificationsContext';
import type { AdminDashboardMetrics } from '@/types/modules/dashboard/admin-dashboard';

interface HeroWelcomeProps {
    metrics: AdminDashboardMetrics | null;
    incompleteCount: number;
}

function Pill({ children }: { children: string }) {
    return (
        <span className="flex h-8 items-center gap-2 rounded-pill border border-[rgba(255,255,255,0.3)] bg-[rgba(255,255,255,0.15)] px-3.5 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-[#ffffff]" />
            {children}
        </span>
    );
}

/** Welcome banner summarising what needs the admin's attention right now. */
export function HeroWelcome({ metrics, incompleteCount }: HeroWelcomeProps) {
    const { auth } = usePage().props;
    const firstName = auth?.user?.name?.split(' ')[0] ?? 'there';
    const { notifications } = useNotifications();
    const pending = notifications.filter(
        (n) => n.type === 'registration.submitted' && !n.read,
    ).length;
    const active = metrics?.active_batches ?? 0;
    const ongoing = metrics?.ongoing_trainees ?? 0;

    return (
        <section
            aria-label="Welcome"
            className="relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-3xl bg-brand-700 p-7 text-white lg:col-span-2"
        >
            <span className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full border-2 border-[rgba(255,255,255,0.15)]" />
            <span className="pointer-events-none absolute -top-8 -right-0 h-40 w-40 rounded-full border-2 border-[rgba(255,255,255,0.15)]" />
            <span className="pointer-events-none absolute -bottom-28 -left-14 h-52 w-52 rounded-full bg-[rgba(255,255,255,0.05)]" />

            <div className="relative flex flex-col gap-1.5">
                <h2 className="text-2xl font-extrabold tracking-tight">
                    Welcome back, {firstName}
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-[#dce7ff]">
                    {pending} registration{pending === 1 ? ' is' : 's are'}{' '}
                    waiting for review, and {incompleteCount} trainee
                    {incompleteCount === 1 ? ' has' : 's still have'} incomplete
                    documents.
                </p>
            </div>

            <div className="relative flex flex-wrap gap-2">
                <Pill>{`${active} active batch${active === 1 ? '' : 'es'}`}</Pill>
                <Pill>{`${ongoing} ongoing trainee${ongoing === 1 ? '' : 's'}`}</Pill>
                <Pill>{`${pending} pending registration${pending === 1 ? '' : 's'}`}</Pill>
            </div>

            <div className="relative flex flex-wrap gap-2.5">
                <a
                    href="#pending"
                    className="flex h-11 items-center rounded-pill bg-[#ffffff] px-5 text-sm font-bold text-[#1e40af] transition-opacity hover:opacity-90"
                >
                    Review registration
                </a>
                <Link
                    href="/trainees"
                    className="flex h-11 items-center rounded-pill border-[1.5px] border-[rgba(255,255,255,0.55)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[rgba(255,255,255,0.1)]"
                >
                    View all trainees
                </Link>
            </div>
        </section>
    );
}
