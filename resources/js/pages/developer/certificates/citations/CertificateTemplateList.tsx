import { useEffect, useState } from 'react';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import type { ColumnDef } from '@/types/reusable/data-table';
import { apiFetchJson } from '@/lib/apiFetch';
import { useToast } from '@/components/Toast';
import type { CertificateTemplate, CertificateType } from '../types';
import { TemplateCard } from '../templates/TemplateCard';
import { CertificateTemplateBuilder } from './CertificateTemplateBuilder';
import { NewTemplateTypeModal } from './NewTemplateTypeModal';

const columns: ColumnDef<CertificateTemplate>[] = [
    { key: 'name', label: 'Name', searchable: true },
    {
        key: 'certificate_type',
        label: 'Type',
        filterable: true,
        type: 'select',
        exactFilters: true,
        typeData: [
            { value: '', label: 'All types' },
            { value: 'trainee', label: 'Trainee' },
            { value: 'seminar', label: 'Seminar' },
        ],
    },
    { key: 'orientation', label: 'Orientation', sortable: false },
    { key: 'status', label: 'Status', sortable: false },
];

interface CertificateTemplateListProps {
    /** Registers an imperative "open the New Template flow" trigger with the parent page, which renders the actual button in CertificatesPrimaryLayout's actionNode slot. */
    onRegisterOpenNew?: (fn: () => void) => void;
}

export function CertificateTemplateList({
    onRegisterOpenNew,
}: CertificateTemplateListProps) {
    const { showToast } = useToast();
    const [editing, setEditing] = useState<CertificateTemplate | null>(null);
    const [creatingType, setCreatingType] = useState<CertificateType | null>(
        null,
    );
    const [choosingType, setChoosingType] = useState(false);
    const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);
    const [refreshTable, setRefreshTable] = useState<() => void>(
        () => () => {},
    );

    useEffect(() => {
        onRegisterOpenNew?.(() => setChoosingType(true));
    }, [onRegisterOpenNew]);

    async function handleSetDefault(row: CertificateTemplate) {
        setSettingDefaultId(row.id);

        try {
            await apiFetchJson(`/certificates/templates/${row.id}/set-default`, { method: 'PATCH' });
            showToast(`"${row.name}" is now the default ${row.certificate_type} template.`, 'success');
            refreshTable();
        } catch {
            showToast('Failed to set default template.', 'error');
        } finally {
            setSettingDefaultId(null);
        }
    }

    function renderCard(
        row: CertificateTemplate,
        actions: { onArchive: () => void; onRestore: () => void },
    ) {
        return (
            <TemplateCard
                row={row}
                settingDefault={settingDefaultId === row.id}
                onEdit={() => setEditing(row)}
                onSetDefault={() => void handleSetDefault(row)}
                onArchive={actions.onArchive}
                onRestore={actions.onRestore}
            />
        );
    }

    return (
        <div data-cy="certificate-template-list-div">
            <p className="mb-4 max-w-3xl text-sm text-neutral-500">
                Trainee certificates are portrait and list each trainee&apos;s learning outcomes. Seminar certificates are landscape and list the key takeaways. One template per type is active at a time.
            </p>
            <DataTableCardField<CertificateTemplate>
                variant="soft"
                apiUrl="/certificates/templates"
                apiQueryKey="certificates-templates"
                columns={columns}
                defaultSortBy="name"
                archiveUrl={(row) =>
                    `/certificates/templates/${row.id}/archive`
                }
                restoreUrl={(row) =>
                    `/certificates/templates/${row.id}/restore`
                }
                viewType="card"
                cardsClassName="grid gap-[18px] [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]"
                renderCard={(row, actions) => renderCard(row, actions)}
                onRefreshRef={(fn) => setRefreshTable(() => fn)}
            />

            <NewTemplateTypeModal
                open={choosingType}
                onClose={() => setChoosingType(false)}
                onChoose={(type) => {
                    setChoosingType(false);
                    setCreatingType(type);
                }}
            />

            <CertificateTemplateBuilder
                open={!!editing || !!creatingType}
                certificateType={
                    editing?.certificate_type ?? creatingType ?? 'trainee'
                }
                initial={editing}
                onClose={() => {
                    setEditing(null);
                    setCreatingType(null);
                }}
                onSaved={() => refreshTable()}
            />
        </div>
    );
}
