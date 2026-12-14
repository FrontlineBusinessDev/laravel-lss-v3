import { useState } from 'react';
import { router } from '@inertiajs/react';
import { ExternalLink, Printer, RefreshCw } from 'lucide-react';
import TraineesDetailLayout from '@/layouts/trainees/TraineesDetailLayout';
import {
    CertificateBatchPrint,
    CertificateSheet,
    type CertificateDoc,
} from '@/pages/developer/certificates/CertificatePrint';
import { renderCitation } from '@/pages/developer/certificates/certificateUtils';
import { IssueCertificateModal } from '@/pages/developer/certificates/IssueCertificateModal';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';
import { formatToTwoDecimals } from '@/lib/number';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '../../batches/ui/BatchDetailParts';

function buildDoc(trainee: TraineeDetail): CertificateDoc {
    const subtitle = [
        trainee.academic_program?.name,
        trainee.batch?.academic_industry?.name,
    ]
        .filter(Boolean)
        .join(' — ');

    const citationTokens = { name: trainee.name, school: trainee.school?.school_name, hours: trainee.required_hours };
    const citationBody = trainee.certificate?.citation?.body_text;

    return {
        key: trainee.id,
        recipientName: trainee.name,
        subtitle,
        citationText: citationBody
            ? renderCitation(citationBody, citationTokens)
            : renderCitation('This is to certify that {{name}} has completed {{hours}} hours of training.', citationTokens),
        certificateNo: trainee.certificate?.certificate_no ?? '—',
        issuedDate: trainee.certificate?.issued_at,
        courseTitle: trainee.academic_program?.name,
        issuerName: trainee.certificate?.issued_by?.name,
        verificationUrl: trainee.certificate?.verification_url,
        template: trainee.certificate?.template,
        // Frozen at issue/reissue time — not the trainee's current live outcomes.
        achievedOutcomes: (
            trainee.certificate?.learning_outcomes_snapshot ?? []
        ).map((o) => o.title),
    };
}

export default function CertificateTab({
    trainee,
}: {
    trainee: TraineeDetail;
}) {
    const [printing, setPrinting] = useState(false);
    const [issueOpen, setIssueOpen] = useState(false);

    const completedHours = Number(trainee.tasks_sum_time_spent ?? 0);
    const requiredHours = Number(trainee.required_hours);
    const canIssue = completedHours >= requiredHours;
    const issued = !!trainee.certificate?.issued_at;

    const doc = buildDoc(trainee);

    const handlePrint = () => {
        setPrinting(true);
        setTimeout(() => {
            window.print();
            setPrinting(false);
        }, 50);
    };

    return (
        <>
            <TraineesDetailLayout trainee={trainee}>
                <div
                    className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-card"
                    data-cy="certificate-tab-div-1"
                >
                    <div className="no-print" data-cy="certificate-tab-div-2">
                        <div
                            className="mb-5 flex flex-wrap items-center justify-between gap-3"
                            data-cy="certificate-tab-div-3"
                        >
                            <div data-cy="certificate-tab-div-4">
                                <h3
                                    className="text-base font-bold text-ink"
                                    data-cy="certificate-tab-h3-certificate-of-completion"
                                >
                                    Certificate of completion
                                </h3>
                                <p
                                    className="mt-0.5 text-sm text-neutral-500"
                                    data-cy="certificate-tab-p-6"
                                >
                                    {issued
                                        ? `Issued on ${trainee.certificate?.issued_at}`
                                        : 'Not yet issued for this trainee'}
                                </p>
                            </div>
                            <div
                                className="flex flex-wrap gap-2"
                                data-cy="certificate-tab-div-7"
                            >
                                <button
                                    type="button"
                                    onClick={handlePrint}
                                    disabled={!issued || printing}
                                    className={PILL_SECONDARY}
                                    data-cy="certificate-tab-button-print"
                                >
                                    <Printer size={16} />
                                    Print
                                </button>
                                {doc.verificationUrl && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            window.open(
                                                doc.verificationUrl as string,
                                                '_blank',
                                                'noopener',
                                            )
                                        }
                                        className={PILL_SECONDARY}
                                        data-cy="certificate-tab-button-view-public"
                                    >
                                        <ExternalLink size={16} />
                                        View public certificate
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setIssueOpen(true)}
                                    disabled={!canIssue}
                                    className={PILL_PRIMARY}
                                    data-cy="certificate-tab-button-generate"
                                >
                                    <RefreshCw size={16} />
                                    {issued ? 'Reissue' : 'Issue'}
                                </button>
                            </div>
                        </div>

                        {!canIssue && (
                            <div
                                className="mb-5 rounded-2xl bg-warning-50 px-4 py-3 text-sm font-medium text-warning-800"
                                data-cy="certificate-tab-div-certificate-can-only-be-generated-once"
                            >
                                Certificate can only be issued once the trainee
                                completes{' '}
                                {formatToTwoDecimals(trainee.required_hours)}{' '}
                                required hours (
                                {formatToTwoDecimals(completedHours)} /{' '}
                                {formatToTwoDecimals(trainee.required_hours)} so
                                far).
                            </div>
                        )}

                        <div
                            className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-6"
                            data-cy="certificate-tab-div-16"
                        >
                            <CertificateSheet
                                doc={doc}
                                data-cy="certificate-tab-certificate-sheet-17"
                            />
                        </div>
                    </div>

                    {issued && (
                        <CertificateBatchPrint
                            docs={[doc]}
                            data-cy="certificate-tab-certificate-batch-print-18"
                        />
                    )}
                </div>
            </TraineesDetailLayout>

            <IssueCertificateModal
                open={issueOpen}
                recipientName={trainee.name}
                appliesTo="trainee"
                issueUrl={`/certificates/trainees/${trainee.id}/issue`}
                courseTitle={trainee.academic_program?.name}
                subtitle={trainee.school?.school_name}
                requiredHours={trainee.required_hours}
                onClose={() => setIssueOpen(false)}
                onIssued={() => router.reload({ only: ['trainee'] })}
            />
        </>
    );
}
