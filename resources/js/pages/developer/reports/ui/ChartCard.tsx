import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const CHART_COLORS = {
    primary: 'var(--color-brand-500)',
    sky: '#38bdf8',
    indigo: '#818cf8',
    muted: '#94a3b8',
    soft: 'var(--color-brand-100)',
    ok: 'var(--color-success-400)',
    warn: 'var(--color-warning-400)',
    bad: 'var(--color-danger-600)',
};

export const PALETTE = [CHART_COLORS.primary, CHART_COLORS.sky, CHART_COLORS.indigo, CHART_COLORS.muted];

export function ChartCard({ title, subtitle, children, className }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
    return (
        <section className={cn('min-w-0 rounded-[20px] border border-neutral-200 bg-white p-5 shadow-card', className)} data-cy="report-chart-card">
            <h3 className="text-[15px] font-bold text-ink">{title}</h3>
            {subtitle && <p className="mt-0.5 mb-4 text-xs text-neutral-500">{subtitle}</p>}
            {children}
        </section>
    );
}

export function Legend({ items }: { items: { label: string; color: string; value?: string }[] }) {
    return (
        <ul className="flex flex-col gap-2">
            {items.map((i) => (
                <li key={i.label} className="flex items-center gap-2 text-[13px] text-neutral-600">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: i.color }} />
                    <span className="min-w-0 flex-1 truncate">{i.label}</span>
                    {i.value && <span className="font-bold text-ink">{i.value}</span>}
                </li>
            ))}
        </ul>
    );
}

export interface HBarItem {
    label: string;
    sub?: string;
    value: number;
    text: string;
}

export function HBars({ items, color }: { items: HBarItem[]; color: string }) {
    const max = Math.max(...items.map((i) => i.value), 1);

    if (items.length === 0) {
        return <p className="py-6 text-center text-xs text-neutral-500">Nothing to show for this view.</p>;
    }

    return (
        <ul className="flex flex-col gap-3.5">
            {items.map((i) => (
                <li key={i.label}>
                    <div className="mb-1 flex items-baseline justify-between gap-2 text-[13px]">
                        <span className="min-w-0 truncate font-semibold text-ink">
                            {i.label}
                            {i.sub && <span className="ml-2 text-xs font-normal text-neutral-500">{i.sub}</span>}
                        </span>
                        <span className="shrink-0 font-bold text-ink">{i.text}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-pill bg-neutral-100">
                        <div className="h-full rounded-pill" style={{ width: `${(i.value / max) * 100}%`, background: color }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
