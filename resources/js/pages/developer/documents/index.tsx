import { useQuery } from '@tanstack/react-query';
import { Download, Eye, FileText, Upload } from 'lucide-react';
import { useState } from 'react';
import { documentsService } from '@/api-service-layer/developer/documents';
import {
    AttachmentViewerModal
    
} from '@/components/modal/AttachmentViewerModal';
import type {ViewableAttachment} from '@/components/modal/AttachmentViewerModal';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { TooltipIconButton } from '@/components/TooltipIconButton';
import { cn } from '@/lib/utils';
import { PILL_PRIMARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import {
    columns,
    formatUploadedAt,
    humanFileSize
    
} from '@/types/modules/developer/documents';
import type {DocumentRow} from '@/types/modules/developer/documents';
import { DocumentsChecklist } from './DocumentsChecklist';
import { DocumentsSummary } from './DocumentsSummary';
import { TypeBadge } from './typeStyle';
import { UploadDocumentModal } from './UploadDocumentModal';

const TABS = [
    { id: 'all', label: 'All documents' },
    { id: 'checklist', label: 'Checklist' },
] as const;

const GRID = 'sm:grid sm:grid-cols-[1.6fr_1.4fr_1.2fr_1fr_2.5rem_2.5rem] sm:items-center sm:gap-3';

const listHeader = (
    <div
        className={cn(
            'hidden bg-neutral-50 px-4 py-2.5 text-left text-xs font-medium text-neutral-500',
            GRID,
        )}
        data-cy="documents-index-list-header"
    >
        <span>Trainee</span>
        <span>Document type</span>
        <span>Uploaded</span>
        <span>File</span>
        <span className="text-right">View</span>
        <span className="text-right">Download</span>
    </div>
);

/** Admin/developer master list of every trainee document across every trainee. Read-only. */
export default function DocumentsIndex() {
    const [previewing, setPreviewing] = useState<ViewableAttachment | null>(
        null,
    );
    const [tab, setTab] = useState<'all' | 'checklist'>('all');
    const [uploading, setUploading] = useState(false);
    const { data: overview } = useQuery({ queryKey: ['documents-overview'], queryFn: documentsService.overview });

    function renderRow(row: DocumentRow) {
        const canPreview = !row.file_missing && !!(row.view_url || row.download_url);

        return (
            <div
                className={cn('px-4 py-3 text-sm', GRID)}
                data-cy="documents-index-row"
            >
                <div className="min-w-0" data-cy="documents-index-div-trainee">
                    <div className="truncate font-medium text-ink">
                        {row.trainee_name || '—'}
                    </div>
                    <div className="truncate text-xs text-neutral-500">
                        {row.batch_code ?? '—'}
                    </div>
                </div>
                <span><TypeBadge type={row.document_type} /></span>
                <span className="font-mono text-xs text-neutral-600">
                    {formatUploadedAt(row.created_at)}
                </span>
                <div className="min-w-0 truncate text-xs text-neutral-500">
                    {row.file_missing
                        ? 'File unavailable'
                        : (row.original_name ?? row.file_name ?? (row.url_link ? 'Link' : '—'))}
                    {!row.file_missing && row.file_size ? (
                        <span className="ml-1 text-neutral-400">
                            ({humanFileSize(row.file_size)})
                        </span>
                    ) : null}
                </div>
                <div className="flex justify-end">
                    <TooltipIconButton
                        icon={Eye}
                        label="Preview document"
                        disabled={!canPreview}
                        onClick={() =>
                            setPreviewing({
                                id: row.id,
                                original_name:
                                    row.original_name ?? row.file_name ?? 'Document',
                                mime_type: row.mime_type ?? 'application/octet-stream',
                                file_size: row.file_size ?? 0,
                                view_url: row.view_url ?? '',
                                download_url: row.download_url ?? '',
                            })
                        }
                    />
                </div>
                <div className="flex justify-end">
                    <TooltipIconButton
                        icon={Download}
                        label="Download document"
                        disabled={!canPreview}
                        onClick={() =>
                            row.download_url &&
                            window.open(row.download_url, '_blank', 'noopener')
                        }
                    />
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><FileText size={24} /></span>
                    <div>
                        <h1 className="text-[26px] font-extrabold tracking-tight text-ink">Documents</h1>
                        <p className="text-sm text-neutral-500">Every trainee document, across every trainee, in one place.</p>
                    </div>
                </div>
                <button type="button" className={`${PILL_PRIMARY} shadow-popover`} onClick={() => setUploading(true)} data-cy="documents-index-button-upload">
                    <Upload size={16} /> Upload document
                </button>
            </div>
            <div role="tablist" aria-label="Documents sections" className="mb-4 flex gap-1.5 border-b border-neutral-200">
                {TABS.map(({ id, label }) => (
                    <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('-mb-px flex h-11 items-center gap-2 border-b-[3px] px-4 text-sm font-bold transition-colors', tab === id ? 'border-brand-500 text-brand-700' : 'border-transparent text-neutral-500 hover:text-ink')}>
                        {label}
                        <span className={cn('inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-pill px-1.5 text-xs font-extrabold', id === 'checklist' ? 'bg-danger-50 text-danger-800' : 'bg-brand-50 text-brand-700')}>
                            {id === 'all' ? (overview?.documents ?? 0) : (overview ? overview.trainees - overview.complete : 0)}
                        </span>
                    </button>
                ))}
            </div>
            <DocumentsSummary />
            {tab === 'checklist' ? <DocumentsChecklist /> : (
                <DataTableCardField<DocumentRow>
                    apiUrl="/documents"
                    apiQueryKey="documents"
                    columns={columns}
                    enableCreate={false}
                    enableEdit={false}
                    defaultSortBy="created_at"
                    defaultSortDir="desc"
                    listHeader={listHeader}
                    renderCard={renderRow}
                    data-cy="documents-index-data-table-field"
                />
            )}
            <AttachmentViewerModal attachment={previewing} onClose={() => setPreviewing(null)} />
            <UploadDocumentModal open={uploading} onClose={() => setUploading(false)} />
        </>
    );
}
