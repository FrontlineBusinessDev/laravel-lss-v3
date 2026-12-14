import { LogoMark } from '@/components/Logo';
import { formatDate } from '@/lib/date';
import { formatToTwoDecimals } from '@/lib/number';
import type { TaskRecord } from '@/types/modules/tasks/daily-task';

interface DailyTaskSheetPrintProps {
    rows: TaskRecord[];
    generatedAt: string;
    dateRangeLabel: string;
}

const TH =
    'border-b-2 border-ink px-2 py-2 text-left text-[9px] font-bold tracking-wide text-neutral-600 uppercase';
const TD = 'border-b border-neutral-300 px-2 py-2 align-top break-words';
const COL_WIDTHS = ['4%', '11%', '17%', '25%', '8%', '8%', '13%', '14%'];
const NUM = 'whitespace-nowrap text-right';

function InfoItem({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <div className="text-[9px] font-semibold tracking-wide text-neutral-500 uppercase">
                {label}
            </div>
            <div className="text-xs font-bold">{value || '—'}</div>
        </div>
    );
}

function SheetHeader({ dateRangeLabel }: { dateRangeLabel: string }) {
    return (
        <header className="mb-4 flex items-center justify-between border-b-2 border-ink pb-3">
            <div className="flex items-center gap-3">
                <LogoMark size={38} />
                <div>
                    <div className="text-sm font-bold tracking-wide">
                        FRONTLINE BUSINESS SOLUTIONS
                    </div>
                    <div className="text-[10px] text-neutral-500">
                        Learning Solutions System
                    </div>
                </div>
            </div>
            <div className="text-right">
                <div className="text-base font-bold">Daily Task Sheet</div>
                <div className="text-[10px] text-neutral-500">
                    {dateRangeLabel}
                </div>
            </div>
        </header>
    );
}

function Signatures() {
    return (
        <div className="mt-10 grid grid-cols-2 gap-10 text-xs">
            {['Trainee', 'Trainer'].map((who) => (
                <div key={who} className="border-t border-ink pt-1.5">
                    {who} Signature over Printed Name
                </div>
            ))}
        </div>
    );
}

/**
 * Print-only layout for the Daily Task Sheet. Hidden on screen (`hidden`),
 * shown only inside the print media query (`print:block`, combined with the
 * global `.print-area` isolation rule in index.css).
 *
 * One sheet per trainee: info box, summary figures, numbered task table with
 * totals, signature lines and a footer. Trainer rides per-row since a
 * trainee's tasks across a date range can span more than one trainer.
 */
export function DailyTaskSheetPrint({
    rows,
    generatedAt,
    dateRangeLabel,
}: DailyTaskSheetPrintProps) {
    const byTrainee = new Map<string, TaskRecord[]>();
    for (const r of rows) {
        const list = byTrainee.get(r.trainee) ?? [];
        list.push(r);
        byTrainee.set(r.trainee, list);
    }
    const sheets = [...byTrainee.entries()];

    return (
        <div
            className="print-area force-light hidden bg-white text-ink print:block"
            data-cy="daily-task-sheet-print-div-1"
        >
            {sheets.map(([trainee, tasks], idx) => {
                const spent = tasks.reduce(
                    (sum, t) => sum + (t.onLeave ? 0 : t.timeSpent),
                    0,
                );
                const goal = tasks.reduce((sum, t) => sum + t.timeGoal, 0);

                return (
                    <section
                        key={trainee}
                        className="p-8"
                        style={{
                            pageBreakAfter:
                                idx < sheets.length - 1 ? 'always' : 'auto',
                        }}
                    >
                        <SheetHeader dateRangeLabel={dateRangeLabel} />

                        <div className="mb-4 grid grid-cols-4 gap-4 rounded-md border border-neutral-300 bg-neutral-50 px-4 py-3">
                            <InfoItem label="Trainee" value={trainee} />
                            <InfoItem
                                label="Batch"
                                value={tasks[0]?.batchNo ?? ''}
                            />
                            <InfoItem
                                label="Tasks"
                                value={String(tasks.length)}
                            />
                            <InfoItem
                                label="Time spent / goal"
                                value={`${formatToTwoDecimals(spent)}h / ${formatToTwoDecimals(goal)}h`}
                            />
                        </div>

                        <table className="w-full table-fixed border-collapse text-[11px]">
                            <colgroup>
                                {COL_WIDTHS.map((w, i) => (
                                    <col key={i} style={{ width: w }} />
                                ))}
                            </colgroup>
                            <thead>
                                <tr>
                                    <th className={`${TH} text-center`}>#</th>
                                    <th className={TH}>Date</th>
                                    <th className={TH}>Task</th>
                                    <th className={TH}>Description</th>
                                    <th className={`${TH} ${NUM}`}>
                                        Time Goal
                                    </th>
                                    <th className={`${TH} ${NUM}`}>
                                        Time Spent
                                    </th>
                                    <th className={TH}>Remarks</th>
                                    <th className={TH}>Trainer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((t, i) => (
                                    <tr
                                        key={t.id}
                                        className="break-inside-avoid"
                                    >
                                        <td
                                            className={`${TD} text-center text-neutral-500`}
                                        >
                                            {i + 1}
                                        </td>
                                        <td
                                            className={`${TD} whitespace-nowrap`}
                                        >
                                            {formatDate(t.date)}
                                        </td>
                                        <td className={`${TD} font-medium`}>
                                            {t.task}
                                        </td>
                                        <td className={TD}>{t.description}</td>
                                        <td className={`${TD} ${NUM}`}>
                                            {t.timeGoal}h
                                        </td>
                                        <td className={`${TD} ${NUM}`}>
                                            {t.onLeave
                                                ? '0h'
                                                : `${t.timeSpent}h`}
                                        </td>
                                        <td className={TD}>
                                            {t.onLeave
                                                ? (t.leaveReason ??
                                                  'On approved leave')
                                                : t.remarks}
                                        </td>
                                        <td className={TD}>{t.trainer}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="text-xs font-bold">
                                    <td
                                        className="border-t-2 border-ink px-2 py-2"
                                        colSpan={4}
                                    >
                                        Total
                                    </td>
                                    <td
                                        className={`${NUM} border-t-2 border-ink px-2 py-2`}
                                    >
                                        {formatToTwoDecimals(goal)}h
                                    </td>
                                    <td
                                        className={`${NUM} border-t-2 border-ink px-2 py-2`}
                                    >
                                        {formatToTwoDecimals(spent)}h
                                    </td>
                                    <td
                                        className="border-t-2 border-ink px-2 py-2"
                                        colSpan={2}
                                    />
                                </tr>
                            </tfoot>
                        </table>

                        <Signatures />

                        <footer className="mt-8 flex justify-between border-t border-neutral-300 pt-2 text-[9px] text-neutral-500">
                            <span>Report generated: {generatedAt}</span>
                            <span>
                                Sheet {idx + 1} of {sheets.length}
                            </span>
                        </footer>
                    </section>
                );
            })}

            {sheets.length === 0 && (
                <div className="p-8 text-sm text-neutral-500">
                    No records match the applied filters.
                </div>
            )}
        </div>
    );
}
