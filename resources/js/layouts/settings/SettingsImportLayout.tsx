import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SettingsSubNav } from '@/components/settings';

const NAV_LINKS = [
    { label: 'Import', href: '/settings/import' },
    { label: 'Logs', href: '/settings/import/logs' },
] as const;

export default function SettingsImportLayout({ children }: { children: ReactNode }) {
    const path = usePage().url.split('?')[0];
    const activeHref = NAV_LINKS.find((link) => path === link.href)?.href ?? NAV_LINKS[0].href;

    return (
        <>
            <SettingsSubNav links={NAV_LINKS} activeHref={activeHref} data-cy="settings-import-layout-div-1" />
            {children}
        </>
    );
}
