import { Link } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationsContext';

/**
 * FYI-only admin widget for new public trainee registrations. "Pending" =
 * unread `registration.submitted` notifications — no separate approval
 * workflow/status on Trainees. Sourced entirely from the already-polled
 * NotificationsContext, not a second data fetch — no Inertia prop needed.
 */
export function PendingRegistrationsWidget() {
    const { notifications } = useNotifications();
    const pending = notifications.filter(
        (n) => n.type === 'registration.submitted' && !n.read,
    );
    const recent = pending.slice(0, 5);

    return (
        <section
            id="pending"
            aria-label="Pending registrations"
            className="flex scroll-mt-4 flex-wrap items-start gap-3.5 rounded-2xl border border-neutral-200 bg-brand-50 px-5 py-4.5"
        >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-500 text-white">
                <UserPlus size={20} strokeWidth={1.9} />
            </span>
            <div className="min-w-60 flex-1">
                <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                    Pending registrations
                    <span className="rounded-pill bg-brand-500 px-2.5 py-px text-xs font-bold text-white">
                        {pending.length}
                    </span>
                </h2>
                {recent.length === 0 ? (
                    <p className="mt-1 text-sm text-neutral-500">
                        No new registrations requiring action.
                    </p>
                ) : (
                    <ul className="mt-1 flex flex-col gap-1">
                        {recent.map((n) => (
                            <li key={n.id}>
                                <Link
                                    href={n.link ?? '/trainees'}
                                    className="block rounded-lg py-1 text-sm text-neutral-500 transition-colors hover:text-ink"
                                >
                                    <strong className="font-bold text-ink">
                                        {n.title}
                                    </strong>{' '}
                                    · {n.body}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
