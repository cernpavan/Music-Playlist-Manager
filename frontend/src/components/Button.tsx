import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Render an inset shimmer on hover (primary only). */
  shimmer?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary: [
    'bg-slate-900 text-white border border-slate-900',
    'hover:bg-slate-800 hover:border-slate-800',
    'active:translate-y-[1px]',
    'shadow-[0_1px_2px_rgb(15_23_42/0.18),inset_0_1px_0_rgb(255_255_255/0.12)]',
    'dark:bg-white dark:text-slate-900 dark:border-white',
    'dark:hover:bg-slate-100 dark:hover:border-slate-100',
  ].join(' '),
  secondary: [
    'bg-white text-slate-800 border border-slate-200',
    'hover:bg-slate-50 hover:border-slate-300',
    'shadow-[0_1px_2px_rgb(15_23_42/0.04)]',
    'dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700/80',
    'dark:hover:bg-slate-800 dark:hover:border-slate-600',
  ].join(' '),
  tertiary: [
    'bg-transparent text-slate-700 border border-transparent',
    'hover:bg-slate-100 hover:text-slate-900',
    'dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  ].join(' '),
  danger: [
    'bg-red-600 text-white border border-red-600',
    'hover:bg-red-700 hover:border-red-700',
    'active:translate-y-[1px]',
    'shadow-[0_1px_2px_rgb(127_29_29/0.25),inset_0_1px_0_rgb(255_255_255/0.14)]',
    'dark:bg-red-500 dark:border-red-500 dark:hover:bg-red-400',
  ].join(' '),
  ghost: [
    'bg-transparent text-slate-600 border border-transparent',
    'hover:bg-slate-100 hover:text-slate-900',
    'dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  ].join(' '),
};

const sizeStyles: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  lg: 'h-11 px-5 text-[15px] gap-2 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  {
    variant = 'primary',
    size = 'md',
    shimmer = false,
    className,
    type = 'button',
    ...rest
  },
  ref,
) {
  const enableSheen = shimmer && variant === 'primary';
  return (
    <button
      ref={ref}
      type={type}
      className={clsx(
        'inline-flex select-none items-center justify-center font-medium tracking-tight',
        'transition-all duration-150 ease-out',
        'focus-visible:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0',
        enableSheen && 'btn-sheen',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...rest}
    />
  );
});
