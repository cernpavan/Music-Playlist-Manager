import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={clsx('skeleton', className)} aria-hidden="true" />;
}

export function PlaylistCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <Skeleton className="mb-4 h-36 w-full rounded-xl" />
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="mt-2 h-3 w-4/5" />
      <div className="mt-5 flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}

export function PlaylistCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <PlaylistCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function SongRowSkeleton() {
  return (
    <li className="flex items-center gap-4 border-b border-slate-100 px-5 py-3.5 last:border-b-0 dark:border-slate-800/80">
      <Skeleton className="h-3 w-4" />
      <Skeleton className="h-11 w-11 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-2.5 w-1/4" />
      </div>
      <Skeleton className="hidden h-3 w-10 sm:block" />
    </li>
  );
}

export function SongListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
      {Array.from({ length: rows }, (_, i) => (
        <SongRowSkeleton key={i} />
      ))}
    </ul>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <Skeleton className="mb-5 h-4 w-32" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
