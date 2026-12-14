import { useState } from 'react';
import { formatDate, formatDateTime } from '@/lib/date';
import { Printer, AlertTriangle, Upload, X } from 'lucide-react';
import { biometricsService } from '@/api-service-layer/admin/biometrics';
import { Dropdown } from '@/components/Dropdown';
import { Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import {
    missingPunchLabel,
    toImportRow,
} from '@/pages/developer/biometrics/biometricsUtils';
import type { ParsedRow } from '@/pages/developer/biometrics/biometricsUtils';
import { BiometricsPrint } from '@/pages/developer/biometrics/BiometricsPrint';
import { ImportCsvModal } from '@/pages/developer/biometrics/ImportCsvModal';
import TraineesDetailLayout from '@/layouts/trainees/TraineesDetailLayout';
import type { TraineeDetail } from '@/types/modules/trainees/trainee-detail';
import {
    PILL_PRIMARY,
    PILL_SECONDARY,
} from '../../batches/ui/BatchDetailParts';

export default function BiometricsTab({ trainee }: { trainee: TraineeDetail }) {
    const { showToast } = useToast();
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const { data, isLoading, error } = useDashboardWidget(
        () =>
            biometricsService.getTraineeRecords(trainee.id, {
                start_date: dateFrom || undefined,
                end_date: dateTo || undefined,
                training_period_id: trainee.batch_id,
            }),
        [trainee.id, dateFrom, dateTo, reloadKey],
    );
    const records = data?.records ?? [];
    const totalHours = data?.summary.total_hours ?? 0;
    const printGeneratedAt = formatDateTime(new Date());

    async function handleConfirmImport(
        fileName: string,
        validRows: ParsedRow[],
        totalRows: number,
        errorCount: number,
    ) {
        try {
            const result = await biometricsService.import({
                file_name: fileName || 'import.csv',
                rows: validRows.map(toImportRow),
                total_rows: totalRows,
                error_count: errorCount,
            });
            setImportOpen(false);
            setReloadKey((k) => k + 1);
            if (result.import.status === 'success') {
                showToast(
                    `Import successful — ${result.created_count} record${result.created_count === 1 ? '' : 's'} added.`,
                    'success',
                );
            } else if (result.import.status === 'partial') {
                showToast(
                    `Import partially successful — ${result.created_count} added, ${result.skipped_count + errorCount} skipped due to errors.`,
                    'info',
                );
            } else {
                showToast('Import failed — no records were added.', 'error');
            }
        } catch {
            showToast('Failed to import biometric records.', 'error');
        }
    }

    return (
        <>
            <TraineesDetailLayout trainee={trainee}>
                <div
                    className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-card"
                    data-cy="biometrics-tab-div-1"
                >
                    <div
                        className="no-print mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
                        data-cy="biometrics-tab-div-2"
                    >
                        <div data-cy="biometrics-tab-div-3">
                            <h3
                                className="text-base font-bold text-ink"
                                data-cy="biometrics-tab-h3-biometric-records"
                            >
                                Biometric records
                            </h3>
                            <p
                                className="mt-0.5 text-sm text-neutral-500"
                                data-cy="biometrics-tab-p-attendance-logs-for"
                            >
                                Attendance logs for {trainee.name}. Import a CSV
                                to add records, or manage/edit existing records
                                in Admin {'>'} Biometrics.
                            </p>
                        </div>
                        <div
                            className="flex shrink-0 flex-wrap items-center gap-2"
                            data-cy="biometrics-tab-div-6"
                        >
                            <button
                                onClick={() => setImportOpen(true)}
                                className={PILL_SECONDARY}
                                data-cy="biometrics-tab-button-import"
                            >
                                <Upload
                                    size={16}
                                    data-cy="biometrics-tab-upload-icon"
                                />{' '}
                                Import CSV
                            </button>
                            <button
                                onClick={() => setPreviewOpen(true)}
                                disabled={records.length === 0}
                                className={PILL_SECONDARY}
                                data-cy="biometrics-tab-button-print"
                            >
                                <Printer
                                    size={16}
                                    data-cy="biometrics-tab-printer-14"
                                />{' '}
                                Print preview
                            </button>
                        </div>
                    </div>

                    <div
                        className="no-print mb-5 flex flex-wrap items-end gap-3 border-t border-neutral-100 pt-4"
                        data-cy="biometrics-tab-div-filters"
                    >
                        <div className="contents">
                            <div data-cy="biometrics-tab-div-training-period">
                                <label
                                    className="mb-1 block text-xs font-semibold text-neutral-500"
                                    data-cy="biometrics-tab-label-training-period"
                                >
                                    Training period
                                </label>
                                <Dropdown
                                    options={[trainee.batch?.batch_code ?? '—']}
                                    value={trainee.batch?.batch_code ?? '—'}
                                    onChange={() => {}}
                                    data-cy="biometrics-tab-dropdown-training-period"
                                />
                            </div>
                            <div data-cy="biometrics-tab-div-7">
                                <label
                                    className="mb-1 block text-xs font-semibold text-neutral-500"
                                    data-cy="biometrics-tab-label-from"
                                >
                                    From
                                </label>
                                <input
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) =>
                                        setDateFrom(e.target.value)
                                    }
                                    className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm text-ink focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                                    data-cy="biometrics-tab-input-date"
                                />
                            </div>
                            <div data-cy="biometrics-tab-div-10">
                                <label
                                    className="mb-1 block text-xs font-semibold text-neutral-500"
                                    data-cy="biometrics-tab-label-to"
                                >
                                    To
                                </label>
                                <input
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm text-ink focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
                                    data-cy="biometrics-tab-input-date-2"
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <p
                            className="text-danger-700 mb-3 rounded-xl bg-danger-50 px-3.5 py-2.5 text-sm"
                            data-cy="biometrics-tab-p-error"
                        >
                            {error}
                        </p>
                    )}

                    <div
                        className="no-print overflow-hidden rounded-2xl border border-neutral-200"
                        data-cy="biometrics-tab-div-15"
                    >
                        <table
                            className="w-full border-collapse text-sm"
                            data-cy="biometrics-tab-table-16"
                        >
                            <thead data-cy="biometrics-tab-thead-17">
                                <tr
                                    className="bg-neutral-50 text-left text-xs font-bold text-neutral-500"
                                    data-cy="biometrics-tab-tr-18"
                                >
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-date"
                                    >
                                        Date
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-morning-in"
                                    >
                                        Morning Time In
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-lunch-out"
                                    >
                                        Lunch Out
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-afternoon-in"
                                    >
                                        After Lunch Time In
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-day-out"
                                    >
                                        Day Time Out
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-hours-rendered"
                                    >
                                        Total Daily Hours
                                    </th>
                                    <th
                                        className="px-4 py-3"
                                        data-cy="biometrics-tab-th-remarks"
                                    >
                                        Remarks
                                    </th>
                                </tr>
                            </thead>
                            <tbody data-cy="biometrics-tab-tbody-24">
                                {isLoading && (
                                    <tr data-cy="biometrics-tab-tr-loading">
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-sm text-neutral-500"
                                            data-cy="biometrics-tab-td-loading"
                                        >
                                            Loading biometric records…
                                        </td>
                                    </tr>
                                )}
                                {!isLoading &&
                                    records.map((r) => (
                                        <tr
                                            key={r.id}
                                            className="border-t border-neutral-200 transition-colors hover:bg-brand-50"
                                            data-cy="biometrics-tab-tr-25"
                                        >
                                            <td
                                                className="px-4 py-3.5 font-mono text-xs text-neutral-500"
                                                data-cy="biometrics-tab-td-26"
                                            >
                                                {formatDate(r.date)}
                                            </td>
                                            <td
                                                className="px-4 py-3.5 text-neutral-500"
                                                data-cy="biometrics-tab-td-27"
                                            >
                                                {r.on_leave
                                                    ? '—'
                                                    : (r.morning_time_in ??
                                                      '—')}
                                            </td>
                                            <td
                                                className="px-4 py-3.5 text-neutral-500"
                                                data-cy="biometrics-tab-td-lunch"
                                            >
                                                {r.on_leave
                                                    ? '—'
                                                    : (r.lunch_time_out ?? '—')}
                                            </td>
                                            <td
                                                className="px-4 py-3.5 text-neutral-500"
                                                data-cy="biometrics-tab-td-afternoon"
                                            >
                                                {r.on_leave
                                                    ? '—'
                                                    : (r.afternoon_time_in ??
                                                      '—')}
                                            </td>
                                            <td
                                                className="px-4 py-3.5 text-neutral-500"
                                                data-cy="biometrics-tab-td-28"
                                            >
                                                {r.on_leave
                                                    ? '—'
                                                    : (r.day_time_out ?? '—')}
                                            </td>
                                            <td
                                                className="px-4 py-3.5 font-mono text-xs text-neutral-500"
                                                data-cy="biometrics-tab-td-h"
                                            >
                                                {r.total_hours}h
                                            </td>
                                            <td
                                                className="px-4 py-3.5"
                                                data-cy="biometrics-tab-td-30"
                                            >
                                                {r.on_leave && (
                                                    <span
                                                        className="inline-flex items-center rounded-pill bg-neutral-100 px-3 py-1 text-xs font-bold text-neutral-600"
                                                        data-cy="biometrics-tab-span-on-leave"
                                                    >
                                                        On leave
                                                    </span>
                                                )}
                                                {!r.on_leave &&
                                                    r.exceptions.length > 0 && (
                                                        <span
                                                            className="inline-flex items-center gap-1 rounded-pill bg-danger-50 px-3 py-1 text-xs font-bold text-danger-800"
                                                            data-cy="biometrics-tab-span-32"
                                                        >
                                                            <AlertTriangle
                                                                size={11}
                                                                data-cy="biometrics-tab-alert-triangle-33"
                                                            />{' '}
                                                            {missingPunchLabel(
                                                                r.exceptions,
                                                            )}
                                                        </span>
                                                    )}
                                                {!r.on_leave &&
                                                    r.exceptions.length === 0 &&
                                                    r.remarks && (
                                                        <span
                                                            className="text-xs text-neutral-500"
                                                            data-cy="biometrics-tab-span-remarks"
                                                        >
                                                            {r.remarks}
                                                        </span>
                                                    )}
                                            </td>
                                        </tr>
                                    ))}
                                {!isLoading && records.length === 0 && (
                                    <tr data-cy="biometrics-tab-tr-34">
                                        <td
                                            colSpan={7}
                                            className="px-4 py-10 text-center text-sm text-neutral-500"
                                            data-cy="biometrics-tab-td-no-biometric-records-for-the-selected"
                                        >
                                            No biometric records for the
                                            selected range.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div
                        className="no-print mt-4 flex justify-end text-sm text-neutral-500"
                        data-cy="biometrics-tab-div-total-hours-rendered-filtered"
                    >
                        Total hours rendered (filtered):{' '}
                        <span
                            className="ml-1 font-mono font-semibold text-ink"
                            data-cy="biometrics-tab-span-h"
                        >
                            {totalHours}h
                        </span>
                    </div>

                    <ImportCsvModal
                        open={importOpen}
                        onClose={() => setImportOpen(false)}
                        existingRecords={records.map((r) => ({
                            trainee_id: trainee.id,
                            date: r.date,
                        }))}
                        presetTrainee={{
                            id: trainee.id,
                            name: trainee.name,
                            batchCode: trainee.batch?.batch_code ?? '',
                        }}
                        onConfirmImport={handleConfirmImport}
                    />

                    <Modal
                        variant="soft"
                        open={previewOpen}
                        onClose={() => setPreviewOpen(false)}
                        title="Print preview"
                        maxWidth={720}
                        data-cy="biometrics-tab-modal-print-preview"
                    >
                        <div
                            className="flex flex-col gap-4"
                            data-cy="biometrics-tab-div-preview"
                        >
                            <BiometricsPrint
                                variant="preview"
                                trainee={{
                                    name: trainee.name,
                                    school: trainee.school?.school_name,
                                    batchCode: trainee.batch?.batch_code ?? '',
                                }}
                                records={records}
                                totalHours={totalHours}
                                generatedAt={printGeneratedAt}
                                data-cy="biometrics-tab-biometrics-print-preview"
                            />
                            <div
                                className="flex justify-end gap-2"
                                data-cy="biometrics-tab-div-preview-actions"
                            >
                                <button
                                    type="button"
                                    onClick={() => setPreviewOpen(false)}
                                    className={PILL_SECONDARY}
                                    data-cy="biometrics-tab-button-close-preview"
                                >
                                    <X size={16} />
                                    Close
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className={PILL_PRIMARY}
                                    data-cy="biometrics-tab-button-print-confirm"
                                >
                                    <Printer size={16} />
                                    Print
                                </button>
                            </div>
                        </div>
                    </Modal>

                    {previewOpen && (
                        <BiometricsPrint
                            variant="print"
                            trainee={{
                                name: trainee.name,
                                school: trainee.school?.school_name,
                                batchCode: trainee.batch?.batch_code ?? '',
                            }}
                            records={records}
                            totalHours={totalHours}
                            generatedAt={printGeneratedAt}
                            data-cy="biometrics-tab-biometrics-print-38"
                        />
                    )}
                </div>
            </TraineesDetailLayout>
        </>
    );
}
