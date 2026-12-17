/**
 * @file api-service-layer/developer/payments.ts
 * Aggregate totals for the Payments list, computed server-side over the whole
 * filtered set so the summary cards stay independent of pagination.
 */

import { http, unwrap } from '../client';
import { buildQueryString } from '../form-data';

export interface PaymentTotals {
    net_due: number;
    collected: number;
    outstanding: number;
}

export const paymentsService = {
    totals: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<PaymentTotals> => {
        const qs = buildQueryString({ filters, search: search || undefined });

        return unwrap<PaymentTotals>(
            await http.get(`/payments/totals${qs ? `?${qs}` : ''}`),
        );
    },
};
