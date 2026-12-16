import type { ReactNode } from 'react';

export interface DonutSegment {
    value: number;
    color: string;
    label: string;
}

/** Ring made of arcs on a 100-unit circumference (pathLength=100), so segments are plain percentages. */
export function Donut({ segments, center, size = 140 }: { segments: DonutSegment[]; center?: ReactNode; size?: number }) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    let offset = 25;

    return (
        <div className="relative shrink-0" style={{ width: size, height: size }}>
            <svg viewBox="0 0 42 42" className="size-full" role="img" aria-label="Donut chart">
                <circle cx="21" cy="21" r="15.915" fill="none" stroke="var(--color-neutral-100)" strokeWidth="5" />
                {total > 0 &&
                    segments.map((s) => {
                        const frac = (s.value / total) * 100;
                        const seg = Math.max(frac - (segments.length > 1 ? 0.8 : 0), 0);
                        const el = (
                            <circle
                                key={s.label}
                                cx="21" cy="21" r="15.915" fill="none" stroke={s.color} strokeWidth="5"
                                pathLength={100} strokeDasharray={`${seg} ${100 - seg}`} strokeDashoffset={offset}
                            >
                                <title>{`${s.label}: ${s.value}`}</title>
                            </circle>
                        );
                        offset -= frac;

                        return el;
                    })}
            </svg>
            {center && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
        </div>
    );
}

export function Gauge({ ratio, color, label }: { ratio: number; color: string; label: string }) {
    const pct = Math.round(Math.min(Math.max(ratio, 0), 1) * 100);

    return (
        <Donut
            size={150}
            segments={[{ value: pct, color, label }, { value: 100 - pct, color: 'transparent', label: 'Remaining' }]}
            center={<><span className="text-2xl font-extrabold text-ink">{pct}%</span><span className="text-[11px] text-neutral-500">{label}</span></>}
        />
    );
}
