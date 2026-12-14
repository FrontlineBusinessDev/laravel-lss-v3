import { router } from '@inertiajs/react';
import { KeyRound, Unlink } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '@/api-service-layer/client';
import { useToast } from '@/components/Toast';
import { apiFetchJson } from '@/lib/apiFetch';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';
import { PILL_DANGER, PILL_PRIMARY } from '../../batches/ui/BatchDetailParts';

export function AccountLinkSection({ trainee }: { trainee: TraineeDetail }) {
    const { showToast } = useToast();
    const [busy, setBusy] = useState(false);
    const isLinked = trainee.user !== null;
    const canLogin = trainee.user?.status === 'active';

    const toggle = async () => {
        setBusy(true);

        try {
            await apiFetchJson(
                `/trainees/${trainee.id}/${canLogin ? 'unlink-account' : 'link-account'}`,
                { method: 'PATCH' },
            );
            showToast(
                canLogin
                    ? 'This trainee can no longer log in.'
                    : isLinked
                      ? 'This trainee can log in again.'
                      : 'An invite email was sent to set up their password.',
                'success',
            );
            router.reload({ only: ['trainee'] });
        } catch (error) {
            showToast(
                error instanceof ApiError ? error.message : 'Action failed',
                'error',
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <section
            aria-label="Account access"
            className="mt-4 flex flex-col gap-3.5 rounded-[20px] border border-neutral-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between"
            data-cy="personal-info-tab-account-section"
        >
            <div
                className="flex items-center gap-3.5"
                data-cy="personal-info-tab-account-info"
            >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white">
                    <KeyRound size={20} />
                </span>
                <div>
                    <h2 className="text-[15px] font-bold text-ink">
                        Account access
                    </h2>
                    <div className="mt-0.5 text-sm text-neutral-500">
                        {isLinked ? (
                            <>
                                {trainee.user!.email} —{' '}
                                <span
                                    className={
                                        canLogin
                                            ? 'text-success-700'
                                            : 'text-neutral-500'
                                    }
                                >
                                    {canLogin ? 'Can log in' : 'Login disabled'}
                                </span>
                            </>
                        ) : (
                            'No account linked yet.'
                        )}
                    </div>
                </div>
            </div>
            <button
                type="button"
                disabled={busy}
                onClick={() => void toggle()}
                className={canLogin ? PILL_DANGER : PILL_PRIMARY}
                data-cy="personal-info-tab-button-toggle-account"
            >
                {canLogin ? <Unlink size={16} /> : <KeyRound size={16} />}
                {canLogin
                    ? 'Unlink account'
                    : isLinked
                      ? 'Link account'
                      : 'Create & link account'}
            </button>
        </section>
    );
}
