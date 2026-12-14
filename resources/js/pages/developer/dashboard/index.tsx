import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { AnnouncementsWidget } from './AnnouncementsWidget';
import { HeroWelcome } from './HeroWelcome';
import { IncompleteDocumentsWidget } from './IncompleteDocumentsWidget';
import { MetricsRow } from './MetricsRow';
import { NearingEndWidget } from './NearingEndWidget';
import { OngoingTasksWidget } from './OngoingTasksWidget';
import { OnLeaveWidget } from './OnLeaveWidget';
import { PendingRegistrationsWidget } from './PendingRegistrationsWidget';
import { RatingCard } from './RatingCard';
import { RecentBatchesWidget } from './RecentBatchesWidget';
import { ScheduleCalendarWidget } from './ScheduleCalendarWidget';
import { StatusBreakdownWidget } from './StatusBreakdownWidget';
import { TraineeGrowthWidget } from './TraineeGrowthWidget';

function formatToday(): string {
    return new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function DashboardPage() {
    const metrics = useDashboardWidget(
        () => adminDashboardService.getMetrics(),
        [],
    );
    const documents = useDashboardWidget(
        () => adminDashboardService.getDocumentPendingTrainees(),
        [],
    );
    const documentRows = documents.data ?? [];

    return (
        <div className="flex flex-col gap-4">
            <header>
                <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                    Dashboard
                </h1>
                <p className="mt-1 text-sm text-neutral-500">
                    Overview across all active programs · {formatToday()}
                </p>
            </header>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <HeroWelcome
                    metrics={metrics.data}
                    incompleteCount={documentRows.length}
                />
                <RatingCard
                    metrics={metrics.data}
                    loading={metrics.isLoading}
                />
            </div>

            <MetricsRow
                metrics={metrics.data}
                loading={metrics.isLoading}
                error={metrics.error}
            />

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
                    <PendingRegistrationsWidget />
                    <IncompleteDocumentsWidget
                        rows={documentRows}
                        isLoading={documents.isLoading}
                        error={documents.error}
                    />
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    <StatusBreakdownWidget />
                    <ScheduleCalendarWidget />
                </div>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                    <TraineeGrowthWidget />
                </div>
                <RecentBatchesWidget />
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                    <OngoingTasksWidget />
                </div>
                <div className="flex min-w-0 flex-col gap-4">
                    <OnLeaveWidget />
                    <NearingEndWidget />
                    <AnnouncementsWidget />
                </div>
            </div>
        </div>
    );
}
