import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import React from 'react';
import { usePermission } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';

interface LayoutProps {
    children: ReactNode;
    actionNode?: ReactNode;
    /** Header stat line counts — each seminar page passes its own real props here. */
    seminarsCount?: number;
    participantsCount?: number;
}

const NAV_LINKS = [
    {
        id: 'List of seminars',
        label: 'List of seminars',
        href: '/seminars/list-of-seminars',
        permission: 'manage seminars',
    },
    {
        id: 'Participants',
        label: 'Participants',
        href: '/seminars/participants',
        permission: 'manage seminars',
    },
    {
        id: 'Email notifications',
        label: 'Email notifications',
        href: '/seminars/email-notification',
        permission: 'manage seminars',
    },
] as const;

export default function SeminarPrimaryLayout({
    children,
    actionNode,
    seminarsCount,
    participantsCount,
}: LayoutProps) {
    const { can } = usePermission(); // Used to permission
    const { url } = usePage(); // Used to automatically highlight the active tab

    return (
        <div>
            <div data-cy="evaluation-primary-layout-div-1">
                <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1
                            className="text-3xl font-extrabold tracking-tight text-ink"
                            data-cy="evaluation-primary-layout-h1-settings"
                        >
                            Seminars
                        </h1>
                        {(seminarsCount !== undefined ||
                            participantsCount !== undefined) && (
                            <p
                                className="mt-1 text-sm text-neutral-500"
                                data-cy="settings-primary-layout-p-manage-user-accounts-partner-schools-and"
                            >
                                {seminarsCount ?? 0} seminars ·{' '}
                                {participantsCount ?? 0} participants
                            </p>
                        )}
                    </div>
                    <div>{actionNode}</div>
                </div>
                <div
                    className="lss-scrollbar mb-5 flex flex-wrap gap-1.5 overflow-x-auto border-b border-neutral-200"
                    data-cy="settings-primary-layout-div-4"
                >
                    {NAV_LINKS.map((link) => {
                        // 2. Filter tabs out dynamically based on user permissions
                        if (!can(link.permission)) {
return null;
}

                        // 3. Determine if the link is currently active
                        const isActive = url.startsWith(link.href);

                        return (
                            <Link
                                key={link.id}
                                href={link.href}
                                className={cn(
                                    '-mb-px h-[46px] border-b-[3px] px-4 text-sm font-bold whitespace-nowrap transition-colors inline-flex items-center',
                                    isActive
                                        ? 'border-brand-500 text-brand-600'
                                        : 'border-transparent text-neutral-500 hover:text-ink',
                                )}
                                data-cy="settings-primary-layout-link-link-href"
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </div>
                {children}
            </div>
        </div>
    );
}
