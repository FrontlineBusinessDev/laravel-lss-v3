import type { PageProps } from '@inertiajs/core';
import { router, usePage } from '@inertiajs/react';
import { Archive, ArchiveRestore, Trash2 } from 'lucide-react';
import { Avatar } from '@/components/Avatar';
import type { RowMenuAction } from '@/components/RowMenu';
import {
    SettingsListHeader,
    SettingsRow,
    TextCell,
} from '@/components/settings';
import type { CardActions } from '@/components/table';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { StatChips } from '@/components/StatChips';
import type { StatusKind } from '@/types/reusable/status-kind';
import type { AppTrainees } from '@/types/modules/trainees/trainees';
import { columns } from '@/types/modules/trainees/trainees';
import { BatchStatusPill } from '../batches/ui/BatchParts';

const PERMISSION = 'manage trainees';

const TRAINEE_GRID =
    'sm:grid-cols-[1.6fr_1fr_1.2fr_1.2fr_1.8fr_0.9fr_1fr_2.5rem]!';

const listHeader = (
    <SettingsListHeader
        grid={TRAINEE_GRID}
        labels={[
            'Full name',
            'Batch',
            'School',
            'Academic program',
            'Email',
            'Required hrs',
            'Status',
        ]}
        soft
        data-cy="index-settings-list-header-1"
    />
);

const STATUS_BADGE: Record<string, StatusKind> = {
    pending: 'pending',
    active: 'active',
    inactive: 'archived',
    completed: 'completed',
    terminated: 'terminated',
};

export default function TraineesListPage() {
    const { counts } = usePage<PageProps & {
        counts: { total: number; active: number; archived: number };
    }>().props;
    const renderRow = (row: AppTrainees, actions: CardActions) => {
        const name = `${row.first_name} ${row.last_name}`.trim();
        const completed = Boolean(row.date_completed);
        const nonActive = row.status !== 'active';
        const badge = STATUS_BADGE[row.status] ?? 'active';

        const menu: RowMenuAction[] = [
            nonActive
                ? {
                      label: 'Restore',
                      icon: ArchiveRestore,
                      onClick: actions.onRestore,
                  }
                : {
                      label: 'Archive',
                      icon: Archive,
                      onClick: actions.onArchive,
                      disabled: !actions.canArchive,
                  },
            {
                label: 'Delete',
                icon: Trash2,
                danger: true,
                onClick: () => void actions.onDelete(),
                disabled: !actions.canDelete || !nonActive,
            },
        ];

        return (
            <div
                role="link"
                tabIndex={0}
                onClick={() => router.visit(`/trainees/${row.id}`)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        router.visit(`/trainees/${row.id}`);
                    }
                }}
                className="cursor-pointer transition-colors hover:bg-brand-50"
                data-cy="index-div-row"
            >
                <SettingsRow
                    grid={TRAINEE_GRID}
                    soft
                    isArchived={nonActive}
                    badge={
                        <BatchStatusPill
                            status={completed ? 'completed' : badge}
                        />
                    }
                    menu={menu}
                    data-cy="index-settings-row-1"
                >
                    <div
                        className="flex items-center gap-3 text-[15px] font-bold text-ink"
                        data-cy="index-div-name"
                    >
                        <Avatar
                            src={row.avatar_url}
                            name={name}
                            initials={row.initials}
                            size="sm"
                            data-cy="index-avatar"
                        />
                        <span className="truncate" data-cy="index-span-name">
                            {name}
                        </span>
                    </div>
                    <TextCell muted data-cy="index-text-cell-batch">
                        {row.batch?.batch_code ?? '—'}
                    </TextCell>
                    <TextCell muted data-cy="index-text-cell-school">
                        {row.school?.school_name ?? '—'}
                    </TextCell>
                    <TextCell muted data-cy="index-text-cell-program">
                        {row.academic_program?.name ?? '—'}
                    </TextCell>
                    <TextCell muted data-cy="index-text-cell-email">
                        {row.email}
                    </TextCell>
                    <TextCell muted data-cy="index-text-cell-hrs">
                        {row.required_hours ?? '—'} hrs
                    </TextCell>
                </SettingsRow>
            </div>
        );
    };

    return (
        <>
            <div className="mb-5">
                <h1
                    className="text-3xl font-extrabold tracking-tight text-ink"
                    data-cy="index-h1-trainees"
                >
                    Trainees
                </h1>
                <p
                    className="mt-1 text-sm text-neutral-500"
                    data-cy="index-p-manage-trainees"
                >
                    Manage Trainees data.
                </p>
            </div>
            <StatChips
                items={[
                    { label: 'total trainees', value: counts.total },
                    { label: 'active', value: counts.active },
                    { label: 'archived', value: counts.archived },
                ]}
            />
            <DataTableCardField<AppTrainees>
                variant="soft"
                apiUrl="/trainees"
                apiQueryKey="trainees"
                columns={columns}
                defaultSortBy="last_name"
                archivePermission={PERMISSION}
                deletePermission={PERMISSION}
                deleteConfirmText={(row) =>
                    `${row.first_name} ${row.last_name}`.trim()
                }
                listHeader={listHeader}
                renderCard={renderRow}
                data-cy="index-data-table-field-1"
            />
        </>
    );
}
