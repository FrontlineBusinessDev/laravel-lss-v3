import { ChevronRight, FileWarning } from 'lucide-react';
import { useState } from 'react';
import { ModalCenter } from '@/components/modal/ModalCenter';
import type { ModalComponentProps } from '@/components/modal/ModalCenter';
import { useNavigate } from '@/lib/router-compat';
import type { DocumentComplianceRow } from '@/types/modules/dashboard/trainer-dashboard';
import { DashCard, DashCardState, InitialsAvatar } from './ui/DashCard';

const MAX_VISIBLE = 5;

function formatDocType(value: string): string {
    return value
        .split('-')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ');
}

function IncompleteDocumentsRow({
    row,
    onClick,
}: {
    row: DocumentComplianceRow;
    onClick: () => void;
}) {
    return (
        <li className="flex items-center gap-3.5 border-t border-neutral-200 px-5 py-3.5">
            <InitialsAvatar name={row.name} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-ink">
                        {row.name}
                    </span>
                    <span className="rounded-pill bg-brand-50 px-2.5 py-px text-xs font-semibold text-brand-600">
                        {row.batch_code}
                    </span>
                </div>
                <span className="truncate text-xs text-neutral-500">
                    Missing: {row.missing_types.map(formatDocType).join(', ')}
                </span>
            </div>
            <button
                type="button"
                onClick={onClick}
                className="flex min-h-11 shrink-0 items-center gap-1 px-2 text-xs font-bold text-brand-600 transition-colors hover:text-brand-700"
            >
                View <ChevronRight size={14} />
            </button>
        </li>
    );
}

function IncompleteDocumentsListModalBody({
    data,
    close,
}: ModalComponentProps<DocumentComplianceRow[]>) {
    const navigate = useNavigate();

    return (
        <ul className="flex flex-col">
            {(data ?? []).map((row) => (
                <IncompleteDocumentsRow
                    key={row.trainee_id}
                    row={row}
                    onClick={() => {
                        close();
                        navigate(`/trainees/${row.trainee_id}`);
                    }}
                />
            ))}
        </ul>
    );
}

interface IncompleteDocumentsWidgetProps {
    rows: DocumentComplianceRow[];
    isLoading: boolean;
    error: string | null;
}

/** Trainees (across every batch) missing one or more required documents. */
export function IncompleteDocumentsWidget({
    rows,
    isLoading,
    error,
}: IncompleteDocumentsWidgetProps) {
    const navigate = useNavigate();
    const [viewAllOpen, setViewAllOpen] = useState(false);
    const visibleRows = rows.slice(0, MAX_VISIBLE);
    const remaining = rows.length - visibleRows.length;

    return (
        <DashCard
            flush
            title="Trainees with incomplete documents"
            icon={FileWarning}
            className="min-h-76.5"
        >
            <DashCardState
                isLoading={isLoading}
                error={error}
                isEmpty={rows.length === 0}
                emptyMessage="All trainees have complete documents."
            >
                <ul className="mt-1 flex flex-col">
                    {visibleRows.map((row) => (
                        <IncompleteDocumentsRow
                            key={row.trainee_id}
                            row={row}
                            onClick={() =>
                                navigate(`/trainees/${row.trainee_id}`)
                            }
                        />
                    ))}
                </ul>
                {remaining > 0 && (
                    <button
                        type="button"
                        onClick={() => setViewAllOpen(true)}
                        className="flex min-h-12 items-center border-t border-neutral-200 px-5 text-xs font-bold text-brand-600 hover:underline"
                    >
                        View {remaining} more
                    </button>
                )}
                <ModalCenter<DocumentComplianceRow[]>
                    show={viewAllOpen}
                    onClose={() => setViewAllOpen(false)}
                    data={rows}
                    size="md"
                    title="Trainees with incomplete documents"
                    ModalComponent={IncompleteDocumentsListModalBody}
                />
            </DashCardState>
        </DashCard>
    );
}
