import type { ReactNode } from 'react';

interface SkeletonProps {
    loading: boolean;
    /** Static placeholder shown while `loading` is true. */
    fixture: ReactNode;
    children: ReactNode;
}

/** Swaps `children` for a pulsing `fixture` placeholder while `loading`. */
export function Skeleton({ loading, fixture, children }: SkeletonProps) {
    if (!loading) {
        return <>{children}</>;
    }

    return (
        <div
            className="animate-pulse"
            role="status"
            aria-busy="true"
            aria-label="Loading"
        >
            {fixture}
        </div>
    );
}
