import { Link, router } from '@inertiajs/react';
import { Dropdown } from '@/components/Dropdown';
import { cn } from '@/lib/utils';

interface SettingsSubNavProps {
    links: readonly { label: string; href: string }[];
    activeHref: string;
    'data-cy'?: string;
}

/** Segmented "section views" switcher under the Settings tabs; a dropdown on mobile. */
export function SettingsSubNav({ links, activeHref, 'data-cy': dataCy = 'settings-sub-nav' }: SettingsSubNavProps) {
    return (
        <>
            <div role="group" aria-label="Section views" className="mb-4 hidden w-fit max-w-full flex-wrap gap-1 rounded-pill border border-neutral-200 bg-neutral-50 p-[3px] sm:flex" data-cy={dataCy}>
                {links.map((link) => {
                    const on = link.href === activeHref;

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={on ? 'page' : undefined}
                            className={cn(
                                'inline-flex h-[38px] items-center rounded-pill px-3.5 text-[13px] font-bold whitespace-nowrap transition-colors',
                                on ? 'bg-brand-500 text-white' : 'text-neutral-500 hover:text-ink',
                            )}
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </div>
            <div className="mb-4 sm:hidden">
                <Dropdown
                    options={links.map((l) => ({ label: l.label, value: l.href }))}
                    value={activeHref}
                    onChange={(href) => router.visit(href)}
                    variant="pill"
                    data-cy={`${dataCy}-mobile`}
                />
            </div>
        </>
    );
}
