import { Filter, Info, Printer, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import TasksPrimaryLayout from '@/layouts/tasks/TasksPrimaryLayout';
import { apiFetchJson } from '@/lib/apiFetch';
import { formatDate, formatDateTime } from '@/lib/date';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import { RemarkPill } from '@/pages/developer/biometrics/RemarkPill';
import { DailyTaskFilterDrawer } from '@/pages/developer/tasks/DailyTaskFilterDrawer';
import type { DailyTaskFilters } from '@/pages/developer/tasks/DailyTaskFilterDrawer';
import { DailyTaskSheetPrint } from '@/pages/developer/tasks/DailyTaskSheetPrint';
import {
    DailyTaskSummary,
    dateRangeOf,
} from '@/pages/developer/tasks/DailyTaskSummary';
import type { TaskRecord } from '@/types/modules/tasks/daily-task';

interface ApiDailyTaskRow {
    id: number;
    batch_code: string | null;
    task: string;
    description: string | null;
    time_goal: number;
    time_spent: number;
    remarks: string | null;
    trainee: string;
    trainer: string;
    date: string;
    on_leave: boolean;
    leave_reason: string | null;
    [key: string]: unknown;
}

const PAGE_SIZE = 25;
const INPUT =
    'h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';

function toRecord(r: ApiDailyTaskRow): TaskRecord {
    return {
        id: String(r.id),
        batchNo: r.batch_code ?? '',
        task: r.task,
        description: r.description ?? '',
        timeGoal: Number(r.time_goal),
        timeSpent: Number(r.time_spent),
        trainee: r.trainee,
        trainer: r.trainer,
        date: r.date?.slice(0, 10),
        status: 'completed',
        onLeave: r.on_leave,
        leaveReason: r.leave_reason ?? undefined,
        remarks: r.remarks ?? undefined,
    };
}

function buildQuery(filters: DailyTaskFilters): string {
    const params = new URLSearchParams();
    const dateFrom = filters.date_from;
    const dateTo = filters.date_to;
    const batchId = filters.batch_id;

    if (typeof dateFrom === 'string' && dateFrom)
        params.set('date_from', dateFrom);
    if (typeof dateTo === 'string' && dateTo) params.set('date_to', dateTo);
    if (typeof batchId === 'string' && batchId) params.set('batch_id', batchId);
    (Array.isArray(filters.trainee_id) ? filters.trainee_id : []).forEach(
        (id) => params.append('trainee_ids[]', id),
    );
    (Array.isArray(filters.trainer_id) ? filters.trainer_id : []).forEach(
        (id) => params.append('trainer_ids[]', id),
    );

    return params.toString();
}

const HEADERS = [
    '#',
    'Batch',
    'Task',
    'Description',
    'Goal',
    'Spent',
    'Remarks',
    'Trainee',
    'Trainer',
    'Date',
];

export default function DailyTaskSheetPage() {
    const { showToast } = useToast();
    const [rows, setRows] = useState<TaskRecord[]>([]);
    const [filters, setFilters] = useState<DailyTaskFilters>({});
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [visible, setVisible] = useState(PAGE_SIZE);

    const loadReport = useCallback(
        async (active: DailyTaskFilters) => {
            try {
                const res = await apiFetchJson<ApiDailyTaskRow[]>(
                    `/tasks/daily-task/list?${buildQuery(active)}`,
                );
                setRows((res.data ?? []).map(toRecord));
            } catch {
                showToast('Failed to load the daily task sheet.', 'error');
            }
        },
        [showToast],
    );

    useEffect(() => {
        setVisible(PAGE_SIZE);
        void loadReport(filters);
    }, [filters, loadReport]);

    async function patch(id: string, path: string, body: object, ok?: string) {
        try {
            await apiFetchJson(`/tasks/${id}/${path}`, {
                method: 'PATCH',
                body: JSON.stringify(body),
            });
            if (ok) showToast(ok, 'success');
            void loadReport(filters);
        } catch {
            showToast('Failed to save changes.', 'error');
        }
    }

    const hasFilters = Object.keys(filters).length > 0;
    const rangeLabel = dateRangeOf(rows, filters.date_from, filters.date_to);
    const shown = rows.slice(0, visible);

    const actionNode = (
        <div className="flex flex-wrap gap-2">
            <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={PILL_PRIMARY}
                data-cy="daily-task-button-filter"
            >
                <Filter size={16} />
                Filter
            </button>
            <button
                type="button"
                onClick={() => window.print()}
                disabled={rows.length === 0}
                className={`${PILL_SECONDARY} disabled:opacity-50`}
                data-cy="daily-task-button-82"
            >
                <Printer size={16} />
                Print
            </button>
            <button
                type="button"
                onClick={() => setFilters({})}
                disabled={!hasFilters}
                className={`${PILL_SECONDARY} disabled:opacity-50`}
                data-cy="daily-task-button-clear"
            >
                <X size={16} />
                Clear
            </button>
        </div>
    );

    return (
        <TasksPrimaryLayout
            actionNode={actionNode}
            data-cy="daily-task-tasks-primary-layout-1"
        >
            <div data-cy="daily-task-div-1">
                <div className="no-print mb-4 flex items-center gap-2.5 rounded-2xl border border-neutral-200 bg-brand-50 px-4 py-3 text-[13px] font-medium text-ink">
                    <Info size={18} className="shrink-0 text-brand-600" />
                    Showing completed tasks only. Open or locked tasks aren’t
                    part of the Daily Task Sheet report.
                </div>

                <DailyTaskSummary rows={rows} rangeLabel={rangeLabel} />

                <div className="no-print overflow-x-auto rounded-[20px] border border-neutral-200 bg-white shadow-card">
                    <table className="w-full min-w-[1200px] border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-neutral-200 text-left text-xs font-bold text-neutral-500">
                                {HEADERS.map((h) => (
                                    <th key={h} className="px-4 py-3.5">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {shown.map((row, i) => (
                                <tr
                                    key={row.id}
                                    className="border-t border-neutral-100 hover:bg-brand-50"
                                    data-cy="daily-task-row"
                                >
                                    <td className="px-4 py-2.5 text-neutral-500">
                                        {i + 1}
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-brand-700">
                                            {row.batchNo}
                                        </span>
                                    </td>
                                    <td className="min-w-48 px-4 py-2.5 text-[15px] font-bold text-ink">
                                        {row.task}
                                    </td>
                                    <td className="min-w-56 max-w-72 px-4 py-2.5 text-xs text-neutral-500">
                                        {row.description}
                                    </td>
                                    <td className="px-4 py-2.5 font-semibold text-ink">
                                        {row.timeGoal}h
                                    </td>
                                    <td className="px-4 py-2.5">
                                        {row.onLeave ? (
                                            <span className="text-neutral-400">
                                                0h
                                            </span>
                                        ) : (
                                            <input
                                                type="number"
                                                min={0}
                                                defaultValue={row.timeSpent}
                                                onBlur={(e) =>
                                                    void patch(
                                                        row.id,
                                                        'time-spent',
                                                        {
                                                            time_spent: Number(
                                                                e.target.value,
                                                            ),
                                                        },
                                                    )
                                                }
                                                className={`${INPUT} w-20`}
                                                data-cy="daily-task-input-time-spent"
                                            />
                                        )}
                                    </td>
                                    <td className="min-w-44 px-4 py-2.5">
                                        {row.onLeave ? (
                                            <RemarkPill tone="leave" size="sm">
                                                {row.leaveReason || 'On Leave'}
                                            </RemarkPill>
                                        ) : (
                                            <input
                                                type="text"
                                                defaultValue={row.remarks ?? ''}
                                                placeholder="Add remarks..."
                                                onBlur={(e) => {
                                                    if (
                                                        e.target.value.trim() !==
                                                        (
                                                            row.remarks ?? ''
                                                        ).trim()
                                                    ) {
                                                        void patch(
                                                            row.id,
                                                            'remarks',
                                                            {
                                                                remarks:
                                                                    e.target
                                                                        .value,
                                                            },
                                                            'Remarks saved.',
                                                        );
                                                    }
                                                }}
                                                className={`${INPUT} w-full border-transparent text-neutral-600 hover:border-neutral-200`}
                                                data-cy="daily-task-input-remarks"
                                            />
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5 font-semibold text-ink">
                                        {row.trainee}
                                    </td>
                                    <td className="px-4 py-2.5 text-neutral-600">
                                        {row.trainer}
                                    </td>
                                    <td className="px-4 py-2.5 whitespace-nowrap text-neutral-500">
                                        {formatDate(row.date)}
                                    </td>
                                </tr>
                            ))}
                            {rows.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={HEADERS.length}
                                        className="px-4 py-12 text-center text-sm text-neutral-400"
                                    >
                                        No tasks found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    {rows.length > PAGE_SIZE && (
                        <div className="border-t border-neutral-100 py-4 text-center text-sm">
                            {visible < rows.length ? (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setVisible((v) => v + PAGE_SIZE)
                                    }
                                    className="font-bold text-brand-700 hover:underline"
                                    data-cy="daily-task-load-more"
                                >
                                    Load more ({rows.length - visible} left)
                                </button>
                            ) : (
                                <span className="text-neutral-400">
                                    End of list.
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <DailyTaskFilterDrawer
                    open={drawerOpen}
                    filters={filters}
                    onClose={() => setDrawerOpen(false)}
                    onApply={(next) => {
                        setFilters(next);
                        setDrawerOpen(false);
                    }}
                />

                <DailyTaskSheetPrint
                    rows={rows}
                    generatedAt={formatDateTime(new Date())}
                    dateRangeLabel={rangeLabel}
                    data-cy="daily-task-daily-task-sheet-print-116"
                />
            </div>
        </TasksPrimaryLayout>
    );
}
