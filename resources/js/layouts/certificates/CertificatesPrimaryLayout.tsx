import { cn } from '@/lib/utils';
import { Link, usePage } from '@inertiajs/react';
import { ReactNode } from 'react';

interface LayoutProps {
    children: ReactNode;
    actionNode?: ReactNode;
}

const NAV_LINKS = [
    { id: 'Trainees', label: 'Trainees', href: '/certificates/trainees' },
    { id: 'Seminar', label: 'Seminar', href: '/certificates/seminar' },
    { id: 'Citations', label: 'Citations', href: '/certificates/citations' },
    { id: 'Templates', label: 'Templates', href: '/certificates/templates' },
] as const;

export default function CertificatesPrimaryLayout({
    children,
    actionNode,
}: LayoutProps) {
    const { url } = usePage();

    return (
        <div data-cy="certificates-primary-layout-div-1">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1
                        className="text-3xl font-extrabold tracking-tight text-ink"
                        data-cy="certificates-primary-layout-h1-certificates"
                    >
                        Certificates
                    </h1>
                    <p
                        className="mt-1 text-sm text-neutral-500"
                        data-cy="certificates-primary-layout-p-subtitle"
                    >
                        Issue and manage trainee and seminar certificates, and
                        design reusable citations
                    </p>
                </div>
                <div>{actionNode}</div>
            </div>
            <div
                className="mb-5 flex flex-wrap gap-1.5 border-b border-neutral-200"
                data-cy="certificates-primary-layout-div-4"
            >
                {NAV_LINKS.map((link) => {
                    const isActive = url.startsWith(link.href);
                    return (
                        <Link
                            key={link.id}
                            href={link.href}
                            className={cn(
                                '-mb-px inline-flex h-[46px] items-center border-b-[3px] px-4 text-sm font-bold whitespace-nowrap transition-colors',
                                isActive
                                    ? 'border-brand-500 text-brand-600'
                                    : 'border-transparent text-neutral-500 hover:text-ink',
                            )}
                            data-cy="certificates-primary-layout-link-nav"
                        >
                            {link.label}
                        </Link>
                    );
                })}
            </div>
            {children}
        </div>
    );
}
