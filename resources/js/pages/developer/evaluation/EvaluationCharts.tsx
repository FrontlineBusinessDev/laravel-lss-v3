export function BarList({
    rows,
    labelKey,
    valueKey = 'answer_count',
    formatValue,
    empty,
}: {
    rows: Array<Record<string, unknown>>;
    labelKey: string;
    valueKey?: string;
    formatValue?: (row: Record<string, unknown>) => string;
    empty: string;
}) {
    const max = Math.max(1, ...rows.map((r) => Number(r[valueKey] ?? 0)));

    if (rows.length === 0) {
        return (
            <div className="py-6 text-center text-sm text-neutral-400">
                {empty}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2.5">
            {rows.map((row, i) => {
                const value = Number(row[valueKey] ?? 0);

                return (
                    <div key={i} className="flex items-center gap-3">
                        <span className="w-28 shrink-0 truncate text-[13px] font-bold text-ink">
                            {String(row[labelKey] ?? '—')}
                        </span>
                        <div className="h-3 flex-1 overflow-hidden rounded-pill bg-neutral-200">
                            <div
                                className="h-full rounded-pill bg-brand-500"
                                style={{
                                    width: `${Math.max(4, (value / max) * 100)}%`,
                                }}
                            />
                        </div>
                        <span className="w-12 shrink-0 text-right text-[13px] font-bold text-ink">
                            {formatValue ? formatValue(row) : value}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

export function ColumnChart({
    rows,
    empty,
}: {
    rows: Array<{ label: string; value: number }>;
    empty: string;
}) {
    const max = Math.max(1, ...rows.map((r) => r.value));

    if (rows.length === 0) {
        return (
            <div className="py-6 text-center text-sm text-neutral-400">
                {empty}
            </div>
        );
    }

    return (
        <div>
            <div className="flex h-[150px] items-end gap-[18px] border-b border-neutral-200 px-2">
                {rows.map((r) => (
                    <div
                        key={r.label}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    >
                        <span className="text-xs font-bold text-ink">
                            {r.value}
                        </span>
                        <div
                            className="w-full max-w-14 rounded-t-[10px] bg-brand-500"
                            style={{
                                height: `${Math.max(4, (r.value / max) * 100)}%`,
                            }}
                        />
                    </div>
                ))}
            </div>
            <div className="flex gap-[18px] px-2 pt-1.5">
                {rows.map((r) => (
                    <span
                        key={r.label}
                        className="flex-1 truncate text-center text-xs font-semibold text-neutral-500"
                        title={r.label}
                    >
                        {r.label}
                    </span>
                ))}
            </div>
        </div>
    );
}
