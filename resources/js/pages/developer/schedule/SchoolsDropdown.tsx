import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ScheduleEntry } from './scheduleUtils';
import { getSchoolColor } from './scheduleUtils';

/** Collapsible list of a batch's schools with trainee counts. */
export function SchoolsDropdown({
    schoolCounts,
}: {
    schoolCounts: ScheduleEntry['schoolCounts'];
}) {
    const [open, setOpen] = useState(false);

    if (schoolCounts.length === 0) {
        return (
            <div className="text-[13px]">
                <span className="text-neutral-500">Schools:</span>{' '}
                <strong>No trainees assigned yet</strong>
            </div>
        );
    }

    return (
        <div className="text-[13px]" data-cy="schedule-detail-schools">
            <button
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-left font-bold text-ink transition-colors hover:bg-brand-50"
            >
                <span>
                    <span className="font-normal text-neutral-500">
                        Schools:
                    </span>{' '}
                    {schoolCounts.length}
                </span>
                <ChevronDown
                    size={16}
                    className={cn(
                        'shrink-0 text-neutral-500 transition-transform',
                        open && 'rotate-180',
                    )}
                />
            </button>
            {open && (
                <ul className="lss-scrollbar mt-2 flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
                    {schoolCounts.map((s) => (
                        <li
                            key={s.school}
                            className="flex items-center justify-between gap-2 text-xs font-semibold text-ink"
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor: getSchoolColor(
                                            s.school,
                                        ).solid,
                                    }}
                                />
                                <span className="truncate">{s.school}</span>
                            </span>
                            <span className="shrink-0 text-neutral-500">
                                {s.count}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
