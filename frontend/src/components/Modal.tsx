import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Optional accent eyebrow text shown above title (e.g. "New") */
  eyebrow?: string;
  /** Modal width preset. */
  width?: 'sm' | 'md' | 'lg';
}

const widthClasses = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  eyebrow,
  width = 'md',
}: Props) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    // Lock body scroll
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={clsx(
            'fixed inset-0 z-50 flex items-end justify-center sm:items-center',
            'bg-slate-950/40 backdrop-blur-md',
            'dark:bg-slate-950/60',
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.25, 1, 0.5, 1] }}
            className={clsx(
              'relative w-full bg-white text-slate-900',
              'rounded-t-3xl sm:rounded-2xl',
              'shadow-[0_30px_60px_-20px_rgb(15_23_42/0.35),0_8px_24px_-8px_rgb(15_23_42/0.18)]',
              'ring-1 ring-slate-900/5',
              'p-6 sm:p-7',
              'max-h-[92vh] overflow-y-auto',
              'dark:bg-slate-950 dark:text-slate-100 dark:ring-white/10',
              widthClasses[width],
            )}
          >
            {/* Drag handle (mobile sheet affordance) */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden dark:bg-slate-700" />

            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 pr-8">
              {eyebrow && (
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
                  {eyebrow}
                </p>
              )}
              <h2
                id="modal-title"
                className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50"
              >
                {title}
              </h2>
              {description && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              )}
            </div>

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
