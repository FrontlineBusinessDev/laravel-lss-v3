import { formatDate } from '@/lib/date';
import { formatToTwoDecimals } from '@/lib/number';
import type { TaskRecord } from '@/types/modules/tasks/daily-task';

/** "Dec 1, 2026 – Dec 12, 2026" from the active filter, else from the rows. */
export function dateRangeOf(
    rows: TaskRecord[],
    from?: string | string[],
    to?: string | string[],
): string {
    const dates = rows.map((r) => r.date).sort();
    const start = (typeof from === 'string' && from) || dates[0];
    const end = (typeof to === 'string' && to) || dates[dates.length - 1];

    if (!start && !end) {
        return 'All dates';
    }

    return `${formatDate(start)} – ${formatDate(end)}`;
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-24">
            <div className="text-xs font-bold text-neutral-500">{label}</div>
            <div className="text-lg font-extrabold text-ink">{value}</div>
        </div>
    );
}

/** Per-trainee summary strip shown above the Daily Task Sheet table. */
export function DailyTaskSummary({
    rows,
    rangeLabel,
}: {
    rows: TaskRecord[];
    rangeLabel: string;
}) {
    const trainees = [...new Set(rows.map((r) => r.trainee))];
    const batches = [...new Set(rows.map((r) => r.batchNo).filter(Boolean))];
    const goal = rows.reduce((sum, r) => sum + r.timeGoal, 0);
    const spent = rows.reduce(
        (sum, r) => sum + (r.onLeave ? 0 : r.timeSpent),
        0,
    );
    const who =
        trainees.length === 1
            ? trainees[0]
            : trainees.length === 0
              ? 'No tasks found'
              : `${trainees.length} trainees`;

    return (
        <section
            className="no-print mb-4 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-neutral-200 bg-white px-5 py-4 shadow-card"
            data-cy="daily-task-summary"
        >
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-extrabold text-ink">
                        {who}
                    </span>
                    {trainees.length === 1 && batches.length === 1 && (
                        <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                            {batches[0]}
                        </span>
                    )}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-neutral-500">
                    {rangeLabel}
                </div>
            </div>
            <div className="flex flex-wrap gap-6">
                <Stat label="Tasks" value={String(rows.length)} />
                <Stat
                    label="Time goal"
                    value={`${formatToTwoDecimals(goal)}h`}
                />
                <Stat
                    label="Time spent"
                    value={`${formatToTwoDecimals(spent)}h`}
                />
            </div>
        </section>
    );
}
