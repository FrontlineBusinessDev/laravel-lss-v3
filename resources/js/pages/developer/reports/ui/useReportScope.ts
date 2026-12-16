import { useMemo, useState } from 'react';

export interface ReportScope {
    period: string;
    program: string;
    status: string;
    track: string;
}

export const ALL_TIME = 'all';
const EMPTY: ReportScope = { period: ALL_TIME, program: '', status: '', track: '' };

/** Years offered in the Period chips: next year back to three years ago. */
export function periodYears(): string[] {
    const next = new Date().getFullYear() + 1;

    return [0, 1, 2, 3].map((i) => String(next - i));
}

/** Translates the scope bar into the `filters` payload the reports endpoints already understand. */
export function scopeToFilters(scope: ReportScope): Record<string, unknown> {
    const filters: Record<string, unknown> = {};

    if (scope.period !== ALL_TIME) {
        filters.date_started_from = `${scope.period}-01-01`;
        filters.date_started_to = `${scope.period}-12-31`;
    }

    if (scope.program) {
        filters.academic_program_type_id = [scope.program];
    }

    if (scope.track) {
        filters.academic_industry_id = scope.track;
    }

    if (scope.status) {
        filters.status = scope.status;
    }

    return filters;
}

export function useReportScope() {
    const [scope, setScope] = useState<ReportScope>(EMPTY);
    const filters = useMemo(() => scopeToFilters(scope), [scope]);
    const activeCount = [scope.program, scope.status, scope.track].filter(Boolean).length;

    return {
        scope,
        filters,
        activeCount,
        setField: (patch: Partial<ReportScope>) => setScope((s) => ({ ...s, ...patch })),
        clearFilters: () => setScope((s) => ({ ...s, program: '', status: '', track: '' })),
    };
}
