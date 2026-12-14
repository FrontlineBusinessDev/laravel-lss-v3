import { Link } from '@inertiajs/react';
import {
    Archive,
    ArchiveRestore,
    ArrowLeft,
    Camera,
    Mail,
    Phone,
    Trash2,
} from 'lucide-react';
import type { ChangeEvent, RefObject } from 'react';
import { Avatar } from '@/components/Avatar';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';
import type { StatusKind } from '@/types/reusable/status-kind';
import { PILL_DANGER, PILL_SECONDARY } from '../../batches/ui/BatchDetailParts';
import { BatchStatusPill } from '../../batches/ui/BatchParts';

const STATUS_BADGE: Record<string, StatusKind> = {
    pending: 'pending',
    active: 'active',
    inactive: 'archived',
    completed: 'completed',
    terminated: 'terminated',
};

export function BackToTrainees() {
    return (
        <Link
            href="/trainees"
            className="mb-2 flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-neutral-500 transition-colors hover:text-ink"
            data-cy="batch-detail-layout-link-batches"
        >
            <ArrowLeft size={16} />
            Back to trainees
        </Link>
    );
}

interface AvatarControls {
    progress: number | null;
    deleting: boolean;
    inputRef: RefObject<HTMLInputElement | null>;
    onPick: (e: ChangeEvent<HTMLInputElement>) => void;
    onDelete: () => void;
}

function AvatarPicker({
    trainee,
    avatar,
}: {
    trainee: TraineeDetail;
    avatar: AvatarControls;
}) {
    return (
        <div
            className="relative h-14 w-14 shrink-0 rounded-full ring-4 ring-brand-50"
            data-cy="detail-div-6"
        >
            <Avatar
                src={trainee.avatar_url}
                name={trainee.name}
                initials={trainee.initials}
                size="lg"
                isLoading={avatar.progress !== null}
                data-cy="detail-avatar"
            />
            <button
                type="button"
                onClick={() => avatar.inputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/50 text-white opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"
                aria-label="Change profile picture"
                data-cy="detail-button-change-avatar"
            >
                <Camera size={16} />
            </button>
            {trainee.avatar_url && (
                <button
                    type="button"
                    onClick={avatar.onDelete}
                    disabled={avatar.deleting}
                    className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-danger-600 shadow ring-1 ring-neutral-200 transition-colors hover:bg-danger-50 disabled:opacity-50"
                    aria-label="Remove profile picture"
                    data-cy="detail-button-delete-avatar"
                >
                    <Trash2 size={12} />
                </button>
            )}
            <input
                ref={avatar.inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={avatar.onPick}
                data-cy="detail-input-avatar-file"
            />
        </div>
    );
}

/** Title card: avatar, name + status pill, contact line and archive/delete. */
export function TraineeHeaderCard({
    trainee,
    avatar,
    archiving,
    onToggleArchive,
    onDelete,
}: {
    trainee: TraineeDetail;
    avatar: AvatarControls;
    archiving: boolean;
    onToggleArchive: () => void;
    onDelete: () => void;
}) {
    const isActive = trainee.status === 'active';
    const ToggleIcon = isActive ? Archive : ArchiveRestore;

    return (
        <header className="relative mb-4 flex flex-wrap items-start justify-between gap-4 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-6 shadow-card">
            <span className="pointer-events-none absolute -top-20 -right-14 h-56 w-56 rounded-full border-2 border-brand-500/20" />
            <span className="pointer-events-none absolute -top-8 right-2 h-36 w-36 rounded-full border-2 border-brand-500/20" />
            <div className="relative flex min-w-0 items-center gap-4">
                <AvatarPicker trainee={trainee} avatar={avatar} />
                <div className="min-w-0" data-cy="detail-div-7">
                    <div className="flex flex-wrap items-center gap-3">
                        <h1
                            className="text-3xl font-extrabold tracking-tight text-ink"
                            data-cy="detail-span-9"
                        >
                            {trainee.name}
                        </h1>
                        <BatchStatusPill
                            status={STATUS_BADGE[trainee.status] ?? 'active'}
                        />
                    </div>
                    <p
                        className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500"
                        data-cy="detail-p-11"
                    >
                        <span className="flex items-center gap-1.5">
                            <Mail size={15} /> {trainee.email}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Phone size={15} /> {trainee.mobile_number}
                        </span>
                        <span>
                            {trainee.batch?.batch_code ?? '—'} ·{' '}
                            {trainee.school?.school_name ?? '—'}
                        </span>
                    </p>
                </div>
            </div>
            <div
                className="relative flex flex-wrap items-center gap-2"
                data-cy="detail-div-actions"
            >
                <button
                    type="button"
                    disabled={archiving}
                    onClick={onToggleArchive}
                    className={PILL_SECONDARY}
                    data-cy="detail-button-toggle-archive"
                >
                    <ToggleIcon size={16} />
                    {isActive ? 'Archive' : 'Restore'}
                </button>
                <button
                    type="button"
                    disabled={isActive}
                    onClick={onDelete}
                    className={PILL_DANGER}
                    data-cy="detail-button-set-delete-open"
                >
                    <Trash2 size={16} />
                    Delete
                </button>
            </div>
        </header>
    );
}
