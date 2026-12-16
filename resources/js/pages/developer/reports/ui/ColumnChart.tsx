import { CHART_COLORS } from './ChartCard';

export interface ColumnDatum {
    label: string;
    value: number;
    /** Stacked on top of `value` when set (e.g. balance over received). */
    extra?: number;
    tip: string;
}

const H = 200;

/** Rounds the axis maximum up to a "nice" step so gridlines land on round numbers. */
export function niceMax(max: number): number {
    if (max <= 4) {
        return 4;
    }

    const step = Math.pow(10, Math.floor(Math.log10(max))) / 2;

    return Math.ceil(max / step) * step;
}

export function ColumnChart({ data, format }: { data: ColumnDatum[]; format: (n: number) => string }) {
    const max = niceMax(Math.max(...data.map((d) => d.value + (d.extra ?? 0)), 0));

    return (
        <div className="flex gap-2" role="img" aria-label="Column chart">
            <div className="relative shrink-0 text-right text-[11px] text-neutral-500" style={{ height: H, width: 48 }}>
                {[0, 1, 2, 3, 4].map((k) => (
                    <span key={k} className="absolute right-0 -translate-y-1/2" style={{ top: H - (k * H) / 4 }}>
                        {format((max * k) / 4)}
                    </span>
                ))}
            </div>
            <div className="min-w-0 flex-1">
                <div className="relative flex items-end gap-2" style={{ height: H }}>
                    {[0, 1, 2, 3, 4].map((k) => (
                        <div key={k} className="absolute inset-x-0 border-t border-neutral-100" style={{ top: (k * H) / 4 }} />
                    ))}
                    {data.map((d) => (
                        <div key={d.label} title={d.tip} className="relative flex h-full min-w-0 flex-1 flex-col justify-end">
                            {d.extra ? <div style={{ height: (d.extra / max) * H, background: CHART_COLORS.soft, borderRadius: '6px 6px 0 0' }} /> : null}
                            <div style={{ height: (d.value / max) * H, background: CHART_COLORS.primary, borderRadius: d.extra ? 0 : '6px 6px 0 0' }} />
                        </div>
                    ))}
                </div>
                <div className="mt-2 flex gap-2">
                    {data.map((d) => (
                        <span key={d.label} className="min-w-0 flex-1 truncate text-center text-[11px] text-neutral-500">{d.label}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function AreaChart({ data }: { data: ColumnDatum[] }) {
    if (data.length === 0) {
        return <p className="py-10 text-center text-xs text-neutral-500">Nothing to show for this view.</p>;
    }

    const max = niceMax(Math.max(...data.map((d) => d.value), 0));
    const n = data.length;
    const x = (i: number) => ((i + 0.5) / n) * 400;
    const y = (v: number) => 140 - (v / max) * 123;
    const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(' ');
    const area = `${line} L${x(n - 1).toFixed(1)} 140 L${x(0).toFixed(1)} 140 Z`;

    return (
        <div>
            <svg viewBox="0 0 400 140" preserveAspectRatio="none" className="h-[170px] w-full" role="img" aria-label="Trainees enrolled per period">
                {[0, 1, 2, 3, 4].map((k) => (
                    <line key={k} x1="0" x2="400" y1={(k * 140) / 4} y2={(k * 140) / 4} stroke="var(--color-neutral-100)" />
                ))}
                <path d={area} fill={CHART_COLORS.soft} opacity="0.6" />
                <path d={line} fill="none" stroke={CHART_COLORS.primary} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                {data.map((d, i) => (
                    <circle key={d.label} cx={x(i)} cy={y(d.value)} r="3.5" fill={CHART_COLORS.primary} vectorEffect="non-scaling-stroke">
                        <title>{d.tip}</title>
                    </circle>
                ))}
            </svg>
            <div className="mt-1 flex">
                {data.map((d) => (
                    <span key={d.label} className="min-w-0 flex-1 truncate text-center text-[11px] text-neutral-500">{d.label}</span>
                ))}
            </div>
        </div>
    );
}
