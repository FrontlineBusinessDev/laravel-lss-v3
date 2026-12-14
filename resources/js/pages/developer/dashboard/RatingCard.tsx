import { Star } from 'lucide-react';
import type { AdminDashboardMetrics } from '@/types/modules/dashboard/admin-dashboard';

/** Overall LS program rating (AVG of BehavioralEvaluation.total_score) with a star row. */
export function RatingCard({
    metrics,
    loading,
}: {
    metrics: AdminDashboardMetrics | null;
    loading: boolean;
}) {
    const rating = metrics?.average_rating ?? 0;
    const total = metrics?.total_ratings ?? 0;

    return (
        <section
            aria-label="Overall LS program rating"
            className="flex min-w-0 flex-col justify-center gap-2 rounded-3xl border border-neutral-200 bg-white p-6 shadow-card"
        >
            <span className="text-xs font-semibold text-neutral-500">
                Overall LS program rating
            </span>
            {loading ? (
                <span className="h-14 w-32 animate-pulse rounded-lg bg-neutral-100" />
            ) : (
                <div className="flex items-end gap-3">
                    <span className="text-5xl leading-none font-extrabold tracking-tight text-ink">
                        {rating.toFixed(1)}
                    </span>
                    <span
                        role="img"
                        aria-label={`${rating.toFixed(1)} out of 5 stars`}
                        className="flex gap-0.5 pb-1.5"
                    >
                        {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                                key={i}
                                size={20}
                                strokeWidth={1.8}
                                className={
                                    i <= Math.round(rating)
                                        ? 'fill-warning-400 text-warning-400'
                                        : 'text-neutral-300'
                                }
                            />
                        ))}
                    </span>
                </div>
            )}
            <span className="text-xs text-neutral-500">
                {total} evaluation{total === 1 ? '' : 's'} recorded
            </span>
        </section>
    );
}
