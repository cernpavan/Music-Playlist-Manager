import { Link } from 'react-router-dom';
import { Clock, ListMusic, MoreHorizontal, Pencil, Play, Trash2 } from 'lucide-react';
import type { PlaylistWithStats } from '../types';
import { formatDurationLong, formatRelative } from '../lib/format';
import { GradientBlob } from './GradientBlob';

interface Props {
  playlist: PlaylistWithStats;
  onEdit: (playlist: PlaylistWithStats) => void;
  onDelete: (playlist: PlaylistWithStats) => void;
}

export function PlaylistCard({ playlist, onEdit, onDelete }: Props) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_24px_48px_-18px_rgb(15_23_42/0.22)] dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5 dark:hover:border-slate-700">
      <Link
        to={`/playlists/${playlist.id}`}
        className="absolute inset-0 z-0 rounded-2xl outline-none"
        aria-label={`Open ${playlist.name}`}
      />

      {/* Cover */}
      <div className="relative">
        <GradientBlob seed={playlist.id || playlist.name} className="h-40 w-full" />

        {/* Hover stats overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-slate-900/55 via-slate-900/0 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex w-full items-center justify-between text-[11px] font-medium text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 backdrop-blur">
              <ListMusic className="h-3 w-3" />
              {playlist.songCount}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 backdrop-blur">
              <Clock className="h-3 w-3" />
              {formatDurationLong(playlist.totalDuration)}
            </span>
          </div>
        </div>

        {/* Play button — appears on hover */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          className="absolute right-3 top-3 z-10 grid h-10 w-10 translate-y-1 place-items-center rounded-full bg-white/95 text-slate-900 opacity-0 shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" />
        </button>

        {/* Action menu (edit / delete) */}
        <div className="relative z-10 -mt-12 mr-2 flex justify-end opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <div className="flex gap-1 rounded-full bg-white/95 p-1 shadow-md ring-1 ring-slate-900/5 backdrop-blur dark:bg-slate-900/95 dark:ring-white/10">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(playlist);
              }}
              className="grid h-7 w-7 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              aria-label="Edit playlist"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(playlist);
              }}
              className="grid h-7 w-7 place-items-center rounded-full text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
              aria-label="Delete playlist"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex items-start justify-between gap-2">
        <h3 className="truncate text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {playlist.name}
        </h3>
        <MoreHorizontal className="mt-0.5 hidden h-4 w-4 shrink-0 text-slate-400 group-hover:hidden" />
      </div>

      {playlist.description && (
        <p className="relative z-10 mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
          {playlist.description}
        </p>
      )}

      <div className="relative z-10 mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          {playlist.songCount} {playlist.songCount === 1 ? 'song' : 'songs'} ·{' '}
          {formatDurationLong(playlist.totalDuration)}
        </span>
        <span className="tabular-nums">{formatRelative(playlist.createdAt)}</span>
      </div>
    </div>
  );
}
