import { useState } from 'react';
import { Award } from 'lucide-react';
import { PILL_SECONDARY } from '@/pages/developer/batches/ui/BatchDetailParts';
import { TooltipIconButton } from '@/components/TooltipIconButton';
import { DataTableCardField } from '@/components/table/DataTableCardField';
import { loadLookupOptions } from '@/types/reusable/fields';
import type { ColumnDef } from '@/types/reusable/data-table';
import { cn } from '@/lib/utils';
import CertificatesPrimaryLayout from '@/layouts/certificates/CertificatesPrimaryLayout';
import type { CertificateDoc } from '../CertificatePrint';
import { CertificatePreviewModal } from '../CertificatePreviewModal';
import { renderCitation, tokensForSeminarParticipant } from '../certificateUtils';
import { BulkIssueButton } from '../BulkIssueCertificates';
import { IssueCertificateModal } from '../IssueCertificateModal';
import { seminarCertStatus, type SeminarCertificateRow } from '../types';

const GRID = 'sm:grid sm:grid-cols-[1.6fr_1.4fr_1fr_1fr_1fr_3.5rem_4.5rem] sm:items-center sm:gap-3';

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'issued', label: 'Issued' },
  { value: 'not_issued', label: 'Eligible' },
];

const STATUS_STYLE: Record<string, string> = {
  issued: 'bg-success-50 text-success-800',
  not_issued: 'bg-warning-50 text-warning-800',
};

const STATUS_LABEL: Record<string, string> = {
  issued: 'Issued',
  not_issued: 'Eligible',
};

const columns: ColumnDef<SeminarCertificateRow>[] = [
  { key: 'name', label: 'Participant' },
  { key: 'seminar', label: 'Seminar', sortable: false },
  { key: 'certificate_no', label: 'Certificate no.', sortable: false },
  { key: 'status', label: 'Status', sortable: false },
  { key: 'issued_at', label: 'Issued date', sortable: false },
  {
    key: 'seminar_id',
    label: 'Seminar',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/seminars', q, 'topic'),
  },
];

const listHeader = (
  <div className={cn('hidden border-b border-neutral-200 bg-neutral-50 px-5 py-3.5 text-left text-xs font-bold text-neutral-500', GRID)} data-cy="seminar-certificates-index-list-header">
    <span>Participant</span>
    <span>Seminar</span>
    <span>Certificate no.</span>
    <span>Status</span>
    <span>Issued date</span>
    <span className="text-right">Preview</span>
    <span className="text-right">Issue</span>
  </div>
);

function buildDoc(row: SeminarCertificateRow): CertificateDoc {
  return {
    key: row.id,
    recipientName: row.name,
    subtitle: row.seminar?.topic ?? '',
    citationText: renderCitation('This is to certify that {{name}} has attended "{{seminarTopic}}".', tokensForSeminarParticipant(row)),
    certificateNo: row.certificate?.certificate_no ?? '—',
    issuedDate: row.certificate?.issued_at,
    verificationUrl: row.certificate?.verification_url,
    template: row.certificate?.template,
  };
}

export default function SeminarCertificatesPage() {
  const [previewRow, setPreviewRow] = useState<SeminarCertificateRow | null>(null);
  const [issueRow, setIssueRow] = useState<SeminarCertificateRow | null>(null);
  const [refreshTable, setRefreshTable] = useState<() => void>(() => () => {});
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function afterIssue(message: string) {
    setNotice(message);
    setRefreshKey((k) => k + 1);
    refreshTable();
  }

  function renderRow(row: SeminarCertificateRow) {
    const status = seminarCertStatus(row);
    return (
      <div className={cn('px-5 py-3.5 text-sm transition-colors hover:bg-neutral-50', GRID)} data-cy="seminar-certificates-index-row">
        <div className="min-w-0" data-cy="seminar-certificates-index-div-name">
          <div className="truncate font-bold text-ink">{row.name}</div>
          <div className="truncate text-xs text-neutral-500">{row.email}</div>
        </div>
        <span className="min-w-0 truncate text-neutral-600">{row.seminar?.topic ?? '—'}</span>
        <span className="font-mono text-xs text-neutral-600">{row.certificate?.certificate_no ?? '—'}</span>
        <span>
          <span className={cn('inline-flex h-[26px] items-center rounded-pill px-3 text-xs font-bold', STATUS_STYLE[status])}>
            {STATUS_LABEL[status]}
          </span>
        </span>
        <span className="font-mono text-xs text-neutral-600">{row.certificate?.issued_at?.slice(0, 10) ?? '—'}</span>
        <div className="flex justify-end">
          <TooltipIconButton icon={Award} label="Preview certificate" onClick={() => setPreviewRow(row)} disabled={!row.certificate?.issued_at} />
        </div>
        <div className="flex justify-end">
          <button type="button" className={PILL_SECONDARY} onClick={() => setIssueRow(row)}>Issue</button>
        </div>
      </div>
    );
  }

  const previewDoc = previewRow ? buildDoc(previewRow) : null;

  return (
    <CertificatesPrimaryLayout
      notice={notice}
      onDismissNotice={() => setNotice(null)}
      actionNode={
        <BulkIssueButton
          appliesTo="seminar"
          listUrl="/certificates/seminar"
          refreshKey={refreshKey}
          onDone={(n) => n > 0 && afterIssue(`${n} seminar certificate${n === 1 ? '' : 's'} issued.`)}
        />
      }
      data-cy="seminar-certificates-index-layout"
    >
      <DataTableCardField<SeminarCertificateRow>
        variant="soft"
        apiUrl="/certificates/seminar"
        apiQueryKey="certificates-seminar"
        columns={columns}
        defaultSortBy="name"
        statusSegments
        statusFilterOptions={STATUS_FILTER_OPTIONS}
        listHeader={listHeader}
        renderCard={(row) => renderRow(row)}
        onRefreshRef={(fn) => setRefreshTable(() => fn)}
      />

      {previewDoc && <CertificatePreviewModal doc={previewDoc} onClose={() => setPreviewRow(null)} />}

      {issueRow && (
        <IssueCertificateModal
          open={!!issueRow}
          recipientName={issueRow.name}
          appliesTo="seminar"
          issueUrl={`/certificates/seminar/${issueRow.id}/issue`}
          courseTitle={issueRow.seminar?.topic}
          onClose={() => setIssueRow(null)}
          onIssued={() => afterIssue(`Certificate issued for ${issueRow.name}.`)}
        />
      )}
    </CertificatesPrimaryLayout>
  );
}

