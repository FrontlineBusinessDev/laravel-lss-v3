import { useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Link } from '@/lib/router-compat';
import { cn } from '@/lib/utils';
import { LoginHero } from './LoginHero';
import { LoginThemeToggle } from './LoginThemeToggle';

const INPUT_BASE =
    'h-12 w-full rounded-[14px] border px-4 text-[15px] transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 focus:outline-none';

/** Light/dark class sets; the app has no global dark theme, so the login page owns its own. */
const THEME = {
    light: {
        page: 'bg-neutral-50',
        card: 'border-neutral-200 bg-white',
        heading: 'text-ink',
        muted: 'text-neutral-500',
        label: 'text-ink',
        input: 'border-neutral-200 bg-white text-ink placeholder:text-neutral-400 hover:border-neutral-300',
        eye: 'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600',
        link: 'text-brand-600 hover:text-brand-700',
    },
    dark: {
        page: 'bg-neutral-900',
        card: 'border-neutral-700 bg-neutral-800',
        heading: 'text-white',
        muted: 'text-neutral-400',
        label: 'text-neutral-100',
        input: 'border-neutral-600 bg-neutral-700 text-white placeholder:text-neutral-400 hover:border-neutral-500',
        eye: 'text-neutral-400 hover:bg-neutral-600 hover:text-neutral-100',
        link: 'text-brand-300 hover:text-brand-200',
    },
};

export default function LoginPage({ status }: { status?: string }) {
    const [showPassword, setShowPassword] = useState(false);
    const [dark, setDark] = useLocalStorage('login:dark', false);
    const t = dark ? THEME.dark : THEME.light;
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });
    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        post('/login');
    }

    return (
        <div
            className={cn(
                'relative flex min-h-screen transition-colors duration-300',
                t.page,
            )}
            data-cy="login-auth-layout-1"
        >
            <LoginThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
            <LoginHero dark={dark} />
            <main className="flex min-w-0 flex-1 items-center justify-center px-4 py-10 sm:px-8">
                <div
                    className={cn(
                        'w-full max-w-100 animate-scaleIn rounded-[28px] border p-8 shadow-card transition-colors duration-300 sm:p-9',
                        t.card,
                    )}
                >
                    <div
                        className="mb-6 flex flex-col items-center gap-3"
                        data-cy="logo-div-2"
                    >
                        <img
                            src={
                                dark
                                    ? '/images/frontline-logo-white.webp'
                                    : '/images/frontline-logo.webp'
                            }
                            alt="Frontline business solutions"
                            width={208}
                            className="block h-auto w-52 translate-x-[1%]"
                        />
                        <span className="rounded-pill bg-brand-500 py-1 pr-3 pl-[13px] text-[10px] font-semibold tracking-widest text-white">
                            LEARNING SOLUTIONS
                        </span>
                    </div>
                    <h1
                        className={cn(
                            'text-2xl font-extrabold tracking-tight',
                            t.heading,
                        )}
                        data-cy="login-h1-log-in-to-your-account"
                    >
                        Log in to your account
                    </h1>
                    <p
                        className={cn('mt-1.5 mb-6 text-sm', t.muted)}
                        data-cy="login-p-enter-your-credentials-to-continue"
                    >
                        Enter your credentials to continue.
                    </p>

                    {status && (
                        <div
                            className="mb-4 rounded-xl bg-success-50 px-3.5 py-2.5 text-center text-xs font-semibold text-success-600"
                            data-cy="login-div-4"
                        >
                            {status}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-5"
                        data-cy="login-form-submit"
                    >
                        <div data-cy="login-div-6">
                            <label
                                htmlFor="email"
                                className={cn(
                                    'mb-1.5 block text-[13px] font-bold',
                                    t.label,
                                )}
                                data-cy="login-label-email"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                autoFocus
                                value={data.email}
                                onChange={(e) =>
                                    setData('email', e.target.value)
                                }
                                placeholder="name@frontlinebusiness.com.ph"
                                aria-invalid={!!errors.email}
                                className={cn(INPUT_BASE, t.input)}
                                data-cy="login-input-email"
                            />
                            {errors.email && (
                                <p
                                    className="mt-1.5 text-xs font-medium text-danger-400"
                                    data-cy="login-p-9"
                                >
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div data-cy="login-div-10">
                            <label
                                htmlFor="password"
                                className={cn(
                                    'mb-1.5 block text-[13px] font-bold',
                                    t.label,
                                )}
                                data-cy="login-label-password"
                            >
                                Password
                            </label>
                            <div className="relative" data-cy="login-div-12">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    aria-invalid={!!errors.password}
                                    className={cn(INPUT_BASE, t.input, 'pr-12')}
                                    data-cy="login-input-enter-your-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    className={cn(
                                        'absolute top-1/2 right-1.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl transition-colors',
                                        t.eye,
                                    )}
                                    data-cy="login-button-button"
                                >
                                    {showPassword ? (
                                        <EyeOff
                                            size={18}
                                            data-cy="login-eye-off-15"
                                        />
                                    ) : (
                                        <Eye size={18} data-cy="login-eye-16" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p
                                    className="mt-1.5 text-xs font-medium text-danger-400"
                                    data-cy="login-p-17"
                                >
                                    {errors.password}
                                </p>
                            )}
                            <div
                                className="mt-1.5 text-right"
                                data-cy="login-div-18"
                            >
                                <Link
                                    to="/forgot-password"
                                    className={cn(
                                        'inline-flex min-h-8 items-center text-[13px] font-bold transition-colors',
                                        t.link,
                                    )}
                                    data-cy="login-link-forgot-password"
                                >
                                    Forgot password?
                                </Link>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={processing}
                            className="h-12 w-full rounded-[14px] text-[15px] font-bold shadow-card"
                            data-cy="login-button-submit"
                        >
                            {processing ? 'Logging in…' : 'Log in'}
                        </Button>
                    </form>
                </div>
            </main>
        </div>
    );
}
