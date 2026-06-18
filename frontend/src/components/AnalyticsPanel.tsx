import { BarChart3, Clock, Music, Sparkles, TrendingUp, Users } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import type { PlaylistAnalytics, SourceType } from '../types';
import { formatDuration, formatDurationLong, formatRelative } from '../lib/format';

interface Props {
  analytics: PlaylistAnalytics;
}

const SOURCE_LABELS: Record<SourceType, string> = {
  manual: 'Manual',
  youtube: 'YouTube',
  spotify: 'Spotify',
  ai: 'AI',
};

const SOURCE_COLORS: Record<SourceType, string> = {
  manual: 'bg-slate-400',
  youtube: 'bg-red-500',
  spotify: 'bg-emerald-500',
  ai: 'bg-violet-500',
};

export function AnalyticsPanel({ analytics }: Props) {
  const {
    songCount,
    totalDuration,
    averageDuration,
    topArtist,
    genreDistribution,
    sourceDistribution,
    recentlyAdded,
  } = analytics;

  if (songCount === 0) return null;

  const topGenres = genreDistribution.slice(0, 5);
  const maxGenreCount = topGenres[0]?.count ?? 1;

  const sources = Object.entries(sourceDistribution) as [SourceType, number][];
  const totalSourced = sources.reduce((sum, [, count]) => sum + count, 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      aria-label="Playlist analytics"
      className="mb-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 ring-1 ring-slate-900/5 sm:p-7 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5"
    >
      <div className="mb-6 flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/20 ring-1 ring-white/20">
          <BarChart3 className="h-4 w-4" />
        </span>
        <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Playlist insights
        </h2>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          icon={<Music className="h-3.5 w-3.5" />}
          label="Songs"
          value={songCount.toString()}
        />
        <Stat
          icon={<Clock className="h-3.5 w-3.5" />}
          label="Total duration"
          value={formatDurationLong(totalDuration)}
        />
        <Stat
          icon={<TrendingUp className="h-3.5 w-3.5" />}
          label="Avg song"
          value={formatDuration(averageDuration)}
        />
        <Stat
          icon={<Users className="h-3.5 w-3.5" />}
          label="Top artist"
          value={topArtist ?? '—'}
        />
      </dl>

      <div className="mt-7 grid gap-7 lg:grid-cols-2">
        {topGenres.length > 0 && (
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Genre distribution
            </p>
            <ul className="space-y-2.5">
              {topGenres.map(({ genre, count }, i) => {
                const pct = Math.round((count / maxGenreCount) * 100);
                return (
                  <li key={genre} className="flex items-center gap-3">
                    <span className="w-24 truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                      {genre}
                    </span>
                    <span className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{
                          duration: 0.8,
                          delay: 0.1 + i * 0.05,
                          ease: [0.25, 1, 0.5, 1],
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className="absolute inset-y-0 left-0 right-0 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="w-8 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {count}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {totalSourced > 0 && (
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Sources
            </p>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              {sources.map(([source, count]) =>
                count > 0 ? (
                  <motion.span
                    key={source}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: [0.25, 1, 0.5, 1] }}
                    style={{
                      width: `${(count / totalSourced) * 100}%`,
                      transformOrigin: 'left center',
                    }}
                    className={clsx('h-full', SOURCE_COLORS[source])}
                    aria-label={`${SOURCE_LABELS[source]}: ${count}`}
                  />
                ) : null,
              )}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {sources.map(([source, count]) => (
                <li key={source} className="flex items-center gap-1.5">
                  <span
                    className={clsx('h-2 w-2 rounded-full', SOURCE_COLORS[source])}
                    aria-hidden="true"
                  />
                  <span className="font-medium">{SOURCE_LABELS[source]}</span>
                  <span className="text-slate-400 dark:text-slate-500">·</span>
                  <span className="tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {recentlyAdded.length > 0 && (
        <div className="mt-7 border-t border-slate-100 pt-5 dark:border-slate-800">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3 w-3 text-violet-500" />
            Recently added
          </p>
          <ul className="space-y-1.5">
            {recentlyAdded.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-lg px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40"
              >
                <span className="truncate">
                  <span className="font-medium text-slate-900 dark:text-slate-50">
                    {s.title}
                  </span>{' '}
                  <span className="text-slate-400 dark:text-slate-500">· {s.artist}</span>
                </span>
                <span className="ml-2 shrink-0 tabular-nums text-slate-400 dark:text-slate-500">
                  {formatRelative(s.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.section>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40">
      <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <span className="text-violet-500 dark:text-violet-400">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1.5 truncate text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
        {value}
      </dd>
    </div>
  );
}
