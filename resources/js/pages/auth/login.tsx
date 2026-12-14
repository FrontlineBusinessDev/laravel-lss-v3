import { useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/Button';
import { LogoLockup } from '@/components/Logo';
import { Link } from '@/lib/router-compat';
import { LoginHero } from './LoginHero';

const INPUT_CLASS =
    'h-12 w-full rounded-[14px] border border-neutral-200 bg-white px-4 text-[15px] text-ink transition-colors placeholder:text-neutral-400 hover:border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none';

export default function LoginPage({ status }: { status?: string }) {
    const [showPassword, setShowPassword] = useState(false);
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
            className="flex min-h-screen bg-neutral-50"
            data-cy="login-auth-layout-1"
        >
            <LoginHero />
            <main className="flex min-w-0 flex-1 items-center justify-center px-4 py-10 sm:px-8">
                <div className="w-full max-w-100 animate-scaleIn rounded-[28px] border border-neutral-200 bg-white p-8 shadow-card sm:p-9">
                    <div className="mb-6 flex justify-center">
                        <LogoLockup />
                    </div>
                    <h1
                        className="text-2xl font-extrabold tracking-tight text-ink"
                        data-cy="login-h1-log-in-to-your-account"
                    >
                        Log in to your account
                    </h1>
                    <p
                        className="mt-1.5 mb-6 text-sm text-neutral-500"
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
                                className="mb-1.5 block text-[13px] font-bold text-ink"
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
                                className={INPUT_CLASS}
                                data-cy="login-input-email"
                            />
                            {errors.email && (
                                <p
                                    className="mt-1.5 text-xs font-medium text-danger-600"
                                    data-cy="login-p-9"
                                >
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div data-cy="login-div-10">
                            <label
                                htmlFor="password"
                                className="mb-1.5 block text-[13px] font-bold text-ink"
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
                                    className={`${INPUT_CLASS} pr-12`}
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
                                    className="absolute top-1/2 right-1.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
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
                                    className="mt-1.5 text-xs font-medium text-danger-600"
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
                                    className="inline-flex min-h-8 items-center text-[13px] font-bold text-brand-600 transition-colors hover:text-brand-700"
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
