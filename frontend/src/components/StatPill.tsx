import clsx from 'clsx';
import type { ReactNode } from 'react';

interface Props {
  icon?: ReactNode;
  label: string;
  value: string;
  tone?: 'default' | 'brand' | 'success' | 'warning';
  className?: string;
}

const toneStyles: Record<NonNullable<Props['tone']>, string> = {
  default:
    'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200',
  brand:
    'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-300',
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
  warning:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
};

/**
 * StatPill — compact label + value chip. Used in playlist hero metadata strip.
 */
export function StatPill({ icon, label, value, tone = 'default', className }: Props) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
        toneStyles[tone],
        className,
      )}
    >
      {icon && <span className="grid place-items-center opacity-80">{icon}</span>}
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
        {value}
      </span>
    </span>
  );
}
