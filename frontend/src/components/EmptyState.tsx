import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center sm:py-20 dark:border-slate-800 dark:bg-slate-900/60"
    >
      {/* Soft gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-0 opacity-60 dark:opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgb(167 139 250 / 0.18), transparent 55%)',
        }}
      />
      <div className="relative">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25 ring-1 ring-white/30">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {title}
        </h3>
        {description && (
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
        {action && <div className="mt-6">{action}</div>}
      </div>
    </motion.div>
  );
}
