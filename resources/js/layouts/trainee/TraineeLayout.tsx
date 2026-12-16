import { ReactNode } from 'react';

interface TraineeLayoutProps {
    title: string;
    description?: string;
    actionNode?: ReactNode;
    children: ReactNode;
}

export default function TraineeLayout({
    title,
    description,
    actionNode,
    children,
}: TraineeLayoutProps) {
    return (
        <div data-cy="trainee-layout-div-1">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1
                        className="text-3xl font-extrabold tracking-tight text-ink"
                        data-cy="trainee-layout-h1-title"
                    >
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-sm text-neutral-500">
                            {description}
                        </p>
                    )}
                </div>
                {actionNode && actionNode}
            </div>
            {children}
        </div>
    );
}
