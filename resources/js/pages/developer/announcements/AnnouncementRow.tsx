import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';
import type { RowMenuAction } from '@/components/RowMenu';
import {
    SettingsListHeader,
    SettingsRow,
    TextCell,
} from '@/components/settings';
import type { CardActions } from '@/components/table';
import { formatDateTime } from '@/lib/date';
import { BatchStatusPill } from '@/pages/developer/batches/ui/BatchParts';
import type { Announcements } from '@/types/modules/announcements/announcements';

const GRID = 'sm:grid-cols-[1.6fr_1fr_1.2fr_1.2fr_2.5rem]!';

export const announcementListHeader = (
    <SettingsListHeader
        grid={GRID}
        labels={['Subject', 'Audience Type', 'Scheduled at', 'Status']}
        soft
    />
);

/** One announcement line, shared by the admin and trainer lists. */
export const renderAnnouncementRow = (row: Announcements, actions: CardActions) => {
    const nonActive = row.status !== 'active';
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
        nonActive
            ? {
                  label: 'Delete',
                  icon: Trash2,
                  danger: true,
                  onClick: () => void actions.onDelete(),
                  disabled: !actions.canDelete || !nonActive,
              }
            : {
                  label: 'Edit',
                  icon: Pencil,
                  onClick: actions.onEdit,
                  disabled: !actions.canEdit,
              },
    ];

    return (
        <div key={row.id}>
            <SettingsRow
                grid={GRID}
                soft
                isArchived={nonActive}
                badge={
                    <BatchStatusPill
                        status={
                            row.status === 'active' ? 'active' : 'archived'
                        }
                    />
                }
                menu={menu}
                data-cy="index-settings-row-1"
            >
                <TextCell muted={false} className="min-w-0">
                    <span className="block truncate text-[15px] font-bold">
                        {row.subject}
                    </span>
                    {row.description && (
                        <span className="mt-0.5 block truncate text-[13px] font-normal text-neutral-500">
                            {row.description}
                        </span>
                    )}
                </TextCell>
                <TextCell muted={false}>
                    <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-brand-700 capitalize">
                        {row.audience_type}
                        {row.audience_type == 'role' &&
                            ` (${row.audience})`}
                    </span>
                </TextCell>
                <TextCell muted className="truncate">
                    {formatDateTime(row.scheduled_at)}
                </TextCell>
            </SettingsRow>
        </div>
    );
};
