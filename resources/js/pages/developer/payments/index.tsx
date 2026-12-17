import { Eye, Pencil, Plus, Printer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RowMenu } from '@/components/RowMenu';
import { SettingsListHeader } from '@/components/settings';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { TooltipIconButton } from '@/components/TooltipIconButton';
import { PaymentTransactionModal } from '@/components/trainees/PaymentTransactionModal';
import { apiFetchJson } from '@/lib/apiFetch';
import { formatDateTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY, PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { GRID } from '@/types/reusable/data-table';
import type { ColumnDef } from '@/types/reusable/data-table';
import { loadLookupOptions } from '@/types/reusable/fields';
import { EditPaymentInfoModal } from './EditPaymentInfoModal';
import { PaymentDetailModal } from './PaymentDetailModal';
import { PaymentReportPrint } from './PaymentReportPrint';
import { PaymentStatusPill } from './PaymentStatusPill';
import { PaymentTotalsCards } from './PaymentTotalsCards';
import { formatCurrency } from './paymentsUtils';
import { traineeFullName    } from './types';
import type {AppPaymentDetail, AppPaymentRow, AppPaymentTransaction} from './types';

const PAY_GRID = 'sm:grid-cols-[minmax(7rem,1.6fr)_minmax(6rem,1.4fr)_minmax(4rem,0.7fr)_minmax(5.5rem,1fr)_minmax(5.5rem,1fr)_minmax(5.5rem,1fr)_minmax(6.5rem,1fr)_6rem]!';

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'partially_paid', label: 'Partially paid' },
  { value: 'fully_paid', label: 'Fully paid' },
  { value: 'overpaid', label: 'Overpaid' },
];

const columns: ColumnDef<AppPaymentRow>[] = [
  { key: 'last_name', label: 'Trainee' },
  { key: 'school', label: 'School', sortable: false },
  { key: 'batch', label: 'Batch', sortable: false },
  { key: 'net_amount_required', label: 'Net amount due' },
  { key: 'total_paid', label: 'Amount paid', sortable: false },
  { key: 'outstanding_balance', label: 'Outstanding', sortable: false },
  { key: 'payment_status', label: 'Status', sortable: false },
  {
    key: 'batch_id',
    label: 'Batch',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/batches', q, 'batch_code'),
  },
  {
    key: 'school_id',
    label: 'School',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/settings/partner-schools', q, 'school_name'),
  },
];

const listHeader = (
  <SettingsListHeader
    grid={PAY_GRID}
    labels={['Trainee', 'School', 'Batch', 'Net amount due', 'Amount paid', 'Outstanding', 'Status']}
    soft
  />
);

export default function PaymentsPage() {
  const [detailId, setDetailId] = useState<number | null>(null);
  const [editInfoId, setEditInfoId] = useState<number | null>(null);
  const [transactionModal, setTransactionModal] = useState<{
    mode: 'add' | 'edit';
    traineeId: number;
    traineeName: string;
    outstandingBalance: number;
    payment: AppPaymentTransaction | null;
  } | null>(null);
  const [printId, setPrintId] = useState<number | null>(null);
  const [tableFilters, setTableFilters] = useState<{ filters: Record<string, string | string[]>; search: string }>({ filters: {}, search: '' });
  const [refreshToken, setRefreshToken] = useState(0);
  const [refreshTable, setRefreshTable] = useState<() => void>(() => () => {});

  function handleMutated() {
    setRefreshToken((t) => t + 1);
    refreshTable();
  }

  function renderRow(row: AppPaymentRow) {
    const name = traineeFullName(row);
    const outstanding = Math.max(0, Number(row.outstanding_balance));

    return (
      <div className={cn('flex min-h-16 flex-col gap-1 px-4 py-2 text-sm hover:bg-brand-50', GRID, PAY_GRID)} data-cy="payments-index-row">
        <button onClick={() => setDetailId(row.id)} className="min-w-0 truncate text-left text-[15px] font-bold text-ink hover:underline" data-cy="payments-index-button-view-trainee">
          {name}
        </button>
        <span className="truncate text-neutral-500" title={row.school?.school_name}>{row.school?.school_name ?? '—'}</span>
        <span className="font-mono text-xs text-neutral-500">{row.batch?.batch_code ?? '—'}</span>
        <span className="text-neutral-600">{formatCurrency(Number(row.net_amount_required))}</span>
        <span className="text-neutral-600">{formatCurrency(Number(row.total_paid))}</span>
        <span className="font-semibold text-ink">{formatCurrency(outstanding)}</span>
        <span>
          <PaymentStatusPill status={row.payment_status} />
        </span>
        <div className="flex justify-end gap-0.5">
          <TooltipIconButton icon={Eye} label="View payment details" onClick={() => setDetailId(row.id)} />
          <RowMenu
            actions={[
              {
                label: 'Record payment',
                icon: Plus,
                onClick: () => setTransactionModal({ mode: 'add', traineeId: row.id, traineeName: name, outstandingBalance: outstanding, payment: null }),
              },
              {
                label: 'Edit payment info',
                icon: Pencil,
                onClick: () => setEditInfoId(row.id),
              },
              {
                label: 'Print payment report',
                icon: Printer,
                onClick: () => setPrintId(row.id),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  return (
    <div data-cy="payments-index-div-1">
      <div className="mb-5 no-print" data-cy="payments-index-div-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink" data-cy="payments-index-h1-payments">Payments</h1>
        <p className="mt-1 text-sm text-neutral-500" data-cy="payments-index-p-subtitle">Search, filter, and manage trainee payment records</p>
      </div>

      <PaymentTotalsCards filters={tableFilters.filters} search={tableFilters.search} refreshToken={refreshToken} />

      <DataTableCardField<AppPaymentRow>
        variant="soft"
        viewType="table"
        apiUrl="/payments"
        apiQueryKey="payments"
        columns={columns}
        defaultSortBy="last_name"
        enableStatusFilter
        statusFilterOptions={STATUS_FILTER_OPTIONS}
        listHeader={listHeader}
        renderCard={(row) => renderRow(row)}
        onRefreshRef={(fn) => setRefreshTable(() => fn)}
        onFiltersChange={(filters, search) => setTableFilters({ filters, search })}
      />

      <PaymentDetailModal
        traineeId={detailId}
        refreshToken={refreshToken}
        onClose={() => setDetailId(null)}
        onEditPaymentInfo={() => detailId && setEditInfoId(detailId)}
        onAddPayment={(detail) =>
          setTransactionModal({ mode: 'add', traineeId: detail.id, traineeName: traineeFullName(detail), outstandingBalance: Number(detail.outstanding_balance), payment: null })
        }
        onEditTransaction={(payment, detail) =>
          setTransactionModal({ mode: 'edit', traineeId: detail.id, traineeName: traineeFullName(detail), outstandingBalance: Number(detail.outstanding_balance), payment })
        }
        onMutated={handleMutated}
      />

      <EditPaymentInfoModal open={editInfoId != null} traineeId={editInfoId} onClose={() => setEditInfoId(null)} onSaved={handleMutated} />

      {transactionModal && (
        <PaymentTransactionModal
          soft
          open
          mode={transactionModal.mode}
          traineeId={transactionModal.traineeId}
          traineeName={transactionModal.traineeName}
          outstandingBalance={transactionModal.outstandingBalance}
          payment={transactionModal.payment}
          onClose={() => setTransactionModal(null)}
          onSaved={handleMutated}
        />
      )}

      {printId != null && (
        <PaymentPrintOverlay traineeId={printId} onClose={() => setPrintId(null)} />
      )}
    </div>
  );
}

/** Quick-print row action: fetches the trainee's payment detail directly, without opening the full detail modal. */
function PaymentPrintOverlay({ traineeId, onClose }: { traineeId: number; onClose: () => void }) {
  const [detail, setDetail] = useState<AppPaymentDetail | null>(null);

  useEffect(() => {
    let active = true;
    apiFetchJson<AppPaymentDetail>(`/payments/${traineeId}`).then((res) => {
      if (active) {
setDetail(res.data);
}
    });

    return () => {
      active = false;
    };
  }, [traineeId]);

  if (!detail) {
return null;
}

  const generatedAt = formatDateTime(new Date());

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 animate-fadeIn no-print"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        data-cy="payments-index-print-overlay"
      >
        <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-3xl bg-white p-6 shadow-modal animate-scaleIn lss-scrollbar">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-xl font-extrabold tracking-tight text-ink">Print preview</h2>
            <button onClick={onClose} aria-label="Close dialog" className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600">
              <X size={18} />
            </button>
          </div>
          <PaymentReportPrint variant="preview" detail={detail} generatedAt={generatedAt} />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={onClose} className={PILL_SECONDARY}>
              <X size={16} /> Close
            </button>
            <button type="button" onClick={() => window.print()} className={PILL_PRIMARY}>
              <Printer size={16} /> Print
            </button>
          </div>
        </div>
      </div>
      <PaymentReportPrint variant="print" detail={detail} generatedAt={generatedAt} />
    </>,
    document.body,
  );
}
