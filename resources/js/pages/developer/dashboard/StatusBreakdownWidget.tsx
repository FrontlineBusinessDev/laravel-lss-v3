import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { DashCard } from './ui/DashCard';

const RADIUS = 60;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Trainee status breakdown (active/completed/terminated/archived) as a donut with legend. */
export function StatusBreakdownWidget() {
    const { data } = useDashboardWidget(
        () => adminDashboardService.getStatusBreakdown(),
        [],
    );
    const segments = [
        { label: 'Active', value: data?.active ?? 0, color: '#2176E3' },
        { label: 'Completed', value: data?.completed ?? 0, color: '#639922' },
        { label: 'Terminated', value: data?.terminated ?? 0, color: '#E24B4A' },
        { label: 'Archived', value: data?.archived ?? 0, color: '#9AA2AB' },
    ];
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    let offset = 0;

    return (
        <DashCard title="Trainee status breakdown" className="gap-4">
            <div className="flex flex-wrap items-center gap-5">
                <div className="relative h-35 w-35 shrink-0">
                    <svg
                        viewBox="0 0 150 150"
                        role="img"
                        aria-label={`${total} trainees by status`}
                        className="h-full w-full -rotate-90"
                    >
                        <circle
                            cx="75"
                            cy="75"
                            r={RADIUS}
                            fill="none"
                            stroke="#EEF1F4"
                            strokeWidth="16"
                        />
                        {segments.map((seg) => {
                            const dash = total
                                ? (seg.value / total) * CIRCUMFERENCE
                                : 0;
                            const circle = (
                                <circle
                                    key={seg.label}
                                    cx="75"
                                    cy="75"
                                    r={RADIUS}
                                    fill="none"
                                    stroke={seg.color}
                                    strokeWidth="16"
                                    strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                                    strokeDashoffset={-offset}
                                    className="transition-all duration-500"
                                />
                            );
                            offset += dash;

                            return circle;
                        })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl leading-none font-extrabold text-ink">
                            {total}
                        </span>
                        <span className="text-xs text-neutral-500">
                            total trainees
                        </span>
                    </div>
                </div>
                <ul className="flex min-w-35 flex-1 flex-col gap-2.5">
                    {segments.map((seg) => (
                        <li
                            key={seg.label}
                            className="flex items-center gap-2.5 text-sm"
                        >
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: seg.color }}
                            />
                            <span className="flex-1 text-neutral-500">
                                {seg.label}
                            </span>
                            <strong className="font-bold text-ink">
                                {seg.value}
                            </strong>
                        </li>
                    ))}
                </ul>
            </div>
        </DashCard>
    );
}
