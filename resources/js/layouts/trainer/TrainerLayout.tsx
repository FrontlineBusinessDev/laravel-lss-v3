import { ReactNode } from 'react';

interface TrainerLayoutProps {
    title: string;
    description?: string;
    children: ReactNode;
}

export default function TrainerLayout({ title, description, children }: TrainerLayoutProps) {
    return (
        <div data-cy="trainer-layout-div-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink" data-cy="trainer-layout-h1-title">
                {title}
            </h1>
            {description ? <p className="mt-1 mb-5 text-sm text-neutral-500">{description}</p> : <div className="mb-5" />}
            {children}
        </div>
    );
}
