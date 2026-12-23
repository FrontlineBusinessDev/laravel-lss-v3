import { StatCard } from '@/components/StatCard';
import DataTableCardField from '@/components/table/DataTableCardField';
import { formatCell } from '@/components/table/utils';
import { SettingsListHeader } from '@/components/settings';
import { GRID as ROW_GRID } from '@/types/reusable/data-table';
import TraineeLayout from '@/layouts/trainee/TraineeLayout';
import { traineeRatingsService } from '@/api-service-layer/trainee/ratings';
import { cn } from '@/lib/utils';
import type { TraineeRatingMetrics } from '@/types/modules/ratings/trainee-task-rating';
import type { TraineeTaskRatingRow } from '@/types/modules/ratings/trainee-task-rating';
import { columns } from '@/types/modules/ratings/trainee-task-rating';
import { useEffect, useState } from 'react';

const GRID = 'sm:grid-cols-[1.6fr_1.6fr_1.2fr_0.8fr_1.2fr_0.7fr_1.6fr_0rem]!';

const listHeader = (
    <SettingsListHeader
        grid={GRID}
        labels={columns.map((col) => col.label)}
        soft
    />
);

export default function TraineeRatingsPage() {
    const [metrics, setMetrics] = useState<TraineeRatingMetrics>({
        total_rated: 0,
        average_rating: null,
    });

    useEffect(() => {
        traineeRatingsService
            .metrics()
            .then((metrics) => setMetrics(metrics))
            .catch(() => undefined);
    }, []);

    const renderRow = (row: TraineeTaskRatingRow) => (
        <div
            className={cn(
                'flex min-h-15 flex-col gap-1 px-4 py-3 hover:bg-brand-50',
                ROW_GRID,
                GRID,
            )}
        >
            {columns.map((col) => (
                <div key={col.key} className="min-w-0 text-sm">
                    {col.render
                        ? col.render(row[col.key], row)
                        : formatCell(row[col.key])}
                </div>
            ))}
        </div>
    );

    return (
        <TraineeLayout title="Ratings" description="Scores and remarks on your completed tasks.">
            <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <StatCard
                    variant="tile"
                    label="Total rated tasks"
                    value={metrics.total_rated}
                />
                <StatCard
                    variant="tile"
                    label="Average rating"
                    value={
                        metrics.average_rating != null
                            ? `${metrics.average_rating}/100`
                            : '—'
                    }
                    tone="accent"
                />
                <StatCard
                    variant="tile"
                    label="Overall task rating"
                    value={
                        metrics.average_rating != null
                            ? `${metrics.average_rating}/100`
                            : '—'
                    }
                    tone="success"
                />
            </div>

            <h2 className="mb-3 text-lg font-extrabold tracking-tight text-ink">Rated tasks</h2>
            <DataTableCardField<TraineeTaskRatingRow>
                variant="soft"
                viewType="table"
                listHeader={listHeader}
                apiUrl="/trainee/ratings"
                apiQueryKey="trainee-ratings-own"
                columns={columns}
                defaultSortBy="rated_at"
                defaultSortDir="desc"
                renderCard={renderRow}
            />
        </TraineeLayout>
    );
}
