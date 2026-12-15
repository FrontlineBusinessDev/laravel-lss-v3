import { cn } from '@/lib/utils';
import { PAYMENT_STATUS_LABEL } from './paymentsUtils';
import type { PaymentStatus } from './types';

const PILL_STYLE: Record<PaymentStatus, string> = {
  unpaid: 'border-danger-100 bg-danger-50 text-danger-800',
  partially_paid: 'border-warning-100 bg-warning-50 text-warning-800',
  fully_paid: 'border-success-100 bg-success-50 text-success-800',
  overpaid: 'border-brand-100 bg-brand-50 text-brand-700',
};

export function PaymentStatusPill({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-3 py-1 text-xs font-bold', PILL_STYLE[status])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {PAYMENT_STATUS_LABEL[status]}
    </span>
  );
}
