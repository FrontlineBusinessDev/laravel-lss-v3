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
import { renderCitation, tokensForTrainee } from '../certificateUtils';
import { BulkIssueButton } from '../BulkIssueCertificates';
import { IssueCertificateModal } from '../IssueCertificateModal';
import { traineeCertName, traineeCertStatus, type TraineeCertificateRow } from '../types';

const GRID = 'sm:grid sm:grid-cols-[1.6fr_1.2fr_1fr_1fr_1fr_2.5rem_2.5rem] sm:items-center sm:gap-3';

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'issued', label: 'Issued' },
  { value: 'not_issued', label: 'Eligible' },
  { value: 'not_eligible', label: 'Not eligible' },
];

const STATUS_STYLE: Record<string, string> = {
  issued: 'bg-success-50 text-success-800',
  not_issued: 'bg-warning-50 text-warning-800',
  not_eligible: 'bg-neutral-100 text-neutral-500',
};

const STATUS_LABEL: Record<string, string> = {
  issued: 'Issued',
  not_issued: 'Eligible',
  not_eligible: 'Not eligible',
};

const columns: ColumnDef<TraineeCertificateRow>[] = [
  { key: 'last_name', label: 'Trainee' },
  { key: 'batch', label: 'Batch', sortable: false },
  { key: 'certificate_no', label: 'Certificate no.', sortable: false },
  { key: 'status', label: 'Status', sortable: false },
  { key: 'issued_at', label: 'Issued date', sortable: false },
  {
    key: 'batch_id',
    label: 'Batch',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/batches', q, 'batch_code'),
  },
  {
    key: 'academic_program_id',
    label: 'Program',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/settings/academic/program', q),
  },
  {
    key: 'school_id',
    label: 'School',
    filterable: true,
    sortable: false,
    type: 'async-multi-select',
    loadOptions: (q) => loadLookupOptions('/settings/partner-schools', q, 'school_name'),
  },
];

const listHeader = (
  <div className={cn('hidden border-b border-neutral-200 bg-neutral-50 px-5 py-3.5 text-left text-xs font-bold text-neutral-500', GRID)} data-cy="trainee-certificates-index-list-header">
    <span>Trainee</span>
    <span>Batch</span>
    <span>Certificate no.</span>
    <span>Status</span>
    <span>Issued date</span>
    <span className="text-right">Preview</span>
    <span className="text-right">Issue</span>
  </div>
);

function buildDoc(row: TraineeCertificateRow): CertificateDoc {
  const citationBody = row.certificate?.citation?.body_text;
  return {
    key: row.id,
    recipientName: traineeCertName(row),
    subtitle: row.school?.school_name ?? '',
    citationText: citationBody
      ? renderCitation(citationBody, tokensForTrainee(row))
      : renderCitation('This is to certify that {{name}} has completed {{hours}} hours of training.', tokensForTrainee(row)),
    certificateNo: row.certificate?.certificate_no ?? '—',
    issuedDate: row.certificate?.issued_at,
    courseTitle: row.academic_program?.name,
    issuerName: row.certificate?.issued_by?.name,
    verificationUrl: row.certificate?.verification_url,
    template: row.certificate?.template,
    achievedOutcomes: row.certificate?.learning_outcomes_snapshot?.map((o) => o.title) ?? [],
  };
}

export default function TraineeCertificatesPage() {
  const [previewRow, setPreviewRow] = useState<TraineeCertificateRow | null>(null);
  const [issueRow, setIssueRow] = useState<TraineeCertificateRow | null>(null);
  const [refreshTable, setRefreshTable] = useState<() => void>(() => () => {});
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function afterIssue(message: string) {
    setNotice(message);
    setRefreshKey((k) => k + 1);
    refreshTable();
  }

  function renderRow(row: TraineeCertificateRow) {
    const status = traineeCertStatus(row);
    return (
      <div className={cn('px-5 py-3.5 text-sm transition-colors hover:bg-neutral-50', GRID)} data-cy="trainee-certificates-index-row">
        <div className="min-w-0" data-cy="trainee-certificates-index-div-name">
          <div className="truncate font-bold text-ink">{traineeCertName(row)}</div>
          <div className="truncate text-xs text-neutral-500">{row.school?.school_name ?? '—'}</div>
        </div>
        <span className="font-mono text-xs text-neutral-600">{row.batch?.batch_code ?? '—'}</span>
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
          <button type="button" className={PILL_SECONDARY} disabled={status === 'not_eligible'} onClick={() => setIssueRow(row)}>Issue</button>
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
          appliesTo="trainee"
          listUrl="/certificates/trainees"
          refreshKey={refreshKey}
          onDone={(n) => n > 0 && afterIssue(`${n} trainee certificate${n === 1 ? '' : 's'} issued.`)}
        />
      }
      data-cy="trainee-certificates-index-layout"
    >
      <DataTableCardField<TraineeCertificateRow>
        variant="soft"
        apiUrl="/certificates/trainees"
        apiQueryKey="certificates-trainees"
        columns={columns}
        defaultSortBy="last_name"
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
          recipientName={traineeCertName(issueRow)}
          appliesTo="trainee"
          issueUrl={`/certificates/trainees/${issueRow.id}/issue`}
          courseTitle={issueRow.academic_program?.name}
          subtitle={issueRow.school?.school_name}
          requiredHours={issueRow.required_hours}
          onClose={() => setIssueRow(null)}
          onIssued={() => afterIssue(`Certificate issued for ${traineeCertName(issueRow)}.`)}
        />
      )}
    </CertificatesPrimaryLayout>
  );
}

