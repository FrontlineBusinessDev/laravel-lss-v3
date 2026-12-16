import { useQuery } from '@tanstack/react-query';
import { Printer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReportBatch} from '@/api-service-layer/developer/report';
import { reportService } from '@/api-service-layer/developer/report';
import { Button } from '@/components/Button';
import DataTableCardField from '@/components/table/DataTableCardField';
import { useToast } from '@/components/Toast';
import ReportsPrimaryLayout from '@/layouts/reports/ReportsPrimaryLayout';
import { formatDateTime } from '@/lib/date';
import { AnnualOverview } from '../ui/AnnualOverview';
import { BatchBreakdownRow } from '../ui/BatchBreakdownRow';
import { ReportScopeBar } from '../ui/ReportScopeBar';
import { ALL_TIME, useReportScope } from '../ui/useReportScope';
import { AnnualReportPrint } from './AnnualReportPrint';

export default function AnnualReportPage() {
    const { showToast } = useToast();
    const { scope, filters, activeCount, setField, clearFilters } = useReportScope();
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [search, setSearch] = useState('');
    const [printBatches, setPrintBatches] = useState<ReportBatch[] | null>(null);
    const refreshRef = useRef<(() => void) | undefined>(undefined);

    const { data: overview } = useQuery({
        queryKey: ['reports-overview', filters, search],
        queryFn: () => reportService.overview(filters, search),
    });
    const { data: totals } = useQuery({
        queryKey: ['reports-annual-totals', filters, search],
        queryFn: () => reportService.annualTotals(filters, search),
    });

    const periodLabel = scope.period === ALL_TIME ? 'All years' : scope.period;
    const batchCount = overview?.totals.batches ?? 0;
    const printGeneratedAt = useMemo(() => formatDateTime(new Date()), [printBatches]);

    useEffect(() => {
        if (printBatches) {
            window.print();
        }
    }, [printBatches]);

    const toggleExpand = (batchNo: string) => {
        setExpanded((prev) => {
            const next = new Set(prev);

            if (next.has(batchNo)) {
                next.delete(batchNo);
            } else {
                next.add(batchNo);
            }

            return next;
        });
    };

    async function handlePrint() {
        const res = await reportService.annualExport(filters, search);

        if (res.batches.length === 0) {
            showToast('No records to print for the current filters.', 'error');

            return;
        }

        setPrintBatches(res.batches);
    }

    return (
        <>
            <ReportsPrimaryLayout
                actionNode={
                    <div className="no-print flex items-center justify-end" data-cy="annual-report-view-div-print">
                        <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint} data-cy="annual-report-view-button-print">
                            Print
                        </Button>
                    </div>
                }
            >
                <ReportScopeBar
                    scope={scope}
                    activeCount={activeCount}
                    scopeText={`${periodLabel} · ${batchCount} batches`}
                    totalResults={batchCount}
                    onChange={setField}
                    onClear={clearFilters}
                />
                <AnnualOverview data={overview} seminarRevenue={totals?.seminarRevenue ?? 0} />

                <DataTableCardField<ReportBatch>
                    apiUrl="/reports/annual"
                    apiQueryKey="reports-annual"
                    columns={[]}
                    extraFilters={filters}
                    enableCreate={false}
                    enableEdit={false}
                    defaultSortBy="date_started"
                    defaultSortDir="desc"
                    onRefreshRef={(fn) => (refreshRef.current = fn)}
                    onFiltersChange={(_filters, term) => setSearch(term)}
                    renderCard={(batch) => (
                        <BatchBreakdownRow variant="annual" key={batch.id} batch={batch} isOpen={expanded.has(batch.batchNo)} onToggle={() => toggleExpand(batch.batchNo)} />
                    )}
                    data-cy="annual-report-view-data-table-field"
                />
            </ReportsPrimaryLayout>
            {printBatches && (
                <AnnualReportPrint
                    batches={printBatches}
                    generatedAt={printGeneratedAt}
                    dateRangeLabel={periodLabel}
                    data-cy="annual-report-view-annual-report-print"
                />
            )}
        </>
    );
}
