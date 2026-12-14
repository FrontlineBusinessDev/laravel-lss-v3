import { ReactNode, useEffect } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
    maxWidth?: number;
    /** `soft` = redesigned look (rounded-3xl card, bigger title, 44px close). */
    variant?: 'default' | 'soft';
    /** Optional icon tile shown before the title (soft variant only). */
    icon?: ReactNode;
    'data-cy'?: string;
}
export function Modal({
    open,
    onClose,
    title,
    description,
    children,
    maxWidth = 440,
    variant = 'default',
    icon,
    'data-cy': dataCy = 'modal-div-2',
}: ModalProps) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);
    if (!open) return null;
    const soft = variant === 'soft';
    return createPortal(
        <div
            className="fixed inset-0 z-50 flex animate-fadeIn items-center justify-center bg-ink/45 p-4"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
            data-cy="modal-div-1"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                className={`lss-scrollbar max-h-[90vh] w-full animate-scaleIn overflow-y-auto bg-white shadow-modal ${soft ? 'rounded-3xl p-7' : 'rounded-lg p-6'}`}
                style={{
                    maxWidth,
                }}
                data-cy={dataCy}
            >
                <div
                    className="mb-1 flex items-start justify-between gap-4"
                    data-cy="modal-div-3"
                >
                    {soft && icon && (
                        <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white"
                            data-cy="modal-span-icon"
                        >
                            {icon}
                        </span>
                    )}
                    <h2
                        id="modal-title"
                        className={
                            soft
                                ? `min-w-0 flex-1 text-[22px] font-extrabold tracking-tight text-ink ${icon ? 'pt-2' : ''}`
                                : 'text-lg font-semibold text-ink'
                        }
                        data-cy="modal-h2-modal-title"
                    >
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        aria-label="Close dialog"
                        className={
                            soft
                                ? '-mt-2 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-brand-50'
                                : 'rounded-sm p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600'
                        }
                        data-cy="modal-button-close-dialog"
                    >
                        <X size={18} data-cy="modal-x-6" />
                    </button>
                </div>
                {description && (
                    <p
                        className={
                            soft
                                ? 'mb-5 text-[13px] text-neutral-500'
                                : 'mb-4 text-xs text-neutral-500'
                        }
                        data-cy="modal-p-7"
                    >
                        {description}
                    </p>
                )}
                {!description && <div className="mb-4" data-cy="modal-div-8" />}
                {children}
            </div>
        </div>,
        document.body,
    );
}
