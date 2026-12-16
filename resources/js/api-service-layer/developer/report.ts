/**
 * @file api-service-layer/developer/report.ts
 * Reports are computed aggregations, not a CRUD resource — plain GET wrappers
 * over the summary/totals/export endpoints rather than createCrudResource().
 * `annualSummary`/`batchSummary` back <DataTableCardField> (paginated); the
 * totals endpoints aggregate over the whole filtered set independent of
 * pagination (for the stat cards); the export endpoints are unpaginated
 * (for the Print views, which must include every matching batch).
 */

import type { PaginatedResponse } from '@/types/reusable/pagination';
import type { StatusKind } from '@/types/reusable/status-kind';
import { http, unwrap } from '../client';
import { buildQueryString } from '../form-data';

export interface ReportTrainee {
    id: number;
    name: string;
    school: string;
    requiredHrs: number;
    completedHrs: number;
    status: StatusKind;
    totalAmountPaid: number;
    outstandingBalance: number;
    netAmountDue: number;
}

export interface ReportFinancials {
    totalReceived: number;
    totalBalance: number;
    totalDue: number;
    traineeCount: number;
    completedCount: number;
    terminatedCount: number;
}

export interface ReportActivity {
    id: number;
    task: string;
    trainee: string;
    trainer: string;
    timeGoal: number;
    timeSpent: number;
    date: string;
}

export interface ReportBatch extends Record<string, unknown> {
    id: number;
    batchNo: string;
    programType: string;
    industry: string;
    setup: string;
    status: StatusKind;
    started: string;
    projectedEnd: string;
    createdDate: string;
    financials: ReportFinancials;
    trainees: ReportTrainee[];
    activities?: ReportActivity[];
}

export interface ReportQueryParams {
    page?: number;
    per_page?: number;
    search?: string;
    sort_by?: string;
    sort_dir?: 'asc' | 'desc';
    filters?: Record<string, unknown>;
}

export interface ReportTotals {
    financials: ReportFinancials;
    batchCount: number;
    seminarRevenue?: number;
}

export interface AnnualExportResponse {
    batches: ReportBatch[];
    seminarRevenue: number;
}

export interface BatchExportResponse {
    batches: ReportBatch[];
}

export interface ReportPeriod {
    label: string;
    received: number;
    balance: number;
    trainees: number;
    batches: number;
    activities: number;
}

export interface ReportOverview {
    totals: {
        batches: number;
        active: number;
        trainees: number;
        received: number;
        balance: number;
        activities: number;
    };
    periods: ReportPeriod[];
    byProgram: { label: string; trainees: number; activities: number }[];
    byTrack: { label: string; trainees: number; activities: number }[];
    topBalances: { id: number; label: string; sub: string; balance: number }[];
}

function query(params?: object): string {
    if (!params) {
        return '';
    }

    const qs = buildQueryString(params as Record<string, unknown>);

    return qs ? `?${qs}` : '';
}

export interface BatchReportData {
    batch: { id: number; code: string; program: string; track: string; status: StatusKind; started: string; end: string };
    tiles: { trainees: number; activities: number; hours: number; received: number; balance: number };
    traineeStatus: { label: string; value: number }[];
    attendance: { onTime: number; late: number; absent: number };
    payments: { received: number; balance: number };
    perWeek: { label: string; value: number }[];
    hours: { label: string; value: number }[];
    byPriority: { label: string; value: number }[];
    trainees: { id: number; name: string; school: string; completedHrs: number; requiredHrs: number; attendance: number | null; status: StatusKind; received: number; balance: number }[];
}

export const reportService = {
    batchReport: async (id: number): Promise<BatchReportData> => unwrap<BatchReportData>(await http.get(`/reports/batch/${id}/data`)),
    overview: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<ReportOverview> =>
        unwrap<ReportOverview>(
            await http.get(`/reports/overview${query({ filters, search: search || undefined })}`),
        ),
    annualSummary: async (
        params: ReportQueryParams,
    ): Promise<PaginatedResponse<ReportBatch>> =>
        unwrap<PaginatedResponse<ReportBatch>>(
            await http.get(`/reports/annual/pagination-search${query(params)}`),
        ),
    annualTotals: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<ReportTotals> =>
        unwrap<ReportTotals>(
            await http.get(`/reports/annual/totals${query({ filters, search: search || undefined })}`),
        ),
    annualExport: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<AnnualExportResponse> =>
        unwrap<AnnualExportResponse>(
            await http.get(`/reports/annual/export${query({ filters, search: search || undefined })}`),
        ),
    batchSummary: async (
        params: ReportQueryParams,
    ): Promise<PaginatedResponse<ReportBatch>> =>
        unwrap<PaginatedResponse<ReportBatch>>(
            await http.get(`/reports/batch/pagination-search${query(params)}`),
        ),
    batchTotals: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<ReportTotals> =>
        unwrap<ReportTotals>(
            await http.get(`/reports/batch/totals${query({ filters, search: search || undefined })}`),
        ),
    batchExport: async (
        filters: Record<string, unknown>,
        search: string,
    ): Promise<BatchExportResponse> =>
        unwrap<BatchExportResponse>(
            await http.get(`/reports/batch/export${query({ filters, search: search || undefined })}`),
        ),
};
