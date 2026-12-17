export interface StatChip {
    label: string;
    value: number;
}

const DOTS = ['bg-brand-500', 'bg-sky-400', 'bg-neutral-400'];

export function StatChips({ items }: { items: StatChip[] }) {
    return (
        <div className="mb-4 flex flex-wrap gap-2" data-cy="stat-chips">
            {items.map((item, i) => (
                <span
                    key={item.label}
                    className="inline-flex h-9 items-center gap-2 rounded-pill border border-neutral-200 bg-white px-3.5 text-[13px] font-semibold text-ink shadow-card"
                >
                    <span className={`size-2 rounded-full ${DOTS[i % DOTS.length]}`} />
                    {item.value} {item.label}
                </span>
            ))}
        </div>
    );
}
