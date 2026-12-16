import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SettingsSubNav } from '@/components/settings';

const NAV_LINKS = [
    { label: 'Default Rates', href: '/settings/rates' },
    { label: 'Hours Discounts', href: '/settings/rates/hours-discounts' },
    { label: 'Group Discounts', href: '/settings/rates/group-discounts' },
] as const;

export default function SettingsRatesLayout({ children }: { children: ReactNode }) {
    const path = usePage().url.split('?')[0];
    const activeHref = NAV_LINKS.find((link) => path === link.href)?.href ?? NAV_LINKS[0].href;

    return (
        <>
            <SettingsSubNav links={NAV_LINKS} activeHref={activeHref} data-cy="settings-academic-rates-layout-div-1" />
            {children}
        </>
    );
}
