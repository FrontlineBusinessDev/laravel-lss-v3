import { CheckCircle2, Layers, Users2, Zap } from 'lucide-react';
import type { ReportOverview } from '@/api-service-layer/developer/report';
import { StatCard } from '@/components/StatCard';
import { ChartCard, CHART_COLORS, HBars } from './ChartCard';
import { ColumnChart } from './ColumnChart';

const count = (n: number) => n.toLocaleString('en-US');

export function BatchOverview({ data }: { data?: ReportOverview }) {
    const t = data?.totals;
    const batches = t?.batches ?? 0;
    const activities = t?.activities ?? 0;
    const trainees = t?.trainees ?? 0;
    const items = (rows: { label: string; activities: number }[]) =>
        rows.map((r) => ({ label: r.label, value: r.activities, text: count(r.activities) }));

    return (
        <div className="no-print mb-4 flex flex-col gap-4" data-cy="batch-report-overview">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Activities completed" value={count(activities)} icon={CheckCircle2} tone="success" hint={`Across ${count(batches)} batches`} />
                <StatCard label="Batches" value={batches} icon={Layers} hint={`${t?.active ?? 0} active · ${batches - (t?.active ?? 0)} other`} />
                <StatCard label="Avg. activities per batch" value={batches ? count(Math.round(activities / batches)) : '—'} icon={Zap} hint="Per batch in this view" />
                <StatCard label="Trainees" value={trainees} icon={Users2} hint={trainees ? `${(activities / trainees).toFixed(1)} activities per trainee` : '—'} />
            </div>

            <ChartCard title="Activities completed" subtitle="Total activities finished by trainees in batches that started in each period">
                <ColumnChart
                    format={(n) => count(Math.round(n))}
                    data={(data?.periods ?? []).map((p) => ({ label: p.label, value: p.activities, tip: `${p.label}: ${count(p.activities)} activities` }))}
                />
            </ChartCard>

            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="By program" subtitle="Activities completed per program">
                    <HBars color={CHART_COLORS.primary} items={items(data?.byProgram ?? [])} />
                </ChartCard>
                <ChartCard title="By track" subtitle="Activities completed per track">
                    <HBars color={CHART_COLORS.sky} items={items([...(data?.byTrack ?? [])].sort((a, b) => b.activities - a.activities))} />
                </ChartCard>
            </div>
        </div>
    );
}
