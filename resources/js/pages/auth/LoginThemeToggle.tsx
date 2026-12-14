import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoginThemeToggleProps {
    dark: boolean;
    onToggle: () => void;
}

/** Round light/dark switch pinned to the top-right corner of the login page. */
export function LoginThemeToggle({ dark, onToggle }: LoginThemeToggleProps) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={cn(
                'absolute top-4 right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full border transition-colors',
                dark
                    ? 'border-neutral-600 bg-neutral-800 text-neutral-100 hover:bg-neutral-700'
                    : 'border-neutral-200 bg-white text-ink hover:bg-neutral-100',
            )}
        >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
    );
}
