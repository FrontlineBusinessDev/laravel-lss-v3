import { ChevronLeft, ChevronRight, ChevronRight as RowChevron } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Seminar, SeminarParticipant } from '@/types';
import { ParticipantDetailModal } from './ParticipantDetailModal';
import { EMPTY_PARTICIPANT_FILTERS, ParticipantFilters, type ParticipantFilterValues } from './ParticipantFilters';
import { PARTICIPANT_STATUS_STYLE, MONTH_NAMES, formatDate, seminarYears } from './seminarUtils';
const PAGE_SIZE = 8;
interface Props {
  seminars: Seminar[];
  participants: SeminarParticipant[];
  onUpdate: (id: string, patch: Partial<SeminarParticipant>) => void;
  initialTopicFilter?: string;
}
export function ParticipantsTab({
  seminars,
  participants,
  onUpdate,
  initialTopicFilter
}: Props) {
  const [filters, setFilters] = useState<ParticipantFilterValues>({
    ...EMPTY_PARTICIPANT_FILTERS,
    topic: initialTopicFilter ?? ''
  });
  const {
    query,
    status: statusFilter,
    topic: topicFilter,
    year: yearFilter,
    month: monthFilter,
    from,
    to
  } = filters;
  const [page, setPage] = useState(1);
  // Stored by id, not by object — re-looked-up from `participants` below so the
  // open modal reflects fresh data after onUpdate's reload, not the stale
  // snapshot captured when the row was first clicked.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = participants.find((p) => p.id === selectedId) ?? null;
  const years = useMemo(() => seminarYears(seminars), [seminars]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return participants.filter(p => {
      if (q && !p.name.toLowerCase().includes(q) && !p.email.toLowerCase().includes(q)) {
return false;
}

      if (statusFilter && statusFilter !== 'Status' && p.status !== statusFilter) {
return false;
}

      if (topicFilter && topicFilter !== 'Seminar topic' && p.seminarTopic !== topicFilter) {
return false;
}

      if (p.registeredAt) {
        if (yearFilter && yearFilter !== 'Year' && !p.registeredAt.startsWith(yearFilter)) {
return false;
}

        if (monthFilter && monthFilter !== 'Month') {
          const m = MONTH_NAMES.indexOf(monthFilter) + 1;

          if (Number(p.registeredAt.slice(5, 7)) !== m) {
return false;
}
        }

        if (from && p.registeredAt < from) {
return false;
}

        if (to && p.registeredAt > to) {
return false;
}
      }

      return true;
    });
  }, [participants, query, statusFilter, topicFilter, yearFilter, monthFilter, from, to]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  function changeFilters(next: ParticipantFilterValues) {
    setFilters(next);
    setPage(1);
  }

  return <>
      <ParticipantFilters values={filters} onChange={changeFilters} topics={seminars.map(s => s.topic)} years={years} total={filtered.length} />

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-neutral-200 bg-white sm:block" data-cy="participants-tab-div-14">
        <div className="overflow-x-auto lss-scrollbar" data-cy="participants-tab-div-15">
          <table className="w-full min-w-[860px] border-collapse text-sm" data-cy="participants-tab-table-16">
            <thead data-cy="participants-tab-thead-17">
              <tr className="border-b border-neutral-200 text-left text-xs font-bold text-neutral-500" data-cy="participants-tab-tr-18">
                <th className="px-4 py-3.5 font-bold" data-cy="participants-tab-th-status">Status</th>
                <th className="px-4 py-3.5 font-bold" data-cy="participants-tab-th-name">Name</th>
                <th className="px-4 py-3.5 font-bold" data-cy="participants-tab-th-seminar-topic">Seminar topic</th>
                <th className="px-4 py-3.5 font-bold" data-cy="participants-tab-th-email">Email</th>
                <th className="px-4 py-3.5 font-bold" data-cy="participants-tab-th-registered">Registered</th>
                <th className="px-4 py-3.5" data-cy="participants-tab-th-23" />
              </tr>
            </thead>
            <tbody data-cy="participants-tab-tbody-24">
              {paged.map(p => <tr key={p.id} onClick={() => setSelectedId(p.id)} className="cursor-pointer border-t border-neutral-100 transition-colors hover:bg-brand-50/50" data-cy="participants-tab-tr-set-selected">
                  <td className="px-4 py-3.5" data-cy="participants-tab-td-26">
                    <span className={cn('inline-flex h-[26px] items-center rounded-pill px-2.5 text-xs font-bold', PARTICIPANT_STATUS_STYLE[p.status])} data-cy="participants-tab-span-27">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5" data-cy="participants-tab-td-28">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-600">
                        {p.name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                      </span>
                      <span className="truncate font-semibold text-ink">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-neutral-600" data-cy="participants-tab-td-29">{p.seminarTopic}</td>
                  <td className="px-4 py-3.5 text-neutral-600" data-cy="participants-tab-td-30">{p.email}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-sm text-ink" data-cy="participants-tab-td-registered">{p.registeredAt ? formatDate(p.registeredAt.slice(0, 10)) : '—'}</td>
                  <td className="px-4 py-3.5 text-right" data-cy="participants-tab-td-31">
                    <RowChevron size={15} className="ml-auto text-neutral-400" data-cy="participants-tab-row-chevron-32" />
                  </td>
                </tr>)}
              {paged.length === 0 && <tr data-cy="participants-tab-tr-33">
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-neutral-500" data-cy="participants-tab-td-no-participants-match-your-search-or">
                    No participants match your search or filters.
                  </td>
                </tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-2 sm:hidden" data-cy="participants-tab-div-35">
        {paged.map(p => <button key={p.id} onClick={() => setSelectedId(p.id)} className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 text-left transition-colors active:bg-neutral-50" data-cy="participants-tab-button-set-selected">
            <div className="min-w-0 flex-1" data-cy="participants-tab-div-37">
              <div className="mb-1 flex items-center gap-2" data-cy="participants-tab-div-38">
                <span className="truncate text-sm font-semibold text-ink" data-cy="participants-tab-span-39">{p.name}</span>
                <span className={cn('shrink-0 rounded-pill px-2 py-0.5 text-[11px] font-medium', PARTICIPANT_STATUS_STYLE[p.status])} data-cy="participants-tab-span-40">
                  {p.status}
                </span>
              </div>
              <p className="truncate text-xs text-neutral-500" data-cy="participants-tab-p-41">{p.seminarTopic}</p>
              <p className="truncate text-xs text-neutral-400" data-cy="participants-tab-p-42">{p.email}</p>
            </div>
            <RowChevron size={16} className="ml-2 shrink-0 text-neutral-400" data-cy="participants-tab-row-chevron-43" />
          </button>)}
        {paged.length === 0 && <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500" data-cy="participants-tab-div-no-participants-match-your-search-or">
            No participants match your search or filters.
          </div>}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-neutral-500" data-cy="participants-tab-div-45">
        <span data-cy="participants-tab-span-showing">
          Showing {paged.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–{(currentPage - 1) * PAGE_SIZE + paged.length} of{' '}
          {filtered.length} participants
        </span>
        <div className="flex gap-1.5" data-cy="participants-tab-div-47">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1} className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-50 active:scale-95 disabled:pointer-events-none disabled:opacity-40" data-cy="participants-tab-button-set-page">
            <ChevronLeft size={14} data-cy="participants-tab-chevron-left-49" />
          </button>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages} className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-50 active:scale-95 disabled:pointer-events-none disabled:opacity-40" data-cy="participants-tab-button-set-page-2">
            <ChevronRight size={14} data-cy="participants-tab-chevron-right-51" />
          </button>
        </div>
      </div>

      <ParticipantDetailModal open={!!selected} onClose={() => setSelectedId(null)} participant={selected} onUpdate={onUpdate} data-cy="participants-tab-participant-detail-modal-set-selected" />
    </>;
}