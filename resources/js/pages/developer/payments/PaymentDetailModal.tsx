import { X, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { apiFetchJson } from '@/lib/apiFetch';
import { formatDateTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY, PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { PaymentInfoTab } from './PaymentInfoTab';
import { PaymentReportPrint } from './PaymentReportPrint';
import { TransactionHistoryTab } from './TransactionHistoryTab';
import type { AppPaymentDetail, AppPaymentTransaction } from './types';
import { traineeFullName } from './types';

const TABS = ['Payment information', 'Transaction history'] as const;
type Tab = (typeof TABS)[number];

interface PaymentDetailModalProps {
  traineeId: number | null;
  refreshToken: number;
  onClose: () => void;
  onEditPaymentInfo: () => void;
  onAddPayment: (detail: AppPaymentDetail) => void;
  onEditTransaction: (payment: AppPaymentTransaction, detail: AppPaymentDetail) => void;
  onMutated: () => void;
}

export function PaymentDetailModal({
  traineeId,
  refreshToken,
  onClose,
  onEditPaymentInfo,
  onAddPayment,
  onEditTransaction,
  onMutated,
}: PaymentDetailModalProps) {
  const [tab, setTab] = useState<Tab>('Payment information');
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [detail, setDetail] = useState<AppPaymentDetail | null>(null);

  useEffect(() => {
    if (traineeId == null) {
      setDetail(null);

      return;
    }

    apiFetchJson<AppPaymentDetail>(`/payments/${traineeId}`).then((res) => setDetail(res.data));
  }, [traineeId, refreshToken]);

  useEffect(() => {
    if (traineeId == null) {
      setTab('Payment information');
      setPrintPreviewOpen(false);
    }
  }, [traineeId]);

  if (traineeId == null || !detail) {
return null;
}

  const generatedAt = formatDateTime(new Date());

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 animate-fadeIn sm:items-center no-print"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        data-cy="payment-detail-modal-div-1"
      >
        <div role="dialog" aria-modal="true" className="my-4 w-full max-w-[720px] rounded-3xl bg-white p-7 shadow-modal animate-scaleIn" data-cy="payment-detail-modal-div-2">
          <div className="mb-1 flex items-start justify-between gap-4" data-cy="payment-detail-modal-div-3">
            <div data-cy="payment-detail-modal-div-4">
              <h2 className="text-[22px] font-extrabold tracking-tight text-ink" data-cy="payment-detail-modal-h2-5">{traineeFullName(detail)}</h2>
              <p className="mt-0.5 text-[13px] text-neutral-500" data-cy="payment-detail-modal-p-subtitle">
                {detail.school?.school_name ?? '—'} · {detail.batch?.batch_code ?? '—'}
              </p>
            </div>
            <div className="flex items-center gap-1" data-cy="payment-detail-modal-div-7">
              <button type="button" onClick={() => setPrintPreviewOpen(true)} className={PILL_SECONDARY} data-cy="payment-detail-modal-button-set-print-preview-open">
                <Printer size={16} /> Print report
              </button>
              <button onClick={onClose} aria-label="Close dialog" className="flex h-11 w-11 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600" data-cy="payment-detail-modal-button-close-dialog">
                <X size={18} data-cy="payment-detail-modal-x-10" />
              </button>
            </div>
          </div>

          <div className="mb-5 mt-4 flex gap-1 border-b border-neutral-200" data-cy="payment-detail-modal-div-11">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn('-mb-px h-11 border-b-[3px] px-3.5 text-sm font-bold transition-colors', tab === t ? 'border-brand-500 text-brand-700' : 'border-transparent text-neutral-500 hover:text-neutral-700')}
                data-cy="payment-detail-modal-button-set-tab"
              >
                {t}
              </button>
            ))}
          </div>

          {tab === 'Payment information' && <PaymentInfoTab detail={detail} onEdit={onEditPaymentInfo} data-cy="payment-detail-modal-payment-info-tab-13" />}
          {tab === 'Transaction history' && (
            <TransactionHistoryTab
              detail={detail}
              onAddPayment={() => onAddPayment(detail)}
              onEditTransaction={(payment) => onEditTransaction(payment, detail)}
              onDeleted={onMutated}
              data-cy="payment-detail-modal-transaction-history-tab-14"
            />
          )}
        </div>
      </div>

      {/* Print preview */}
      {printPreviewOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/45 p-4 animate-fadeIn no-print"
          onMouseDown={(e) => e.target === e.currentTarget && setPrintPreviewOpen(false)}
          data-cy="payment-detail-modal-div-15"
        >
          <div className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-3xl bg-white p-6 shadow-modal animate-scaleIn lss-scrollbar" data-cy="payment-detail-modal-div-16">
            <div className="mb-4 flex items-start justify-between gap-4" data-cy="payment-detail-modal-div-17">
              <h2 className="text-xl font-extrabold tracking-tight text-ink" data-cy="payment-detail-modal-h2-print-preview">Print preview</h2>
              <button onClick={() => setPrintPreviewOpen(false)} aria-label="Close dialog" className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600" data-cy="payment-detail-modal-button-close-dialog-2">
                <X size={18} data-cy="payment-detail-modal-x-20" />
              </button>
            </div>
            <PaymentReportPrint variant="preview" detail={detail} generatedAt={generatedAt} data-cy="payment-detail-modal-payment-report-print-21" />
            <div className="mt-4 flex justify-end gap-2" data-cy="payment-detail-modal-div-22">
              <button type="button" onClick={() => setPrintPreviewOpen(false)} className={PILL_SECONDARY} data-cy="payment-detail-modal-button-set-print-preview-open-2">
                <X size={16} /> Close
              </button>
              <button type="button" onClick={() => window.print()} className={PILL_PRIMARY} data-cy="payment-detail-modal-button-24">
                <Printer size={16} /> Print
              </button>
            </div>
          </div>
        </div>
      )}

      {printPreviewOpen && <PaymentReportPrint variant="print" detail={detail} generatedAt={generatedAt} data-cy="payment-detail-modal-payment-report-print-25" />}
    </>,
    document.body,
  );
}
