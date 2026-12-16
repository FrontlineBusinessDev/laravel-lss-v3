import { CheckCircle2, Clock, Users2, Wallet } from 'lucide-react';
import type { BatchReportData } from '@/api-service-layer/developer/report';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { formatCurrency } from '../reportsUtils';
import { ChartCard, CHART_COLORS, HBars, Legend, PALETTE } from '../ui/ChartCard';
import { ColumnChart } from '../ui/ColumnChart';
import { Donut, Gauge } from '../ui/DonutGauge';

const SIGNERS = ['Prepared by', 'Reviewed by', 'Approved by'];

export function BatchReportBody({ d }: { d: BatchReportData }) {
    const t = d.tiles;
    const rate = t.received + t.balance > 0 ? t.received / (t.received + t.balance) : 0;
    const status = d.traineeStatus.map((s, i) => ({ label: s.label, value: s.value, color: PALETTE[i % PALETTE.length] }));
    const a = d.attendance;
    const att = [
        { label: 'On time', color: CHART_COLORS.ok, value: a.onTime },
        { label: 'Late', color: CHART_COLORS.primary, value: a.late },
        { label: 'Absent', color: CHART_COLORS.bad, value: a.absent },
    ];

    return (
        <div className="flex flex-col gap-4" data-cy="batch-report-body">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <StatCard label="Trainees" value={t.trainees} icon={Users2} />
                <StatCard label="Activities completed" value={t.activities} icon={CheckCircle2} tone="success" />
                <StatCard label="Hours completed" value={t.hours} icon={Clock} />
                <StatCard label="Balance" value={formatCurrency(t.balance)} icon={Wallet} tone={t.balance > 0 ? 'warning' : 'default'} hint={`Received ${formatCurrency(t.received)}`} />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <ChartCard title="Trainee progress" subtitle="Trainees by status">
                    <div className="flex flex-wrap items-center gap-4">
                        <Donut segments={status} center={<span className="text-2xl font-extrabold text-ink">{t.trainees}</span>} />
                        <Legend items={status.map((s) => ({ label: s.label, color: s.color, value: String(s.value) }))} />
                    </div>
                </ChartCard>
                <ChartCard title="Attendance" subtitle="Days logged from biometrics">
                    <Legend items={att.map((x) => ({ label: x.label, color: x.color, value: String(x.value) }))} />
                </ChartCard>
                <ChartCard title="Payments" subtitle="Share of billed amount received">
                    <div className="flex flex-wrap items-center gap-4">
                        <Gauge ratio={rate} color={CHART_COLORS.ok} label="collected" />
                        <Legend items={[{ label: 'Received', color: CHART_COLORS.ok, value: formatCurrency(t.received) }, { label: 'Balance', color: CHART_COLORS.muted, value: formatCurrency(t.balance) }]} />
                    </div>
                </ChartCard>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Activities per week" subtitle="Completed activities by week of the batch">
                    <ColumnChart format={(n) => String(Math.round(n))} data={d.perWeek.map((w) => ({ ...w, tip: `${w.label}: ${w.value}` }))} />
                </ChartCard>
                <ChartCard title="Hours completed" subtitle="Trainees by share of required hours">
                    <ColumnChart format={(n) => String(Math.round(n))} data={d.hours.map((h) => ({ ...h, tip: `${h.label}: ${h.value} trainees` }))} />
                </ChartCard>
            </div>
            <ChartCard title="Activities by priority" subtitle="Completed activities">
                <HBars color={CHART_COLORS.primary} items={d.byPriority.map((p) => ({ label: p.label, value: p.value, text: String(p.value) }))} />
            </ChartCard>
            <div className="lss-scrollbar overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                <table className="w-full min-w-[720px] border-collapse text-sm">
                    <thead>
                        <tr className="bg-neutral-50 text-left text-xs text-neutral-500">
                            {['#', 'Trainee', 'School', 'Hours', 'Attend.', 'Status', 'Received', 'Balance'].map((h) => <th key={h} className="px-3 py-2 font-medium">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {d.trainees.map((r, i) => (
                            <tr key={r.id} className="border-t border-neutral-100">
                                <td className="px-3 py-2 text-neutral-400">{i + 1}</td>
                                <td className="px-3 py-2 font-medium text-ink">{r.name}</td>
                                <td className="px-3 py-2 text-neutral-600">{r.school}</td>
                                <td className="px-3 py-2 font-mono text-xs">{r.completedHrs}/{r.requiredHrs}</td>
                                <td className="px-3 py-2">{r.attendance === null ? '—' : `${r.attendance}%`}</td>
                                <td className="px-3 py-2"><StatusBadge status={r.status} /></td>
                                <td className="px-3 py-2">{formatCurrency(r.received)}</td>
                                <td className="px-3 py-2">{formatCurrency(r.balance)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="grid grid-cols-3 gap-6 pt-8">
                {SIGNERS.map((s) => (
                    <div key={s} className="border-t border-neutral-400 pt-1 text-xs text-neutral-500">{s}</div>
                ))}
            </div>
        </div>
    );
}
