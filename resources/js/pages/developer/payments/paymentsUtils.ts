import type { PaymentStatus } from './types';

export function formatCurrency(amount: number): string {
  const sign = amount < 0 ? '-' : '';

  return `${sign}₱${Math.abs(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  partially_paid: 'Partially paid',
  fully_paid: 'Fully paid',
  overpaid: 'Overpaid',
};
