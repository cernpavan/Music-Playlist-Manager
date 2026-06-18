import { ExternalLink, Music, Pencil, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import type { Song, SourceType } from '../types';
import { formatDuration } from '../lib/format';

interface Props {
  song: Song;
  index: number;
  onEdit: (song: Song) => void;
  onDelete: (song: Song) => void;
}

const SOURCE_STYLES: Record<SourceType, { label: string; classes: string }> = {
  manual: {
    label: 'Manual',
    classes:
      'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
  },
  youtube: {
    label: 'YouTube',
    classes:
      'bg-red-50 text-red-600 ring-red-100 dark:bg-red-950/50 dark:text-red-400 dark:ring-red-900/60',
  },
  spotify: {
    label: 'Spotify',
    classes:
      'bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900/60',
  },
  ai: {
    label: 'AI',
    classes:
      'bg-violet-50 text-violet-700 ring-violet-100 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-900/60',
  },
};

export function SongRow({ song, index, onEdit, onDelete }: Props) {
  const source = SOURCE_STYLES[song.sourceType];

  return (
    <li className="group relative flex items-center gap-4 border-b border-slate-100 px-4 py-3 transition-colors duration-150 last:border-b-0 hover:bg-slate-50 sm:px-5 dark:border-slate-800/80 dark:hover:bg-slate-800/40">
      <span className="w-5 shrink-0 text-right text-xs tabular-nums text-slate-400 transition-opacity group-hover:opacity-0 dark:text-slate-500">
        {index + 1}
      </span>

      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-900/5 transition-transform duration-200 group-hover:scale-[1.06] dark:bg-slate-800 dark:ring-white/5">
        {song.thumbnailUrl ? (
          <img
            src={song.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-slate-400 dark:text-slate-500">
            <Music className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
            {song.title}
          </p>
          {song.sourceType !== 'manual' && (
            <span
              className={clsx(
                'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1',
                source.classes,
              )}
            >
              {source.label}
            </span>
          )}
        </div>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {song.artist}
          </span>
          {song.album && (
            <span className="ml-1.5 text-slate-400 dark:text-slate-500">
              · {song.album}
            </span>
          )}
          {song.genre && (
            <span className="ml-1.5 text-slate-400 dark:text-slate-500">
              · {song.genre}
            </span>
          )}
        </p>
      </div>

      <span className="hidden text-xs tabular-nums text-slate-500 transition-opacity group-hover:opacity-60 sm:inline dark:text-slate-400">
        {formatDuration(song.duration)}
      </span>

      <div className="flex translate-x-1 gap-0.5 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 focus-within:translate-x-0 focus-within:opacity-100">
        {song.sourceUrl && (
          <a
            href={song.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100"
            aria-label={`Open ${song.title} externally`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <button
          type="button"
          onClick={() => onEdit(song)}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          aria-label={`Edit ${song.title}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(song)}
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          aria-label={`Remove ${song.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}
