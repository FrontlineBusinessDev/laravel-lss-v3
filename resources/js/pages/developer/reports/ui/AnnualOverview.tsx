import { Layers, Users2, Wallet } from 'lucide-react';
import type { ReportOverview } from '@/api-service-layer/developer/report';
import { StatCard } from '@/components/StatCard';
import { formatCurrency } from '../reportsUtils';
import { ChartCard, CHART_COLORS, HBars, Legend, PALETTE } from './ChartCard';
import { AreaChart, ColumnChart } from './ColumnChart';
import { Donut, Gauge } from './DonutGauge';

export const shortPeso = (n: number) => (n >= 1e6 ? `₱${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1e3 ? `₱${Math.round(n / 1e3)}K` : `₱${Math.round(n)}`);

export function AnnualOverview({ data, seminarRevenue }: { data?: ReportOverview; seminarRevenue: number }) {
    const t = data?.totals;
    const periods = data?.periods ?? [];
    const received = t?.received ?? 0;
    const balance = t?.balance ?? 0;
    const rate = received + balance > 0 ? received / (received + balance) : 0;
    const programs = (data?.byProgram ?? []).map((p, i) => ({ label: p.label, value: p.trainees, color: PALETTE[i % PALETTE.length] }));
    const trainees = t?.trainees ?? 0;

    return (
        <div className="no-print mb-4 flex flex-col gap-4" data-cy="annual-report-overview">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <StatCard label="Batches" value={t?.batches ?? 0} icon={Layers} hint={`${t?.active ?? 0} active · ${(t?.batches ?? 0) - (t?.active ?? 0)} other`} />
                <StatCard label="Trainees" value={trainees} icon={Users2} hint={t?.batches ? `${(trainees / t.batches).toFixed(1)} per batch on average` : '—'} />
                <StatCard label="Total received" value={formatCurrency(received)} icon={Wallet} tone="success" hint={`Collection rate ${Math.round(rate * 100)}%`} />
                <StatCard label="Total balance" value={formatCurrency(balance)} icon={Wallet} tone={balance > 0 ? 'warning' : 'default'} hint="Still to collect" />
                <StatCard label="Seminar revenue" value={formatCurrency(seminarRevenue)} icon={Wallet} tone="accent" hint="All-time, tracked separately in Seminars" />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Collections" subtitle="Received vs. outstanding balance per period">
                    <ColumnChart
                        format={shortPeso}
                        data={periods.map((p) => ({ label: p.label, value: p.received, extra: p.balance, tip: `${p.label} — received ${formatCurrency(p.received)}, balance ${formatCurrency(p.balance)}` }))}
                    />
                    <div className="mt-3 flex gap-4"><Legend items={[{ label: 'Received', color: CHART_COLORS.primary }]} /><Legend items={[{ label: 'Balance', color: CHART_COLORS.soft }]} /></div>
                </ChartCard>
                <ChartCard title="Trainees enrolled" subtitle="Number of trainees in batches that started in each period">
                    <AreaChart data={periods.map((p) => ({ label: p.label, value: p.trainees, tip: `${p.label}: ${p.trainees} trainees` }))} />
                </ChartCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <ChartCard title="Trainees by program" subtitle="Share of all trainees in this view">
                    <div className="flex flex-wrap items-center gap-5">
                        <Donut segments={programs} center={<><span className="text-2xl font-extrabold text-ink">{trainees}</span><span className="text-[11px] text-neutral-500">trainees</span></>} />
                        <div className="min-w-[140px] flex-1">
                            <Legend items={programs.map((p) => ({ label: p.label, color: p.color, value: `${p.value} · ${trainees ? Math.round((p.value / trainees) * 100) : 0}%` }))} />
                        </div>
                    </div>
                </ChartCard>
                <ChartCard title="Collection rate" subtitle="How much of the billed amount has been received">
                    <div className="flex flex-wrap items-center gap-5">
                        <Gauge ratio={rate} color={CHART_COLORS.ok} label="collected" />
                        <Legend items={[{ label: 'Received', color: CHART_COLORS.ok, value: formatCurrency(received) }, { label: 'Outstanding', color: CHART_COLORS.muted, value: formatCurrency(balance) }]} />
                    </div>
                </ChartCard>
                <ChartCard title="Top unpaid balances" subtitle="Batches with the most money still to collect">
                    <HBars color={CHART_COLORS.bad} items={(data?.topBalances ?? []).map((b) => ({ label: b.label, sub: b.sub, value: b.balance, text: formatCurrency(b.balance) }))} />
                </ChartCard>
            </div>
        </div>
    );
}
