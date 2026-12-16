import { Link, router, usePage } from '@inertiajs/react';
import { Settings as SettingsIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Dropdown } from '@/components/Dropdown';
import { usePermission } from '@/hooks/use-permissions';
import { cn } from '@/lib/utils';
import { SETTINGS_SECTIONS } from './settingsSections';

interface LayoutProps {
    children: ReactNode;
    actionNode?: ReactNode;
}

const NAV_LINKS = [
    {
        id: 'Users',
        label: 'Users',
        href: '/settings/users',
        permission: 'manage users',
    },
    {
        id: 'Partner schools',
        label: 'Partner Schools',
        href: '/settings/partner-schools',
        permission: 'manage settings partner schools',
    },
    {
        id: 'Academic',
        label: 'Academic',
        href: '/settings/academic',
        permission: 'manage settings academic',
    },
    {
        id: 'Rates',
        label: 'Rates',
        href: '/settings/rates',
        permission: 'manage settings rates',
    },
    {
        id: 'Leave categories',
        label: 'Leave Categories',
        href: '/settings/leave-categories',
        permission: 'manage leave',
    },
    {
        id: 'Payment methods',
        label: 'Payment Methods',
        href: '/settings/payment-methods',
        permission: 'manage settings payment methods',
    },
    {
        id: 'Import',
        label: 'Import',
        href: '/settings/import',
        // Admin/developer only — role-gated (not permission-gated) to match
        // the backend's deliberate `role:admin,developer` middleware.
        permission: null,
    },
] as const;

export default function SettingsPrimaryLayout({
    children,
    actionNode,
}: LayoutProps) {
    const { can, hasRole } = usePermission(); // Used to permission
    const { url } = usePage(); // Used to automatically highlight the active tab
    const section = SETTINGS_SECTIONS[url.split('?')[0]];
    const canImport = hasRole('admin') || hasRole('developer');

    const visibleLinks = NAV_LINKS.filter((link) =>
        link.permission === null ? canImport : can(link.permission),
    );
    const activeHref =
        visibleLinks.find((link) => url.startsWith(link.href))?.href ??
        visibleLinks[0]?.href;

    return (
        <>
            <div data-cy="settings-primary-layout-div-1">
                <div className="mb-4 flex items-center gap-3.5">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                        <SettingsIcon size={24} />
                    </span>
                    <div>
                        <h1 className="text-[26px] font-extrabold tracking-tight text-ink" data-cy="settings-primary-layout-h1-settings">
                            Settings
                        </h1>
                        <p className="text-sm text-neutral-500" data-cy="settings-primary-layout-p-manage-user-accounts-partner-schools-and">
                            Manage accounts, schools and the reference lists used across LS Admin.
                        </p>
                    </div>
                </div>
                <div
                    className="lss-scrollbar mb-4 hidden sm:flex sm:gap-1.5 sm:overflow-x-auto sm:overflow-y-hidden sm:border-b sm:border-neutral-200"
                    data-cy="settings-primary-layout-div-4"
                >
                    {visibleLinks.map((link) => {
                        const isActive = link.href === activeHref;

                        return (
                            <Link
                                key={link.id}
                                href={link.href}
                                className={cn(
                                    'flex h-11 items-center border-b-[3px] px-4 text-sm font-bold whitespace-nowrap transition-colors',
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
                <div className="mb-4 sm:hidden">
                    <Dropdown
                        options={visibleLinks.map((link) => ({
                            label: link.label,
                            value: link.href,
                        }))}
                        value={activeHref}
                        onChange={(href) => router.visit(href)}
                        data-cy="settings-primary-layout-dropdown-mobile"
                    />
                </div>
                {(section || actionNode) && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3" data-cy="settings-primary-layout-section">
                        <div className="min-w-0">
                            {section && <h2 className="text-lg font-extrabold text-ink">{section.title}</h2>}
                            {section && <p className="text-[13px] text-neutral-500">{section.desc}</p>}
                        </div>
                        {actionNode}
                    </div>
                )}
                {children}
            </div>
        </>
    );
}
