import { CalendarDays, Clock, CreditCard, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Seminar, SeminarParticipant } from '@/types';

function Tile({
    icon,
    tone,
    value,
    label,
}: {
    icon: ReactNode;
    tone: string;
    value: string | number;
    label: string;
}) {
    return (
        <div className="flex items-center gap-3.5 rounded-2xl border border-neutral-200 bg-white px-[18px] py-4">
            <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${tone}`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <div className="truncate text-2xl font-extrabold tracking-tight text-ink">
                    {value}
                </div>
                <div className="text-xs font-semibold text-neutral-500">
                    {label}
                </div>
            </div>
        </div>
    );
}

/** Four summary tiles shown above the seminar list. */
export function SeminarKpiTiles({
    seminars,
    participants,
}: {
    seminars: Seminar[];
    participants: SeminarParticipant[];
}) {
    const active = seminars.filter((s) => s.status === 'active');
    const registrations = active.reduce((n, s) => n + s.registeredCount, 0);
    const pending = participants.filter(
        (p) => p.status === 'Pending Payment',
    ).length;
    // Mirrors SeminarEarnings::total(): fee x participants past 'Pending Payment'.
    const feeByTopic = new Map(seminars.map((s) => [s.topic, s.fee]));
    const collected = participants
        .filter((p) => p.status !== 'Pending Payment')
        .reduce((n, p) => n + (feeByTopic.get(p.seminarTopic) ?? 0), 0);

    return (
        <div
            className="mb-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
            data-cy="seminar-kpi-tiles"
        >
            <Tile
                icon={<CalendarDays size={20} />}
                tone="bg-brand-50 text-brand-600"
                value={active.length}
                label="Upcoming seminars"
            />
            <Tile
                icon={<Users size={20} />}
                tone="bg-brand-100 text-brand-700"
                value={registrations}
                label="Active registrations"
            />
            <Tile
                icon={<CreditCard size={20} />}
                tone="bg-success-50 text-success-800"
                value={`₱${collected.toLocaleString('en-PH')}`}
                label="Fees collected"
            />
            <Tile
                icon={<Clock size={20} />}
                tone="bg-warning-50 text-warning-800"
                value={pending}
                label="Awaiting payment"
            />
        </div>
    );
}
