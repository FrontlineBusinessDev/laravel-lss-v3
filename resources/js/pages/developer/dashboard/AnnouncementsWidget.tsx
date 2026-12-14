import { Megaphone } from 'lucide-react';
import { useState } from 'react';
import { adminDashboardService } from '@/api-service-layer/admin/dashboard';
import { Modal } from '@/components/Modal';
import { useDashboardWidget } from '@/hooks/use-dashboard-widget';
import { formatDate } from '@/lib/date';
import type { AdminDashboardAnnouncement } from '@/types/modules/dashboard/admin-dashboard';
import { DashCard, DashCardState } from './ui/DashCard';

/** Bulletin-style feed of the latest active system announcements. */
export function AnnouncementsWidget() {
    const { data, isLoading, error } = useDashboardWidget(
        () => adminDashboardService.getAnnouncements(),
        [],
    );
    const rows = data ?? [];
    const [active, setActive] = useState<AdminDashboardAnnouncement | null>(
        null,
    );

    return (
        <DashCard flush title="Announcements" icon={Megaphone}>
            <DashCardState
                isLoading={isLoading}
                error={error}
                isEmpty={rows.length === 0}
                emptyMessage="No announcements yet."
            >
                <ul className="mt-1 flex flex-col gap-1 px-3 pb-3">
                    {rows.map((announcement) => (
                        <li key={announcement.id}>
                            <button
                                type="button"
                                onClick={() => setActive(announcement)}
                                className="block w-full rounded-xl px-2 py-2 text-left transition-colors hover:bg-neutral-50"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="truncate text-sm font-medium text-ink">
                                        {announcement.subject}
                                    </span>
                                    <span className="shrink-0 text-xs text-neutral-400">
                                        {formatDate(announcement.posted_at)}
                                    </span>
                                </div>
                                {announcement.posted_by && (
                                    <div className="mt-0.5 text-xs text-neutral-400">
                                        Posted by {announcement.posted_by}
                                    </div>
                                )}
                            </button>
                        </li>
                    ))}
                </ul>

                <Modal
                    open={active !== null}
                    onClose={() => setActive(null)}
                    title={active?.subject ?? ''}
                    description={formatDate(active?.posted_at ?? null)}
                >
                    <p className="text-sm whitespace-pre-wrap text-neutral-700">
                        {active?.description || 'No further details.'}
                    </p>
                </Modal>
            </DashCardState>
        </DashCard>
    );
}
