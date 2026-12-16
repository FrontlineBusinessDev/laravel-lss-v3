import { useQuery } from '@tanstack/react-query';
import { Download, Printer } from 'lucide-react';
import { reportService } from '@/api-service-layer/developer/report';
import type { BatchReportData } from '@/api-service-layer/developer/report';
import { Button } from '@/components/Button';
import ReportsPrimaryLayout from '@/layouts/reports/ReportsPrimaryLayout';
import { BatchReportBody } from './BatchReportBody';

const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

function downloadCsv(d: BatchReportData) {
    const head = ['Trainee', 'School', 'Completed hours', 'Required hours', 'Attendance %', 'Status', 'Received', 'Balance'];
    const rows = d.trainees.map((t) => [t.name, t.school, t.completedHrs, t.requiredHrs, t.attendance ?? '', t.status, t.received, t.balance]);
    const text = [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const a = document.createElement('a');

    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = `batch-report-${d.batch.code}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
}

export default function BatchReportPage({ batchId }: { batchId: number }) {
    const { data } = useQuery({ queryKey: ['batch-report', batchId], queryFn: () => reportService.batchReport(batchId) });

    return (
        <ReportsPrimaryLayout
            actionNode={
                <div className="no-print flex gap-2">
                    <Button variant="secondary" size="sm" icon={Download} disabled={!data} onClick={() => data && downloadCsv(data)}>Export CSV</Button>
                    <Button variant="secondary" size="sm" icon={Printer} onClick={() => window.print()}>Print report</Button>
                </div>
            }
        >
            {!data ? (
                <p className="py-10 text-center text-sm text-neutral-500">Loading report…</p>
            ) : (
                <>
                    <div className="mb-4">
                        <div className="text-[11px] font-bold tracking-widest text-neutral-500">BATCH REPORT</div>
                        <h2 className="text-lg font-bold text-ink">{data.batch.code} · {data.batch.program}</h2>
                        <p className="text-xs text-neutral-500">{data.batch.track} · {data.batch.started} – {data.batch.end}</p>
                    </div>
                    <BatchReportBody d={data} />
                </>
            )}
        </ReportsPrimaryLayout>
    );
}
