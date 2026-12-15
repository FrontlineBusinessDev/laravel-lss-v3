import { Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { PaymentStatusPill } from './PaymentStatusPill';
import { formatCurrency } from './paymentsUtils';
import type { AppPaymentDetail } from './types';

const TILE = 'rounded-2xl border border-neutral-200 bg-white px-4 py-3.5';

function Tile({ label, value, tone }: { label: string; value: string; tone?: 'success' | 'danger' }) {
  return (
    <div className={TILE}>
      <div className="text-xs font-semibold text-neutral-500">{label}</div>
      <div className={cn('mt-0.5 truncate text-[22px] font-extrabold tracking-tight', tone === 'success' ? 'text-success-800' : tone === 'danger' ? 'text-danger-800' : 'text-ink')} title={value}>
        {value}
      </div>
    </div>
  );
}

export function PaymentInfoTab({ detail, onEdit }: { detail: AppPaymentDetail; onEdit: () => void }) {
  const outstanding = Math.max(0, Number(detail.outstanding_balance));

  return (
    <div data-cy="payment-info-tab-div-1">
      <div className="mb-3.5 flex items-center justify-between gap-3" data-cy="payment-info-tab-div-2">
        <h3 className="text-base font-extrabold text-ink" data-cy="payment-info-tab-h3-payment-information">Payment information</h3>
        <button type="button" onClick={onEdit} className={PILL_SECONDARY} data-cy="payment-info-tab-button-edit">
          <Pencil size={16} /> Edit payment info
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" data-cy="payment-info-tab-div-5">
        <Tile label="Gross amount" value={formatCurrency(Number(detail.gross_amount))} />
        <Tile label="Total discount" value={formatCurrency(Number(detail.total_discount_amount))} />
        <Tile label="Net amount due" value={formatCurrency(Number(detail.net_amount_required))} />
        <Tile label="Total amount paid" value={formatCurrency(Number(detail.total_paid))} tone="success" />
        <Tile label="Outstanding balance" value={formatCurrency(outstanding)} tone={outstanding > 0 ? 'danger' : undefined} />
        <div className={TILE} data-cy="payment-info-tab-div-11">
          <span className="text-xs font-semibold text-neutral-500" data-cy="payment-info-tab-span-payment-status">Payment status</span>
          <div className="mt-2" data-cy="payment-info-tab-div-13">
            <PaymentStatusPill status={detail.payment_status} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-7 gap-y-2 rounded-xl bg-neutral-50 px-4 py-3 text-[13px] text-neutral-700 sm:grid-cols-2 lg:grid-cols-3" data-cy="payment-info-tab-div-billing-basis">
        <div data-cy="payment-info-tab-div-rate">
          Rate/hour: <span className="font-bold text-ink">{formatCurrency(Number(detail.applied_rate_per_hour))}</span>
          {detail.override_rate_per_hour != null && <span className="ml-1 text-neutral-400">(override)</span>}
        </div>
        <div data-cy="payment-info-tab-div-hours-discount">
          Hours discount: <span className="font-bold text-ink">{Number(detail.hours_discount_percent)}%</span>
          {detail.override_hours_discount_percent != null && <span className="ml-1 text-neutral-400">(override)</span>}
        </div>
        <div data-cy="payment-info-tab-div-group-discount">
          Group discount: <span className="font-bold text-ink">{Number(detail.group_discount_percent)}%</span>
          {detail.override_group_discount_percent != null && <span className="ml-1 text-neutral-400">(override)</span>}
        </div>
      </div>
    </div>
  );
}
