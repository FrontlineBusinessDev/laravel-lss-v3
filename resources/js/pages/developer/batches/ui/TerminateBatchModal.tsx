import { useState } from 'react';
import { batchService } from '@/api-service-layer/admin/batch';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import type { AppBatches } from '@/types/modules/batches/batches';

interface Props {
    batch: AppBatches | null;
    onClose: () => void;
    onTerminated: () => void;
}

/** Confirmation dialog that sets a batch to terminated. */
export function TerminateBatchModal({ batch, onClose, onTerminated }: Props) {
    const { showToast } = useToast();
    const [terminating, setTerminating] = useState(false);

    const confirm = async () => {
        if (!batch) {
            return;
        }

        setTerminating(true);

        try {
            await batchService.terminate(batch.id);
            showToast('Batch terminated', 'info');
            onTerminated();
            onClose();
        } catch (err) {
            showToast(
                err instanceof Error
                    ? err.message
                    : 'Failed to terminate batch.',
                'error',
            );
        } finally {
            setTerminating(false);
        }
    };

    return (
        <Modal
            variant="soft"
            open={batch !== null}
            onClose={() => !terminating && onClose()}
            title="Terminate batch"
            description={
                batch
                    ? `Set ${batch.batch_code} to terminated? You can restore it later.`
                    : undefined
            }
            data-cy="index-modal-terminate-batch"
        >
            <div className="mt-2 flex justify-end gap-2" data-cy="index-div-19">
                <button
                    type="button"
                    onClick={onClose}
                    disabled={terminating}
                    className="inline-flex h-11 items-center rounded-pill border border-neutral-200 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-brand-50 disabled:opacity-60"
                    data-cy="index-button-button"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={confirm}
                    disabled={terminating}
                    className="inline-flex h-11 items-center rounded-pill bg-danger-600 px-5 text-sm font-bold text-white transition-colors hover:bg-danger-600/90 disabled:opacity-60"
                    data-cy="index-button-button-2"
                >
                    {terminating ? 'Terminating…' : 'Terminate'}
                </button>
            </div>
        </Modal>
    );
}
