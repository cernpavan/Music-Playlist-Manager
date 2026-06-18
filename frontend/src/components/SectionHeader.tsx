import type { ReactNode } from 'react';
import clsx from 'clsx';

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  actions?: ReactNode;
  className?: string;
}

/**
 * SectionHeader — consistent eyebrow + title + subtitle pattern used across
 * marketing and app sections. Generous whitespace, big headline.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  actions,
  className,
}: Props) {
  const isCenter = align === 'center';
  return (
    <div
      className={clsx(
        'flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between',
        isCenter && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={clsx('max-w-2xl', isCenter && 'mx-auto')}>
        {eyebrow && (
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-balance text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
