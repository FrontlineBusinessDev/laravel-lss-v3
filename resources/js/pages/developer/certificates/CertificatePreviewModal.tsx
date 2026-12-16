import { ExternalLink, Printer, X } from 'lucide-react';
import { Modal } from '@/components/Modal';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '@/pages/developer/batches/ui/BatchDetailParts';
import { CertificateSheet } from './CertificatePrint';
import type { CertificateDoc } from './CertificatePrint';

interface Props {
    doc: CertificateDoc;
    onClose: () => void;
}

export function CertificatePreviewModal({ doc, onClose }: Props) {
    return (
        <>
            <Modal
                open
                onClose={onClose}
                title="Certificate preview"
                variant="soft"
                maxWidth={680}
                data-cy="certificate-preview-modal"
            >
                <div className="mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
                    <CertificateSheet variant="preview" doc={doc} />
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                    <button
                        type="button"
                        className={PILL_SECONDARY}
                        onClick={onClose}
                    >
                        <X size={16} /> Close
                    </button>
                    {doc.verificationUrl && (
                        <button
                            type="button"
                            className={PILL_SECONDARY}
                            onClick={() =>
                                window.open(
                                    doc.verificationUrl as string,
                                    '_blank',
                                    'noopener',
                                )
                            }
                        >
                            <ExternalLink size={16} /> View public certificate
                        </button>
                    )}
                    <button
                        type="button"
                        className={PILL_PRIMARY}
                        onClick={() => window.print()}
                    >
                        <Printer size={16} /> Print
                    </button>
                </div>
            </Modal>
            <CertificateSheet doc={doc} variant="print" />
        </>
    );
}
