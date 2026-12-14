import { useState } from 'react';
import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { ModalCenter } from '@/components/modal/ModalCenter';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { DayEventsModal  } from './DayEventsModal';
import type {DayEventsModalData} from './DayEventsModal';
import { DashCalendar } from './ui/DashCalendar';

function toMonthKey(year: number, month: number): string {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
}

/**
 * Calendar card refetching events whenever the admin navigates to a different
 * month. Dot indicators cover batch projected-end dates, approved leave
 * ranges, and task dates (see DashboardController::calendarEvents()). Date
 * clicks open a modal instead of growing this card.
 */
export function ScheduleCalendarWidget() {
    const today = new Date();
    const [monthKey, setMonthKey] = useState(() =>
        toMonthKey(today.getFullYear(), today.getMonth()),
    );
    const [dayModal, setDayModal] = useState<DayEventsModalData | null>(null);

    const { data, error } = useDashboardWidget(
        () => adminDashboardService.getCalendarEvents(monthKey),
        [monthKey],
    );

    return (
        <section
            aria-label="Calendar"
            className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-card"
        >
            {error && (
                <p className="text-danger-700 mb-2 rounded-lg bg-danger-50 px-3 py-2 text-xs">
                    {error}
                </p>
            )}
            <DashCalendar
                events={data ?? []}
                initialDate={today}
                onMonthChange={(year, month) =>
                    setMonthKey(toMonthKey(year, month))
                }
                onSelectDate={(dateKey, events) =>
                    setDayModal({ dateKey, events })
                }
            />
            <ModalCenter<DayEventsModalData>
                show={dayModal !== null}
                onClose={() => setDayModal(null)}
                data={dayModal}
                size="sm"
                title={dayModal?.dateKey}
                ModalComponent={DayEventsModal}
            />
        </section>
    );
}
