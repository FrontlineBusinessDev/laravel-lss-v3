import { Skeleton } from '@/components/Skeleton';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  tone?: 'default' | 'warning' | 'success' | 'accent';
  hint?: string;
  className?: string;
  loading?: boolean;
  /** `tile` is the larger rounded KPI tile with an icon chip. */
  variant?: 'compact' | 'tile';
}
const TONE_TEXT: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-ink',
  warning: 'text-warning-800',
  success: 'text-success-800',
  accent: 'text-brand-600'
};
/** Static stand-in shown while loading. */
function StatFixture() {
  return (
    <>
      <span className="mt-1.5 block h-6 w-14 rounded bg-neutral-200 sm:h-7" />
      <span className="mt-1 block h-3 w-24 rounded bg-neutral-100" />
    </>
  );
}
export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'default',
  hint,
  className,
  loading = false,
  variant = 'compact'
}: StatCardProps) {
  if (variant === 'tile') {
    return (
      <div className={cn('flex min-w-0 flex-col gap-3 rounded-[20px] border border-neutral-200 bg-white p-5 shadow-card', className)} data-cy="stat-card-tile">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-xs font-semibold text-neutral-500">{label}</span>
          {Icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Icon size={18} strokeWidth={1.9} />
            </span>
          )}
        </div>
        <Skeleton loading={loading} fixture={<StatFixture />}>
          <div className={cn('truncate text-3xl leading-none font-extrabold tracking-tight', TONE_TEXT[tone])} title={String(value)}>{value}</div>
          {hint && <div className="mt-1.5 text-xs text-neutral-500">{hint}</div>}
        </Skeleton>
      </div>
    );
  }

  return <div className={cn('group min-w-0 rounded-lg border border-neutral-200 bg-white p-3.5 transition-colors duration-150 hover:border-neutral-300', className)} data-cy="stat-card-div-1">
      <div className="flex items-start justify-between gap-2" data-cy="stat-card-div-2">
        <span className="min-w-0 truncate text-xs text-neutral-500" data-cy="stat-card-span-3">{label}</span>
        {Icon && <Icon size={15} strokeWidth={2} className="shrink-0 text-neutral-400 transition-colors group-hover:text-brand-500" data-cy="stat-card-icon-4" />}
      </div>
      <Skeleton loading={loading} fixture={<StatFixture />}>
        <div className={cn('mt-1.5 truncate text-lg font-semibold sm:text-xl', TONE_TEXT[tone])} title={String(value)} data-cy="stat-card-div-5">{value}</div>
        {hint && <div className="mt-1 text-xs text-neutral-500" data-cy="stat-card-div-6">{hint}</div>}
      </Skeleton>
    </div>;
}
