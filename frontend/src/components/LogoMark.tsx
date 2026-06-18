import clsx from 'clsx';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  withWordmark?: boolean;
  className?: string;
}

const sizes = {
  sm: { box: 'h-7 w-7', icon: 14, label: 'text-sm' },
  md: { box: 'h-9 w-9', icon: 18, label: 'text-[15px]' },
  lg: { box: 'h-11 w-11', icon: 22, label: 'text-base' },
} as const;

/**
 * LogoMark — refined wordmark + glyph used in headers and hero.
 * Uses an inline SVG instead of a Lucide icon for a more bespoke feel.
 */
export function LogoMark({ size = 'md', withWordmark = true, className }: Props) {
  const s = sizes[size];
  return (
    <span className={clsx('inline-flex items-center gap-2', className)}>
      <span
        className={clsx(
          'relative grid place-items-center overflow-hidden rounded-[10px]',
          'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900',
          'shadow-[0_1px_2px_rgb(15_23_42/0.18),inset_0_1px_0_rgb(255_255_255/0.10)]',
          'ring-1 ring-slate-900/5',
          'dark:from-white dark:via-slate-100 dark:to-white dark:ring-white/10',
          s.box,
        )}
        aria-hidden="true"
      >
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-white dark:text-slate-900"
        >
          <defs>
            <linearGradient id="lm-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#a78bfa" />
              <stop offset="1" stopColor="#f0abfc" />
            </linearGradient>
          </defs>
          {/* Stylised bars forming a 'play / equaliser' mark */}
          <rect x="5" y="9" width="2.6" height="6" rx="1.3" fill="url(#lm-grad)" />
          <rect x="10.7" y="5.5" width="2.6" height="13" rx="1.3" fill="currentColor" />
          <rect x="16.4" y="11" width="2.6" height="2.5" rx="1.25" fill="url(#lm-grad)" />
        </svg>
      </span>
      {withWordmark && (
        <span
          className={clsx(
            'font-semibold tracking-tight text-slate-900 dark:text-slate-50',
            s.label,
          )}
        >
          Smart Playlist
        </span>
      )}
    </span>
  );
}
