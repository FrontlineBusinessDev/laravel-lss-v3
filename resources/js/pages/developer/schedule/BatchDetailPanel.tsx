import { Link } from '@inertiajs/react';
import { StatusBadge } from '@/components/StatusBadge';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { ScheduleEntry } from './scheduleUtils';
import { daysBetween, formatShortDate } from './scheduleUtils';

function Tile({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="rounded-xl bg-neutral-50 px-3 py-2.5">
            <div className="text-[11px] font-bold text-neutral-500">
                {label}
            </div>
            <div className="text-sm font-bold text-ink">{value}</div>
        </div>
    );
}

export function BatchDetailPanel({
    entry,
    onClose,
}: {
    entry: ScheduleEntry | null;
    onClose: () => void;
}) {
    if (!entry) {
        return (
            <section
                className="rounded-2xl border border-neutral-200 bg-white p-5"
                aria-live="polite"
                data-cy="schedule-batch-details"
            >
                <h2 className="text-base font-extrabold text-ink">
                    Batch details
                </h2>
                <p className="mt-1.5 text-[13px] leading-normal text-neutral-500">
                    Select a batch in the timeline or calendar to see its dates,
                    program and trainees.
                </p>
            </section>
        );
    }

    const { batch } = entry;

    return (
        <section
            className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
            aria-live="polite"
            data-cy="schedule-batch-details"
        >
            <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                    <div className="font-mono text-xl font-extrabold text-ink">
                        {batch.batch_code}
                    </div>
                    <div className="mt-0.5 text-[13px] text-neutral-500">
                        {batch.program_type}
                    </div>
                </div>
                <StatusBadge status={batch.status} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
                <Tile label="Starts" value={formatShortDate(entry.start)} />
                <Tile label="Ends" value={formatShortDate(entry.end)} />
                <Tile
                    label="Duration"
                    value={`${daysBetween(entry.start, entry.end)} days`}
                />
                <Tile label="Trainees" value={entry.trainees.length} />
            </div>
            <div className="text-[13px]">
                <span className="text-neutral-500">Industry:</span>{' '}
                <strong>{batch.industry ?? '—'}</strong>
            </div>
            <div className="text-[13px]">
                <span className="text-neutral-500">Schools:</span>{' '}
                <strong>
                    {entry.schoolCounts.map((s) => s.school).join(', ') ||
                        'No trainees assigned yet'}
                </strong>
            </div>
            <div className="flex gap-2">
                <Link
                    href={`/batches/${batch.id}`}
                    className={`${PILL_PRIMARY} flex-1`}
                    data-cy="schedule-open-batch"
                >
                    Open batch
                </Link>
                <button
                    type="button"
                    onClick={onClose}
                    className={PILL_SECONDARY}
                    data-cy="schedule-close-details"
                >
                    Close
                </button>
            </div>
        </section>
    );
}
