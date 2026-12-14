import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { apiFetchJson } from '@/lib/apiFetch';
import type { TraineeRow } from '@/types/modules/batches/trainees';

interface Props {
    open: boolean;
    onClose: () => void;
    trainee: TraineeRow | null;
    onDeclined: () => void;
}

/** Declines a pending trainee application (POST /trainees/{id}/decline), with optional remarks. */
export function DeclineTraineeModal({
    open,
    onClose,
    trainee,
    onDeclined,
}: Props) {
    const { showToast } = useToast();
    const [remarks, setRemarks] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!open || !trainee) {
        return null;
    }

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            await apiFetchJson(`/trainees/${trainee.id}/decline`, {
                method: 'POST',
                body: JSON.stringify({ remarks: remarks || null }),
            });
            showToast('Application declined', 'success');
            setRemarks('');
            onDeclined();
            onClose();
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Failed to decline application.';
            setError(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            variant="soft"
            open={open}
            onClose={onClose}
            title="Decline application"
            description={`Decline the application of ${trainee.first_name} ${trainee.last_name}? They will be archived and cannot log in.`}
            data-cy="decline-trainee-modal"
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
                data-cy="decline-trainee-modal-form"
            >
                <div>
                    <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                        Remarks (optional)
                    </label>
                    <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={3}
                        placeholder="Reason for declining..."
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
                    />
                </div>

                {error && <p className="text-xs text-danger-600">{error}</p>}

                <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="inline-flex h-11 items-center rounded-pill border border-neutral-200 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-11 items-center gap-2 rounded-pill bg-danger-600 px-5 text-sm font-bold text-white transition-colors hover:bg-danger-600/90 disabled:opacity-60"
                    >
                        {submitting && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        Decline
                    </button>
                </div>
            </form>
        </Modal>
    );
}
