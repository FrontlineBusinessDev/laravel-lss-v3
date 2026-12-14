import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import { evaluationOverviewService } from '@/api-service-layer/admin/evaluation';
import { useToast } from '@/components/Toast';
import { useAuth } from '@/hooks/use-auth';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';

/**
 * Manual, repeatable "trainee hasn't submitted their Trainer Evaluation yet"
 * nudge tool — distinct from the automatic one-shot HourThresholdDispatcher
 * notice fired on task completion. Admins can re-send this at any time.
 */
export function EvaluationRemindersPanel() {
    const { showToast } = useToast();
    const { displayName } = useAuth();
    const queryClient = useQueryClient();
    const [email, setEmail] = useState(true);
    const [chat, setChat] = useState(true);
    const [sending, setSending] = useState(false);

    const { data: candidates = [], isLoading } = useQuery({
        queryKey: ['evaluation-reminder-candidates'],
        queryFn: evaluationOverviewService.reminders,
    });

    async function notifyAll() {
        setSending(true);

        try {
            const { notified } =
                await evaluationOverviewService.notifyReminders({
                    email,
                    chat,
                });
            showToast(`Reminder sent to ${notified} trainee(s).`, 'success');
            await queryClient.invalidateQueries({
                queryKey: ['evaluation-reminder-candidates'],
            });
        } catch (error) {
            showToast(
                error instanceof Error
                    ? error.message
                    : 'Failed to send reminders.',
                'error',
            );
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-card">
            <div className="flex items-start justify-between gap-3 p-5">
                <div className="flex items-start gap-2">
                    <Bell size={16} className="mt-1 shrink-0 text-brand-600" />
                    <div>
                        <h2 className="text-base font-extrabold text-ink">
                            Evaluation reminders
                        </h2>
                        <p className="text-[13px] text-neutral-500">
                            Auto-detected: trainees whose rendered hours have
                            met their required hours but haven't submitted their
                            trainer evaluation yet.
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-5 py-3">
                <div className="flex items-center gap-4 text-sm text-neutral-600">
                    <span className="text-xs font-extrabold tracking-wider text-neutral-500 uppercase">
                        Send via:
                    </span>
                    <label className="flex min-h-11 items-center gap-2 font-semibold">
                        <input
                            type="checkbox"
                            checked={email}
                            onChange={(e) => setEmail(e.target.checked)}
                            className="h-[18px] w-[18px] accent-brand-500"
                        />
                        Email
                    </label>
                    <label className="flex min-h-11 items-center gap-2 font-semibold">
                        <input
                            type="checkbox"
                            checked={chat}
                            onChange={(e) => setChat(e.target.checked)}
                            className="h-[18px] w-[18px] accent-brand-500"
                        />
                        Google Chat
                    </label>
                </div>
                <button
                    type="button"
                    className={PILL_PRIMARY}
                    disabled={
                        candidates.length === 0 || (!email && !chat) || sending
                    }
                    onClick={notifyAll}
                >
                    <Bell size={16} />
                    Notify all eligible ({candidates.length})
                </button>
            </div>

            <div className="divide-y divide-neutral-100 border-t border-neutral-200">
                {isLoading && (
                    <div className="px-4 py-8 text-center text-xs text-neutral-400">
                        Loading...
                    </div>
                )}
                {!isLoading &&
                    candidates.map((c) => (
                        <div
                            key={c.trainee_id}
                            className="flex items-center justify-between gap-3 px-5 py-3"
                        >
                            <span className="text-sm font-bold text-ink">
                                {c.name}
                            </span>
                            <span className="text-xs text-neutral-500">
                                {c.batch_code ?? 'Unassigned batch'}
                            </span>
                        </div>
                    ))}
                {!isLoading && candidates.length === 0 && (
                    <div className="px-4 py-8 text-center text-xs text-neutral-400">
                        No trainees currently need an evaluation reminder.
                    </div>
                )}
            </div>

            <div className="border-t border-neutral-100 p-3 text-xs text-neutral-400">
                Signed in as {displayName}. Reminders are logged to the trainee
                notification history.
            </div>
        </div>
    );
}
