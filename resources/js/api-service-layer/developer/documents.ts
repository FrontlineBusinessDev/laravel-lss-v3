/**
 * @file api-service-layer/developer/documents.ts
 * Summary tiles, per-type counts and the completeness checklist behind the
 * master Documents page. Uploads reuse the per-trainee endpoint.
 */

import { http, unwrap } from '../client';
import { buildQueryString } from '../form-data';

export interface DocumentsOverview {
    trainees: number;
    documents: number;
    complete: number;
    missing: number;
    thisMonth: number;
    byType: { type: string; count: number }[];
}

export interface ChecklistRow {
    id: number;
    name: string;
    batch: string | null;
    types: string[];
    count: number;
    /** A required (non-optional) document is still missing. */
    canRemind: boolean;
}

export interface Checklist {
    rows: ChecklistRow[];
    total: number;
    counts: { all: number; complete: number; incomplete: number };
    types: string[];
}

export type ChecklistStatus = 'all' | 'incomplete' | 'complete';

export const documentsService = {
    overview: async (): Promise<DocumentsOverview> => unwrap<DocumentsOverview>(await http.get('/documents/overview')),
    checklist: async (params: { search: string; status: ChecklistStatus; page: number }): Promise<Checklist> =>
        unwrap<Checklist>(await http.get(`/documents/checklist?${buildQueryString({ ...params, search: params.search || undefined })}`)),
    remind: async (traineeId: number): Promise<{ missing: string[] }> =>
        unwrap<{ missing: string[] }>(await http.post(`/documents/checklist/${traineeId}/remind`)),
    upload: async (traineeId: number, body: FormData): Promise<unknown> =>
        unwrap(await http.post(`/trainees/${traineeId}/documents`, body)),
};
