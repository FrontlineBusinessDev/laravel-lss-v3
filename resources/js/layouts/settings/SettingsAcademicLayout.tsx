import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SettingsSubNav } from '@/components/settings';
import { usePermission } from '@/hooks/use-permissions';

const NAV_LINKS = [
    { label: 'Industry', href: '/settings/academic/industry' },
    { label: 'Level', href: '/settings/academic/level' },
    { label: 'Program', href: '/settings/academic/program' },
    { label: 'Program Type', href: '/settings/academic/program-type' },
    { label: 'Learning Outcomes', href: '/settings/academic/learning-outcomes' },
] as const;

export default function SettingsAcademicLayout({ children }: { children: ReactNode }) {
    const { can } = usePermission();
    const { url } = usePage();
    const activeHref = NAV_LINKS.find((link) => url === link.href)?.href ?? NAV_LINKS[0].href;

    return (
        <>
            {can('manage settings academic') ? (
                <SettingsSubNav links={NAV_LINKS} activeHref={activeHref} data-cy="settings-academic-layout-div-1" />
            ) : (
                <div className="h-5" />
            )}
            {children}
        </>
    );
}
