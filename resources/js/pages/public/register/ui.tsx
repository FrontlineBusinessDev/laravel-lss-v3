import { Check, FileUp } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { STEPS } from './steps';

export const inputCls =
    'h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-base text-ink placeholder:text-neutral-400 transition-colors hover:border-neutral-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 sm:text-sm';
export const errorCls = 'border-danger-400 ring-2 ring-danger-100';

export function Field({
    label,
    error,
    optional,
    hint,
    children,
}: {
    label: string;
    error?: string;
    optional?: boolean;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div data-cy="index-div-1">
            <label
                className="mb-1.5 block text-sm font-semibold text-ink"
                data-cy="index-label-2"
            >
                {label}
                {optional && (
                    <span
                        className="font-normal text-neutral-500"
                        data-cy="index-span-3"
                    >
                        {' '}
                        (optional)
                    </span>
                )}
            </label>
            {children}
            {hint && !error && (
                <p className="mt-1 text-xs text-neutral-500">{hint}</p>
            )}
            {error && (
                <p
                    role="alert"
                    className="mt-1 text-xs font-medium text-danger-600"
                    data-cy="index-p-4"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

/** Upload tile: shows the chosen file name, keeps the native file input. */
export function FileField({
    file,
    onChange,
    error,
}: {
    file: File | null;
    onChange: (file: File | null) => void;
    error?: string;
}) {
    return (
        <label
            className={cn(
                'flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed bg-neutral-50 px-3.5 py-2.5 transition-colors hover:bg-brand-50',
                error ? 'border-danger-400' : 'border-neutral-300',
            )}
        >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                {file ? <Check size={18} /> : <FileUp size={18} />}
            </span>
            <span className="min-w-0 flex-1 text-sm">
                <span className="block truncate font-semibold text-ink">
                    {file ? file.name : 'Choose a file'}
                </span>
                <span className="block text-xs text-neutral-500">
                    {file ? 'Tap to replace' : 'PDF, DOC/DOCX, JPG or PNG'}
                </span>
            </span>
            <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                className="sr-only"
                data-cy="index-input-file"
            />
        </label>
    );
}

export function Shell({ children }: { children: ReactNode }) {
    return (
        <div
            className="flex min-h-screen items-start justify-center bg-neutral-50 p-4 sm:items-center sm:p-6"
            data-cy="index-div-5"
        >
            <div
                className="w-full max-w-2xl rounded-3xl border border-neutral-200 bg-white p-5 shadow-card sm:p-9"
                data-cy="index-div-6"
            >
                {children}
            </div>
        </div>
    );
}

export function RegisterHeader({
    code,
    program,
    setup,
}: {
    code: string;
    program: string;
    setup: string;
}) {
    return (
        <div
            className="mb-7 flex flex-col items-center text-center"
            data-cy="index-div-13"
        >
            <img
                src="/images/frontline-logo.webp"
                alt="Frontline business solutions"
                width={176}
                className="mb-2 block h-auto w-44 translate-x-[1%]"
            />
            <span className="rounded-pill bg-brand-500 py-1 pr-3 pl-[13px] text-[10px] font-semibold tracking-widest text-white">
                LEARNING SOLUTIONS
            </span>
            <h1
                className="mt-5 text-2xl font-extrabold tracking-tight text-ink"
                data-cy="index-h1-batch-registration"
            >
                Batch Registration
            </h1>
            <p className="mt-1 text-sm text-neutral-500" data-cy="index-p-17">
                {code} · {program} · {setup}
            </p>
        </div>
    );
}

export function Stepper({ current }: { current: number }) {
    return (
        <nav aria-label="Registration progress" className="mb-7">
            <ol className="flex items-center">
                {STEPS.map((step, i) => {
                    const done = i < current;
                    const active = i === current;

                    return (
                        <li
                            key={step.id}
                            className={cn(
                                'flex items-center',
                                i < STEPS.length - 1 && 'flex-1',
                            )}
                            aria-current={active ? 'step' : undefined}
                        >
                            <span className="flex flex-col items-center gap-1.5">
                                <span
                                    className={cn(
                                        'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-colors',
                                        done || active
                                            ? 'bg-brand-500 text-white'
                                            : 'bg-neutral-100 text-neutral-500',
                                        active && 'ring-4 ring-brand-100',
                                    )}
                                >
                                    {done ? <Check size={16} /> : i + 1}
                                </span>
                                <span
                                    className={cn(
                                        'text-xs font-semibold',
                                        active
                                            ? 'text-ink'
                                            : 'hidden text-neutral-500 sm:block',
                                    )}
                                >
                                    {step.label}
                                </span>
                            </span>
                            {i < STEPS.length - 1 && (
                                <span
                                    className={cn(
                                        'mx-2 mb-5 h-0.5 flex-1 rounded-full sm:mb-6',
                                        done
                                            ? 'bg-brand-500'
                                            : 'bg-neutral-200',
                                    )}
                                />
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
