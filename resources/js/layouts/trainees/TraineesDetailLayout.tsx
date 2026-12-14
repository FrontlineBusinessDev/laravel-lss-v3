import { ApiError } from '@/api-service-layer/client';
import { AvatarCropModal } from '@/components/AvatarCropModal';
import { Dropdown } from '@/components/Dropdown';
import { ConfirmDeleteModal } from '@/components/modal/ConfirmDeleteModal';
import { tableListInvalidateKeys } from '@/components/table/utils';
import { useToast } from '@/components/Toast';
import { apiFetchJson } from '@/lib/apiFetch';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';
import { router, usePage } from '@inertiajs/react';
import { useQueryClient } from '@tanstack/react-query';
import { BatchTabBar } from '@/pages/developer/batches/ui/BatchDetailParts';
import {
    BackToTrainees,
    TraineeHeaderCard,
} from '@/pages/developer/trainees/ui/TraineeDetailParts';
import { ReactNode, useRef, useState, type ChangeEvent } from 'react';

export default function TraineesDetailLayout({
    trainee,
    children,
}: {
    trainee: TraineeDetail;
    children: ReactNode;
}) {
    const { showToast } = useToast();
    const { url } = usePage();
    const queryClient = useQueryClient();
    const path = url.split('?')[0];

    const invalidateTraineesList = () =>
        tableListInvalidateKeys('trainees').forEach((queryKey) =>
            queryClient.invalidateQueries({ queryKey }),
        );

    const [avatarSrc, setAvatarSrc] = useState<string | null>(null);
    const [avatarProgress, setAvatarProgress] = useState<number | null>(null);
    const [deletingAvatar, setDeletingAvatar] = useState(false);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [archiving, setArchiving] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const isActive = trainee.status === 'active';

    const toggleArchive = async () => {
        setArchiving(true);
        try {
            await apiFetchJson(
                `/trainees/${trainee.id}/${isActive ? 'archive' : 'restore'}`,
                { method: 'PATCH' },
            );
            invalidateTraineesList();
            showToast(
                isActive ? 'Trainee archived' : 'Trainee restored',
                'info',
            );
            router.reload();
        } catch (error) {
            showToast(
                error instanceof ApiError ? error.message : 'Action failed',
                'error',
            );
        } finally {
            setArchiving(false);
        }
    };

    const confirmDeleteTrainee = async () => {
        setDeleting(true);
        try {
            await apiFetchJson(`/trainees/${trainee.id}`, {
                method: 'DELETE',
            });
            invalidateTraineesList();
            showToast('Trainee deleted', 'info');
            router.visit('/trainees');
        } catch (error) {
            showToast(
                error instanceof ApiError ? error.message : 'Delete failed',
                'error',
            );
        } finally {
            setDeleting(false);
            setDeleteOpen(false);
        }
    };

    const pickAvatar = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            showToast('Please choose an image under 5MB.', 'error');
            return;
        }
        setAvatarSrc(URL.createObjectURL(file));
    };

    const closeAvatarModal = () => {
        if (avatarSrc) URL.revokeObjectURL(avatarSrc);
        setAvatarSrc(null);
        setAvatarProgress(null);
    };

    const saveAvatar = async (blob: Blob) => {
        const form = new FormData();
        form.append('avatar_path', blob, 'avatar.jpg');
        setAvatarProgress(0);
        try {
            await apiFetchJson(`/trainees/${trainee.id}/avatar`, {
                method: 'POST',
                body: form,
                onUploadProgress: setAvatarProgress,
            });
            showToast('Profile picture updated', 'success');
            closeAvatarModal();
            router.reload({ only: ['trainee'] });
        } catch (error) {
            showToast(
                error instanceof ApiError
                    ? error.message
                    : 'Failed to upload profile picture',
                'error',
            );
            setAvatarProgress(null);
        }
    };

    const deleteAvatar = async () => {
        setDeletingAvatar(true);
        try {
            await apiFetchJson(`/trainees/${trainee.id}/avatar`, {
                method: 'DELETE',
            });
            showToast('Profile picture removed', 'success');
            router.reload({ only: ['trainee'] });
        } catch (error) {
            showToast(
                error instanceof ApiError
                    ? error.message
                    : 'Failed to remove profile picture',
                'error',
            );
        } finally {
            setDeletingAvatar(false);
        }
    };

    const TABS = [
        {
            label: 'Personal Information',
            href: `/trainees/${trainee.id}`,
        },
        {
            label: 'Academic Information',
            href: `/trainees/${trainee.id}/academic-information`,
        },
        {
            label: 'Documents',
            href: `/trainees/${trainee.id}/documents`,
        },
        {
            label: 'Learning Outcomes',
            href: `/trainees/${trainee.id}/learning-outcomes`,
        },
        {
            label: 'Payment Details',
            href: `/trainees/${trainee.id}/payment-details`,
        },
        {
            label: 'Ratings',
            href: `/trainees/${trainee.id}/ratings`,
        },
        {
            label: 'Certificate',
            href: `/trainees/${trainee.id}/certificate`,
        },
        {
            label: 'Biometrics',
            href: `/trainees/${trainee.id}/biometrics`,
        },
    ];

    return (
        <>
            <BackToTrainees />
            <TraineeHeaderCard
                trainee={trainee}
                avatar={{
                    progress: avatarProgress,
                    deleting: deletingAvatar,
                    inputRef: avatarInputRef,
                    onPick: pickAvatar,
                    onDelete: () => void deleteAvatar(),
                }}
                archiving={archiving}
                onToggleArchive={() => void toggleArchive()}
                onDelete={() => setDeleteOpen(true)}
            />
            <BatchTabBar tabs={TABS} path={path} />
            <div className="mb-4 sm:hidden">
                <Dropdown
                    options={TABS.map((t) => ({
                        label: t.label,
                        value: t.href,
                    }))}
                    value={
                        TABS.find((t) => path === t.href)?.href ?? TABS[0].href
                    }
                    onChange={(href) => router.visit(href)}
                    data-cy="trainees-detail-layout-dropdown-mobile"
                />
            </div>

            {children}

            <AvatarCropModal
                imageSrc={avatarSrc}
                uploadProgress={avatarProgress}
                onClose={closeAvatarModal}
                onSave={saveAvatar}
            />

            <ConfirmDeleteModal
                open={deleteOpen}
                busy={deleting}
                label={trainee.name}
                confirmText={trainee.name}
                onCancel={() => setDeleteOpen(false)}
                onConfirm={confirmDeleteTrainee}
                data-cy="detail-confirm-delete-modal"
            />
        </>
    );
}
