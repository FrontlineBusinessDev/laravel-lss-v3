import { useEffect, useState } from 'react';
import { paymentsService } from '@/api-service-layer/developer/payments';
import type { PaymentTotals } from '@/api-service-layer/developer/payments';
import { formatCurrency } from './paymentsUtils';

type Filters = Record<string, string | string[]>;

const CARDS: { key: keyof PaymentTotals; label: string; tone: string }[] = [
  { key: 'net_due', label: 'Net due', tone: 'text-ink' },
  { key: 'collected', label: 'Collected', tone: 'text-success-800' },
  { key: 'outstanding', label: 'Outstanding', tone: 'text-danger-800' },
];

/** Net due / collected / outstanding across every record the current filters match. */
export function PaymentTotalsCards({ filters, search, refreshToken }: { filters: Filters; search: string; refreshToken: number }) {
  const [totals, setTotals] = useState<PaymentTotals | null>(null);

  useEffect(() => {
    let active = true;
    paymentsService.totals(filters, search).then((res) => {
      if (active) {
        setTotals(res);
      }
    });

    return () => {
      active = false;
    };
  }, [filters, search, refreshToken]);

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3 no-print" data-cy="payments-index-totals">
      {CARDS.map(({ key, label, tone }) => (
        <div key={key} className="rounded-[20px] border border-neutral-200 bg-white px-5 py-3.5 shadow-card">
          <div className="text-xs font-semibold text-neutral-500">{label}</div>
          <div className={`mt-1 text-2xl font-extrabold tracking-tight ${tone}`}>
            {totals ? formatCurrency(totals[key]) : '—'}
          </div>
        </div>
      ))}
    </div>
  );
}
