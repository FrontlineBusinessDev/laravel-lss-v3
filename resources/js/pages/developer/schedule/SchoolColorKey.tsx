import { Search } from 'lucide-react';
import { useState } from 'react';
import { PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { getSchoolColor } from './scheduleUtils';

export function SchoolColorKey({ schools }: { schools: string[] }) {
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const shown = schools.filter((s) =>
        s.toLowerCase().includes(q.trim().toLowerCase()),
    );

    return (
        <section
            aria-label="School color key"
            className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4"
        >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div>
                    <h2 className="text-[15px] font-extrabold text-ink">
                        School color key
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500">
                        {schools.length} schools. Switch &ldquo;Color by&rdquo;
                        to School to see them on the timeline and calendar.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    className={PILL_SECONDARY}
                    data-cy="schedule-key-toggle"
                >
                    {open ? 'Hide key' : 'Show all schools'}
                </button>
            </div>
            {open && (
                <>
                    <label className="flex h-11 max-w-xs items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-neutral-500">
                        <Search size={16} />
                        <input
                            type="search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Find a school..."
                            aria-label="Find a school"
                            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
                        />
                    </label>
                    <div className="lss-scrollbar grid max-h-60 grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-4 gap-y-1.5 overflow-auto">
                        {shown.map((s) => (
                            <span
                                key={s}
                                className="flex items-center gap-2 py-1 text-xs font-semibold text-ink"
                            >
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor:
                                            getSchoolColor(s).solid,
                                    }}
                                />
                                {s}
                            </span>
                        ))}
                    </div>
                    {shown.length === 0 && (
                        <p className="text-[13px] text-neutral-500">
                            No school matches.
                        </p>
                    )}
                </>
            )}
        </section>
    );
}
