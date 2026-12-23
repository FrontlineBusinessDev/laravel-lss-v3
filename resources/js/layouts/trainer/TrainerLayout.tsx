import { ReactNode } from 'react';

interface TrainerLayoutProps {
    title: string;
    description?: string;
    actionNode?: ReactNode;
    children: ReactNode;
}

export default function TrainerLayout({ title, description, actionNode, children }: TrainerLayoutProps) {
    return (
        <div data-cy="trainer-layout-div-1">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight text-ink" data-cy="trainer-layout-h1-title">
                        {title}
                    </h1>
                    {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
                </div>
                {actionNode}
            </div>
            {children}
        </div>
    );
}
