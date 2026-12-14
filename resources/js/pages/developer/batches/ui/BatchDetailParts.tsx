import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Briefcase,
    Check,
    Copy,
    GraduationCap,
    Hash,
    Link2,
    Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { StatusKind } from '@/types/reusable/status-kind';
import { BatchStatusPill } from './BatchParts';

export const PILL_BTN =
    'inline-flex h-11 items-center gap-2 rounded-pill px-4 text-sm font-semibold transition-colors disabled:opacity-60';
export const PILL_SECONDARY = `${PILL_BTN} border border-neutral-200 bg-white text-ink hover:bg-brand-50`;
export const PILL_DANGER = `${PILL_BTN} border border-danger-600 bg-transparent font-bold text-danger-600 hover:bg-danger-50`;
export const PILL_PRIMARY = `${PILL_BTN} bg-brand-500 font-bold text-white hover:bg-brand-600`;

export function BackToBatches() {
    return (
        <Link
            href="/batches"
            className="mb-2 flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-neutral-500 transition-colors hover:text-ink"
            data-cy="batch-detail-layout-link-batches"
        >
            <ArrowLeft size={16} />
            Back to batches
        </Link>
    );
}

/** Title card: batch code, status pill, meta line and the action buttons. */
export function BatchHeaderCard({
    code,
    status,
    meta,
    actions,
}: {
    code: string;
    status: StatusKind;
    meta: string;
    actions: ReactNode;
}) {
    return (
        <header className="relative mb-4 flex flex-wrap items-start justify-between gap-4 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-6 shadow-card">
            <span className="pointer-events-none absolute -top-20 -right-14 h-56 w-56 rounded-full border-2 border-brand-500/20" />
            <span className="pointer-events-none absolute -top-8 right-2 h-36 w-36 rounded-full border-2 border-brand-500/20" />
            <div className="relative min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-extrabold tracking-tight text-ink">
                        {code}
                    </h1>
                    <BatchStatusPill status={status} />
                </div>
                <p className="mt-1.5 text-sm text-neutral-500">{meta}</p>
            </div>
            <div className="relative flex flex-wrap items-center gap-2">
                {actions}
            </div>
        </header>
    );
}

function InfoCard({
    icon: Icon,
    label,
    highlight = false,
    children,
}: {
    icon: typeof Hash;
    label: string;
    highlight?: boolean;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'flex flex-col gap-2.5 rounded-[20px] p-5',
                highlight
                    ? 'bg-brand-500 text-white'
                    : 'border border-neutral-200 bg-white shadow-card',
            )}
        >
            <span
                className={cn(
                    'flex items-center gap-2 text-[13px] font-semibold',
                    !highlight && 'text-neutral-500',
                )}
            >
                <Icon size={16} />
                {label}
            </span>
            {children}
        </div>
    );
}

export function BatchInfoCards({
    code,
    trainees,
    industry,
    program,
}: {
    code: string;
    trainees: number;
    industry: string;
    program: string;
}) {
    return (
        <section
            aria-label="Batch details"
            className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
            <InfoCard icon={Hash} label="Batch number">
                <span className="text-xl font-extrabold text-ink">{code}</span>
            </InfoCard>
            <InfoCard icon={Users} label="Trainees" highlight>
                <span className="text-3xl leading-none font-extrabold">
                    {trainees}
                </span>
            </InfoCard>
            <InfoCard icon={Briefcase} label="Industry">
                <span className="text-base font-bold text-ink">{industry}</span>
            </InfoCard>
            <InfoCard icon={GraduationCap} label="Program type">
                <span className="text-base font-bold text-ink">{program}</span>
            </InfoCard>
        </section>
    );
}

export function RegistrationLinkCard({
    url,
    copied,
    onCopy,
}: {
    url: string;
    copied: boolean;
    onCopy: () => void;
}) {
    return (
        <section
            aria-label="Registration link"
            className="mb-4 flex flex-col gap-3 rounded-[20px] border border-neutral-200 bg-brand-50 p-5"
        >
            <div className="flex items-center gap-2 text-[13px] font-bold text-brand-700">
                <Link2 size={16} />
                Registration link
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
                <code className="flex min-h-11 min-w-0 flex-1 basis-80 items-center rounded-xl border border-neutral-200 bg-white px-3.5 font-mono text-[13px] break-all text-ink">
                    {url}
                </code>
                <button
                    type="button"
                    onClick={onCopy}
                    className={PILL_PRIMARY}
                    data-cy="batch-detail-layout-button-copy"
                >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copied' : 'Copy link'}
                </button>
            </div>
            <p className="text-[13px] text-neutral-500">
                Trainees who open this link land on the registration form and
                are automatically associated with this batch.
            </p>
        </section>
    );
}

export function BatchTabBar({
    tabs,
    path,
}: {
    tabs: { label: string; href: string }[];
    path: string;
}) {
    return (
        <div
            role="tablist"
            className="mb-4 hidden gap-1 border-b border-neutral-200 sm:flex"
        >
            {tabs.map((t) => {
                const active = path === t.href;

                return (
                    <Link
                        key={t.href}
                        href={t.href}
                        role="tab"
                        aria-selected={active}
                        className={cn(
                            '-mb-px flex h-11 items-center border-b-[3px] px-4 text-sm font-bold transition-colors',
                            active
                                ? 'border-brand-500 text-brand-700'
                                : 'border-transparent text-neutral-500 hover:text-ink',
                        )}
                        data-cy="batch-detail-layout-link-t-href"
                    >
                        {t.label}
                    </Link>
                );
            })}
        </div>
    );
}
