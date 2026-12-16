import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SettingsSubNav } from '@/components/settings';
import { usePermission } from '@/hooks/use-permissions';

const NAV_LINKS = [
    { label: 'Users', href: '/settings/users' },
    { label: 'Roles', href: '/settings/roles' },
] as const;

export default function SettingsUsersLayout({ children }: { children: ReactNode }) {
    const { can } = usePermission();
    const { url } = usePage();
    const activeHref = NAV_LINKS.find((link) => url.startsWith(link.href))?.href ?? NAV_LINKS[0].href;

    return (
        <>
            {can('manage users') && can('manage roles') ? (
                <SettingsSubNav links={NAV_LINKS} activeHref={activeHref} data-cy="settings-users-layout-div-1" />
            ) : (
                <div className="h-5" />
            )}
            {children}
        </>
    );
}
