import { Avatar } from '@/components/Avatar';
import { useGlobalModal } from '@/components/global-modal';
import {
    AddRecordButton,
    SettingsListHeader,
    SettingsRow,
    TextCell,
    buildRecordMenu,
} from '@/components/settings';
import { StatusBadge } from '@/components/StatusBadge';
import type { CardActions } from '@/components/table';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { Thumbnail } from '@/components/Thumbnail';
import SettingsPrimaryLayout from '@/layouts/settings/SettingsPrimaryLayout';
import type { StatusKind } from '@/types/reusable/status-kind';
import type { PartnerSchools } from '@/types/modules/settings/partner-schools';
import { columns } from '@/types/modules/settings/partner-schools';
import PartnerSchoolModal from './PartnerSchoolModal';

const PERMISSION = 'manage settings partner schools';
const customGRID = 'sm:grid-cols-[2.6fr_1fr_1.2fr_1.6fr_0.7fr_2.5rem]';
const listHeader = (
    <SettingsListHeader
        grid={customGRID}
        labels={[
            'School Name',
            'Abbreviation',
            'Contact Name',
            'Email',
            'Status',
        ]}
        data-cy="index-settings-list-header-1"
    />
);

const renderRow = (row: PartnerSchools, actions: CardActions) => {
    const isArchived = row.status !== 'active';
    const badge: StatusKind = isArchived ? 'archived' : 'active';

    return (
        <SettingsRow
            grid={customGRID}
            isArchived={isArchived}
            badge={
                <StatusBadge status={badge} data-cy="index-status-badge-3" />
            }
            menu={buildRecordMenu(actions, isArchived)}
            data-cy="index-settings-row-2"
        >
            <TextCell data-cy="index-text-cell-5">
                <span className="flex min-w-0 items-center gap-2.5">
                    <Thumbnail
                        src={row.image}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-full border border-neutral-200 object-cover"
                        fallback={<Avatar name={row.school_name} size="sm" />}
                        data-cy="index-thumbnail-4"
                    />
                    <span className="truncate" title={row.school_name}>
                        {row.school_name}
                    </span>
                </span>
            </TextCell>
            <TextCell data-cy="index-text-cell-6">{row.abbreviation}</TextCell>
            <TextCell muted data-cy="index-text-cell-7">
                {[row.contact_first_name, row.contact_last_name]
                    .filter(Boolean)
                    .join(' ') || '—'}
            </TextCell>
            <TextCell muted data-cy="index-text-cell-8">
                {row.contact_email}
            </TextCell>
        </SettingsRow>
    );
};

export default function index() {
    const modal = useGlobalModal<PartnerSchools | null>('partnerSchool', null);

    return (
        <>
            <SettingsPrimaryLayout
                data-cy="index-settings-primary-layout-9"
                actionNode={
                    <AddRecordButton
                        label="Add Partner School"
                        permission={PERMISSION}
                        onClick={() => {
                            modal.setData(null);
                            modal.setOpen(true);
                        }}
                    />
                }
            >
                <DataTableCardField<PartnerSchools>
                    apiUrl="/settings/partner-schools"
                    apiQueryKey="settings-partner-schools"
                    columns={columns}
                    defaultSortBy="school_name"
                    editPermission={PERMISSION}
                    archivePermission={PERMISSION}
                    deletePermission={PERMISSION}
                    listHeader={listHeader}
                    renderCard={renderRow} // comment this to see the per card view or you may render your own card
                    // viewType="card"
                    onEditRow={(row) => {
                        modal.setData(row);
                        modal.setOpen(true);
                    }}
                    data-cy="index-data-table-field-10"
                />
                <PartnerSchoolModal
                    open={modal.open}
                    onClose={() => modal.setOpen(false)}
                    row={modal.data}
                />
            </SettingsPrimaryLayout>
        </>
    );
}
