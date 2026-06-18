import { useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  ListMusic,
  Music2,
  Pencil,
  Play,
  Plus,
  SearchX,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { AnalyticsSkeleton, SongListSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { SongRow } from '../components/SongRow';
import { SongFormModal } from '../components/SongFormModal';
import { ImportSongModal } from '../components/ImportSongModal';
import { PlaylistFormModal } from '../components/PlaylistFormModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { AnalyticsPanel } from '../components/AnalyticsPanel';
import { SongFilters } from '../components/SongFilters';
import { GradientBlob } from '../components/GradientBlob';
import {
  useDeletePlaylistMutation,
  usePlaylistAnalyticsQuery,
  usePlaylistQuery,
  useUpdatePlaylistMutation,
} from '../hooks/usePlaylists';
import {
  useCreateSongMutation,
  useDeleteSongMutation,
  useSongsQuery,
  useUpdateSongMutation,
} from '../hooks/useSongs';
import { formatDurationLong } from '../lib/format';
import type { NewSong, Song, SongFilters as Filters, SourceType } from '../types';

export default function PlaylistDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const playlistQuery = usePlaylistQuery(id);
  const songsQuery = useSongsQuery(id);
  const analyticsQuery = usePlaylistAnalyticsQuery(id);

  const createSong = useCreateSongMutation(id);
  const updateSong = useUpdateSongMutation(id);
  const deleteSong = useDeleteSongMutation(id);
  const updatePlaylist = useUpdatePlaylistMutation(id);
  const deletePlaylist = useDeletePlaylistMutation();

  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceType | ''>('');

  const [songFormOpen, setSongFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<Song | null>(null);
  const [playlistFormOpen, setPlaylistFormOpen] = useState(false);
  const [songToDelete, setSongToDelete] = useState<Song | null>(null);
  const [confirmDeletePlaylist, setConfirmDeletePlaylist] = useState(false);

  const playlist = playlistQuery.data;
  const songs = songsQuery.data ?? [];

  const genreOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of songs) {
      const g = (s.genre ?? '').trim();
      if (g) set.add(g);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [songs]);

  const activeFilters: Filters = useMemo(
    () => ({
      search: search.trim() || undefined,
      genre: genreFilter || undefined,
      sourceType: sourceFilter || undefined,
    }),
    [search, genreFilter, sourceFilter],
  );

  const filteredSongs = useMemo(() => {
    const term = activeFilters.search?.toLowerCase();
    return songs.filter((song) => {
      if (activeFilters.genre && song.genre !== activeFilters.genre) return false;
      if (activeFilters.sourceType && song.sourceType !== activeFilters.sourceType)
        return false;
      if (term) {
        const haystack = [song.title, song.artist, song.genre ?? '']
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [songs, activeFilters]);

  const hasActiveFilter = Boolean(
    activeFilters.search || activeFilters.genre || activeFilters.sourceType,
  );
  const totalDuration = useMemo(
    () => songs.reduce((sum, s) => sum + (s.duration ?? 0), 0),
    [songs],
  );

  const loading = playlistQuery.isLoading || songsQuery.isLoading;
  const error = playlistQuery.error ?? songsQuery.error;

  function openAddSong() {
    setImportOpen(true);
  }

  function openEditSong(song: Song) {
    setEditingSong(song);
    setSongFormOpen(true);
  }

  async function handleImportSubmit(values: NewSong) {
    try {
      await createSong.mutateAsync(values);
      setImportOpen(false);
    } catch {
      // toast handled inside mutation
    }
  }

  async function handleSongSubmit(values: NewSong) {
    try {
      if (editingSong) {
        await updateSong.mutateAsync({ id: editingSong.id, input: values });
      } else {
        await createSong.mutateAsync(values);
      }
      setSongFormOpen(false);
      setEditingSong(null);
    } catch {
      // toast handled inside mutation
    }
  }

  async function handleDeleteSong() {
    if (!songToDelete) return;
    try {
      await deleteSong.mutateAsync(songToDelete.id);
      setSongToDelete(null);
    } catch {
      // toast handled inside mutation
    }
  }

  async function handlePlaylistEdit(values: { name: string; description?: string }) {
    try {
      await updatePlaylist.mutateAsync(values);
      setPlaylistFormOpen(false);
    } catch {
      // toast handled inside mutation
    }
  }

  async function handleDeletePlaylist() {
    if (!playlist) return;
    try {
      await deletePlaylist.mutateAsync(playlist.id);
      navigate('/', { replace: true });
    } catch {
      // toast handled inside mutation
    }
  }

  function clearFilters() {
    setSearch('');
    setGenreFilter('');
    setSourceFilter('');
  }

  return (
    <Layout>
      <Link
        to="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to playlists
      </Link>

      {loading ? (
        <>
          <PlaylistHeroSkeleton />
          <AnalyticsSkeleton />
          <SongListSkeleton rows={6} />
        </>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error instanceof Error ? error.message : 'Failed to load playlist'}
          <button
            type="button"
            onClick={() => {
              playlistQuery.refetch();
              songsQuery.refetch();
            }}
            className="ml-2 font-semibold underline hover:text-red-900 dark:hover:text-red-200"
          >
            Retry
          </button>
        </div>
      ) : !playlist ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Playlist not found.</p>
      ) : (
        <>
          {/* Hero strip (Spotify-style) */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
            className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr] sm:gap-8 lg:grid-cols-[240px_1fr]"
          >
            <div className="relative">
              <GradientBlob
                seed={playlist.id}
                className="aspect-square w-full max-w-[240px] shadow-[0_20px_50px_-15px_rgb(15_23_42/0.3)] ring-1 ring-slate-900/5"
              />
              <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-slate-900 shadow-lg ring-1 ring-slate-900/5 backdrop-blur">
                <ListMusic className="h-4 w-4" />
              </span>
            </div>
            <div className="flex flex-col justify-end">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
                Playlist
              </p>
              <h1 className="mt-2 text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-slate-50">
                {playlist.name}
              </h1>
              {playlist.description && (
                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {playlist.description}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Music2 className="h-3.5 w-3.5" />
                  <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
                    {songs.length}
                  </span>{' '}
                  {songs.length === 1 ? 'song' : 'songs'}
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
                    {formatDurationLong(totalDuration)}
                  </span>
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                <Button size="lg" shimmer onClick={openAddSong}>
                  <Play className="h-4 w-4" fill="currentColor" />
                  Add song
                </Button>
                <Button variant="secondary" onClick={() => setPlaylistFormOpen(true)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="tertiary"
                  onClick={() => setConfirmDeletePlaylist(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          </motion.section>

          {analyticsQuery.data && analyticsQuery.data.songCount > 0 && (
            <AnalyticsPanel analytics={analyticsQuery.data} />
          )}

          {songs.length === 0 ? (
            <EmptyState
              icon={ListMusic}
              title="No songs yet"
              description="Add your first song manually or paste a YouTube URL to import."
              action={
                <Button shimmer onClick={openAddSong}>
                  <Plus className="h-4 w-4" />
                  Add song
                </Button>
              }
            />
          ) : (
            <>
              <SongFilters
                search={search}
                onSearchChange={setSearch}
                genre={genreFilter}
                onGenreChange={setGenreFilter}
                genreOptions={genreOptions}
                sourceType={sourceFilter}
                onSourceTypeChange={setSourceFilter}
                filters={activeFilters}
                onClear={clearFilters}
              />

              {filteredSongs.length === 0 ? (
                <EmptyState
                  icon={SearchX}
                  title="No songs match your filters"
                  description="Try adjusting your search or clearing filters."
                  action={
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <>
                  {hasActiveFilter && (
                    <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Showing {filteredSongs.length} of {songs.length} songs
                    </p>
                  )}
                  <motion.ul
                    layout
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5"
                  >
                    <AnimatePresence initial={false}>
                      {filteredSongs.map((song, idx) => (
                        <motion.div
                          key={song.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <SongRow
                            song={song}
                            index={idx}
                            onEdit={openEditSong}
                            onDelete={(s) => setSongToDelete(s)}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.ul>
                </>
              )}
            </>
          )}
        </>
      )}

      <ImportSongModal
        open={importOpen}
        submitting={createSong.isPending}
        onClose={() => setImportOpen(false)}
        onSubmit={handleImportSubmit}
      />

      <SongFormModal
        open={songFormOpen}
        initial={editingSong}
        submitting={updateSong.isPending}
        onClose={() => {
          setSongFormOpen(false);
          setEditingSong(null);
        }}
        onSubmit={handleSongSubmit}
      />

      <PlaylistFormModal
        open={playlistFormOpen}
        initial={playlist}
        submitting={updatePlaylist.isPending}
        onClose={() => setPlaylistFormOpen(false)}
        onSubmit={handlePlaylistEdit}
      />

      <ConfirmDialog
        open={songToDelete != null}
        title="Remove song?"
        message={`"${songToDelete?.title ?? ''}" will be removed from this playlist.`}
        confirmLabel="Remove"
        destructive
        loading={deleteSong.isPending}
        onConfirm={handleDeleteSong}
        onCancel={() => setSongToDelete(null)}
      />

      <ConfirmDialog
        open={confirmDeletePlaylist}
        title="Delete playlist?"
        message={`"${playlist?.name ?? ''}" and all its songs will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        loading={deletePlaylist.isPending}
        onConfirm={handleDeletePlaylist}
        onCancel={() => setConfirmDeletePlaylist(false)}
      />
    </Layout>
  );
}

function PlaylistHeroSkeleton() {
  return (
    <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr] sm:gap-8 lg:grid-cols-[240px_1fr]">
      <div className="skeleton aspect-square w-full max-w-[240px] rounded-2xl" />
      <div className="flex flex-col justify-end gap-3">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-10 w-3/5 rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton mt-2 h-4 w-1/3 rounded" />
      </div>
    </div>
  );
}
