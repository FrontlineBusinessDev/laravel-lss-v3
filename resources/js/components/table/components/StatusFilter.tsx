/**
 * @file components/StatusFilter.tsx
 * Active / Inactive / All segmented control for list views.
 *
 * Controlled: the parent owns the current value. `'all'` means "no status
 * constraint" — the parent removes the `status` key from its filters so nothing
 * is sent to the API (the default for list/dashboard filtering).
 */

export type StatusScope = 'active' | 'inactive' | 'all';
export interface StatusFilterTab {
    value: string;
    label: string;
}
const DEFAULT_TABS: StatusFilterTab[] = [
    {
        value: 'all',
        label: 'All',
    },
    {
        value: 'active',
        label: 'Active',
    },
    {
        value: 'inactive',
        label: 'Inactive',
    },
];
interface StatusFilterProps {
    value: string;
    onChange: (value: string) => void;
    /** Override the segments. Defaults to Active / Inactive / All. */
    tabs?: StatusFilterTab[];
}
export function StatusFilter({
    value,
    onChange,
    tabs = DEFAULT_TABS,
}: StatusFilterProps) {
    return (
        <div
            className="flex flex-wrap gap-1.5"
            data-cy="status-filter-div-1"
        >
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    onClick={() => onChange(tab.value)}
                    aria-pressed={value === tab.value}
                    className={`h-8 rounded-pill px-3 text-xs font-bold transition-colors ${value === tab.value ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-700 hover:bg-brand-100'}`}
                    data-cy="status-filter-button-button"
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
