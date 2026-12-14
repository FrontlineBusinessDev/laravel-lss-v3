import { RatingRing } from '@/components/RatingRing';
import { RatingStars } from '@/components/RatingStars';
import {
    RequiredHoursCompletedPill,
    TaskCompletedPill,
} from '@/components/RatingsBadges';
import TraineesDetailLayout from '@/layouts/trainees/TraineesDetailLayout';
import { getHoursProgress } from '@/lib/ratings';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';

export default function RatingsTab({ trainee }: { trainee: TraineeDetail }) {
    const ratedTasks = trainee.task_ratings.filter((r) => r.rating != null);
    const overall =
        ratedTasks.length > 0
            ? ratedTasks.reduce((sum, r) => sum + (r.rating ?? 0), 0) /
              ratedTasks.length
            : 0;
    const hours = getHoursProgress(
        trainee.completed_hours,
        trainee.required_hours,
    );

    return (
        <TraineesDetailLayout trainee={trainee}>
            <div className="flex flex-col gap-4" data-cy="ratings-tab-div-1">
                {hours.hoursComplete && (
                    <div data-cy="ratings-tab-div-hours-badge">
                        <RequiredHoursCompletedPill />
                    </div>
                )}

                <div
                    className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-card"
                    data-cy="ratings-tab-div-2"
                >
                    <div
                        className="mb-5 flex flex-wrap items-center justify-between gap-3"
                        data-cy="ratings-tab-div-3"
                    >
                        <h3
                            className="text-base font-bold text-ink"
                            data-cy="ratings-tab-h3-task-ratings"
                        >
                            Task ratings
                        </h3>
                        {ratedTasks.length > 0 && (
                            <div
                                className="flex items-center gap-3 rounded-2xl bg-brand-50 py-2 pr-5 pl-2"
                                data-cy="ratings-tab-stat-card-overall-task-performance"
                            >
                                <RatingRing value={overall} size="md" />
                                <div>
                                    <div className="text-xs font-semibold text-neutral-500">
                                        Overall task performance
                                    </div>
                                    <div className="text-base font-extrabold text-ink">
                                        {overall.toFixed(1)} / 100
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {trainee.task_ratings.length === 0 && (
                        <div
                            className="rounded-2xl border border-dashed border-neutral-200 p-8 text-center text-sm text-neutral-500"
                            data-cy="ratings-tab-div-no-task-ratings-recorded-yet"
                        >
                            No task ratings recorded yet.
                        </div>
                    )}

                    <div
                        className="flex flex-col gap-3"
                        data-cy="ratings-tab-div-7"
                    >
                        {trainee.task_ratings.map((r) => (
                            <div
                                key={r.id}
                                className="rounded-2xl border border-neutral-200 p-4"
                                data-cy="ratings-tab-div-8"
                            >
                                <div
                                    className="mb-1.5 flex flex-wrap items-center justify-between gap-2"
                                    data-cy="ratings-tab-div-9"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="text-[15px] font-bold text-ink"
                                            data-cy="ratings-tab-span-10"
                                        >
                                            {r.task_name ?? 'Untitled task'}
                                        </span>
                                        {r.rating != null && (
                                            <TaskCompletedPill />
                                        )}
                                    </div>
                                    <RatingRing value={r.rating} size="sm" />
                                </div>
                                {r.comments && (
                                    <p
                                        className="text-sm leading-relaxed text-neutral-500"
                                        data-cy="ratings-tab-p-12"
                                    >
                                        {r.comments}
                                    </p>
                                )}
                                <div
                                    className="mt-2 text-xs text-neutral-500"
                                    data-cy="ratings-tab-div-evaluated-by"
                                >
                                    {r.evaluator
                                        ? `Evaluated by ${r.evaluator.first_name} ${r.evaluator.last_name}`
                                        : 'Evaluator not recorded'}
                                    {r.rated_at
                                        ? ` on ${r.rated_at.slice(0, 10)}`
                                        : ''}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-card"
                    data-cy="ratings-tab-div-behavioral"
                >
                    <div
                        className="mb-5 flex flex-wrap items-center justify-between gap-3"
                        data-cy="ratings-tab-div-behavioral-header"
                    >
                        <h3
                            className="text-base font-bold text-ink"
                            data-cy="ratings-tab-h3-behavioral-ratings"
                        >
                            Behavioral ratings
                        </h3>
                        {trainee.behavioral_evaluations.length > 0 && (
                            <div
                                className="flex items-center gap-3 rounded-2xl bg-brand-50 px-5 py-3"
                                data-cy="ratings-tab-stat-card-overall-behavioral-score"
                            >
                                <div>
                                    <div className="text-xs font-semibold text-neutral-500">
                                        Overall behavioral score
                                    </div>
                                    <div className="mt-1 flex items-center gap-2">
                                        <RatingStars
                                            value={
                                                trainee
                                                    .behavioral_evaluations[0]
                                                    .total_score ?? 0
                                            }
                                            size={18}
                                            showValue={false}
                                        />
                                        <span className="text-base font-extrabold text-ink">
                                            {(
                                                trainee
                                                    .behavioral_evaluations[0]
                                                    .total_score ?? 0
                                            ).toFixed(1)}{' '}
                                            / 5
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {trainee.behavioral_evaluations.length === 0 && (
                        <div
                            className="rounded-2xl border border-dashed border-neutral-200 p-8 text-center text-sm text-neutral-500"
                            data-cy="ratings-tab-div-no-behavioral-ratings-recorded-yet"
                        >
                            No behavioral evaluation recorded yet.
                        </div>
                    )}

                    {trainee.behavioral_evaluations.map((evaluation) => (
                        <div
                            key={evaluation.id}
                            className="flex flex-col gap-3"
                            data-cy="ratings-tab-div-behavioral-evaluation"
                        >
                            {evaluation.answers.map((answer) => (
                                <div
                                    key={answer.id}
                                    className="rounded-2xl border border-neutral-200 p-4"
                                    data-cy="ratings-tab-div-behavioral-answer"
                                >
                                    <div
                                        className="mb-1.5 flex flex-wrap items-center justify-between gap-2"
                                        data-cy="ratings-tab-div-behavioral-answer-header"
                                    >
                                        <span
                                            className="text-[15px] font-bold text-ink"
                                            data-cy="ratings-tab-span-behavioral-question"
                                        >
                                            {answer.question?.question ??
                                                'Untitled question'}
                                        </span>
                                        {answer.question?.type === 'rating' && (
                                            <span className="flex items-center gap-2">
                                                <RatingStars
                                                    value={answer.score ?? 0}
                                                    size={18}
                                                    showValue={false}
                                                />
                                                <span className="text-sm font-bold text-ink">
                                                    {answer.score ?? 0} / 5
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                    {answer.text_answer && (
                                        <p
                                            className="text-sm leading-relaxed text-neutral-500"
                                            data-cy="ratings-tab-p-behavioral-text-answer"
                                        >
                                            {answer.text_answer}
                                        </p>
                                    )}
                                </div>
                            ))}
                            {evaluation.remarks && (
                                <div
                                    className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-500"
                                    data-cy="ratings-tab-div-behavioral-remarks"
                                >
                                    <span className="font-bold text-ink">
                                        Remarks:{' '}
                                    </span>
                                    {evaluation.remarks}
                                </div>
                            )}
                            <div
                                className="text-xs text-neutral-500"
                                data-cy="ratings-tab-div-behavioral-evaluated-by"
                            >
                                {evaluation.evaluator
                                    ? `Evaluated by ${evaluation.evaluator.first_name} ${evaluation.evaluator.last_name}`
                                    : 'Evaluator not recorded'}
                                {evaluation.updated_at
                                    ? ` on ${evaluation.updated_at.slice(0, 10)}`
                                    : ''}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </TraineesDetailLayout>
    );
}
