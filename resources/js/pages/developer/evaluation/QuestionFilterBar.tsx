import { Search } from 'lucide-react';

const FIELD =
    'h-11 rounded-xl border border-neutral-200 bg-white text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';

/** Search (question text or author), status filter and the "x of y" counter. */
export function QuestionFilterBar({
    search,
    onSearch,
    status,
    onStatus,
    shown,
    total,
}: {
    search: string;
    onSearch: (value: string) => void;
    status: string;
    onStatus: (value: string) => void;
    shown: number;
    total: number;
}) {
    return (
        <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative min-w-[240px] flex-1">
                <Search
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400"
                />
                <input
                    type="search"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search questions or author..."
                    aria-label="Search questions or author"
                    className={`${FIELD} w-full pr-3 pl-10`}
                />
            </label>
            <select
                value={status}
                onChange={(e) => onStatus(e.target.value)}
                aria-label="Filter by status"
                className={`${FIELD} px-3.5 font-semibold`}
            >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Archived</option>
            </select>
            <span className="text-[13px] text-neutral-500">
                {shown} of {total}
            </span>
        </div>
    );
}
