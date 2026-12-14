import { router, usePage } from '@inertiajs/react';
import { useQueryClient } from '@tanstack/react-query';
import { Archive, ArchiveRestore, Ban, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dropdown } from '@/components/Dropdown';
import { Modal } from '@/components/Modal';
import { ConfirmDeleteModal } from '@/components/modal/ConfirmDeleteModal';
import { tableListInvalidateKeys } from '@/components/table/utils';
import { useToast } from '@/components/Toast';
import { apiFetchJson } from '@/lib/apiFetch';
import { copyText } from '@/lib/clipboard';
import { CreateBatchModal } from '@/pages/developer/batches/CreateBatchModal';
import {
    BackToBatches,
    BatchHeaderCard,
    BatchInfoCards,
    BatchTabBar,
    PILL_DANGER,
    PILL_SECONDARY,
    RegistrationLinkCard,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import type { AppBatches } from '@/types/modules/batches/batches';
import type { StatusKind } from '@/types/reusable/status-kind';

// Batch statuses onto the shared StatusKind palette (inactive → archived).
const STATUS_BADGE: Record<string, StatusKind> = {
    active: 'active',
    inactive: 'archived',
    completed: 'completed',
    terminated: 'terminated',
};
type Confirm = {
    title: string;
    description: string;
    run: () => Promise<void>;
};

/**
 * Shared shell for the batch detail sub-routes (Trainees / Trainers): header +
 * summary cards + registration link + Link-based tab bar, with only the tab
 * body (`children`) changing per route. Header actions map to the real batch
 * endpoints — the same transitions the /batches list exposes.
 */
export default function BatchDetailLayout({
    batch,
    registrationUrl,
    children,
}: {
    batch: AppBatches;
    registrationUrl: string;
    children: ReactNode;
}) {
    const { showToast } = useToast();
    const { url } = usePage();
    const queryClient = useQueryClient();
    const path = url.split('?')[0];
    const [editOpen, setEditOpen] = useState(false);
    const [linkCopied, setLinkCopied] = useState(false);
    const [confirm, setConfirm] = useState<Confirm | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const isActive = batch.status === 'active';
    const created = batch.created_at
        ? new Date(batch.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : '—';
    const setupLabel = batch.setup === 'f2f' ? 'Face-to-face' : 'Online';
    const programName = batch.academic_program_type?.name ?? '—';
    const industryName = batch.academic_industry?.name ?? '—';
    const tabs = [
        { label: 'Trainees', href: `/batches/${batch.id}` },
        { label: 'Trainers', href: `/batches/${batch.id}/trainers` },
    ];
    const mutate = async (
        method: 'PATCH' | 'DELETE',
        endpoint: string,
        okMsg: string,
        onDone: () => void,
    ) => {
        setBusy(true);

        try {
            await apiFetchJson(endpoint, { method });
            tableListInvalidateKeys('batches').forEach((queryKey) =>
                queryClient.invalidateQueries({ queryKey }),
            );
            showToast(okMsg, 'info');
            onDone();
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : 'Action failed',
                'error',
            );
        } finally {
            setBusy(false);
            setConfirm(null);
        }
    };
    const transition = (action: string, okMsg: string) => () =>
        void mutate('PATCH', `/batches/${batch.id}/${action}`, okMsg, () =>
            router.reload(),
        );
    const handleCopy = async () => {
        const ok = await copyText(registrationUrl);

        if (!ok) {
            showToast('Please copy the link manually.', 'error');

            return;
        }

        setLinkCopied(true);
        showToast('Registration link copied', 'success');
        setTimeout(() => setLinkCopied(false), 1800);
    };
    const askTerminate = () =>
        setConfirm({
            title: 'Terminate batch',
            description: `Set ${batch.batch_code} to terminated? You can restore it later.`,
            run: () =>
                mutate(
                    'PATCH',
                    `/batches/${batch.id}/terminate`,
                    'Batch terminated',
                    () => router.reload(),
                ),
        });
    const actions = (
        <>
            <button
                type="button"
                className={PILL_SECONDARY}
                onClick={() => setEditOpen(true)}
                data-cy="batch-detail-layout-button-set-edit-open"
            >
                <Pencil size={16} />
                Edit
            </button>
            {isActive ? (
                <>
                    <button
                        type="button"
                        className={PILL_SECONDARY}
                        disabled={busy}
                        onClick={transition('archive', 'Batch archived')}
                        data-cy="batch-detail-layout-button-12"
                    >
                        <Archive size={16} />
                        Archive
                    </button>
                    <button
                        type="button"
                        className={PILL_DANGER}
                        disabled={busy}
                        onClick={askTerminate}
                        data-cy="batch-detail-layout-button-set-confirm"
                    >
                        <Ban size={16} />
                        Terminate
                    </button>
                </>
            ) : (
                <>
                    <button
                        type="button"
                        className={PILL_SECONDARY}
                        disabled={busy}
                        onClick={transition('restore', 'Batch restored')}
                        data-cy="batch-detail-layout-button-14"
                    >
                        <ArchiveRestore size={16} />
                        Restore
                    </button>
                    <button
                        type="button"
                        className={PILL_DANGER}
                        disabled={busy}
                        onClick={() => setDeleteOpen(true)}
                        data-cy="batch-detail-layout-button-set-confirm-2"
                    >
                        <Trash2 size={16} />
                        Delete
                    </button>
                </>
            )}
        </>
    );

    return (
        <div data-cy="batch-detail-layout-div-1">
            <BackToBatches />
            <BatchHeaderCard
                code={batch.batch_code}
                status={STATUS_BADGE[batch.status] ?? 'active'}
                meta={`${programName} · ${industryName} · ${setupLabel} · Created ${created}`}
                actions={actions}
            />
            <BatchInfoCards
                code={batch.batch_code}
                trainees={batch.trainees_count ?? 0}
                industry={industryName}
                program={programName}
            />
            <RegistrationLinkCard
                url={registrationUrl}
                copied={linkCopied}
                onCopy={handleCopy}
            />

            <BatchTabBar tabs={tabs} path={path} />
            <div className="mb-3 sm:hidden">
                <Dropdown
                    options={tabs.map((t) => ({
                        label: t.label,
                        value: t.href,
                    }))}
                    value={
                        tabs.find((t) => path === t.href)?.href ?? tabs[0].href
                    }
                    onChange={(href) => router.visit(href)}
                    data-cy="batch-detail-layout-dropdown-mobile"
                />
            </div>

            {children}

            <CreateBatchModal
                open={editOpen}
                onClose={() => setEditOpen(false)}
                batch={batch}
                onSaved={() => {
                    setEditOpen(false);
                    router.reload();
                }}
                data-cy="batch-detail-layout-create-batch-modal-set-edit-open"
            />

            <Modal
                open={confirm !== null}
                onClose={() => !busy && setConfirm(null)}
                title={confirm?.title ?? ''}
                description={confirm?.description}
                data-cy="batch-detail-layout-modal-35"
            >
                <div className="mt-2 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setConfirm(null)}
                        disabled={busy}
                        className={PILL_SECONDARY}
                        data-cy="batch-detail-layout-button-button"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => void confirm?.run()}
                        disabled={busy}
                        className="inline-flex h-11 items-center rounded-pill bg-danger-600 px-5 text-sm font-bold text-white transition-colors hover:bg-danger-600/90 disabled:opacity-60"
                        data-cy="batch-detail-layout-button-button-2"
                    >
                        {busy ? 'Working…' : 'Confirm'}
                    </button>
                </div>
            </Modal>

            <ConfirmDeleteModal
                open={deleteOpen}
                busy={busy}
                label={batch.batch_code}
                confirmText={batch.batch_code}
                onCancel={() => setDeleteOpen(false)}
                onConfirm={() =>
                    void mutate(
                        'DELETE',
                        `/batches/${batch.id}`,
                        'Batch deleted',
                        () => router.visit('/batches'),
                    )
                }
                data-cy="batch-detail-layout-confirm-delete-modal"
            />
        </div>
    );
}
