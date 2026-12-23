import { useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { Modal } from '@/components/Modal';
import type { RowMenuAction } from '@/components/RowMenu';
import { RowMenu } from '@/components/RowMenu';
import { SettingsListHeader, TextCell } from '@/components/settings';
import { StatCard } from '@/components/StatCard';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { traineeTasksService } from '@/api-service-layer/trainee/tasks';
import type { CardActions } from '@/types/reusable/card';
import type { ColumnDef } from '@/types/reusable/data-table';
import type { FieldOption } from '@/types/reusable/fields';
import { loadLookupOptions } from '@/types/reusable/fields';
import type { ApiTask } from '@/types/task';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/date';

const GRID = 'sm:grid-cols-[0.7fr_1.4fr_0.8fr_0.8fr_0.9fr_0.9fr_2.5rem]!';

const columns: ColumnDef<ApiTask>[] = [
    { key: 'task', label: 'Task', searchable: true },
    {
        key: 'batch_id',
        label: 'Category/Project',
        type: 'async-select',
        filterable: true,
        loadOptions: (q) => loadLookupOptions('/batches', q, 'batch_code'),
    },
    {
        key: 'trainer_id',
        label: 'Trainer',
        type: 'async-select',
        filterable: true,
        loadOptions: async (q: string): Promise<FieldOption[]> => {
            const items = await traineeTasksService.trainers();
            const filtered = q
                ? items.filter((t) =>
                      `${t.first_name} ${t.last_name}`
                          .toLowerCase()
                          .includes(q.toLowerCase()),
                  )
                : items;

            return filtered.map((t) => ({
                value: String(t.id),
                label: `${t.first_name} ${t.last_name}`,
            }));
        },
    },
    {
        key: 'completed_at',
        label: 'Completed on',
        type: 'date-range',
        filterable: true,
        sortable: true,
    },
];

const listHeader = (
    <SettingsListHeader
        grid={GRID}
        labels={['Status', 'Task', 'Batch', 'Trainer', 'Time spent', 'Completed']}
        soft
    />
);

export default function DailyTaskSheetTab() {
    const [viewTask, setViewTask] = useState<ApiTask | null>(null);
    const [aggregates, setAggregates] = useState({
        total_tasks: 0,
        total_hours: 0,
    });

    useEffect(() => {
        traineeTasksService
            .aggregates()
            .then((data) => setAggregates(data))
            .catch(() => undefined);
    }, []);

    const renderRow = (row: ApiTask, _actions: CardActions) => {
        const menu: RowMenuAction[] = [
            {
                label: 'Open',
                icon: FolderOpen,
                onClick: () => setViewTask(row),
            },
        ];

        return (
            <div
                className={cn(
                    'flex flex-col gap-1 px-4 py-3',
                    'sm:grid sm:items-center sm:gap-2',
                    GRID,
                )}
                data-cy="daily-task-sheet-div-row"
            >
                <span
                    className="inline-flex w-fit items-center rounded-pill bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-800"
                    data-cy="daily-task-sheet-span-status"
                >
                    Completed
                </span>
                <TextCell muted data-cy="daily-task-sheet-text-cell-task">
                    {row.task}
                </TextCell>
                <TextCell muted data-cy="daily-task-sheet-text-cell-batch">
                    {row.batch?.batch_code ?? '—'}
                </TextCell>
                <TextCell muted data-cy="daily-task-sheet-text-cell-trainer">
                    {row.trainer
                        ? `${row.trainer.first_name} ${row.trainer.last_name}`
                        : '—'}
                </TextCell>
                <TextCell muted data-cy="daily-task-sheet-text-cell-time-spent">
                    {Number(row.time_spent)}h
                </TextCell>
                <TextCell
                    muted
                    data-cy="daily-task-sheet-text-cell-completed-at"
                >
                    {formatDate(row.completed_at)}
                </TextCell>
                <div
                    className="flex items-center justify-end sm:justify-self-end"
                    data-cy="daily-task-sheet-div-actions"
                >
                    <RowMenu
                        actions={menu}
                        data-cy="daily-task-sheet-row-menu"
                    />
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-2">
                <StatCard
                    variant="tile"
                    label="Total number of tasks"
                    value={aggregates.total_tasks}
                />
                <StatCard
                    variant="tile"
                    label="Total hours rendered"
                    value={`${aggregates.total_hours}h`}
                    tone="success"
                />
            </div>
            <DataTableCardField<ApiTask>
                variant="soft"
                viewType="table"
                listHeader={listHeader}
                apiUrl="/trainee/tasks"
                apiQueryKey="trainee-tasks-completed"
                columns={columns}
                renderCard={renderRow}
                extraFilters={{ view: 'completed' }}
                defaultSortBy="completed_at"
                defaultSortDir="desc"
                data-cy="daily-task-sheet-data-table-card-field"
            />

            <Modal
                open={!!viewTask}
                onClose={() => setViewTask(null)}
                title={viewTask?.task ?? ''}
                maxWidth={440}
                data-cy="daily-task-sheet-modal-view-task"
            >
                {viewTask && (
                    <div
                        className="flex flex-col gap-3 text-sm"
                        data-cy="daily-task-sheet-div-view"
                    >
                        <p
                            className="text-neutral-600"
                            data-cy="daily-task-sheet-p-description"
                        >
                            {viewTask.description ?? 'No description.'}
                        </p>
                        <div
                            className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-md bg-neutral-50 p-3 text-xs"
                            data-cy="daily-task-sheet-div-details"
                        >
                            <div>
                                <span className="text-neutral-500">
                                    Category/Project
                                </span>
                                <div className="font-medium text-ink">
                                    {viewTask.batch?.batch_code ?? '—'}
                                </div>
                            </div>
                            <div>
                                <span className="text-neutral-500">
                                    Completed on
                                </span>
                                <div className="font-mono font-medium text-ink">
                                    {formatDate(viewTask.completed_at)}
                                </div>
                            </div>
                            <div>
                                <span className="text-neutral-500">
                                    Time goal
                                </span>
                                <div className="font-mono font-medium text-ink">
                                    {Number(viewTask.time_goal)}h
                                </div>
                            </div>
                            <div>
                                <span className="text-neutral-500">
                                    Time spent
                                </span>
                                <div className="font-mono font-medium text-ink">
                                    {Number(viewTask.time_spent)}h
                                </div>
                            </div>
                        </div>
                        {viewTask.remarks && (
                            <div data-cy="daily-task-sheet-div-remarks">
                                <span className="mb-1 block text-xs font-medium text-neutral-600">
                                    Remarks
                                </span>
                                <p className="text-neutral-600">
                                    {viewTask.remarks}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </>
    );
}
