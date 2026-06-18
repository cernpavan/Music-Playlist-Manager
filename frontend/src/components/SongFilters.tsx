import { Search, X } from 'lucide-react';
import type { SongFilters as Filters, SourceType } from '../types';

const SOURCE_LABELS: Partial<Record<SourceType, string>> = {
  manual: 'Manual',
  youtube: 'YouTube',
};

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  genre: string;
  onGenreChange: (v: string) => void;
  genreOptions: string[];
  sourceType: SourceType | '';
  onSourceTypeChange: (v: SourceType | '') => void;
  filters: Filters;
  onClear: () => void;
}

export function SongFilters({
  search,
  onSearchChange,
  genre,
  onGenreChange,
  genreOptions,
  sourceType,
  onSourceTypeChange,
  filters,
  onClear,
}: Props) {
  const hasActive = Boolean(filters.search || filters.genre || filters.sourceType);

  const selectCls =
    'h-10 rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200';

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title, artist or genre"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          aria-label="Search songs"
        />
      </div>

      {genreOptions.length > 0 && (
        <select
          value={genre}
          onChange={(e) => onGenreChange(e.target.value)}
          className={selectCls}
          aria-label="Filter by genre"
        >
          <option value="">All genres</option>
          {genreOptions.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      )}

      <select
        value={sourceType}
        onChange={(e) => onSourceTypeChange(e.target.value as SourceType | '')}
        className={selectCls}
        aria-label="Filter by source"
      >
        <option value="">All sources</option>
        {(Object.entries(SOURCE_LABELS) as [SourceType, string][]).map(([s, label]) => (
          <option key={s} value={s}>
            {label}
          </option>
        ))}
      </select>

      {hasActive && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}
