import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDeleteModal } from '@/components/modal/ConfirmDeleteModal';
import { useToast } from '@/components/Toast';
import { TooltipIconButton } from '@/components/TooltipIconButton';
import { apiFetchJson } from '@/lib/apiFetch';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { formatCurrency } from './paymentsUtils';
import type { AppPaymentDetail, AppPaymentTransaction } from './types';

interface TransactionHistoryTabProps {
  detail: AppPaymentDetail;
  onAddPayment: () => void;
  onEditTransaction: (payment: AppPaymentTransaction) => void;
  onDeleted: () => void;
}

export function TransactionHistoryTab({ detail, onAddPayment, onEditTransaction, onDeleted }: TransactionHistoryTabProps) {
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<AppPaymentTransaction | null>(null);
  const [deleting, setDeleting] = useState(false);
  const sorted = [...detail.payments].sort((a, b) => (a.payment_date < b.payment_date ? 1 : -1));

  async function confirmDelete() {
    if (!deleteTarget) {
return;
}

    setDeleting(true);

    try {
      await apiFetchJson(`/trainees/${detail.id}/payments/${deleteTarget.id}`, { method: 'DELETE' });
      showToast('Payment transaction deleted.', 'success');
      setDeleteTarget(null);
      onDeleted();
    } catch {
      showToast('Failed to delete payment transaction.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div data-cy="transaction-history-tab-div-1">
      <div className="mb-3.5 flex items-center justify-between gap-3" data-cy="transaction-history-tab-div-2">
        <h3 className="text-base font-extrabold text-ink" data-cy="transaction-history-tab-h3-transaction-history">Transaction history</h3>
        <button type="button" onClick={onAddPayment} className={PILL_PRIMARY} data-cy="transaction-history-tab-button-add-payment">
          <Plus size={16} strokeWidth={2.4} /> Record payment
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200" data-cy="transaction-history-tab-div-5">
        <div className="overflow-x-auto lss-scrollbar" data-cy="transaction-history-tab-div-6">
          <table className="w-full min-w-[560px] border-collapse text-sm" data-cy="transaction-history-tab-table-7">
            <thead data-cy="transaction-history-tab-thead-8">
              <tr className="border-b border-neutral-200 text-left text-xs font-bold text-neutral-500" data-cy="transaction-history-tab-tr-9">
                <th className="px-4 py-3.5 font-bold" data-cy="transaction-history-tab-th-date">Date</th>
                <th className="px-4 py-3.5 font-bold" data-cy="transaction-history-tab-th-reference">Reference no.</th>
                <th className="px-4 py-3.5 font-bold" data-cy="transaction-history-tab-th-amount-paid">Amount paid</th>
                <th className="px-4 py-3.5 font-bold" data-cy="transaction-history-tab-th-reference-link">Reference link</th>
                <th className="px-4 py-3.5 font-bold" data-cy="transaction-history-tab-th-notes">Notes</th>
                <th className="px-4 py-3" data-cy="transaction-history-tab-th-actions" />
              </tr>
            </thead>
            <tbody data-cy="transaction-history-tab-tbody-18">
              {sorted.map((p) => (
                <tr key={p.id} className="border-t border-neutral-100 hover:bg-brand-50" data-cy="transaction-history-tab-tr-19">
                  <td className="px-4 py-3 font-mono text-xs text-neutral-600" data-cy="transaction-history-tab-td-date">{p.payment_date}</td>
                  <td className="px-4 py-3 font-mono text-xs text-neutral-600" data-cy="transaction-history-tab-td-reference">{p.reference_no || '—'}</td>
                  <td className="px-4 py-3 font-medium text-ink" data-cy="transaction-history-tab-td-amount">{formatCurrency(Number(p.amount_paid))}</td>
                  <td className="px-4 py-3 text-xs" data-cy="transaction-history-tab-td-reference-link">
                    {p.receipt_link ? (
                      <a href={p.receipt_link} target="_blank" rel="noreferrer" className="font-bold text-brand-600 hover:underline">
                        Open link
                      </a>
                    ) : (
                      <span className="text-neutral-400">—</span>
                    )}
                  </td>
                  <td className="max-w-[220px] truncate px-3.5 py-2.5 text-xs text-neutral-500" title={p.notes ?? undefined} data-cy="transaction-history-tab-td-notes">
                    {p.notes || '—'}
                  </td>
                  <td className="px-4 py-3 text-right" data-cy="transaction-history-tab-td-actions">
                    <div className="flex justify-end gap-0.5">
                      <TooltipIconButton icon={Pencil} label="Edit transaction" onClick={() => onEditTransaction(p)} data-cy="transaction-history-tab-tooltip-icon-button-edit" />
                      <TooltipIconButton icon={Trash2} label="Delete transaction" danger onClick={() => setDeleteTarget(p)} data-cy="transaction-history-tab-tooltip-icon-button-delete" />
                    </div>
                  </td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr data-cy="transaction-history-tab-tr-35">
                  <td colSpan={6} className="px-3.5 py-8 text-center text-sm text-neutral-500" data-cy="transaction-history-tab-td-no-payment-transactions-recorded-yet">
                    No payment transactions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        open={deleteTarget !== null}
        busy={deleting}
        label={deleteTarget ? formatCurrency(Number(deleteTarget.amount_paid)) : undefined}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
