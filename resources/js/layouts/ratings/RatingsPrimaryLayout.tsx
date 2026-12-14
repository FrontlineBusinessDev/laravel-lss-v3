import { usePermission } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import React, { ReactNode } from 'react';

interface LayoutProps {
    children: ReactNode;
    actionNode?: ReactNode;
}

const NAV_LINKS = [
    {
        id: 'Task rating',
        label: 'Task rating',
        href: '/ratings/task-rating',
        permissions: ['manage ratings'],
    },
    {
        id: 'Behavioral form',
        label: 'Behavioral form',
        href: '/ratings/behavioral-form',
        permissions: ['manage ratings'],
    },
    {
        id: 'Behavioral setup',
        label: 'Behavioral setup',
        href: '/ratings/behavioral-setup',
        permissions: ['manage ratings', 'manage behavioral questions'],
    },
] as const;

export default function RatingsPrimaryLayout({
    children,
    actionNode,
}: LayoutProps) {
    const { can } = usePermission(); // Used to permission
    const { url } = usePage(); // Used to automatically highlight the active tab
    return (
        <>
            <div data-cy="settings-primary-layout-div-1">
                <div className="flex items-center justify-between gap-2">
                    <div>
                        <h1
                            className="text-3xl font-extrabold tracking-tight text-ink"
                            data-cy="settings-primary-layout-h1-settings"
                        >
                            Ratings
                        </h1>
                        <p
                            className="mt-1 mb-5 text-sm text-neutral-500"
                            data-cy="settings-primary-layout-p-manage-user-accounts-partner-schools-and"
                        >
                            Evaluate trainees on completed tasks and overall
                            behavior
                        </p>
                    </div>
                    <div>{actionNode}</div>
                </div>
                <div
                    className="lss-scrollbar mb-4 flex gap-1 overflow-x-auto border-b border-neutral-200"
                    data-cy="settings-primary-layout-div-4"
                >
                    {NAV_LINKS.map((link) => {
                        // 2. Filter tabs out dynamically based on user permissions
                        if (!link.permissions.every((p) => can(p))) return null;

                        // 3. Determine if the link is currently active
                        const isActive = url.startsWith(link.href);
                        return (
                            <Link
                                key={link.id}
                                href={link.href}
                                className={cn(
                                    '-mb-px flex h-11 items-center border-b-[3px] px-4 text-sm font-bold whitespace-nowrap transition-colors',
                                    isActive
                                        ? 'border-brand-500 text-brand-700'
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
        </>
    );
}
