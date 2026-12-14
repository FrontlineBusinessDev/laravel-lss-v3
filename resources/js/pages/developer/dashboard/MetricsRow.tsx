import type { LucideIcon } from 'lucide-react';
import { Activity, Eye, EyeOff, GraduationCap, UsersRound } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';
import type { AdminDashboardMetrics } from '@/types/modules/dashboard/admin-dashboard';

interface KpiTileProps {
    label: string;
    value: string | number;
    hint: string;
    icon: LucideIcon;
    loading: boolean;
    highlight?: boolean;
    footer?: React.ReactNode;
    action?: React.ReactNode;
}

function KpiTile({
    label,
    value,
    hint,
    icon: Icon,
    loading,
    highlight = false,
    footer,
    action,
}: KpiTileProps) {
    return (
        <div
            className={cn(
                'flex min-w-0 flex-col gap-3.5 rounded-[20px] p-5 shadow-card',
                highlight
                    ? 'bg-brand-500 text-white'
                    : 'border border-neutral-200 bg-white text-ink',
            )}
        >
            <div className="flex items-center justify-between">
                <span
                    className={cn(
                        'text-xs font-semibold',
                        highlight ? 'text-white' : 'text-neutral-500',
                    )}
                >
                    {label}
                </span>
                {action ?? (
                    <span
                        className={cn(
                            'flex h-9 w-9 items-center justify-center rounded-xl',
                            highlight
                                ? 'bg-[rgba(255,255,255,0.2)]'
                                : 'bg-brand-50 text-brand-600',
                        )}
                    >
                        <Icon size={18} strokeWidth={1.9} />
                    </span>
                )}
            </div>
            <div>
                {loading ? (
                    <span className="block h-9 w-20 animate-pulse rounded-lg bg-neutral-100" />
                ) : (
                    <div className="truncate text-4xl leading-none font-extrabold tracking-tight">
                        {value}
                    </div>
                )}
                <div
                    className={cn(
                        'mt-1.5 text-xs',
                        highlight
                            ? 'text-[rgba(255,255,255,0.9)]'
                            : 'text-neutral-500',
                    )}
                >
                    {hint}
                </div>
                {footer}
            </div>
        </div>
    );
}

function formatPHP(amount: number): string {
    return `₱${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

interface MetricsRowProps {
    metrics: AdminDashboardMetrics | null;
    loading: boolean;
    error: string | null;
}

/** Bento KPI row: batches, trainees, ongoing trainees and (maskable) total earnings. */
export function MetricsRow({ metrics, loading, error }: MetricsRowProps) {
    const [visible, setVisible] = useLocalStorage(
        'dashboard:earnings-visible',
        false,
    );
    const total = metrics?.total_batches ?? 0;
    const active = metrics?.active_batches ?? 0;
    const pct = total > 0 ? Math.max((active / total) * 100, 2) : 0;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiTile
                label="Total batches"
                value={total}
                loading={loading}
                icon={UsersRound}
                hint={error ?? `${active} currently active`}
                footer={
                    <div
                        role="img"
                        aria-label={`${active} of ${total} batches active`}
                        className="mt-3 h-1.5 rounded-full bg-brand-50"
                    >
                        <div
                            className="h-full rounded-full bg-brand-500"
                            style={{ width: `${pct}%` }}
                        />
                    </div>
                }
            />
            <KpiTile
                label="Total trainees"
                value={metrics?.total_trainees ?? 0}
                loading={loading}
                icon={GraduationCap}
                hint={error ?? 'Across all batches, all time'}
            />
            <KpiTile
                highlight
                label="Ongoing trainees"
                value={metrics?.ongoing_trainees ?? 0}
                loading={loading}
                icon={Activity}
                hint={error ?? `${active} active batches`}
            />
            <KpiTile
                label="Total earnings"
                value={
                    visible
                        ? formatPHP(metrics?.total_earnings ?? 0)
                        : '••••••••'
                }
                loading={loading}
                icon={visible ? Eye : EyeOff}
                hint="Trainee payments, year to date"
                action={
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? 'Hide amount' : 'Show amount'}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors hover:bg-brand-100"
                    >
                        {visible ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                }
            />
        </div>
    );
}
