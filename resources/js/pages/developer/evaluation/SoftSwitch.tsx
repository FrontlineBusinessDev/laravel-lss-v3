import { cn } from '@/lib/utils';

/** 44×24 toggle (design spec) inside a 52×44 touch target. */
export function SoftSwitch({
    checked,
    onChange,
    ariaLabel,
    title,
    disabled,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    ariaLabel: string;
    title?: string;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={ariaLabel}
            title={title}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className="flex h-11 w-[52px] shrink-0 items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
        >
            <span
                className={cn(
                    'relative h-6 w-11 rounded-xl transition-colors',
                    checked ? 'bg-brand-500' : 'bg-neutral-300',
                )}
            >
                <span
                    className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-[10px] bg-white shadow transition-[left]',
                        checked ? 'left-[22px]' : 'left-0.5',
                    )}
                />
            </span>
        </button>
    );
}
