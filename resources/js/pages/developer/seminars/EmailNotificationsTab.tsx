import { Mail, Bell, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Switch } from '@/components/Switch';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/utils';
import type { SeminarEmailTemplate, SeminarAdminAlertSetting } from '@/types';
import { EditEmailTemplateModal } from './EditEmailTemplateModal';
interface Props {
    templates: SeminarEmailTemplate[];
    onUpdateTemplate: (
        id: string,
        patch: Partial<SeminarEmailTemplate>,
    ) => void;
    adminAlerts: SeminarAdminAlertSetting[];
    onToggleAlert: (key: SeminarAdminAlertSetting['key']) => void;
    onSendTest?: (id: string) => void;
}
export function EmailNotificationsTab({
    templates,
    onUpdateTemplate,
    adminAlerts,
    onToggleAlert,
    onSendTest,
}: Props) {
    const { showToast } = useToast();
    const [editing, setEditing] = useState<SeminarEmailTemplate | null>(null);
    function toggleTemplate(t: SeminarEmailTemplate) {
        onUpdateTemplate(t.id, {
            enabled: !t.enabled,
        });
        showToast(
            `"${t.name}" ${t.enabled ? 'disabled' : 'enabled'}.`,
            'success',
        );
    }

    return (
        <div
            className="flex flex-col gap-5"
            data-cy="email-notifications-tab-div-1"
        >
            <section data-cy="email-notifications-tab-section-2">
                <h2
                    className="mb-1 flex items-center gap-2 text-base font-extrabold text-ink"
                    data-cy="email-notifications-tab-h2-participant-email-templates"
                >
                    <Mail
                        size={16}
                        className="text-brand-600"
                        data-cy="email-notifications-tab-mail-4"
                    />{' '}
                    Participant email templates
                </h2>
                <p
                    className="mb-3 text-[13px] text-neutral-500"
                    data-cy="email-notifications-tab-p-these-are-sent-automatically-at-each"
                >
                    These are sent automatically at each stage of a
                    participant's journey — from registration through
                    certificate release.
                </p>
                <div
                    className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                    data-cy="email-notifications-tab-div-6"
                >
                    {templates.map((t, i) => (
                        <div
                            key={t.id}
                            className={cn(
                                'flex min-h-16 flex-col gap-2 px-[18px] py-2.5 sm:flex-row sm:items-center sm:justify-between',
                                i !== 0 && 'border-t border-neutral-100',
                            )}
                            data-cy="email-notifications-tab-div-7"
                        >
                            <div
                                className="min-w-0"
                                data-cy="email-notifications-tab-div-8"
                            >
                                <p
                                    className="truncate text-sm font-bold text-ink"
                                    data-cy="email-notifications-tab-p-9"
                                >
                                    {t.name}
                                </p>
                                <p
                                    className="truncate text-[13px] text-neutral-500"
                                    data-cy="email-notifications-tab-p-10"
                                >
                                    {t.trigger}
                                </p>
                            </div>
                            <div
                                className="flex shrink-0 items-center gap-3"
                                data-cy="email-notifications-tab-div-11"
                            >
                                <button
                                    onClick={() => setEditing(t)}
                                    className="flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-bold text-brand-600 transition-colors hover:bg-brand-50"
                                    data-cy="email-notifications-tab-button-set-editing"
                                >
                                    <Pencil
                                        size={16}
                                        data-cy="email-notifications-tab-pencil-13"
                                    />{' '}
                                    Edit
                                </button>
                                <Switch
                                    checked={t.enabled}
                                    onClick={() => toggleTemplate(t)}
                                    ariaLabel={`Toggle ${t.name} template`}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section data-cy="email-notifications-tab-section-18">
                <h2
                    className="mb-1 flex items-center gap-2 text-base font-extrabold text-ink"
                    data-cy="email-notifications-tab-h2-admin-notifications"
                >
                    <Bell
                        size={16}
                        className="text-brand-600"
                        data-cy="email-notifications-tab-bell-20"
                    />{' '}
                    Admin notifications
                </h2>
                <p
                    className="mb-3 text-[13px] text-neutral-500"
                    data-cy="email-notifications-tab-p-control-which-seminar-events-alert-admins"
                >
                    Control which seminar events alert admins via the
                    notification bell.
                </p>
                <div
                    className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
                    data-cy="email-notifications-tab-div-22"
                >
                    {adminAlerts.map((a, i) => (
                        <div
                            key={a.key}
                            className={cn(
                                'flex min-h-16 items-center justify-between gap-3 px-[18px] py-2.5',
                                i !== 0 && 'border-t border-neutral-100',
                            )}
                            data-cy="email-notifications-tab-div-23"
                        >
                            <div
                                className="min-w-0"
                                data-cy="email-notifications-tab-div-24"
                            >
                                <p
                                    className="truncate text-sm font-bold text-ink"
                                    data-cy="email-notifications-tab-p-25"
                                >
                                    {a.label}
                                </p>
                                <p
                                    className="truncate text-[13px] text-neutral-500"
                                    data-cy="email-notifications-tab-p-26"
                                >
                                    {a.description}
                                </p>
                            </div>
                            <Switch
                                checked={a.enabled}
                                onClick={() => onToggleAlert(a.key)}
                                ariaLabel={`Toggle ${a.label} alert`}
                            />
                        </div>
                    ))}
                </div>
            </section>

            <EditEmailTemplateModal
                open={!!editing}
                onClose={() => setEditing(null)}
                template={editing}
                onSave={onUpdateTemplate}
                onSendTest={onSendTest}
                data-cy="email-notifications-tab-edit-email-template-modal-set-editing"
            />
        </div>
    );
}
