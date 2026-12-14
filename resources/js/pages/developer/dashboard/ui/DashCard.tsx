import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DashCardProps {
    title: string;
    icon?: LucideIcon;
    children: ReactNode;
    className?: string;
    /** Padding is dropped so list rows can run edge to edge with dividers. */
    flush?: boolean;
}

/** Rounded surface shared by every redesigned admin dashboard section. */
export function DashCard({
    title,
    icon: Icon,
    children,
    className,
    flush = false,
}: DashCardProps) {
    return (
        <section
            aria-label={title}
            className={cn(
                'flex min-w-0 flex-col rounded-2xl border border-neutral-200 bg-white shadow-card',
                flush ? 'pt-5' : 'p-5',
                className,
            )}
        >
            <h2
                className={cn(
                    'flex items-center gap-2 text-base font-bold text-ink',
                    flush && 'px-5 pb-2',
                )}
            >
                {Icon && <Icon size={16} className="text-brand-500" />}
                {title}
            </h2>
            {children}
        </section>
    );
}

interface DashCardStateProps {
    isLoading: boolean;
    error: string | null;
    isEmpty: boolean;
    emptyMessage: string;
    children: ReactNode;
}

/** Loading / error / empty handling for the body of a DashCard. */
export function DashCardState({
    isLoading,
    error,
    isEmpty,
    emptyMessage,
    children,
}: DashCardStateProps) {
    if (isLoading) {
        return (
            <div className="mt-3 flex animate-pulse flex-col gap-2.5 px-5 pb-5">
                <span className="h-3.5 w-3/4 rounded bg-neutral-100" />
                <span className="h-3.5 w-1/2 rounded bg-neutral-100" />
                <span className="h-3.5 w-2/3 rounded bg-neutral-100" />
            </div>
        );
    }

    if (error) {
        return (
            <p className="text-danger-700 mx-5 mt-3 mb-5 rounded-lg bg-danger-50 px-3 py-2 text-xs">
                {error}
            </p>
        );
    }

    if (isEmpty) {
        return (
            <p className="mt-1 px-5 pb-5 text-sm text-neutral-500">
                {emptyMessage}
            </p>
        );
    }

    return <>{children}</>;
}

/** Small circular initials avatar used in dashboard lists. */
export function InitialsAvatar({ name }: { name: string }) {
    const words = name.split(' ').filter(Boolean);
    const initials = [words[0], words.length > 1 ? words[words.length - 1] : '']
        .map((w) => (w ? w[0].toUpperCase() : ''))
        .join('');

    return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600">
            {initials}
        </span>
    );
}
