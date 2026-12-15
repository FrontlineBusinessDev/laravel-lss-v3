import { useMemo, useState } from 'react';
import { GraduationCap, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ScheduleEntry } from './scheduleUtils';
import { getSchoolColor } from './scheduleUtils';
type GroupTab = 'school' | 'program';
export function SummaryPanel({
  entries,
  tab: controlledTab,
  onTabChange
}: {
  entries: ScheduleEntry[];
  tab?: GroupTab;
  onTabChange?: (t: GroupTab) => void;
}) {
  const [localTab, setLocalTab] = useState<GroupTab>('school');
  const tab = controlledTab ?? localTab;
  const setTab = (t: GroupTab) => {
    setLocalTab(t);
    onTabChange?.(t);
  };
  const activeEntries = useMemo(() => entries.filter(e => e.status === 'active'), [entries]);
  const bySchool = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of activeEntries) {
      for (const {
        school,
        count
      } of e.schoolCounts) {
        map.set(school, (map.get(school) ?? 0) + count);
      }
    }
    return Array.from(map.entries()).map(([school, count]) => ({
      label: school,
      count
    })).sort((a, b) => b.count - a.count);
  }, [activeEntries]);
  const byProgram = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of activeEntries) {
      for (const p of e.programs) {
        const traineesInProgram = e.trainees.filter(t => t.academic_program === p).length;
        map.set(p, (map.get(p) ?? 0) + traineesInProgram);
      }
    }
    return Array.from(map.entries()).map(([program, count]) => ({
      label: program,
      count
    })).sort((a, b) => b.count - a.count);
  }, [activeEntries]);
  const rows = tab === 'school' ? bySchool : byProgram;
  const maxCount = Math.max(1, ...rows.map(r => r.count));
  return <div className="rounded-2xl border border-neutral-200 bg-white p-5" data-cy="schedule-summary-panel">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3" data-cy="summary-panel-div-2">
        <h2 className="text-base font-extrabold text-ink" data-cy="summary-panel-h2-active-schedules-summary">Active schedules summary</h2>
        <div className="flex rounded-pill border border-neutral-200 bg-neutral-50 p-1" data-cy="summary-panel-div-4">
          <button onClick={() => setTab('school')} className={cn('flex h-9 items-center gap-1.5 rounded-pill px-3.5 text-[13px] font-bold transition-colors', tab === 'school' ? 'bg-brand-500 text-white' : 'text-neutral-500 hover:bg-brand-50')} data-cy="summary-panel-button-set-tab">
            <GraduationCap size={14} data-cy="summary-panel-graduation-cap-6" /> By school
          </button>
          <button onClick={() => setTab('program')} className={cn('flex h-9 items-center gap-1.5 rounded-pill px-3.5 text-[13px] font-bold transition-colors', tab === 'program' ? 'bg-brand-500 text-white' : 'text-neutral-500 hover:bg-brand-50')} data-cy="summary-panel-button-set-tab-2">
            <LayoutGrid size={14} data-cy="summary-panel-layout-grid-8" /> By program
          </button>
        </div>
      </div>

      {rows.length === 0 ? <p className="py-6 text-center text-xs text-neutral-400" data-cy="summary-panel-p-no-active-schedules-to-summarize">No active schedules to summarize.</p> : <ul className="flex flex-col gap-3.5" data-cy="summary-panel-ul-10">
          {rows.map(r => {
        const color = tab === 'school' ? getSchoolColor(r.label) : null;
        return <li key={r.label} data-cy="summary-panel-li-11">
                <div className="mb-1 flex items-center justify-between gap-2 text-[13px]" data-cy="summary-panel-div-12">
                  <span className="flex min-w-0 items-center gap-1.5 truncate font-semibold text-ink" data-cy="summary-panel-span-13">
                    {color && <span className="h-2 w-2 shrink-0 rounded-full" style={{
                backgroundColor: color.solid
              }} data-cy="summary-panel-span-14" />}
                    <span className="truncate" data-cy="summary-panel-span-15">{r.label}</span>
                  </span>
                  <span className="shrink-0 text-neutral-500" data-cy="summary-panel-span-trainees">{r.count} trainees</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-pill bg-neutral-100" data-cy="summary-panel-div-17">
                  <div className="h-full rounded-pill transition-all" style={{
              width: `${r.count / maxCount * 100}%`,
              backgroundColor: color ? color.solid : '#2176E3'
            }} data-cy="summary-panel-div-18" />
                </div>
              </li>;
      })}
        </ul>}
    </div>;
}